const TITLE = 'Math Adventure – Hành trình chinh phục Toán học lớp 4';

export function FontCheckPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-extrabold text-primary-strong sm:text-4xl">{TITLE}</h1>
      <p className="font-body text-xl text-ink">{TITLE}</p>
      <p className="text-lg text-ink-muted">
        Kiểm tra dấu: ă â đ ê ô ơ ư · Ắ Ặ Ẫ Ở Ữ Ỵ · “Chào mừng nhà thám hiểm nhí!”
      </p>
    </main>
  );
}
