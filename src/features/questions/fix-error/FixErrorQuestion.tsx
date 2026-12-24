import { FigureView } from '../../../figures/FigureView';
import { cx } from '../../../components/ui';
import { LETTERS, type QuestionWidgetProps } from '../types';

export function FixErrorQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'fix_error'>) {
  const stepId = value?.type === 'fix_error' ? value.stepId : '';
  const current = value?.type === 'fix_error' ? value.value : '';

  function setStep(id: string) {
    onChange({ type: 'fix_error', stepId: id, value: current });
  }

  function setValue(next: string) {
    onChange({ type: 'fix_error', stepId, value: next });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-base text-ink-muted">Chạm vào bước sai, rồi nhập hoặc chọn kết quả đúng.</p>
      <ol className="flex flex-col gap-2">
        {question.steps.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              data-step-id={step.id}
              disabled={disabled}
              aria-pressed={stepId === step.id}
              onClick={() => setStep(step.id)}
              className={cx(
                'flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left font-semibold',
                stepId === step.id ? 'border-challenge bg-challenge-soft' : 'border-border-strong bg-surface-raised',
              )}
            >
              <span className="flex size-8 items-center justify-center rounded-md bg-wood font-bold text-on-wood">{index + 1}</span>
              {step.text}
            </button>
          </li>
        ))}
      </ol>
      {question.correction.mode === 'numeric' ? (
        <label className="flex flex-col gap-1">
          <span className="font-display text-lg font-bold">{question.correction.label ?? 'Kết quả đúng'}</span>
          <input
            data-fix-value="numeric"
            inputMode="numeric"
            disabled={disabled}
            value={current}
            onChange={(event) => setValue(event.target.value)}
            className="min-h-12 rounded-lg border-2 border-border-strong bg-surface-raised px-4 text-xl font-bold"
          />
        </label>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Cách sửa đúng">
          {question.correction.options.map((option, index) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={current === option.id}
              data-option-id={option.id}
              disabled={disabled}
              onClick={() => setValue(option.id)}
              className={cx(
                'flex min-h-12 items-center gap-2 rounded-xl border-2 px-3 py-2 text-left font-semibold',
                current === option.id ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface-raised',
              )}
            >
              <span className="font-extrabold">{LETTERS[index]}.</span>
              {option.figure && <FigureView figure={option.figure} compact />}
              {option.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
