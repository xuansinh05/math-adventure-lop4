import { expect, test } from '@playwright/test';

/** Mỗi lần chạy dùng một tên mới (chỉ chữ cái) để không đụng hồ sơ cũ. */
function uniqueName(): string {
  const letters = 'abcdeghiklmnopqrstuvxy';
  const suffix = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  return `E Hai E ${suffix}`;
}

test('người mới nhận mã, vào bản đồ, đăng xuất rồi đăng nhập lại bằng mã', async ({ page }) => {
  const name = uniqueName();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'CHÀO MỪNG NHÀ THÁM HIỂM NHÍ!' })).toBeVisible();

  await page.getByRole('button', { name: 'BẮT ĐẦU HÀNH TRÌNH' }).click();
  await expect(page.getByText('Em hãy nhập họ và tên nhé.')).toBeVisible();

  await page.getByLabel('Họ và tên').fill(name);
  await page.getByLabel('Lớp').fill('4-97');
  await page.getByRole('button', { name: 'BẮT ĐẦU HÀNH TRÌNH' }).click();
  const pinText = await page.getByText(/Mã thám hiểm của em là/).textContent();
  const pin = (pinText ?? '').replace(/\D/g, '');
  expect(pin).toMatch(/^\d{4}$/);
  await page.getByRole('button', { name: 'Em đã ghi nhớ' }).click();

  await expect(page).toHaveURL(/\/ban-do$/);
  await expect(page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link')).toHaveCount(5);
  await expect(page.getByRole('button', { name: /^Chặng 1: Vùng đất Số tự nhiên, đang mở/ })).toBeVisible();
  await page.getByRole('button', { name: /^Chặng 2:/ }).click();
  await expect(page.getByText('Hoàn thành Chặng 1 để mở khóa chặng này nhé!')).toBeVisible();

  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/ban-do');
  await expect(page).toHaveURL(/\/$/);

  await page.getByLabel('Họ và tên').fill(name.toUpperCase());
  await page.getByLabel('Lớp').fill('4/97');
  await page.getByRole('button', { name: 'BẮT ĐẦU HÀNH TRÌNH' }).click();
  const wrong = pin === '0000' ? '1111' : '0000';
  await page.getByLabel('Mã thám hiểm').fill(wrong);
  await page.getByRole('button', { name: 'VÀO HÀNH TRÌNH' }).click();
  await expect(page.getByText('Mã thám hiểm chưa đúng. Em còn 4 lần thử.')).toBeVisible();
  await page.getByLabel('Mã thám hiểm').fill(pin);
  await page.getByRole('button', { name: 'VÀO HÀNH TRÌNH' }).click();
  await expect(page).toHaveURL(/\/ban-do$/);
});

test('chặng 1 mở được bằng bàn phím và có nút bắt đầu', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Họ và tên').fill(uniqueName());
  await page.getByLabel('Lớp').fill('4/97');
  await page.getByLabel('Lớp').press('Enter');
  await page.getByRole('button', { name: 'Em đã ghi nhớ' }).click();
  await page.getByRole('button', { name: /^Chặng 1:/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/chang\/1$/);
  await expect(page.getByRole('heading', { name: 'VÙNG ĐẤT SỐ TỰ NHIÊN' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'BẮT ĐẦU THỬ THÁCH' })).toBeVisible();
});
