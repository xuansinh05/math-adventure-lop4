import { Outlet } from 'react-router';
import { useMe } from '../features/auth/use-student-auth';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';

export function StudentLayout() {
  const me = useMe();
  if (!me.data) return null;

  return (
    <div className="min-h-dvh bg-surface min-[769px]:grid min-[769px]:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Bỏ qua tới nội dung chính
      </a>
      <SideNav />
      <div className="flex min-h-dvh min-w-0 flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] min-[769px]:pb-0">
        <TopBar me={me.data} />
        <main id="noi-dung" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
