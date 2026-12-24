import type { z } from 'zod';
import type {
  ChallengeQuestionSchema,
  CompareSignSchema,
  FigureSchema,
  LevelSchema,
  PromptSchema,
  QuestionResponseSchema,
  QuestionTypeSchema,
  ReviewExerciseSchema,
  ReviewIndexSchema,
  ReviewLessonSchema,
  ReviewTopicSchema,
  StageFileSchema,
} from '../content/schema';

export type Level = z.infer<typeof LevelSchema>;
export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type Figure = z.infer<typeof FigureSchema>;
export type Prompt = z.infer<typeof PromptSchema>;
export type CompareSign = z.infer<typeof CompareSignSchema>;

/** Câu Thử thách đầy đủ, có đáp án. Chỉ dùng ở máy chủ và script nội dung. */
export type ChallengeQuestion = z.infer<typeof ChallengeQuestionSchema>;
export type ChallengeQuestionOf<T extends QuestionType> = Extract<ChallengeQuestion, { type: T }>;

export type SingleChoiceQuestion = ChallengeQuestionOf<'single_choice'>;
export type MultiChoiceQuestion = ChallengeQuestionOf<'multi_choice'>;
export type NumericQuestion = ChallengeQuestionOf<'numeric'>;
export type TrueFalseQuestion = ChallengeQuestionOf<'true_false'>;
export type MatchingQuestion = ChallengeQuestionOf<'matching'>;
export type ClassifyQuestion = ChallengeQuestionOf<'classify'>;
export type OrderingQuestion = ChallengeQuestionOf<'ordering'>;
export type FixErrorQuestion = ChallengeQuestionOf<'fix_error'>;
export type DigitCardsQuestion = ChallengeQuestionOf<'digit_cards'>;
export type CompareSignQuestion = ChallengeQuestionOf<'compare_sign'>;

/** Đáp án của từng dạng; cùng hình dạng với câu trả lời học sinh gửi lên (trừ trường `type`). */
export type AnswerOf<T extends QuestionType> = ChallengeQuestionOf<T>['answer'];

/** Câu trả lời học sinh gửi lên. */
export type QuestionResponse = z.infer<typeof QuestionResponseSchema>;
export type ResponseOf<T extends QuestionType> = Extract<QuestionResponse, { type: T }>;

export type SingleChoiceResponse = ResponseOf<'single_choice'>;
export type MultiChoiceResponse = ResponseOf<'multi_choice'>;
export type NumericResponse = ResponseOf<'numeric'>;
export type TrueFalseResponse = ResponseOf<'true_false'>;
export type MatchingResponse = ResponseOf<'matching'>;
export type ClassifyResponse = ResponseOf<'classify'>;
export type OrderingResponse = ResponseOf<'ordering'>;
export type FixErrorResponse = ResponseOf<'fix_error'>;
export type DigitCardsResponse = ResponseOf<'digit_cards'>;
export type CompareSignResponse = ResponseOf<'compare_sign'>;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Các trường không bao giờ được gửi xuống trình duyệt trước khi học sinh nộp câu. */
export const PRIVATE_QUESTION_FIELDS = ['answer', 'explanation', 'explanationSource'] as const;
export type PrivateQuestionField = (typeof PRIVATE_QUESTION_FIELDS)[number];

/** Câu Thử thách an toàn để gửi xuống trình duyệt. */
export type PublicQuestion = DistributiveOmit<ChallengeQuestion, PrivateQuestionField>;
export type PublicQuestionOf<T extends QuestionType> = Extract<PublicQuestion, { type: T }>;

/** Bài tập Ôn luyện (có đáp án và hướng dẫn, chấm ở trình duyệt). */
export type ReviewExercise = z.infer<typeof ReviewExerciseSchema>;
export type ReviewExerciseOf<T extends QuestionType> = Extract<ReviewExercise, { type: T }>;
export type ReviewLesson = z.infer<typeof ReviewLessonSchema>;
export type ReviewTopic = z.infer<typeof ReviewTopicSchema>;
export type ReviewIndex = z.infer<typeof ReviewIndexSchema>;
export type ReviewIndexEntry = ReviewIndex['topics'][number];

export type StageFile = z.infer<typeof StageFileSchema>;
