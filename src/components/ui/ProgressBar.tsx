import { cx } from './cx';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label: string;
  /** Hiện chữ mô tả giá trị, ví dụ "Câu 3/30". */
  valueText?: string;
  showLabel?: boolean;
  tone?: 'primary' | 'explore' | 'reward';
  className?: string;
}

const fillClass: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  primary: 'bg-primary',
  explore: 'bg-explore',
  reward: 'bg-reward',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  showLabel = false,
  tone = 'explore',
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);
  const text = valueText ?? `${percent}%`;

  return (
    <div className={cx('w-full', className)}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-base font-semibold text-ink">
          <span>{label}</span>
          <span>{text}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={text}
        className="h-4 w-full overflow-hidden rounded-pill border-2 border-border-strong bg-surface-sunken"
      >
        <div
          className={cx('h-full rounded-pill transition-[width] duration-500', fillClass[tone])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
