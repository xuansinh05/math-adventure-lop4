import { LogOut, Star, Zap } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { MeResponse } from '../../shared/api';
import { useLogout } from '../features/auth/use-student-auth';

export function TopBar({ me }: { me: MeResponse }) {
  const logout = useLogout();
  const navigate = useNavigate();
  const { student } = me;

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b-2 border-border bg-surface-raised/95 px-3 py-2 shadow-card backdrop-blur sm:px-5">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <img
          src={`/assets/characters/avatar-${student.avatar}.webp`}
          alt=""
          width={48}
          height={48}
          className="size-11 shrink-0 rounded-pill border-[3px] border-reward bg-reward-soft object-cover sm:size-12"
        />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-display text-base font-bold text-ink sm:text-lg">{student.fullName}</p>
          <p className="text-sm font-semibold text-ink-muted sm:text-base">Lớp {student.className}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <p
          className="flex min-h-10 items-center gap-1 rounded-pill border-2 border-primary bg-primary-soft px-2.5 font-display font-bold text-primary-strong sm:px-3"
          aria-label={`${me.xp} điểm kinh nghiệm`}
        >
          <Zap className="size-4 fill-current sm:size-5" aria-hidden="true" />
          <span aria-hidden="true">
            {me.xp.toLocaleString('vi-VN')}
            <span className="hidden sm:inline"> XP</span>
          </span>
        </p>
        <p
          className="flex min-h-10 items-center gap-1 rounded-pill border-2 border-reward-strong bg-reward-soft px-2.5 font-display font-bold text-ink sm:px-3"
          aria-label={`${me.stars} sao`}
        >
          <Star className="size-4 fill-reward text-reward-strong sm:size-5" aria-hidden="true" />
          <span aria-hidden="true">{me.stars}</span>
        </p>
        <button
          type="button"
          onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/', { replace: true }) })}
          disabled={logout.isPending}
          className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 font-semibold text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:opacity-60"
        >
          <LogOut className="size-5" aria-hidden="true" />
          <span className="sr-only lg:not-sr-only">Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}
