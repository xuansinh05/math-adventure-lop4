import { describe, expect, it } from 'vitest';
import { EXAMPLE_EXERCISE, EXAMPLE_QUESTIONS } from './examples';
import {
  ChallengeQuestionSchema,
  QUESTION_TYPES,
  QuestionResponseSchema,
  ReviewExerciseSchema,
  ReviewTopicSchema,
  StageFileSchema,
} from './schema';

const byType = (type: string) => {
  const q = EXAMPLE_QUESTIONS.find((item) => item.type === type);
  if (!q) throw new Error(`Thiếu câu mẫu cho ${type}`);
  return structuredClone(q);
};

describe('ChallengeQuestionSchema', () => {
  it('có câu mẫu hợp lệ cho đủ 10 dạng', () => {
    expect(new Set(EXAMPLE_QUESTIONS.map((q) => q.type))).toEqual(new Set(QUESTION_TYPES));
    for (const q of EXAMPLE_QUESTIONS) {
      const result = ChallengeQuestionSchema.safeParse(q);
      expect(result.success, `${q.id}: ${result.error?.message}`).toBe(true);
    }
  });

  it('từ chối điểm không khớp mức độ', () => {
    const q = { ...byType('single_choice'), points: 20 };
    expect(ChallengeQuestionSchema.safeParse(q).success).toBe(false);
  });

  it('từ chối id không khớp chặng', () => {
    const q = { ...byType('single_choice'), id: 's02-q01' };
    expect(ChallengeQuestionSchema.safeParse(q).success).toBe(false);
  });

  it('từ chối đáp án trỏ tới phương án không tồn tại', () => {
    const q = { ...byType('single_choice'), answer: { optionId: 'z' } };
    expect(ChallengeQuestionSchema.safeParse(q).success).toBe(false);
  });

  it('từ chối numeric thiếu giá trị cho một ô', () => {
    const q = { ...byType('numeric'), answer: { values: { thousands: '6000' } } };
    expect(ChallengeQuestionSchema.safeParse(q).success).toBe(false);
  });

  it('từ chối ordering thiếu thẻ và classify gán vào nhóm lạ', () => {
    expect(ChallengeQuestionSchema.safeParse({ ...byType('ordering'), answer: { order: ['a', 'b'] } }).success).toBe(false);
    expect(
      ChallengeQuestionSchema.safeParse({ ...byType('classify'), answer: { assignment: { i1: 'odd', i2: 'x' } } }).success,
    ).toBe(false);
  });

  it('từ chối digit_cards khi đáp án dùng chữ số không có thẻ', () => {
    expect(ChallengeQuestionSchema.safeParse({ ...byType('digit_cards'), answer: { value: '4421' } }).success).toBe(false);
  });

  it('từ chối câu thiếu lời giải thích', () => {
    const q = { ...byType('compare_sign'), explanation: '' };
    expect(ChallengeQuestionSchema.safeParse(q).success).toBe(false);
  });
});

describe('StageFileSchema', () => {
  const stage = { stageId: 1, title: 'Vùng đất số tự nhiên', badgeTitle: 'NHÀ KHÁM PHÁ', intro: 'Xin chào!' };

  it('nhận file chặng hợp lệ', () => {
    expect(StageFileSchema.safeParse({ ...stage, questions: EXAMPLE_QUESTIONS }).success).toBe(true);
  });

  it('từ chối id hoặc position trùng nhau', () => {
    const [first] = EXAMPLE_QUESTIONS;
    expect(StageFileSchema.safeParse({ ...stage, questions: [first, first] }).success).toBe(false);
  });
});

describe('Ôn luyện và câu trả lời', () => {
  it('nhận bài tập có hướng dẫn và chủ đề hợp lệ', () => {
    expect(ReviewExerciseSchema.safeParse(EXAMPLE_EXERCISE).success).toBe(true);
    const topic = {
      topicId: 1,
      title: 'Ôn tập và bổ sung',
      lessons: [{ lessonId: 1, title: 'Ôn tập các số đến 100 000', keyPoints: 'Số $100\\,000$', exercises: [EXAMPLE_EXERCISE] }],
    };
    expect(ReviewTopicSchema.safeParse(topic).success).toBe(true);
  });

  it('từ chối bài tập thiếu hướng dẫn', () => {
    expect(ReviewExerciseSchema.safeParse({ ...EXAMPLE_EXERCISE, guide: undefined }).success).toBe(false);
  });

  it('kiểm tra câu trả lời theo đúng dạng', () => {
    expect(QuestionResponseSchema.safeParse({ type: 'ordering', order: ['c', 'b', 'a'] }).success).toBe(true);
    expect(QuestionResponseSchema.safeParse({ type: 'compare_sign', signs: { p1: '≥' } }).success).toBe(false);
    expect(QuestionResponseSchema.safeParse({ type: 'numeric', optionId: 'a' }).success).toBe(false);
  });
});
