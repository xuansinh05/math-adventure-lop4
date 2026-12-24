import type { QuestionWidgetProps } from '../types';

export function NumericQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'numeric'>) {
  const values = value?.type === 'numeric' ? value.values : {};

  return (
    <div className="flex flex-col gap-3">
      {question.fields.map((field) => {
        const id = `num-${question.id}-${field.id}`;
        return (
          <label key={field.id} htmlFor={id} className="flex flex-col gap-1">
            {field.label && <span className="font-display text-lg font-bold text-ink">{field.label}</span>}
            <span className="flex items-center gap-2">
              {field.prefix && <span className="text-lg font-semibold">{field.prefix}</span>}
              <input
                id={id}
                data-field-id={field.id}
                inputMode="numeric"
                autoComplete="off"
                disabled={disabled}
                value={values[field.id] ?? ''}
                onChange={(event) =>
                  onChange({
                    type: 'numeric',
                    values: { ...values, [field.id]: event.target.value },
                  })
                }
                className="min-h-12 w-full rounded-lg border-2 border-border-strong bg-surface-raised px-4 text-xl font-bold text-ink"
              />
              {field.suffix && <span className="shrink-0 text-lg font-semibold">{field.suffix}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}
