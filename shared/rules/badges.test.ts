import { describe, expect, it } from 'vitest';
import { BADGES, eligibleBadges, getBadge, newBadges, type BadgeContext } from './badges';

function stage(stageId: number, over: Partial<BadgeContext['stages'][number]> = {}) {
  return { stageId, completed: false, bestStars: 0, attemptCount: 1, ...over };
}

const baseRun = { stageId: 1, correct: 12, total: 30, passed: false };

describe('danh sách huy hiệu', () => {
  it('có 11 danh hiệu chặng và 8 huy hiệu chung', () => {
    expect(BADGES).toHaveLength(19);
    expect(getBadge('stage-1')?.title).toBe('NHÀ KHÁM PHÁ VÙNG ĐẤT SỐ TỰ NHIÊN');
    expect(getBadge('perfect')?.title).toBe('Hoàn hảo');
    expect(getBadge('khong-co')).toBeUndefined();
  });
});

describe('eligibleBadges', () => {
  it('chưa đạt gì thì không có huy hiệu', () => {
    expect(eligibleBadges({ stages: [stage(1)], run: baseRun, failedBeforeOnStage: 0 })).toEqual([]);
  });

  it('hoàn thành chặng thì nhận danh hiệu chặng', () => {
    const ctx = { stages: [stage(1, { completed: true, bestStars: 2 })], run: { ...baseRun, correct: 20, passed: true }, failedBeforeOnStage: 0 };
    expect(eligibleBadges(ctx)).toEqual(['stage-1']);
  });

  it('làm 3 lượt ở một chặng → Nhà thám hiểm kiên trì', () => {
    expect(eligibleBadges({ stages: [stage(1, { attemptCount: 3 })], run: baseRun, failedBeforeOnStage: 2 })).toEqual([
      'persistent',
    ]);
  });

  it('đạt sau một lượt chưa đạt → Không bỏ cuộc; chưa đạt thì không', () => {
    const passed = { ...baseRun, correct: 20, passed: true };
    const stages = [stage(1, { completed: true, attemptCount: 2, bestStars: 2 })];
    expect(eligibleBadges({ stages, run: passed, failedBeforeOnStage: 1 })).toContain('never-give-up');
    expect(eligibleBadges({ stages, run: passed, failedBeforeOnStage: 0 })).not.toContain('never-give-up');
    expect(eligibleBadges({ stages, run: baseRun, failedBeforeOnStage: 1 })).not.toContain('never-give-up');
  });

  it('30/30 → Hoàn hảo và Ngôi sao sáng', () => {
    const ctx = {
      stages: [stage(1, { completed: true, bestStars: 3 })],
      run: { ...baseRun, correct: 30, passed: true },
      failedBeforeOnStage: 0,
    };
    expect(eligibleBadges(ctx)).toEqual(['stage-1', 'bright-star', 'perfect']);
  });

  it('lượt rỗng không tính Hoàn hảo', () => {
    expect(eligibleBadges({ stages: [], run: { ...baseRun, correct: 0, total: 0 }, failedBeforeOnStage: 0 })).toEqual([]);
  });

  it('6 chặng → Nửa chặng đường; 11 chặng và 20 sao → Toàn năng, Thợ săn sao', () => {
    const six = Array.from({ length: 6 }, (_, i) => stage(i + 1, { completed: true, bestStars: 1 }));
    expect(eligibleBadges({ stages: six, run: baseRun, failedBeforeOnStage: 0 })).toContain('halfway');
    const all = Array.from({ length: 11 }, (_, i) => stage(i + 1, { completed: true, bestStars: 2 }));
    const earned = eligibleBadges({ stages: all, run: baseRun, failedBeforeOnStage: 0 });
    expect(earned).toEqual(expect.arrayContaining(['halfway', 'star-hunter', 'all-rounder']));
    expect(earned.filter((id) => id.startsWith('stage-'))).toHaveLength(11);
  });

  it('Mọt sách chỉ xét khi có số bài đã ôn', () => {
    const ctx = { stages: [stage(1)], run: baseRun, failedBeforeOnStage: 0 };
    expect(eligibleBadges(ctx)).not.toContain('bookworm');
    expect(eligibleBadges({ ...ctx, reviewedLessons: 9 })).not.toContain('bookworm');
    expect(eligibleBadges({ ...ctx, reviewedLessons: 10 })).toContain('bookworm');
  });
});

describe('newBadges', () => {
  it('bỏ các huy hiệu đã có', () => {
    const ctx = {
      stages: [stage(1, { completed: true, bestStars: 3 })],
      run: { ...baseRun, correct: 30, passed: true },
      failedBeforeOnStage: 0,
    };
    expect(newBadges(ctx, new Set(['stage-1']))).toEqual(['bright-star', 'perfect']);
  });
});
