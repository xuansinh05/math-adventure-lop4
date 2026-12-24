import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../../components/ui';

export function TeacherComingSoonPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface-sunken px-4">
      <Card className="max-w-lg text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Khu vực giáo viên</h1>
        <p className="mt-3 text-lg text-ink-muted">
          Trang đăng nhập và bảng theo dõi dành cho giáo viên sắp ra mắt. Thầy cô vui lòng quay lại sau nhé.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-6 font-display text-lg font-bold text-on-primary shadow-button hover:bg-primary-strong"
        >
          <ArrowLeft className="size-5" aria-hidden="true" /> Về màn hình chào mừng
        </Link>
      </Card>
    </main>
  );
}
