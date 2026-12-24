import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('gọi onClick khi bấm', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Bắt đầu</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('mặc định là type="button" để không vô tình gửi biểu mẫu', () => {
    render(<Button>Kiểm tra</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('khi vô hiệu thì không gọi onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Chưa mở
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Chưa mở' });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('khi đang tải thì vô hiệu, có aria-busy và chữ cho trình đọc màn hình', async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Đang lưu…" onClick={onClick}>
        Lưu
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveTextContent('Đang lưu…');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('dùng được bằng bàn phím', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Tiếp tục</Button>);
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
