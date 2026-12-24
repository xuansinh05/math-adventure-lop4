import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { PublicQuestion } from '../../../shared/types';
import { formatCorrectAnswer } from '../questions/format-answer';

export function FeedbackPanel({
  question,
  isCorrect,
  pointsEarned,
  correctAnswer,
  explanation,
}: {
  question: PublicQuestion;
  isCorrect: boolean;
  pointsEarned: number;
  correctAnswer: unknown;
  explanation: string;
}) {
  const reduce = useReducedMotion();
  const answerText = formatCorrectAnswer(question, correctAnswer);

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      aria-live="polite"
      className={`scroll-mb-28 rounded-xl border-[3px] p-4 shadow-card ${isCorrect ? 'border-explore bg-explore-soft' : 'border-challenge bg-challenge-soft'}`}
    >
      <p className="flex items-center gap-2 font-display text-xl font-extrabold text-ink">
        {isCorrect ? <CheckCircle2 className="size-7 text-explore" aria-hidden="true" /> : <XCircle className="size-7 text-challenge" aria-hidden="true" />}
        {isCorrect ? 'Chính xác! Giỏi lắm!' : 'Chưa đúng rồi, mình cùng xem lại nhé.'}
      </p>
      {isCorrect && (
        <p className="mt-1 flex items-center gap-1 font-display text-lg font-bold text-explore-strong">
          <Sparkles className="size-5" aria-hidden="true" /> +{pointsEarned} điểm
        </p>
      )}
      {!isCorrect && answerText && (
        <p className="mt-2 text-lg text-ink">
          <span className="font-bold">Đáp án đúng: </span>
          {answerText}
        </p>
      )}
      <p className="mt-2 text-lg text-ink">{explanation}</p>
    </motion.section>
  );
}
