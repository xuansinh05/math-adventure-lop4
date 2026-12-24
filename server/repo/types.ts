import type { ProgressSnapshot } from '../../shared/rules/progress';
import type { ChallengeQuestion, QuestionResponse } from '../../shared/types';

export interface StudentRecord {
  id: string;
  fullName: string;
  nameKey: string;
  className: string;
  classKey: string;
  pinHash: string;
  failedPinCount: number;
  lockedUntil: Date | null;
  createdAt: Date;
}

export interface NewStudent {
  fullName: string;
  nameKey: string;
  className: string;
  classKey: string;
  pinHash: string;
}

export type AttemptStatus = 'in_progress' | 'finished' | 'abandoned';

export interface AttemptRecord {
  id: string;
  studentId: string;
  stageId: number;
  status: AttemptStatus;
  questionIds: string[];
  startedAt: Date;
  finishedAt: Date | null;
  correctCount: number;
  totalCount: number;
  score: number;
  stars: number;
  passed: boolean;
}

export interface AttemptAnswerRecord {
  attemptId: string;
  questionId: string;
  response: QuestionResponse;
  isCorrect: boolean;
  points: number;
  answeredAt: Date;
}

export interface FinishPatch {
  finishedAt: Date;
  correctCount: number;
  score: number;
  stars: number;
  passed: boolean;
}

export interface EarnedBadgeRecord {
  badgeId: string;
  earnedAt: Date;
}

/**
 * Lớp truy cập dữ liệu. Bản Supabase dùng ở máy chủ thật, bản trong bộ nhớ dùng cho test.
 * Mọi hàm đều đã được giới hạn theo dữ liệu cần thiết; quyền sở hữu được kiểm tra ở route.
 */
export interface Repository {
  findStudentsByKey(nameKey: string, classKey: string): Promise<StudentRecord[]>;
  findStudentById(id: string): Promise<StudentRecord | null>;
  createStudent(input: NewStudent): Promise<StudentRecord>;
  updatePinState(id: string, state: { failedPinCount: number; lockedUntil: Date | null }): Promise<void>;
  touchStudent(id: string, at: Date): Promise<void>;

  /** Số câu đang hiển thị (không ẩn) của từng chặng. */
  countVisibleQuestions(): Promise<Map<number, number>>;
  /** Câu đang hiển thị của một chặng, theo thứ tự mức độ rồi vị trí. */
  listVisibleQuestions(stageId: number): Promise<ChallengeQuestion[]>;
  getQuestions(ids: readonly string[]): Promise<ChallengeQuestion[]>;

  listProgress(studentId: string): Promise<ProgressSnapshot[]>;
  saveProgress(studentId: string, progress: ProgressSnapshot, unlockedBy?: 'auto' | 'teacher'): Promise<void>;

  findInProgressAttempt(studentId: string, stageId: number): Promise<AttemptRecord | null>;
  listInProgressAttempts(studentId: string): Promise<AttemptRecord[]>;
  getAttempt(id: string): Promise<AttemptRecord | null>;
  createAttempt(input: { studentId: string; stageId: number; questionIds: string[]; startedAt: Date }): Promise<AttemptRecord>;
  abandonAttempt(id: string): Promise<void>;
  /** Chỉ cập nhật khi lượt còn đang mở; trả false nếu lượt đã kết thúc trước đó. */
  finishAttempt(id: string, patch: FinishPatch): Promise<boolean>;
  /** Số lượt đã kết thúc mà chưa đạt ở một chặng. */
  countFailedAttempts(studentId: string, stageId: number): Promise<number>;

  listAnswers(attemptId: string): Promise<AttemptAnswerRecord[]>;
  /** Trả false khi câu này đã được nộp trong lượt (trùng khóa chính). */
  insertAnswer(answer: AttemptAnswerRecord): Promise<boolean>;

  listBadges(studentId: string): Promise<EarnedBadgeRecord[]>;
  addBadges(studentId: string, badgeIds: readonly string[], at: Date): Promise<void>;
}
