import type { ChallengeQuestion, PublicQuestion } from './types';

/** Bỏ đáp án và lời giải thích để gửi câu hỏi xuống trình duyệt. */
export function toPublicQuestion(q: ChallengeQuestion): PublicQuestion {
  const { answer: _answer, explanation: _explanation, explanationSource: _source, ...rest } = q;
  return rest as PublicQuestion;
}
