import { NavLink } from 'react-router';
import { cx } from '../components/ui';
import { NAV_ITEMS } from './nav-items';

/** Thanh điều hướng 5 mục: cột trái trên máy tính, thanh dưới đáy khi màn hình ≤ 768px. */
export function SideNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className={cx(
        'fixed inset-x-0 bottom-0 z-40 border-t-4 border-wood-light bg-wood-strong pb-[env(safe-area-inset-bottom)]',
        'min-[769px]:sticky min-[769px]:top-0 min-[769px]:h-dvh min-[769px]:border-t-0 min-[769px]:border-r-4 min-[769px]:pb-0',
      )}
    >
      <div className="hidden px-4 pt-5 pb-6 text-center min-[769px]:block">
        <p className="font-display leading-[0.85] font-extrabold" aria-hidden="true">
          <span className="text-logo block text-4xl">Math</span>
          <span className="text-logo block text-[1.7rem]">Adventure</span>
        </p>
      </div>
      <ul className="grid grid-cols-5 gap-1 px-1 py-1.5 min-[769px]:flex min-[769px]:flex-col min-[769px]:gap-3 min-[769px]:px-3">
        {NAV_ITEMS.map(({ to, label, shortLabel, icon: Icon, tone }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                cx(
                  'group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-center transition-[transform,background-color] duration-150',
                  'min-[769px]:min-h-14 min-[769px]:flex-row min-[769px]:justify-start min-[769px]:gap-3 min-[769px]:border-2 min-[769px]:px-2 min-[769px]:text-left min-[769px]:shadow-button',
                  'active:translate-y-0.5 active:shadow-button-pressed',
                  isActive
                    ? 'bg-reward text-ink min-[769px]:border-reward-strong'
                    : 'text-on-wood hover:bg-wood-light min-[769px]:border-wood-light min-[769px]:bg-wood min-[769px]:hover:-translate-y-0.5',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={cx(
                      'flex size-9 shrink-0 items-center justify-center rounded-pill border-2 border-on-wood text-on-primary shadow-card min-[769px]:size-10',
                      tone,
                      isActive && 'scale-110',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2.5} />
                  </span>
                  <span className="text-[0.8125rem] leading-tight font-bold whitespace-nowrap min-[769px]:hidden">{shortLabel}</span>
                  <span className="hidden font-display text-lg leading-tight font-bold min-[769px]:inline">{label}</span>
                  {isActive && <span className="sr-only">(đang xem)</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
