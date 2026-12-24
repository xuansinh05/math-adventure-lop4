import type { PublicQuestionOf, QuestionResponse } from '../../../../shared/types';
import { FigureView } from '../../../figures/FigureView';
import { cx } from '../../../components/ui';
import { LETTERS, type QuestionFeedback } from '../types';

export function ChoiceQuestion({
  question,
  value,
  disabled,
  feedback,
  onChange,
}: {
  question: PublicQuestionOf<'single_choice'> | PublicQuestionOf<'multi_choice'>;
  value: QuestionResponse | null;
  disabled?: boolean;
  feedback?: QuestionFeedback | null;
  onChange: (value: QuestionResponse) => void;
}) {
  const selected = new Set<string>();
  if (value?.type === 'single_choice') selected.add(value.optionId);
  if (value?.type === 'multi_choice') value.optionIds.forEach((id) => selected.add(id));

  const correctIds = new Set<string>();
  if (feedback && typeof feedback.correctAnswer === 'object' && feedback.correctAnswer) {
    const answer = feedback.correctAnswer as { optionId?: string; optionIds?: string[] };
    if (answer.optionId) correctIds.add(answer.optionId);
    answer.optionIds?.forEach((id) => correctIds.add(id));
  }

  function toggle(optionId: string) {
    if (disabled) return;
    if (question.type === 'single_choice') {
      onChange({ type: 'single_choice', optionId });
      return;
    }
    const next = new Set(selected);
    if (next.has(optionId)) next.delete(optionId);
    else next.add(optionId);
    onChange({ type: 'multi_choice', optionIds: [...next] });
  }

  return (
    <div
      role={question.type === 'single_choice' ? 'radiogroup' : 'group'}
      aria-label={question.type === 'single_choice' ? 'Chọn một đáp án' : 'Chọn tất cả đáp án đúng'}
      className="grid gap-2 sm:grid-cols-2"
    >
      {question.options.map((option, index) => {
        const isOn = selected.has(option.id);
        const isCorrect = feedback ? correctIds.has(option.id) : false;
        const isWrongPick = Boolean(feedback && isOn && !isCorrect);
        return (
          <button
            key={option.id}
            type="button"
            role={question.type === 'single_choice' ? 'radio' : 'checkbox'}
            aria-checked={isOn}
            data-option-id={option.id}
            disabled={disabled}
            onClick={() => toggle(option.id)}
            className={cx(
              'flex min-h-14 items-start gap-3 rounded-xl border-[3px] px-3 py-3 text-left shadow-card transition-colors',
              isOn ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface-raised hover:bg-parchment',
              isCorrect && 'border-explore bg-explore-soft',
              isWrongPick && 'border-danger bg-danger-soft',
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-wood text-lg font-extrabold text-on-wood">
              {LETTERS[index]}
            </span>
            <span className="min-w-0 flex-1">
              {option.figure && <FigureView figure={option.figure} compact />}
              <span className="block text-lg font-semibold text-ink">{option.text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
