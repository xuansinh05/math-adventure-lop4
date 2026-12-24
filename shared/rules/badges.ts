import { STAGES } from '../stages';

export const GENERAL_BADGE_IDS = [
  'persistent',
  'never-give-up',
  'bright-star',
  'perfect',
  'halfway',
  'star-hunter',
  'bookworm',
  'all-rounder',
] as const;

export type StageBadgeId = `stage-${number}`;
export type GeneralBadgeId = (typeof GENERAL_BADGE_IDS)[number];
export type BadgeId = StageBadgeId | GeneralBadgeId;

export interface BadgeInfo {
  id: BadgeId;
  title: string;
  condition: string;
}

const GENERAL_BADGES: Record<GeneralBadgeId, Omit<BadgeInfo, 'id'>> = {
  persistent: { title: 'Nhà thám hiểm kiên trì', condition: 'Làm một chặng 3 lượt' },
  'never-give-up': { title: 'Không bỏ cuộc', condition: 'Đạt một chặng sau ít nhất một lượt chưa đạt' },
  'bright-star': { title: 'Ngôi sao sáng', condition: 'Đạt 3 sao ở một chặng' },
  perfect: { title: 'Hoàn hảo', condition: 'Trả lời đúng tất cả các câu trong một lượt' },
  halfway: { title: 'Nửa chặng đường', condition: 'Hoàn thành 6 chặng' },
  'star-hunter': { title: 'Thợ săn sao', condition: 'Có tổng cộng 20 sao' },
  bookworm: { title: 'Mọt sách Toán học', condition: 'Đánh dấu "đã ôn" 10 bài trong Ôn luyện' },
  'all-rounder': { title: 'Nhà thám hiểm toàn năng', condition: 'Hoàn thành cả 11 chặng' },
};

export const BADGES: readonly BadgeInfo[] = [
  ...STAGES.map((stage) => ({
    id: `stage-${stage.id}` as StageBadgeId,
    title: stage.badgeTitle,
    condition: `Hoàn thành Chặng ${stage.id}: ${stage.displayName}`,
  })),
  ...GENERAL_BADGE_IDS.map((id) => ({ id, ...GENERAL_BADGES[id] })),
];

export function getBadge(id: string): BadgeInfo | undefined {
  return BADGES.find((badge) => badge.id === id);
}

export interface BadgeContext {
  /** Tiến độ mọi chặng sau khi đã cập nhật lượt vừa xong. */
  stages: ReadonlyArray<{ stageId: number; completed: boolean; bestStars: number; attemptCount: number }>;
  /** Lượt vừa kết thúc. */
  run: { stageId: number; correct: number; total: number; passed: boolean };
  /** Số lượt đã kết thúc mà chưa đạt ở chặng này, trước lượt vừa xong. */
  failedBeforeOnStage: number;
  /** Số bài Ôn luyện đã đánh dấu; undefined khi chưa có dữ liệu này. */
  reviewedLessons?: number;
}

/** Mọi huy hiệu học sinh đang đủ điều kiện (kể cả đã có từ trước). */
export function eligibleBadges(ctx: BadgeContext): BadgeId[] {
  const earned: BadgeId[] = [];
  const completed = ctx.stages.filter((s) => s.completed);
  for (const stage of completed) earned.push(`stage-${stage.stageId}`);

  const stars = ctx.stages.reduce((sum, s) => sum + s.bestStars, 0);
  if (ctx.stages.some((s) => s.attemptCount >= 3)) earned.push('persistent');
  if (ctx.run.passed && ctx.failedBeforeOnStage > 0) earned.push('never-give-up');
  if (ctx.stages.some((s) => s.bestStars >= 3)) earned.push('bright-star');
  if (ctx.run.total > 0 && ctx.run.correct === ctx.run.total) earned.push('perfect');
  if (completed.length >= 6) earned.push('halfway');
  if (stars >= 20) earned.push('star-hunter');
  if (ctx.reviewedLessons !== undefined && ctx.reviewedLessons >= 10) earned.push('bookworm');
  if (completed.length >= 11) earned.push('all-rounder');
  return earned;
}

export function newBadges(ctx: BadgeContext, alreadyEarned: ReadonlySet<string>): BadgeId[] {
  return eligibleBadges(ctx).filter((id) => !alreadyEarned.has(id));
}
