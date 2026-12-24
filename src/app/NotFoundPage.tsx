import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-3xl font-bold text-ink">Ôi, lạc đường rồi!</h1>
      <p className="text-lg text-ink-muted">Trang em tìm không có trên bản đồ.</p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-display text-lg font-bold text-on-primary shadow-button"
      >
        Về trang đầu
      </Link>
    </main>
  );
}
