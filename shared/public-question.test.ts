import { describe, expect, it } from 'vitest';
import { EXAMPLE_QUESTIONS } from '../content/examples';
import { toPublicQuestion } from './public-question';
import { PRIVATE_QUESTION_FIELDS } from './types';

function collectKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((item) => collectKeys(item, keys));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      collectKeys(child, keys);
    }
  }
  return keys;
}

describe('toPublicQuestion', () => {
  it.each(EXAMPLE_QUESTIONS.map((q) => [q.type, q] as const))(
    '%s: JSON gửi xuống không còn đáp án và lời giải thích',
    (_type, question) => {
      const json = JSON.stringify(toPublicQuestion(question));
      const keys = collectKeys(JSON.parse(json));
      for (const field of PRIVATE_QUESTION_FIELDS) expect(keys.has(field)).toBe(false);
      expect(json).not.toContain(question.explanation);
    },
  );

  it('giữ nguyên phần công khai và không sửa câu gốc', () => {
    const original = EXAMPLE_QUESTIONS[0];
    if (!original) throw new Error('Thiếu câu mẫu');
    const snapshot = structuredClone(original);
    const pub = toPublicQuestion(original);
    expect(pub).toMatchObject({ id: original.id, type: original.type, prompt: original.prompt, points: original.points });
    expect(original).toEqual(snapshot);
  });
});
