/** ⌈a × n / b⌉ bằng số nguyên để tránh sai số dấu phẩy động. */
function ceilFraction(n: number, a: number, b: number): number {
  return Math.floor((a * n + b - 1) / b);
}

/** Số câu đúng cần đạt để hoàn thành chặng: ⌈2/3 × số câu của lượt⌉ (20/30). */
export function passThreshold(total: number): number {
  return ceilFraction(total, 2, 3);
}

export function isPassed(correct: number, total: number): boolean {
  return total > 0 && correct >= passThreshold(total);
}

/** Ngưỡng 1, 2, 3 sao: ⌈1/3⌉, ⌈2/3⌉, ⌈28/30⌉ số câu của lượt (10/20/28 khi có 30 câu). */
export function starThresholds(total: number): readonly [number, number, number] {
  return [ceilFraction(total, 1, 3), ceilFraction(total, 2, 3), ceilFraction(total, 28, 30)];
}

export function starsFor(correct: number, total: number): 0 | 1 | 2 | 3 {
  if (total <= 0) return 0;
  const [one, two, three] = starThresholds(total);
  if (correct >= three) return 3;
  if (correct >= two) return 2;
  if (correct >= one) return 1;
  return 0;
}

export function accuracyPercent(correct: number, total: number): number {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

/** Tổng XP = tổng điểm lượt cao nhất của từng chặng. */
export function totalXp(progress: ReadonlyArray<{ bestScore: number }>): number {
  return progress.reduce((sum, p) => sum + p.bestScore, 0);
}

export function totalStars(progress: ReadonlyArray<{ bestStars: number }>): number {
  return progress.reduce((sum, p) => sum + p.bestStars, 0);
}
