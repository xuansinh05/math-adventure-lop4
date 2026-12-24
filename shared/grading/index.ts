import type { ChallengeQuestion, QuestionResponse, ReviewExercise } from '../types';
import { valuesEqual } from './normalize';

export { normalizeValue, valuesEqual } from './normalize';

type Gradable = ChallengeQuestion | ReviewExercise;
type ResponseFor<Q extends Gradable> = Extract<QuestionResponse, { type: Q['type'] }>;
type Record_ = Readonly<Record<string, unknown>>;

const isRecord = (value: unknown): value is Record_ =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Mọi khóa của đáp án đều có trong câu trả lời và khớp theo `same`. */
function everyKeyMatches<V>(answer: Readonly<Record<string, V>>, response: unknown, same: (r: unknown, a: V) => boolean) {
  if (!isRecord(response)) return false;
  return Object.entries(answer).every(([key, expected]) => same(response[key], expected));
}

const strictEqual = (r: unknown, a: unknown) => r === a;

function sameSet(response: unknown, answer: readonly string[]): boolean {
  if (!Array.isArray(response) || response.length !== answer.length) return false;
  const given = new Set(response);
  return given.size === response.length && answer.every((id) => given.has(id));
}

function sameSequence(response: unknown, answer: readonly string[]): boolean {
  return Array.isArray(response) && response.length === answer.length && answer.every((id, i) => response[i] === id);
}

function samePairs(response: unknown, answer: ReadonlyArray<{ leftId: string; rightId: string }>): boolean {
  if (!Array.isArray(response) || response.length !== answer.length) return false;
  const given = new Map<unknown, unknown>(response.map((p: { leftId?: unknown; rightId?: unknown }) => [p?.leftId, p?.rightId]));
  return given.size === answer.length && answer.every((p) => given.get(p.leftId) === p.rightId);
}

/**
 * Chấm một câu Thử thách hoặc bài tập Ôn luyện. Câu trả lời khác `type`, thiếu dữ liệu
 * hoặc sai hình dạng đều bị chấm Sai, không ném lỗi.
 */
export function gradeQuestion(question: ChallengeQuestion | ReviewExercise, response: QuestionResponse): boolean {
  if (!isRecord(response) || response.type !== question.type) return false;
  const r = response as unknown as Record_;

  switch (question.type) {
    case 'single_choice':
      return r.optionId === question.answer.optionId;
    case 'multi_choice':
      return sameSet(r.optionIds, question.answer.optionIds);
    case 'numeric':
      return everyKeyMatches(question.answer.values, r.values, valuesEqual);
    case 'true_false':
      return everyKeyMatches(question.answer.values, r.values, strictEqual);
    case 'matching':
      return samePairs(r.pairs, question.answer.pairs);
    case 'classify':
      return everyKeyMatches(question.answer.assignment, r.assignment, strictEqual);
    case 'ordering':
      return sameSequence(r.order, question.answer.order);
    case 'fix_error': {
      if (r.stepId !== question.answer.stepId) return false;
      return question.correction.mode === 'numeric'
        ? valuesEqual(r.value, question.answer.value)
        : r.value === question.answer.value;
    }
    case 'digit_cards':
      return r.value === question.answer.value || (question.answer.alsoAccept ?? []).includes(r.value as string);
    case 'compare_sign':
      return everyKeyMatches(question.answer.signs, r.signs, strictEqual);
  }
}

/** Đổi đáp án của câu hỏi thành câu trả lời đúng (dùng cho kiểm tra nội dung và để hiện đáp án). */
export function answerToResponse<Q extends Gradable>(question: Q): ResponseFor<Q> {
  if (question.type === 'digit_cards') return { type: question.type, value: question.answer.value } as ResponseFor<Q>;
  return { type: question.type, ...question.answer } as ResponseFor<Q>;
}

/** Mọi câu trả lời được chấp nhận là Đúng (đáp án chính và các đáp án thay thế). */
export function acceptedResponses<Q extends Gradable>(question: Q): ResponseFor<Q>[] {
  const main = answerToResponse(question);
  if (question.type !== 'digit_cards') return [main];
  const extra = (question.answer.alsoAccept ?? []).map((value) => ({ type: question.type, value }) as ResponseFor<Q>);
  return [main, ...extra];
}
