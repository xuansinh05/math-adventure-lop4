import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { ChallengeQuestionSchema } from '../content/schema';
import type { ChallengeQuestion } from '../shared/types';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const stage1 = JSON.parse(readFileSync(join(root, 'content/stages/stage-01.json'), 'utf8')) as {
  questions: unknown[];
};
const QUESTIONS = new Map(stage1.questions.map((raw) => {
  const q = ChallengeQuestionSchema.parse(raw);
  return [q.id, q] as const;
}));

function uniqueName(): string {
  const letters = 'abcdeghiklmnopqrstuvxy';
  const suffix = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  return `Thử Nghiệm ${suffix}`;
}

async function register(page: Page) {
  await page.goto('/');
  await page.getByLabel('Họ và tên').fill(uniqueName());
  await page.getByLabel('Lớp').fill('4/96');
  await page.getByRole('button', { name: 'BẮT ĐẦU HÀNH TRÌNH' }).click();
  await page.getByRole('button', { name: 'Em đã ghi nhớ' }).click();
  await expect(page).toHaveURL(/\/ban-do$/);
}

async function answerCurrent(page: Page, question: ChallengeQuestion) {
  switch (question.type) {
    case 'single_choice':
      await page.locator(`[data-option-id="${question.answer.optionId}"]`).click();
      break;
    case 'multi_choice':
      for (const id of question.answer.optionIds) await page.locator(`[data-option-id="${id}"]`).click();
      break;
    case 'numeric':
      for (const [id, value] of Object.entries(question.answer.values)) {
        await page.locator(`[data-field-id="${id}"]`).fill(value);
      }
      break;
    case 'true_false':
      for (const [id, flag] of Object.entries(question.answer.values)) {
        await page.locator(`[data-statement-id="${id}"][data-tf="${flag ? 'true' : 'false'}"]`).click();
      }
      break;
    case 'matching':
      for (const pair of question.answer.pairs) {
        await page.locator(`[data-left-id="${pair.leftId}"]`).click();
        await page.locator(`[data-right-id="${pair.rightId}"]`).click();
      }
      break;
    case 'classify':
      for (const [itemId, groupId] of Object.entries(question.answer.assignment)) {
        await page.locator(`[data-item-id="${itemId}"]`).click();
        await page.locator(`[data-group-id="${groupId}"]`).click();
      }
      break;
    case 'ordering': {
      const desired = question.answer.order;
      for (let i = 0; i < desired.length; i += 1) {
        const id = desired[i]!;
        for (let guard = 0; guard < desired.length; guard += 1) {
          const ids = await page.locator('[data-order-id]').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-order-id')));
          const at = ids.indexOf(id);
          if (at <= i) break;
          await page.locator(`[data-move-up="${id}"]`).click();
        }
      }
      break;
    }
    case 'fix_error':
      await page.locator(`[data-step-id="${question.answer.stepId}"]`).click();
      if (question.correction.mode === 'numeric') await page.locator('[data-fix-value="numeric"]').fill(question.answer.value);
      else await page.locator(`[data-option-id="${question.answer.value}"]`).click();
      break;
    case 'digit_cards': {
      const value = question.answer.value;
      for (const digit of value) {
        await page.locator(`[data-digit="${digit}"]:not([disabled])`).first().click();
      }
      break;
    }
    case 'compare_sign':
      for (const [id, sign] of Object.entries(question.answer.signs)) {
        await page.locator(`[data-pair-id="${id}"][data-sign="${sign}"]`).click();
      }
      break;
  }
}

test('nhập tên → Chặng 1 → Chặng 2 được mở', async ({ page }) => {
  test.setTimeout(180_000);
  await register(page);
  await page.getByRole('button', { name: /^Chặng 1:/ }).click();
  await page.getByRole('button', { name: 'BẮT ĐẦU THỬ THÁCH' }).click();
  await expect(page).toHaveURL(/\/chang\/1\/lam-bai/);

  for (let i = 0; i < 30; i += 1) {
    const card = page.locator('[data-question-id]');
    await expect(card).toBeVisible();
    const id = await card.getAttribute('data-question-id');
    const question = QUESTIONS.get(id ?? '');
    expect(question, `không thấy câu ${id} trong file nội dung`).toBeTruthy();
    await answerCurrent(page, question!);
    await page.getByRole('button', { name: 'Trả lời' }).click();
    await expect(page.getByText(/Chính xác|Chưa đúng/)).toBeVisible();
    await page.getByRole('button', { name: i === 29 ? 'Xem kết quả' : 'Câu tiếp' }).click();
  }

  await expect(page).toHaveURL(/\/chang\/1\/ket-qua/);
  await expect(page.getByRole('heading', { name: /Chúc mừng|Cố lên/ })).toBeVisible();
  await page.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page.getByRole('button', { name: /^Chặng 2:.*đang mở/ })).toBeVisible();
});
