import { describe, expect, it } from 'vitest';
import { EXAMPLE_EXERCISE, EXAMPLE_QUESTIONS } from '../../content/examples';
import type { ChallengeQuestion, ChallengeQuestionOf, QuestionResponse, QuestionType } from '../types';
import { acceptedResponses, answerToResponse, gradeQuestion } from './index';

function example<T extends QuestionType>(type: T): ChallengeQuestionOf<T> {
  const q = EXAMPLE_QUESTIONS.find((item): item is ChallengeQuestionOf<T> => item.type === type);
  if (!q) throw new Error(`Thiếu câu mẫu ${type}`);
  return structuredClone(q);
}

/** Ép kiểu cho các câu trả lời thiếu dữ liệu mà schema đã chặn nhưng hàm chấm vẫn phải chịu được. */
const raw = (value: unknown) => value as QuestionResponse;

describe('gradeQuestion: mọi dạng', () => {
  it.each(EXAMPLE_QUESTIONS.map((q) => [q.type, q] as const))('%s: đáp án đúng được chấm Đúng', (_type, q) => {
    expect(gradeQuestion(q, answerToResponse(q))).toBe(true);
  });

  it.each(EXAMPLE_QUESTIONS.map((q) => [q.type, q] as const))('%s: sai type thì chấm Sai', (_type, q) => {
    const other = EXAMPLE_QUESTIONS.find((item) => item.type !== q.type) as ChallengeQuestion;
    expect(gradeQuestion(q, answerToResponse(other))).toBe(false);
  });

  it('acceptedResponses của dạng khác chỉ có đáp án chính', () => {
    const q = example('single_choice');
    expect(acceptedResponses(q)).toEqual([{ type: 'single_choice', optionId: 'a' }]);
  });

  it('chấm được bài tập Ôn luyện', () => {
    expect(gradeQuestion(EXAMPLE_EXERCISE, { type: 'numeric', values: { v: '100 000' } })).toBe(true);
    expect(gradeQuestion(EXAMPLE_EXERCISE, { type: 'numeric', values: { v: '99 999' } })).toBe(false);
  });

  it('câu trả lời rỗng hoặc không phải object thì chấm Sai', () => {
    const q = example('single_choice');
    expect(gradeQuestion(q, raw(null))).toBe(false);
    expect(gradeQuestion(q, raw(undefined))).toBe(false);
    expect(gradeQuestion(q, raw('a'))).toBe(false);
  });
});

describe('single_choice', () => {
  const q = example('single_choice');
  it('sai phương án', () => expect(gradeQuestion(q, { type: 'single_choice', optionId: 'b' })).toBe(false));
  it('thiếu optionId', () => expect(gradeQuestion(q, raw({ type: 'single_choice' }))).toBe(false));
});

describe('multi_choice', () => {
  const q = example('multi_choice');
  it('không phụ thuộc thứ tự', () => {
    expect(gradeQuestion(q, { type: 'multi_choice', optionIds: ['c', 'a'] })).toBe(true);
  });
  it('thiếu, thừa hoặc trùng phương án', () => {
    expect(gradeQuestion(q, { type: 'multi_choice', optionIds: ['a'] })).toBe(false);
    expect(gradeQuestion(q, { type: 'multi_choice', optionIds: ['a', 'b', 'c'] })).toBe(false);
    expect(gradeQuestion(q, { type: 'multi_choice', optionIds: ['a', 'b'] })).toBe(false);
    expect(gradeQuestion(q, { type: 'multi_choice', optionIds: ['a', 'a'] })).toBe(false);
  });
  it('thiếu optionIds', () => expect(gradeQuestion(q, raw({ type: 'multi_choice' }))).toBe(false));
});

describe('numeric', () => {
  const q = example('numeric');
  it('chấp nhận dấu cách và dấu chấm phân cách hàng nghìn', () => {
    expect(gradeQuestion(q, { type: 'numeric', values: { thousands: '6 000', hundreds: '200' } })).toBe(true);
    expect(gradeQuestion(q, { type: 'numeric', values: { thousands: '6.000', hundreds: '200' } })).toBe(true);
    expect(gradeQuestion(q, { type: 'numeric', values: { thousands: '6\u00a0000', hundreds: '200' } })).toBe(true);
  });
  it('một ô sai hoặc thiếu ô', () => {
    expect(gradeQuestion(q, { type: 'numeric', values: { thousands: '6000', hundreds: '20' } })).toBe(false);
    expect(gradeQuestion(q, { type: 'numeric', values: { thousands: '6000' } })).toBe(false);
  });
  it('thiếu values', () => expect(gradeQuestion(q, raw({ type: 'numeric' }))).toBe(false));
});

describe('true_false', () => {
  const q = example('true_false');
  it('sai một phát biểu hoặc thiếu phát biểu', () => {
    expect(gradeQuestion(q, { type: 'true_false', values: { s1: true, s2: true } })).toBe(false);
    expect(gradeQuestion(q, { type: 'true_false', values: { s1: true } })).toBe(false);
  });
  it('thiếu values', () => expect(gradeQuestion(q, raw({ type: 'true_false' }))).toBe(false));
});

describe('matching', () => {
  const q = example('matching');
  it('không phụ thuộc thứ tự các cặp', () => {
    const pairs = [...q.answer.pairs].reverse();
    expect(gradeQuestion(q, { type: 'matching', pairs })).toBe(true);
  });
  it('nối sai, thiếu cặp hoặc một mục trái nối hai lần', () => {
    expect(
      gradeQuestion(q, { type: 'matching', pairs: [{ leftId: 'l1', rightId: 'r1' }, { leftId: 'l2', rightId: 'r2' }] }),
    ).toBe(false);
    expect(gradeQuestion(q, { type: 'matching', pairs: [{ leftId: 'l1', rightId: 'r2' }] })).toBe(false);
    expect(
      gradeQuestion(q, {
        type: 'matching',
        pairs: [
          { leftId: 'l1', rightId: 'r2' },
          { leftId: 'l1', rightId: 'r1' },
        ],
      }),
    ).toBe(false);
  });
  it('thiếu pairs', () => expect(gradeQuestion(q, raw({ type: 'matching' }))).toBe(false));
});

describe('classify', () => {
  const q = example('classify');
  it('xếp sai nhóm hoặc thiếu thẻ', () => {
    expect(gradeQuestion(q, { type: 'classify', assignment: { i1: 'even', i2: 'even' } })).toBe(false);
    expect(gradeQuestion(q, { type: 'classify', assignment: { i1: 'odd' } })).toBe(false);
  });
  it('thiếu assignment', () => expect(gradeQuestion(q, raw({ type: 'classify' }))).toBe(false));
});

describe('ordering', () => {
  const q = example('ordering');
  it('sai thứ tự hoặc thiếu thẻ', () => {
    expect(gradeQuestion(q, { type: 'ordering', order: ['a', 'b', 'c'] })).toBe(false);
    expect(gradeQuestion(q, { type: 'ordering', order: ['c', 'b'] })).toBe(false);
  });
  it('thiếu order', () => expect(gradeQuestion(q, raw({ type: 'ordering' }))).toBe(false));
});

describe('fix_error', () => {
  const numeric = example('fix_error');
  const choice: ChallengeQuestionOf<'fix_error'> = {
    ...numeric,
    correction: {
      mode: 'choice',
      options: [
        { id: 'x', text: '700' },
        { id: 'y', text: '600' },
      ],
    },
    answer: { stepId: 'st1', value: 'x' },
  };

  it('chế độ nhập số chấp nhận dấu cách', () => {
    expect(gradeQuestion(numeric, { type: 'fix_error', stepId: 'st1', value: ' 700 ' })).toBe(true);
  });
  it('sai bước hoặc sai kết quả sửa', () => {
    expect(gradeQuestion(numeric, { type: 'fix_error', stepId: 'st2', value: '700' })).toBe(false);
    expect(gradeQuestion(numeric, { type: 'fix_error', stepId: 'st1', value: '600' })).toBe(false);
  });
  it('chế độ chọn phương án', () => {
    expect(gradeQuestion(choice, { type: 'fix_error', stepId: 'st1', value: 'x' })).toBe(true);
    expect(gradeQuestion(choice, { type: 'fix_error', stepId: 'st1', value: 'y' })).toBe(false);
  });
  it('thiếu value', () => expect(gradeQuestion(numeric, raw({ type: 'fix_error', stepId: 'st1' }))).toBe(false));
});

describe('digit_cards', () => {
  const q = example('digit_cards');
  it('số khác', () => expect(gradeQuestion(q, { type: 'digit_cards', value: '4302' })).toBe(false));
  it('chấp nhận đáp án thay thế', () => {
    const alt: ChallengeQuestionOf<'digit_cards'> = { ...q, answer: { value: '4320', alsoAccept: ['4302'] } };
    expect(gradeQuestion(alt, { type: 'digit_cards', value: '4302' })).toBe(true);
    expect(gradeQuestion(alt, { type: 'digit_cards', value: '3420' })).toBe(false);
    expect(acceptedResponses(alt)).toEqual([
      { type: 'digit_cards', value: '4320' },
      { type: 'digit_cards', value: '4302' },
    ]);
    expect(answerToResponse(alt)).toEqual({ type: 'digit_cards', value: '4320' });
    expect(acceptedResponses(q)).toEqual([{ type: 'digit_cards', value: '4320' }]);
  });
  it('thiếu value', () => expect(gradeQuestion(q, raw({ type: 'digit_cards' }))).toBe(false));
});

describe('compare_sign', () => {
  const q = example('compare_sign');
  it('sai dấu hoặc thiếu cặp', () => {
    expect(gradeQuestion(q, { type: 'compare_sign', signs: { p1: '>', p2: '=' } })).toBe(false);
    expect(gradeQuestion(q, { type: 'compare_sign', signs: { p1: '<' } })).toBe(false);
  });
  it('thiếu signs', () => expect(gradeQuestion(q, raw({ type: 'compare_sign' }))).toBe(false));
});
