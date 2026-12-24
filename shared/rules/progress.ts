import type { StageStatus } from '../api';

export interface ProgressSnapshot {
  stageId: number;
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
  bestCorrect: number;
  bestStars: number;
  bestTimeSec: number | null;
  attemptCount: number;
}

export interface FinishedRun {
  score: number;
  correct: number;
  stars: number;
  timeSec: number;
  passed: boolean;
}

export function emptyProgress(stageId: number): ProgressSnapshot {
  return {
    stageId,
    unlocked: stageId === 1,
    completed: false,
    bestScore: 0,
    bestCorrect: 0,
    bestStars: 0,
    bestTimeSec: null,
    attemptCount: 0,
  };
}

/** Chặng 1 luôn mở; chặng khác mở khi được mở khóa (tự động hoặc giáo viên) hoặc chặng trước đã hoàn thành. */
export function stageStatus(stageId: number, progress: ReadonlyMap<number, ProgressSnapshot>): StageStatus {
  const own = progress.get(stageId);
  if (own?.completed) return 'completed';
  if (stageId === 1 || own?.unlocked || progress.get(stageId - 1)?.completed) return 'open';
  return 'locked';
}

/** Kỷ lục mới khi điểm cao hơn, hoặc bằng điểm nhưng nhanh hơn. */
export function isNewRecord(previous: ProgressSnapshot, run: FinishedRun): boolean {
  if (previous.attemptCount === 0) return true;
  if (run.score !== previous.bestScore) return run.score > previous.bestScore;
  return previous.bestTimeSec === null || run.timeSec < previous.bestTimeSec;
}

/** Cập nhật tiến độ sau một lượt; thành tích tốt nhất không bao giờ giảm. */
export function applyRun(previous: ProgressSnapshot, run: FinishedRun): ProgressSnapshot {
  const record = isNewRecord(previous, run);
  return {
    stageId: previous.stageId,
    unlocked: true,
    completed: previous.completed || run.passed,
    bestScore: Math.max(previous.bestScore, run.score),
    bestCorrect: Math.max(previous.bestCorrect, run.correct),
    bestStars: Math.max(previous.bestStars, run.stars),
    bestTimeSec: record ? run.timeSec : previous.bestTimeSec,
    attemptCount: previous.attemptCount + 1,
  };
}
