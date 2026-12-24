import type { StageSummary } from '../shared/api';
import { emptyProgress, stageStatus, type ProgressSnapshot } from '../shared/rules/progress';
import { passThreshold } from '../shared/rules/scoring';
import { STAGES } from '../shared/stages';
import type { AttemptRecord, Repository } from './repo/types';

/** Số câu dự kiến của một chặng khi chưa có nội dung. */
export const DEFAULT_QUESTION_COUNT = 30;

export interface StudentProgress {
  progress: Map<number, ProgressSnapshot>;
  stages: StageSummary[];
  inProgress: AttemptRecord[];
}

export async function loadStudentProgress(repo: Repository, studentId: string): Promise<StudentProgress> {
  const [list, counts, inProgress] = await Promise.all([
    repo.listProgress(studentId),
    repo.countVisibleQuestions(),
    repo.listInProgressAttempts(studentId),
  ]);
  const progress = new Map(list.map((p) => [p.stageId, p]));
  const openAttempts = new Set(inProgress.map((a) => a.stageId));

  const stages = STAGES.map((stage): StageSummary => {
    const p = progress.get(stage.id) ?? emptyProgress(stage.id);
    const visible = counts.get(stage.id) ?? 0;
    const questionCount = visible > 0 ? visible : DEFAULT_QUESTION_COUNT;
    return {
      id: stage.id,
      status: stageStatus(stage.id, progress),
      available: visible > 0,
      stars: p.bestStars,
      bestCorrect: p.bestCorrect,
      bestScore: p.bestScore,
      attemptCount: p.attemptCount,
      questionCount,
      passThreshold: passThreshold(questionCount),
      hasInProgress: openAttempts.has(stage.id),
    };
  });
  return { progress, stages, inProgress };
}

export function currentStageId(stages: readonly StageSummary[]): number | null {
  return stages.find((s) => s.status === 'open' && s.available)?.id ?? null;
}

export function lockedStageMessage(stageId: number): string {
  return `Em cần hoàn thành Chặng ${stageId - 1} để mở khóa chặng này nhé.`;
}
