import type { AvatarKind } from './normalize';
import type { BadgeId } from './rules/badges';
import type { PublicQuestion, QuestionResponse } from './types';

/** Hình dạng phản hồi của /api/*, dùng chung cho máy chủ và giao diện. */

export interface ApiError {
  error: string;
  code?: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  className: string;
  avatar: AvatarKind;
}

export type IdentifyResponse = {
  status: 'new' | 'needs_pin';
  fullName: string;
  className: string;
};

export interface RegisterResponse {
  student: StudentProfile;
  /** Mã thám hiểm 4 số, chỉ trả về một lần lúc tạo hồ sơ. */
  pin: string;
}

export interface LoginResponse {
  student: StudentProfile;
}

export type StageStatus = 'locked' | 'open' | 'completed';

export interface StageSummary {
  id: number;
  status: StageStatus;
  /** Chặng đã có câu hỏi để chơi. */
  available: boolean;
  stars: number;
  bestCorrect: number;
  bestScore: number;
  attemptCount: number;
  questionCount: number;
  /** Số câu đúng cần đạt để hoàn thành chặng (⌈2/3⌉ số câu). */
  passThreshold: number;
  hasInProgress: boolean;
}

export interface EarnedBadge {
  id: BadgeId;
  earnedAt: string;
}

export interface MeResponse {
  student: StudentProfile;
  xp: number;
  stars: number;
  badges: EarnedBadge[];
  stages: StageSummary[];
  completedCount: number;
  /** Chặng nên chơi tiếp: chặng mở chưa hoàn thành có số nhỏ nhất, hoặc null. */
  currentStageId: number | null;
}

export interface BestRecord {
  score: number;
  correct: number;
  stars: number;
  timeSec: number | null;
}

export interface InProgressInfo {
  attemptId: string;
  answeredCount: number;
  totalCount: number;
  startedAt: string;
}

export interface StageDetailResponse {
  stage: StageSummary;
  best: BestRecord;
  inProgress: InProgressInfo | null;
}

export interface AnsweredQuestion {
  questionId: string;
  response: QuestionResponse;
  isCorrect: boolean;
  pointsEarned: number;
  /** Đáp án đúng (cùng hình dạng với `response`, không có `type`). Chỉ có sau khi đã nộp. */
  correctAnswer: unknown;
  explanation: string;
}

export interface AttemptInfo {
  id: string;
  stageId: number;
  startedAt: string;
  totalCount: number;
  passThreshold: number;
}

export interface StartAttemptResponse {
  attempt: AttemptInfo;
  /** Câu hỏi theo thứ tự làm bài, không có đáp án, phương án đã xáo. */
  questions: PublicQuestion[];
  answers: AnsweredQuestion[];
  /** true khi đang làm tiếp một lượt dang dở. */
  resumed: boolean;
  score: number;
}

export interface SubmitAnswerResponse {
  isCorrect: boolean;
  correctAnswer: unknown;
  explanation: string;
  pointsEarned: number;
  answeredCount: number;
  totalCount: number;
  score: number;
}

export interface FinishAttemptResponse {
  attemptId: string;
  stageId: number;
  correct: number;
  wrong: number;
  total: number;
  /** Tỷ lệ đúng, làm tròn tới số nguyên phần trăm. */
  accuracy: number;
  durationSec: number;
  score: number;
  /** Phần tăng thêm của tổng XP (0 khi không phá kỷ lục). */
  xpGained: number;
  totalXp: number;
  stars: number;
  passed: boolean;
  passThreshold: number;
  isNewRecord: boolean;
  best: BestRecord;
  /** Chặng vừa được mở khóa nhờ lượt này, hoặc null. */
  unlockedStageId: number | null;
  newBadges: BadgeId[];
}
