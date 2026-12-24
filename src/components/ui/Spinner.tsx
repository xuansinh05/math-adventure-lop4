import { cx } from './cx';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-block size-5 animate-spin rounded-pill border-[3px] border-current border-r-transparent',
        className,
      )}
    />
  );
}
