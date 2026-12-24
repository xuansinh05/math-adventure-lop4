import { describe, expect, it } from 'vitest';
import { applyRun, emptyProgress, isNewRecord, stageStatus, type ProgressSnapshot } from './progress';

const map = (...items: ProgressSnapshot[]) => new Map(items.map((p) => [p.stageId, p]));

describe('stageStatus', () => {
  it('chặng 1 luôn mở, các chặng khác khóa lúc đầu', () => {
    const empty = map();
    expect(stageStatus(1, empty)).toBe('open');
    expect(stageStatus(2, empty)).toBe('locked');
  });

  it('chặng sau mở khi chặng trước hoàn thành', () => {
    const progress = map({ ...emptyProgress(1), completed: true });
    expect(stageStatus(1, progress)).toBe('completed');
    expect(stageStatus(2, progress)).toBe('open');
    expect(stageStatus(3, progress)).toBe('locked');
  });

  it('giáo viên mở khóa thì "đang mở", chưa hoàn thành', () => {
    expect(stageStatus(5, map({ ...emptyProgress(5), unlocked: true }))).toBe('open');
  });
});

describe('applyRun', () => {
  const base = emptyProgress(1);

  it('lượt đầu tiên luôn là kỷ lục', () => {
    const run = { score: 100, correct: 9, stars: 0, timeSec: 300, passed: false };
    expect(isNewRecord(base, run)).toBe(true);
    expect(applyRun(base, run)).toMatchObject({
      bestScore: 100,
      bestCorrect: 9,
      bestStars: 0,
      bestTimeSec: 300,
      attemptCount: 1,
      completed: false,
      unlocked: true,
    });
  });

  it('làm lại với điểm thấp hơn không làm giảm thành tích', () => {
    const best = applyRun(base, { score: 500, correct: 25, stars: 2, timeSec: 400, passed: true });
    const worse = { score: 100, correct: 8, stars: 0, timeSec: 100, passed: false };
    expect(isNewRecord(best, worse)).toBe(false);
    expect(applyRun(best, worse)).toMatchObject({
      bestScore: 500,
      bestCorrect: 25,
      bestStars: 2,
      bestTimeSec: 400,
      completed: true,
      attemptCount: 2,
    });
  });

  it('bằng điểm nhưng nhanh hơn thì cập nhật thời gian', () => {
    const best = applyRun(base, { score: 500, correct: 25, stars: 2, timeSec: 400, passed: true });
    const faster = { score: 500, correct: 25, stars: 2, timeSec: 350, passed: true };
    const slower = { ...faster, timeSec: 450 };
    expect(isNewRecord(best, faster)).toBe(true);
    expect(isNewRecord(best, slower)).toBe(false);
    expect(applyRun(best, faster).bestTimeSec).toBe(350);
  });

  it('bằng điểm khi kỷ lục cũ chưa có thời gian thì cập nhật', () => {
    const teacherUnlocked = { ...base, attemptCount: 1, bestTimeSec: null };
    expect(isNewRecord(teacherUnlocked, { score: 0, correct: 0, stars: 0, timeSec: 10, passed: false })).toBe(true);
  });

  it('điểm cao hơn là kỷ lục mới', () => {
    const best = applyRun(base, { score: 100, correct: 9, stars: 0, timeSec: 100, passed: false });
    expect(isNewRecord(best, { score: 200, correct: 12, stars: 1, timeSec: 500, passed: false })).toBe(true);
  });
});
