import { Star } from 'lucide-react';
import { cx } from '../../components/ui';

export function StarRow({ stars, className, size = 'size-4' }: { stars: number; className?: string; size?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-0.5', className)} aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          strokeWidth={2.25}
          className={cx(size, n <= stars ? 'fill-reward text-reward-strong' : 'fill-surface-sunken text-border-strong')}
        />
      ))}
    </span>
  );
}
