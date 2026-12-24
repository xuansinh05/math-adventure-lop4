import type { CompareSign } from '../../../../shared/types';
import { cx } from '../../../components/ui';
import type { QuestionWidgetProps } from '../types';

const SIGNS: CompareSign[] = ['<', '>', '='];

export function CompareSignQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'compare_sign'>) {
  const signs = value?.type === 'compare_sign' ? value.signs : {};

  return (
    <ul className="flex flex-col gap-4">
      {question.pairs.map((pair) => (
        <li key={pair.id} className="flex flex-col items-center gap-3 rounded-xl border-2 border-border bg-surface-raised p-3 sm:flex-row sm:justify-center">
          <span className="font-display text-2xl font-extrabold text-ink">{pair.left}</span>
          <div className="flex gap-2" role="group" aria-label={`So sánh ${pair.left} và ${pair.right}`}>
            {SIGNS.map((sign) => (
              <button
                key={sign}
                type="button"
                data-pair-id={pair.id}
                data-sign={sign}
                disabled={disabled}
                aria-pressed={signs[pair.id] === sign}
                aria-label={sign === '<' ? 'Bé hơn' : sign === '>' ? 'Lớn hơn' : 'Bằng'}
                onClick={() => onChange({ type: 'compare_sign', signs: { ...signs, [pair.id]: sign } })}
                className={cx(
                  'flex size-12 items-center justify-center rounded-lg border-2 font-display text-2xl font-extrabold',
                  signs[pair.id] === sign ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-surface',
                )}
              >
                {sign}
              </button>
            ))}
          </div>
          <span className="font-display text-2xl font-extrabold text-ink">{pair.right}</span>
        </li>
      ))}
    </ul>
  );
}
