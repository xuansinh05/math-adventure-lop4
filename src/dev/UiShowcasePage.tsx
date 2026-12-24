import { useState } from 'react';
import { Button, Card, CardTitle, Dialog, ProgressBar, TextField, useToast } from '../components/ui';
import { STAGES } from '../../shared/stages';

export function UiShowcasePage() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const toast = useToast();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold">Bộ giao diện cơ bản</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-bold">Nút</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Bắt đầu hành trình</Button>
          <Button variant="secondary">Làm lại</Button>
          <Button variant="ghost">Bỏ qua</Button>
          <Button size="lg">Kiểm tra</Button>
          <Button size="sm" loading>
            Đang lưu
          </Button>
          <Button disabled>Chưa mở khóa</Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardTitle>Thẻ mặc định</CardTitle>
          <p className="mt-2">Tổng XP: 120</p>
        </Card>
        <Card tone="reward">
          <CardTitle>Phần thưởng</CardTitle>
          <p className="mt-2">Ngôi sao sáng ⭐</p>
        </Card>
      </section>

      <section className="flex max-w-md flex-col gap-4">
        <TextField
          label="Họ và tên"
          placeholder="Ví dụ: Nguyễn Minh Anh"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={name.length === 0 ? 'Em hãy nhập họ và tên nhé.' : undefined}
        />
        <TextField label="Lớp" hint="Ví dụ: 4/14" />
        <ProgressBar label="Tiến độ hành trình" value={3} max={11} valueText="3/11 chặng" showLabel />
      </section>

      <section className="flex flex-wrap gap-3">
        <Button onClick={() => setOpen(true)}>Mở hộp thoại</Button>
        <Button variant="secondary" onClick={() => toast.show({ message: 'Đã lưu tiến độ!', tone: 'success' })}>
          Hiện thông báo
        </Button>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl font-bold">Màu 11 chặng</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STAGES.map((stage) => (
            <li
              key={stage.id}
              className="rounded-md p-3 font-semibold text-white"
              style={{ backgroundColor: `var(${stage.accentToken})` }}
            >
              {stage.id}. {stage.displayName}
            </li>
          ))}
        </ul>
      </section>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Thoát thử thách?"
        description="Tiến độ đã được lưu. Em có thể làm tiếp sau."
        actions={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Ở lại
            </Button>
            <Button onClick={() => setOpen(false)}>Thoát</Button>
          </>
        }
      />
    </main>
  );
}
