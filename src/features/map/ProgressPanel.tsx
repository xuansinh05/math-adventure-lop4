import { Trophy } from 'lucide-react';
import { ProgressBar, cx } from '../../components/ui';

export function ProgressPanel({ completed, total, className }: { completed: number; total: number; className?: string }) {
  const percent = Math.round((completed / total) * 100);
  return (
    <section
      aria-labelledby="progress-title"
      className={cx(
        'flex items-center gap-3 rounded-xl border-4 border-wood-light bg-wood-strong px-4 py-2.5 text-on-wood shadow-raised',
        className,
      )}
    >
      <Trophy className="size-9 shrink-0 fill-reward text-reward-strong" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h2 id="progress-title" className="font-display text-base leading-tight font-extrabold tracking-wide">
          TIẾN ĐỘ CỦA BẠN
        </h2>
        <ProgressBar
          value={completed}
          max={total}
          label="Tiến độ hành trình"
          valueText={`${percent}%, đã hoàn thành ${completed}/${total} chặng`}
          tone="reward"
          className="mt-1 min-w-36"
        />
        <p className="mt-0.5 text-base font-bold">
          {percent}% · {completed}/{total} chặng
        </p>
      </div>
    </section>
  );
}
