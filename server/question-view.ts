import type { AnsweredQuestion } from '../shared/api';
import { toPublicQuestion } from '../shared/public-question';
import type { ChallengeQuestion, PublicQuestion } from '../shared/types';
import type { AttemptAnswerRecord } from './repo/types';

/** PRNG nhỏ có seed để thứ tự phương án ổn định khi học sinh tải lại cùng một lượt. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

function sameOrder(a: ReadonlyArray<{ id: string }>, ids: readonly string[]): boolean {
  return a.length === ids.length && a.every((item, i) => item.id === ids[i]);
}

/** Xáo thứ tự phương án theo seed của lượt; câu sắp xếp không bao giờ hiện sẵn đúng thứ tự. */
export function shuffleQuestion(question: ChallengeQuestion, seed: string): ChallengeQuestion {
  const random = mulberry32(hashSeed(`${seed}:${question.id}`));
  switch (question.type) {
    case 'single_choice':
    case 'multi_choice':
      return { ...question, options: shuffled(question.options, random) };
    case 'matching':
      return { ...question, right: shuffled(question.right, random) };
    case 'classify':
      return { ...question, items: shuffled(question.items, random) };
    case 'ordering': {
      let items = shuffled(question.items, random);
      if (sameOrder(items, question.answer.order)) items = [...items.slice(1), ...items.slice(0, 1)];
      return { ...question, items };
    }
    default:
      return question;
  }
}

export function toAttemptQuestion(question: ChallengeQuestion, attemptId: string): PublicQuestion {
  return toPublicQuestion(shuffleQuestion(question, attemptId));
}

export function toAnsweredQuestion(answer: AttemptAnswerRecord, question: ChallengeQuestion): AnsweredQuestion {
  return {
    questionId: answer.questionId,
    response: answer.response,
    isCorrect: answer.isCorrect,
    pointsEarned: answer.points,
    correctAnswer: question.answer,
    explanation: question.explanation,
  };
}
