import { Navigate, Outlet } from 'react-router';
import { Button, Spinner } from '../components/ui';
import { isUnauthenticated, useMe } from '../features/auth/use-student-auth';

/** Chặn các trang học sinh khi chưa đăng nhập; đưa về màn hình chào mừng. */
export function RequireStudent() {
  const me = useMe();

  if (me.isPending) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-lg font-semibold text-ink">
        <Spinner className="text-primary" /> Đang mở bản đồ hành trình…
      </div>
    );
  }
  if (me.isError) {
    if (isUnauthenticated(me.error)) return <Navigate to="/" replace />;
    return (
      <div role="alert" className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold text-ink">{me.error.message}</p>
        <Button onClick={() => void me.refetch()}>Thử lại</Button>
      </div>
    );
  }
  return <Outlet />;
}
