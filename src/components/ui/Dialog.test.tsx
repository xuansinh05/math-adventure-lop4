import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Dialog } from './Dialog';

function Harness({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => {
    onClose?.();
    setOpen(false);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Mở</Button>
      <Dialog
        open={open}
        onClose={close}
        title="Thoát thử thách?"
        description="Tiến độ đã được lưu."
        actions={
          <>
            <Button onClick={close}>Ở lại</Button>
            <Button onClick={close}>Thoát</Button>
          </>
        }
      />
    </>
  );
}

describe('Dialog', () => {
  it('có tên và mô tả cho trình đọc màn hình, focus vào phần tử đầu tiên', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Mở' }));
    const dialog = screen.getByRole('dialog', { name: 'Thoát thử thách?' });
    expect(dialog).toHaveAccessibleDescription('Tiến độ đã được lưu.');
    expect(screen.getByRole('button', { name: 'Ở lại' })).toHaveFocus();
  });

  it('bẫy focus bên trong khi nhấn Tab và Shift+Tab', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Mở' }));
    const stay = screen.getByRole('button', { name: 'Ở lại' });
    const leave = screen.getByRole('button', { name: 'Thoát' });

    await userEvent.tab();
    expect(leave).toHaveFocus();
    await userEvent.tab();
    expect(stay).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(leave).toHaveFocus();
  });

  it('đóng bằng Esc và trả focus về nút đã mở', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = screen.getByRole('button', { name: 'Mở' });
    await userEvent.click(opener);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});
