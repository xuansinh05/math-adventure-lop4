import { Map, Medal, Star, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { getStage } from '../../../shared/stages';
import { ProgressBar } from '../../components/ui';
import { useMe } from '../auth/use-student-auth';

export function HomePage() {
  const { data: me } = useMe();
  if (!me) return null;
  const current = me.currentStageId ? getStage(me.currentStageId) : undefined;
  const stats = [
    { label: 'Tổng XP', value: me.xp.toLocaleString('vi-VN'), icon: Zap, tone: 'bg-primary' },
    { label: 'Tổng sao', value: `${me.stars}/33`, icon: Star, tone: 'bg-reward-strong' },
    { label: 'Chặng hoàn thành', value: `${me.completedCount}/11`, icon: Map, tone: 'bg-explore' },
    { label: 'Huy hiệu', value: String(me.badges.length), icon: Medal, tone: 'bg-challenge' },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 sm:p-6">
      <section className="flex flex-col items-center gap-4 overflow-hidden rounded-xl border-4 border-wood-light bg-parchment p-5 shadow-raised sm:flex-row sm:p-6">
        <img src="/assets/characters/encourage.webp" alt="" className="w-40 shrink-0 sm:w-48" />
        <div className="flex flex-col gap-3 text-center sm:text-left">
          <h1 className="font-display text-[clamp(1.5rem,4vw,2.25rem)] leading-tight font-extrabold text-wood-ink">
            Xin chào, {me.student.fullName}!
          </h1>
          <p className="text-lg text-ink">
            {current
              ? `Chặng ${current.id}: ${current.displayName} đang chờ em khám phá.`
              : 'Em đã đi hết các chặng đang mở. Thật tuyệt vời!'}
          </p>
          <ProgressBar
            value={me.completedCount}
            max={11}
            label="Tiến độ hành trình"
            valueText={`${me.completedCount}/11 chặng`}
            showLabel
            tone="explore"
          />
          <Link
            to={current ? `/chang/${current.id}` : '/ban-do'}
            className="inline-flex min-h-14 items-center justify-center self-center rounded-pill bg-challenge px-8 font-display text-xl font-bold text-on-challenge shadow-button hover:bg-challenge-strong active:translate-y-[3px] sm:self-start"
          >
            TIẾP TỤC HÀNH TRÌNH
          </Link>
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <li key={label} className="flex items-center gap-3 rounded-xl border-2 border-border bg-surface-raised p-4 shadow-card">
            <span aria-hidden="true" className={`flex size-12 shrink-0 items-center justify-center rounded-pill text-on-primary ${tone}`}>
              <Icon className="size-6" strokeWidth={2.5} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-2xl font-extrabold text-ink">{value}</span>
              <span className="text-base font-semibold text-ink-muted">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
