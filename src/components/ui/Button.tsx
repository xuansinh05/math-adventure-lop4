import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'adventure' | 'explore';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Chữ đọc cho trình đọc màn hình khi đang tải. */
  loadingLabel?: string;
  icon?: ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary shadow-button hover:bg-primary-strong active:translate-y-[3px] active:shadow-button-pressed',
  secondary:
    'bg-surface-raised text-primary-strong border-2 border-primary shadow-button hover:bg-primary-soft active:translate-y-[3px] active:shadow-button-pressed',
  ghost: 'bg-transparent text-primary-strong hover:bg-primary-soft',
  adventure:
    'bg-challenge text-on-challenge shadow-button hover:bg-challenge-strong active:translate-y-[3px] active:shadow-button-pressed',
  explore:
    'bg-explore text-on-explore shadow-button hover:bg-explore-strong active:translate-y-[3px] active:shadow-button-pressed',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-base',
  md: 'min-h-12 px-6 text-lg',
  lg: 'min-h-14 px-8 text-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel = 'Đang xử lý…',
  icon,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-display font-bold tracking-wide',
        'transition-[background-color,transform,box-shadow] duration-150 select-none',
        'disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0',
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      <span>{children}</span>
      {loading && <span className="sr-only">{loadingLabel}</span>}
    </button>
  );
}
