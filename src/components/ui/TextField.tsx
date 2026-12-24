import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from './cx';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
  /** Biểu tượng trang trí ở đầu ô nhập. */
  icon?: ReactNode;
}

export function TextField({ label, hint, error, id, icon, className, ...rest }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
        {icon && (
          <span aria-hidden="true" className="inline-flex text-primary">
            {icon}
          </span>
        )}
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          'min-h-12 rounded-lg border-2 bg-surface-raised px-4 text-lg text-ink',
          'placeholder:text-ink-muted focus:border-primary focus:outline-none focus-visible:outline-3 focus-visible:outline-focus',
          error ? 'border-danger' : 'border-border-strong',
        )}
        {...rest}
      />
      {hint && (
        <p id={hintId} className="text-base text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-base font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
