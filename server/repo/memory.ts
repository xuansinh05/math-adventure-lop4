import { randomUUID } from 'node:crypto';
import { LEVELS } from '../../content/schema';
import type { ProgressSnapshot } from '../../shared/rules/progress';
import type { ChallengeQuestion } from '../../shared/types';
import type {
  AttemptAnswerRecord,
  AttemptRecord,
  EarnedBadgeRecord,
  Repository,
  StudentRecord,
} from './types';

const levelRank = (q: ChallengeQuestion) => LEVELS.indexOf(q.level);

export function sortQuestions(questions: ChallengeQuestion[]): ChallengeQuestion[] {
  return [...questions].sort((a, b) => levelRank(a) - levelRank(b) || a.position - b.position);
}

/** Repository trong bộ nhớ cho test API (không cần mạng). */
export class MemoryRepository implements Repository {
  students = new Map<string, StudentRecord>();
  questions = new Map<string, ChallengeQuestion & { isHidden?: boolean }>();
  attempts = new Map<string, AttemptRecord>();
  answers: AttemptAnswerRecord[] = [];
  progress = new Map<string, ProgressSnapshot>();
  badges = new Map<string, EarnedBadgeRecord[]>();

  constructor(questions: ChallengeQuestion[] = []) {
    for (const q of questions) this.questions.set(q.id, q);
  }

  async findStudentsByKey(nameKey: string, classKey: string) {
    return [...this.students.values()].filter((s) => s.nameKey === nameKey && s.classKey === classKey);
  }
  async findStudentById(id: string) {
    return this.students.get(id) ?? null;
  }
  async createStudent(input: Parameters<Repository['createStudent']>[0]) {
    const student: StudentRecord = { ...input, id: randomUUID(), failedPinCount: 0, lockedUntil: null, createdAt: new Date() };
    this.students.set(student.id, student);
    return student;
  }
  async updatePinState(id: string, state: { failedPinCount: number; lockedUntil: Date | null }) {
    const s = this.students.get(id);
    if (s) this.students.set(id, { ...s, ...state });
  }
  async touchStudent() {}

  async countVisibleQuestions() {
    const counts = new Map<number, number>();
    for (const q of this.questions.values()) {
      if (!q.isHidden) counts.set(q.stageId, (counts.get(q.stageId) ?? 0) + 1);
    }
    return counts;
  }
  async listVisibleQuestions(stageId: number) {
    return sortQuestions([...this.questions.values()].filter((q) => q.stageId === stageId && !q.isHidden));
  }
  async getQuestions(ids: readonly string[]) {
    return ids.flatMap((id) => {
      const q = this.questions.get(id);
      return q ? [q] : [];
    });
  }

  async listProgress(studentId: string) {
    return [...this.progress.entries()].filter(([key]) => key.startsWith(`${studentId}:`)).map(([, p]) => p);
  }
  async saveProgress(studentId: string, progress: ProgressSnapshot) {
    this.progress.set(`${studentId}:${progress.stageId}`, { ...progress });
  }

  async findInProgressAttempt(studentId: string, stageId: number) {
    return (await this.listInProgressAttempts(studentId)).find((a) => a.stageId === stageId) ?? null;
  }
  async listInProgressAttempts(studentId: string) {
    return [...this.attempts.values()].filter((a) => a.studentId === studentId && a.status === 'in_progress');
  }
  async getAttempt(id: string) {
    return this.attempts.get(id) ?? null;
  }
  async createAttempt(input: { studentId: string; stageId: number; questionIds: string[]; startedAt: Date }) {
    const attempt: AttemptRecord = {
      ...input,
      id: randomUUID(),
      status: 'in_progress',
      finishedAt: null,
      correctCount: 0,
      totalCount: input.questionIds.length,
      score: 0,
      stars: 0,
      passed: false,
    };
    this.attempts.set(attempt.id, attempt);
    return attempt;
  }
  async abandonAttempt(id: string) {
    const a = this.attempts.get(id);
    if (a) this.attempts.set(id, { ...a, status: 'abandoned' });
  }
  async finishAttempt(id: string, patch: Parameters<Repository['finishAttempt']>[1]) {
    const a = this.attempts.get(id);
    if (!a || a.status !== 'in_progress') return false;
    this.attempts.set(id, { ...a, ...patch, status: 'finished' });
    return true;
  }
  async countFailedAttempts(studentId: string, stageId: number) {
    return [...this.attempts.values()].filter(
      (a) => a.studentId === studentId && a.stageId === stageId && a.status === 'finished' && !a.passed,
    ).length;
  }

  async listAnswers(attemptId: string) {
    return this.answers.filter((a) => a.attemptId === attemptId);
  }
  async insertAnswer(answer: AttemptAnswerRecord) {
    if (this.answers.some((a) => a.attemptId === answer.attemptId && a.questionId === answer.questionId)) return false;
    this.answers.push(answer);
    return true;
  }

  async listBadges(studentId: string) {
    return this.badges.get(studentId) ?? [];
  }
  async addBadges(studentId: string, badgeIds: readonly string[], at: Date) {
    const list = this.badges.get(studentId) ?? [];
    const have = new Set(list.map((b) => b.badgeId));
    this.badges.set(studentId, [...list, ...badgeIds.filter((id) => !have.has(id)).map((badgeId) => ({ badgeId, earnedAt: at }))]);
  }
}
