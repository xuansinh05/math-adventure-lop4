import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProgressSnapshot } from '../../shared/rules/progress';
import type { ChallengeQuestion, QuestionResponse } from '../../shared/types';
import { sortQuestions } from './memory';
import type { AttemptRecord, Repository, StudentRecord } from './types';

const UNIQUE_VIOLATION = '23505';

interface StudentRow {
  id: string;
  full_name: string;
  name_key: string;
  class_name: string;
  class_key: string;
  pin_hash: string;
  failed_pin_count: number;
  locked_until: string | null;
  created_at: string;
}

interface QuestionRow {
  prompt: Omit<ChallengeQuestion, 'answer' | 'explanation' | 'explanationSource'>;
  answer: ChallengeQuestion['answer'];
  explanation: string;
  explanation_source: ChallengeQuestion['explanationSource'];
}

interface AttemptRow {
  id: string;
  student_id: string;
  stage_id: number;
  status: AttemptRecord['status'];
  question_ids: string[];
  started_at: string;
  finished_at: string | null;
  correct_count: number;
  total_count: number;
  score: number;
  stars: number;
  passed: boolean;
}

interface ProgressRow {
  stage_id: number;
  unlocked: boolean;
  completed: boolean;
  best_score: number;
  best_correct: number;
  best_stars: number;
  best_time_sec: number | null;
  attempt_count: number;
}

const STUDENT_COLUMNS = 'id, full_name, name_key, class_name, class_key, pin_hash, failed_pin_count, locked_until, created_at';
const ATTEMPT_COLUMNS =
  'id, student_id, stage_id, status, question_ids, started_at, finished_at, correct_count, total_count, score, stars, passed';

function toStudent(row: StudentRow): StudentRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    nameKey: row.name_key,
    className: row.class_name,
    classKey: row.class_key,
    pinHash: row.pin_hash,
    failedPinCount: row.failed_pin_count,
    lockedUntil: row.locked_until ? new Date(row.locked_until) : null,
    createdAt: new Date(row.created_at),
  };
}

export function rowToQuestion(row: QuestionRow): ChallengeQuestion {
  return {
    ...row.prompt,
    answer: row.answer,
    explanation: row.explanation,
    explanationSource: row.explanation_source,
  } as ChallengeQuestion;
}

function toAttempt(row: AttemptRow): AttemptRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    stageId: row.stage_id,
    status: row.status,
    questionIds: row.question_ids,
    startedAt: new Date(row.started_at),
    finishedAt: row.finished_at ? new Date(row.finished_at) : null,
    correctCount: row.correct_count,
    totalCount: row.total_count,
    score: row.score,
    stars: row.stars,
    passed: row.passed,
  };
}

function toProgress(row: ProgressRow): ProgressSnapshot {
  return {
    stageId: row.stage_id,
    unlocked: row.unlocked,
    completed: row.completed,
    bestScore: row.best_score,
    bestCorrect: row.best_correct,
    bestStars: row.best_stars,
    bestTimeSec: row.best_time_sec,
    attemptCount: row.attempt_count,
  };
}

function check<T>(result: { data: T; error: { message: string; code?: string } | null }): T {
  if (result.error) throw new Error(`Supabase: ${result.error.message}`);
  return result.data;
}

/** `getDb` được gọi mỗi lần truy vấn để biến môi trường chỉ cần có khi thật sự dùng. */
export function createSupabaseRepository(getDb: () => SupabaseClient): Repository {
  const db = () => getDb();
  const QUESTION_COLUMNS = 'prompt, answer, explanation, explanation_source';

  return {
    async findStudentsByKey(nameKey, classKey) {
      const rows = check(
        await db().from('students').select(STUDENT_COLUMNS).eq('name_key', nameKey).eq('class_key', classKey).order('created_at'),
      );
      return (rows as StudentRow[]).map(toStudent);
    },
    async findStudentById(id) {
      const row = check(await db().from('students').select(STUDENT_COLUMNS).eq('id', id).maybeSingle());
      return row ? toStudent(row as StudentRow) : null;
    },
    async createStudent(input) {
      const row = check(
        await db()
          .from('students')
          .insert({
            full_name: input.fullName,
            name_key: input.nameKey,
            class_name: input.className,
            class_key: input.classKey,
            pin_hash: input.pinHash,
          })
          .select(STUDENT_COLUMNS)
          .single(),
      );
      return toStudent(row as StudentRow);
    },
    async updatePinState(id, state) {
      check(
        await db()
          .from('students')
          .update({ failed_pin_count: state.failedPinCount, locked_until: state.lockedUntil?.toISOString() ?? null })
          .eq('id', id),
      );
    },
    async touchStudent(id, at) {
      check(await db().from('students').update({ last_seen_at: at.toISOString() }).eq('id', id));
    },

    async countVisibleQuestions() {
      const rows = check(await db().from('questions').select('stage_id').eq('is_hidden', false)) as { stage_id: number }[];
      const counts = new Map<number, number>();
      for (const row of rows) counts.set(row.stage_id, (counts.get(row.stage_id) ?? 0) + 1);
      return counts;
    },
    async listVisibleQuestions(stageId) {
      const rows = check(
        await db().from('questions').select(QUESTION_COLUMNS).eq('stage_id', stageId).eq('is_hidden', false),
      ) as QuestionRow[];
      return sortQuestions(rows.map(rowToQuestion));
    },
    async getQuestions(ids) {
      if (ids.length === 0) return [];
      const rows = check(await db().from('questions').select(QUESTION_COLUMNS).in('id', [...ids])) as QuestionRow[];
      return rows.map(rowToQuestion);
    },

    async listProgress(studentId) {
      const rows = check(
        await db()
          .from('stage_progress')
          .select('stage_id, unlocked, completed, best_score, best_correct, best_stars, best_time_sec, attempt_count')
          .eq('student_id', studentId),
      ) as ProgressRow[];
      return rows.map(toProgress);
    },
    async saveProgress(studentId, p, unlockedBy) {
      check(
        await db()
          .from('stage_progress')
          .upsert({
            student_id: studentId,
            stage_id: p.stageId,
            unlocked: p.unlocked,
            ...(unlockedBy ? { unlocked_by: unlockedBy } : {}),
            completed: p.completed,
            best_score: p.bestScore,
            best_correct: p.bestCorrect,
            best_stars: p.bestStars,
            best_time_sec: p.bestTimeSec,
            attempt_count: p.attemptCount,
            updated_at: new Date().toISOString(),
          }),
      );
    },

    async findInProgressAttempt(studentId, stageId) {
      const row = check(
        await db()
          .from('attempts')
          .select(ATTEMPT_COLUMNS)
          .eq('student_id', studentId)
          .eq('stage_id', stageId)
          .eq('status', 'in_progress')
          .maybeSingle(),
      );
      return row ? toAttempt(row as AttemptRow) : null;
    },
    async listInProgressAttempts(studentId) {
      const rows = check(
        await db().from('attempts').select(ATTEMPT_COLUMNS).eq('student_id', studentId).eq('status', 'in_progress'),
      ) as AttemptRow[];
      return rows.map(toAttempt);
    },
    async getAttempt(id) {
      const row = check(await db().from('attempts').select(ATTEMPT_COLUMNS).eq('id', id).maybeSingle());
      return row ? toAttempt(row as AttemptRow) : null;
    },
    async createAttempt(input) {
      const result = await db()
        .from('attempts')
        .insert({
          student_id: input.studentId,
          stage_id: input.stageId,
          question_ids: input.questionIds,
          total_count: input.questionIds.length,
          started_at: input.startedAt.toISOString(),
        })
        .select(ATTEMPT_COLUMNS)
        .single();
      if (result.error?.code === UNIQUE_VIOLATION) {
        const existing = await this.findInProgressAttempt(input.studentId, input.stageId);
        if (existing) return existing;
      }
      return toAttempt(check(result) as AttemptRow);
    },
    async abandonAttempt(id) {
      check(await db().from('attempts').update({ status: 'abandoned' }).eq('id', id).eq('status', 'in_progress'));
    },
    async finishAttempt(id, patch) {
      const rows = check(
        await db()
          .from('attempts')
          .update({
            status: 'finished',
            finished_at: patch.finishedAt.toISOString(),
            correct_count: patch.correctCount,
            score: patch.score,
            stars: patch.stars,
            passed: patch.passed,
          })
          .eq('id', id)
          .eq('status', 'in_progress')
          .select('id'),
      ) as { id: string }[];
      return rows.length === 1;
    },
    async countFailedAttempts(studentId, stageId) {
      const result = await db()
        .from('attempts')
        .select('id', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .eq('stage_id', stageId)
        .eq('status', 'finished')
        .eq('passed', false);
      check(result);
      return result.count ?? 0;
    },

    async listAnswers(attemptId) {
      const rows = check(
        await db()
          .from('attempt_answers')
          .select('attempt_id, question_id, response, is_correct, points, answered_at')
          .eq('attempt_id', attemptId)
          .order('answered_at'),
      ) as {
        attempt_id: string;
        question_id: string;
        response: QuestionResponse;
        is_correct: boolean;
        points: number;
        answered_at: string;
      }[];
      return rows.map((r) => ({
        attemptId: r.attempt_id,
        questionId: r.question_id,
        response: r.response,
        isCorrect: r.is_correct,
        points: r.points,
        answeredAt: new Date(r.answered_at),
      }));
    },
    async insertAnswer(answer) {
      const result = await db().from('attempt_answers').insert({
        attempt_id: answer.attemptId,
        question_id: answer.questionId,
        response: answer.response,
        is_correct: answer.isCorrect,
        points: answer.points,
        answered_at: answer.answeredAt.toISOString(),
      });
      if (result.error?.code === UNIQUE_VIOLATION) return false;
      check(result);
      return true;
    },

    async listBadges(studentId) {
      const rows = check(
        await db().from('student_badges').select('badge_id, earned_at').eq('student_id', studentId).order('earned_at'),
      ) as { badge_id: string; earned_at: string }[];
      return rows.map((r) => ({ badgeId: r.badge_id, earnedAt: new Date(r.earned_at) }));
    },
    async addBadges(studentId, badgeIds, at) {
      check(
        await db()
          .from('student_badges')
          .upsert(
            badgeIds.map((badgeId) => ({ student_id: studentId, badge_id: badgeId, earned_at: at.toISOString() })),
            { onConflict: 'student_id,badge_id', ignoreDuplicates: true },
          ),
      );
    },
  };
}
