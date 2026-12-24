import { cx } from '../../../components/ui';
import type { QuestionWidgetProps } from '../types';

export function TrueFalseQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'true_false'>) {
  const values = value?.type === 'true_false' ? value.values : {};

  return (
    <ul className="flex flex-col gap-3">
      {question.statements.map((statement) => {
        const current = values[statement.id];
        return (
          <li key={statement.id} className="rounded-xl border-2 border-border bg-surface-raised p-3 shadow-card">
            <p className="mb-2 text-lg font-semibold text-ink">{statement.text}</p>
            <div className="flex gap-2" role="group" aria-label={statement.text}>
              {[true, false].map((flag) => (
                <button
                  key={String(flag)}
                  type="button"
                  data-statement-id={statement.id}
                  data-tf={flag ? 'true' : 'false'}
                  disabled={disabled}
                  aria-pressed={current === flag}
                  onClick={() => onChange({ type: 'true_false', values: { ...values, [statement.id]: flag } })}
                  className={cx(
                    'min-h-11 flex-1 rounded-lg border-2 font-display text-lg font-bold',
                    current === flag
                      ? flag
                        ? 'border-explore bg-explore text-on-explore'
                        : 'border-challenge bg-challenge text-on-challenge'
                      : 'border-border-strong bg-surface hover:bg-parchment',
                  )}
                >
                  {flag ? 'Đúng' : 'Sai'}
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
