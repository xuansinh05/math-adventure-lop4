import type { ChallengeQuestion, Level } from '../shared/types';
import { createApp } from './app';
import { MemoryRepository } from './repo/memory';

export const TEST_SECRET = 'test-secret-that-is-long-enough-for-hs256!';

const LEVEL_PLAN: ReadonlyArray<[Level, 10 | 20 | 30 | 50, number]> = [
  ['nhan_biet', 10, 8],
  ['thong_hieu', 20, 8],
  ['van_dung', 30, 10],
  ['van_dung_cao', 50, 4],
];

/** 30 câu chọn một đáp án theo cơ cấu 8/8/10/4; đáp án đúng luôn là "a". */
export function makeStageQuestions(stageId: number): ChallengeQuestion[] {
  const questions: ChallengeQuestion[] = [];
  let position = 1;
  for (const [level, points, count] of LEVEL_PLAN) {
    for (let i = 0; i < count; i += 1) {
      questions.push({
        id: `s${String(stageId).padStart(2, '0')}-q${String(position).padStart(2, '0')}`,
        stageId,
        level,
        points,
        position,
        type: 'single_choice',
        prompt: { text: `Câu ${position}` },
        options: [
          { id: 'a', text: 'Đúng' },
          { id: 'b', text: 'Sai' },
          { id: 'c', text: 'Sai nữa' },
        ],
        answer: { optionId: 'a' },
        explanation: `Giải thích câu ${position}`,
        explanationSource: 'draft',
        topic: 'Chủ đề thử',
      });
      position += 1;
    }
  }
  return questions;
}

export function createTestApp(questions: ChallengeQuestion[] = [...makeStageQuestions(1), ...makeStageQuestions(2)]) {
  const repo = new MemoryRepository(questions);
  const clock = { now: new Date('2026-12-25T02:00:00Z') };
  const app = createApp({
    repo,
    jwtSecret: () => TEST_SECRET,
    now: () => clock.now,
    pingDatabase: async () => true,
  });

  async function call(path: string, init: { method?: string; body?: unknown; cookie?: string } = {}) {
    const headers: Record<string, string> = {};
    if (init.body !== undefined) headers['content-type'] = 'application/json';
    if (init.cookie) headers.cookie = init.cookie;
    const res = await app.request(`http://localhost${path}`, {
      method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    const setCookie = res.headers.get('set-cookie');
    const cookie = setCookie?.split(';')[0];
    return { res, status: res.status, json: (await res.json()) as Record<string, unknown>, cookie, setCookie };
  }

  async function register(fullName = 'Nguyễn Minh Anh', className = '4/14') {
    const r = await call('/api/student/register', { body: { fullName, className } });
    if (r.status !== 201 || !r.cookie) throw new Error(`register failed ${r.status}`);
    return { cookie: r.cookie, pin: r.json.pin as string, id: (r.json.student as { id: string }).id };
  }

  return { app, repo, clock, call, register };
}
