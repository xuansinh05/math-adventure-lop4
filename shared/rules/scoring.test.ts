import { describe, expect, it } from 'vitest';
import {
  accuracyPercent,
  isPassed,
  passThreshold,
  starThresholds,
  starsFor,
  totalStars,
  totalXp,
} from './scoring';

describe('ngưỡng đạt', () => {
  it('là ⌈2/3⌉ số câu của lượt', () => {
    expect(passThreshold(30)).toBe(20);
    expect(passThreshold(29)).toBe(20);
    expect(passThreshold(28)).toBe(19);
    expect(passThreshold(27)).toBe(18);
    expect(passThreshold(1)).toBe(1);
  });

  it.each([
    [19, 30, false],
    [20, 30, true],
    [30, 30, true],
    [0, 0, false],
  ])('%i/%i câu đúng → đạt = %s', (correct, total, expected) => {
    expect(isPassed(correct, total)).toBe(expected);
  });
});

describe('sao', () => {
  it('ngưỡng 10/20/28 khi có 30 câu, quy đổi khi ẩn câu', () => {
    expect(starThresholds(30)).toEqual([10, 20, 28]);
    expect(starThresholds(27)).toEqual([9, 18, 26]);
    expect(starThresholds(29)).toEqual([10, 20, 28]);
  });

  it.each([
    [0, 0],
    [9, 0],
    [10, 1],
    [19, 1],
    [20, 2],
    [27, 2],
    [28, 3],
    [30, 3],
  ])('%i/30 câu đúng → %i sao', (correct, stars) => {
    expect(starsFor(correct, 30)).toBe(stars);
  });

  it('lượt không có câu nào thì 0 sao', () => {
    expect(starsFor(0, 0)).toBe(0);
  });
});

describe('tổng hợp', () => {
  it('XP là tổng điểm lượt cao nhất mỗi chặng, sao là tổng sao tốt nhất', () => {
    const progress = [
      { bestScore: 740, bestStars: 3 },
      { bestScore: 300, bestStars: 1 },
    ];
    expect(totalXp(progress)).toBe(1040);
    expect(totalStars(progress)).toBe(4);
    expect(totalXp([])).toBe(0);
  });

  it('tỷ lệ chính xác làm tròn, 0 khi không có câu', () => {
    expect(accuracyPercent(20, 30)).toBe(67);
    expect(accuracyPercent(0, 0)).toBe(0);
  });
});
