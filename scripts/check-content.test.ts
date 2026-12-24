import { describe, expect, it } from 'vitest';
import { EXAMPLE_EXERCISE, EXAMPLE_QUESTIONS } from '../content/examples';
import { STAGES } from '../shared/stages';
import { CONTENT_DIR, checkContent, checkGrading, checkStageData, makeWrongResponse } from './check-content';

describe('nội dung thật trong content/', () => {
  const reports = checkContent(CONTENT_DIR);
  it('mọi file nội dung có mặt đều đạt kiểm tra', () => {
    expect(reports.filter((r) => r.errors.length > 0)).toEqual([]);
  });
});

describe('makeWrongResponse', () => {
  it.each([...EXAMPLE_QUESTIONS, EXAMPLE_EXERCISE].map((q) => [q.type, q] as const))(
    '%s: sinh được câu trả lời sai và bị chấm Sai',
    (_type, q) => {
      expect(makeWrongResponse(q)).not.toBeNull();
      expect(checkGrading(q)).toEqual([]);
    },
  );
});

describe('checkStageData', () => {
  it('báo lỗi khi thiếu câu và sai cơ cấu mức độ', () => {
    const info = STAGES[0]!;
    const stage = {
      stageId: 1,
      title: info.name,
      badgeTitle: info.badgeTitle,
      intro: info.intro,
      questions: EXAMPLE_QUESTIONS.slice(0, 2),
    };
    const report = checkStageData(stage, 'stages/stage-01.json');
    expect(report.errors.some((e) => e.includes('cần 30'))).toBe(true);
    expect(report.errors.some((e) => e.includes('mức nhan_biet'))).toBe(true);
  });

  it('báo lỗi schema', () => {
    expect(checkStageData({ stageId: 1 }, 'stages/stage-01.json').errors.length).toBeGreaterThan(0);
  });
});
