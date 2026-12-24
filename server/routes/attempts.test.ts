import { describe, expect, it } from 'vitest';
import type { FinishAttemptResponse, MeResponse, StartAttemptResponse } from '../../shared/api';
import { createTestApp } from '../test-helpers';

type TestApp = ReturnType<typeof createTestApp>;

function collectKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => collectKeys(v, keys));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      keys.add(k);
      collectKeys(v, keys);
    }
  }
  return keys;
}

async function start(t: TestApp, cookie: string, stageId = 1, restart?: boolean) {
  const r = await t.call(`/api/stages/${stageId}/attempts`, { body: restart ? { restart } : {}, cookie });
  return { ...r, data: r.json as unknown as StartAttemptResponse };
}

/** Nộp `correct` câu đúng đầu tiên, các câu còn lại sai. */
async function answerAll(t: TestApp, cookie: string, attempt: StartAttemptResponse, correct: number) {
  for (const [i, q] of attempt.questions.entries()) {
    const optionId = i < correct ? 'a' : 'b';
    const r = await t.call(`/api/attempts/${attempt.attempt.id}/answers`, {
      body: { questionId: q.id, response: { type: 'single_choice', optionId } },
      cookie,
    });
    expect(r.status).toBe(200);
  }
}

async function play(t: TestApp, cookie: string, stageId: number, correct: number) {
  const { data } = await start(t, cookie, stageId);
  await answerAll(t, cookie, data, correct);
  const r = await t.call(`/api/attempts/${data.attempt.id}/finish`, { body: {}, cookie });
  expect(r.status).toBe(200);
  return r.json as unknown as FinishAttemptResponse;
}

async function me(t: TestApp, cookie: string) {
  return (await t.call('/api/me', { cookie })).json as unknown as MeResponse;
}

describe('bắt đầu lượt', () => {
  it('trả 30 câu theo thứ tự mức độ, không có đáp án hay lời giải thích ở bất kỳ đâu', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const r = await start(t, cookie);
    expect(r.status).toBe(201);
    expect(r.data.questions).toHaveLength(30);
    expect(r.data.questions.map((q) => q.position)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(r.data.attempt).toMatchObject({ stageId: 1, totalCount: 30, passThreshold: 20 });
    const keys = collectKeys(r.json);
    for (const forbidden of ['answer', 'explanation', 'explanationSource', 'correctAnswer', 'optionId']) {
      expect(keys.has(forbidden)).toBe(false);
    }
  });

  it('xáo phương án ổn định theo lượt', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const first = await start(t, cookie);
    const again = await start(t, cookie);
    expect(again.data.resumed).toBe(true);
    expect(again.data.questions).toEqual(first.data.questions);
    const orders = new Set(first.data.questions.map((q) => (q.type === 'single_choice' ? q.options.map((o) => o.id).join('') : '')));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('làm tiếp trả lại các câu đã nộp kèm kết quả; restart bỏ lượt cũ', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const first = await start(t, cookie);
    const q = first.data.questions[0];
    await t.call(`/api/attempts/${first.data.attempt.id}/answers`, {
      body: { questionId: q?.id, response: { type: 'single_choice', optionId: 'a' } },
      cookie,
    });
    const resumed = await start(t, cookie);
    expect(resumed.data.attempt.id).toBe(first.data.attempt.id);
    expect(resumed.data.answers).toEqual([
      expect.objectContaining({ questionId: q?.id, isCorrect: true, pointsEarned: 10, correctAnswer: { optionId: 'a' } }),
    ]);
    expect(resumed.data.score).toBe(10);

    const detail = await t.call('/api/stages/1', { cookie });
    expect(detail.json.inProgress).toMatchObject({ attemptId: first.data.attempt.id, answeredCount: 1, totalCount: 30 });

    const restarted = await start(t, cookie, 1, true);
    expect(restarted.data.attempt.id).not.toBe(first.data.attempt.id);
    expect(restarted.data.answers).toEqual([]);
    expect(t.repo.attempts.get(first.data.attempt.id)?.status).toBe('abandoned');
  });

  it('chặng chưa mở khóa bị chặn; chặng không có câu hỏi báo đang chuẩn bị', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const locked = await start(t, cookie, 2);
    expect(locked.status).toBe(403);
    expect(locked.json).toEqual({ error: 'Em cần hoàn thành Chặng 1 để mở khóa chặng này nhé.', code: 'STAGE_LOCKED' });
    expect((await t.call('/api/stages/2', { cookie })).status).toBe(403);
    expect((await t.call('/api/stages/12', { cookie })).status).toBe(404);

    await t.repo.saveProgress(t.repo.students.keys().next().value as string, {
      stageId: 5, unlocked: true, completed: false, bestScore: 0, bestCorrect: 0, bestStars: 0, bestTimeSec: null, attemptCount: 0,
    });
    const empty = await start(t, cookie, 5);
    expect(empty.status).toBe(409);
    expect(empty.json.code).toBe('STAGE_UNAVAILABLE');
  });

  it('câu bị ẩn không có trong lượt mới và ngưỡng đạt tính lại', async () => {
    const t = createTestApp();
    const hidden = t.repo.questions.get('s01-q05');
    if (hidden) hidden.isHidden = true;
    const { cookie } = await t.register();
    const r = await start(t, cookie);
    expect(r.data.questions.map((q) => q.id)).not.toContain('s01-q05');
    expect(r.data.attempt).toMatchObject({ totalCount: 29, passThreshold: 20 });
  });
});

describe('nộp câu', () => {
  it('chấm ở máy chủ, trả đáp án đúng và lời giải thích; không nộp lại được', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const { data } = await start(t, cookie);
    const q = data.questions[0];
    const url = `/api/attempts/${data.attempt.id}/answers`;
    const wrong = await t.call(url, { body: { questionId: q?.id, response: { type: 'single_choice', optionId: 'b' } }, cookie });
    expect(wrong.json).toMatchObject({
      isCorrect: false,
      correctAnswer: { optionId: 'a' },
      explanation: 'Giải thích câu 1',
      pointsEarned: 0,
      answeredCount: 1,
      totalCount: 30,
    });
    const again = await t.call(url, { body: { questionId: q?.id, response: { type: 'single_choice', optionId: 'a' } }, cookie });
    expect(again.status).toBe(409);
    expect(again.json.code).toBe('ALREADY_ANSWERED');
  });

  it('từ chối câu không thuộc lượt, sai dạng, và lượt của học sinh khác', async () => {
    const t = createTestApp();
    const owner = await t.register('Chủ Lượt', '4/1');
    const other = await t.register('Bạn Khác', '4/1');
    const { data } = await start(t, owner.cookie);
    const url = `/api/attempts/${data.attempt.id}/answers`;
    const body = { questionId: data.questions[0]?.id, response: { type: 'single_choice', optionId: 'a' } };

    expect((await t.call(url, { body, cookie: other.cookie })).status).toBe(404);
    expect((await t.call(url, { body })).status).toBe(401);
    const foreign = await t.call(url, { body: { ...body, questionId: 's02-q01' }, cookie: owner.cookie });
    expect(foreign.json.code).toBe('QUESTION_NOT_IN_ATTEMPT');
    const wrongType = await t.call(url, {
      body: { ...body, response: { type: 'numeric', values: { x: '1' } } },
      cookie: owner.cookie,
    });
    expect(wrongType.json.code).toBe('WRONG_RESPONSE_TYPE');
    expect((await t.call('/api/attempts/khong-phai-uuid/answers', { body, cookie: owner.cookie })).status).toBe(404);
    const forged = await t.call(url, { body: { ...body, points: 999, isCorrect: true }, cookie: owner.cookie });
    expect(forged.status).toBe(200);
    expect(forged.json.pointsEarned).toBe(10);
  });
});

describe('kết thúc lượt', () => {
  it('từ chối khi còn câu chưa nộp và khi lượt thuộc người khác', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const other = await t.register('Bạn Khác', '4/1');
    const { data } = await start(t, cookie);
    const r = await t.call(`/api/attempts/${data.attempt.id}/finish`, { body: {}, cookie });
    expect(r.status).toBe(409);
    expect(r.json).toEqual({ error: 'Em còn 30 câu chưa trả lời.', code: 'INCOMPLETE' });
    expect((await t.call(`/api/attempts/${data.attempt.id}/finish`, { body: {}, cookie: other.cookie })).status).toBe(404);
  });

  it('20/30 → 2 sao, đạt, mở Chặng 2, nhận danh hiệu; không kết thúc lại được', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const { data } = await start(t, cookie);
    await answerAll(t, cookie, data, 20);
    t.clock.now = new Date(t.clock.now.getTime() + 600_000);
    const r = await t.call(`/api/attempts/${data.attempt.id}/finish`, { body: {}, cookie });
    const result = r.json as unknown as FinishAttemptResponse;
    expect(result).toMatchObject({
      correct: 20,
      wrong: 10,
      total: 30,
      accuracy: 67,
      durationSec: 600,
      stars: 2,
      passed: true,
      passThreshold: 20,
      unlockedStageId: 2,
      isNewRecord: true,
      newBadges: ['stage-1'],
    });
    expect(result.score).toBe(result.xpGained);
    const again = await t.call(`/api/attempts/${data.attempt.id}/finish`, { body: {}, cookie });
    expect(again.status).toBe(409);
    const answerAfter = await t.call(`/api/attempts/${data.attempt.id}/answers`, {
      body: { questionId: data.questions[0]?.id, response: { type: 'single_choice', optionId: 'a' } },
      cookie,
    });
    expect(answerAfter.status).toBe(409);

    const profile = await me(t, cookie);
    expect(profile.stages[0]).toMatchObject({ status: 'completed', stars: 2, bestCorrect: 20 });
    expect(profile.stages[1]).toMatchObject({ status: 'open', available: true });
    expect(profile.stages[2]).toMatchObject({ status: 'locked', available: false });
    expect(profile).toMatchObject({ xp: result.score, stars: 2, completedCount: 1, currentStageId: 2 });
    expect(profile.badges.map((b) => b.id)).toEqual(['stage-1']);
  });

  it.each([
    [9, 0, false],
    [10, 1, false],
    [19, 1, false],
    [28, 3, true],
  ])('%i/30 câu đúng → %i sao, đạt = %s', async (correct, stars, passed) => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const result = await play(t, cookie, 1, correct);
    expect(result).toMatchObject({ stars, passed, unlockedStageId: passed ? 2 : null });
    const profile = await me(t, cookie);
    expect(profile.stages[1]?.status).toBe(passed ? 'open' : 'locked');
  });

  it('làm lại điểm thấp không giảm XP, sao, kỷ lục; xpGained chỉ tính phần tăng', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    const best = await play(t, cookie, 1, 25);
    const worse = await play(t, cookie, 1, 5);
    expect(worse).toMatchObject({ xpGained: 0, isNewRecord: false, stars: 0, totalXp: best.score });
    expect(worse.best).toMatchObject({ score: best.score, correct: 25, stars: 2 });
    const better = await play(t, cookie, 1, 30);
    expect(better.xpGained).toBe(better.score - best.score);
    expect(better.newBadges).toEqual(expect.arrayContaining(['persistent', 'bright-star', 'perfect']));
    const profile = await me(t, cookie);
    expect(profile).toMatchObject({ xp: 740, stars: 3 });
    expect(profile.stages[0]).toMatchObject({ stars: 3, attemptCount: 3 });
  });

  it('đạt sau một lượt chưa đạt → Không bỏ cuộc', async () => {
    const t = createTestApp();
    const { cookie } = await t.register();
    await play(t, cookie, 1, 3);
    const result = await play(t, cookie, 1, 21);
    expect(result.newBadges).toEqual(expect.arrayContaining(['stage-1', 'never-give-up']));
  });
});
