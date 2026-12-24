import type { PublicQuestion } from '../../../shared/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function itemText(items: ReadonlyArray<{ id: string; text: string }>, id: string): string {
  return items.find((item) => item.id === id)?.text ?? id;
}

function formatNumber(raw: string): string {
  if (!/^\d+$/.test(raw)) return raw;
  return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Hiện đáp án đúng bằng chữ, dựa trên câu hỏi công khai và `correctAnswer` từ máy chủ. */
export function formatCorrectAnswer(question: PublicQuestion, correctAnswer: unknown): string {
  if (!isRecord(correctAnswer) && question.type !== 'digit_cards') return '';
  const answer = isRecord(correctAnswer) ? correctAnswer : {};

  switch (question.type) {
    case 'single_choice':
      return itemText(question.options, String(answer.optionId ?? ''));
    case 'multi_choice': {
      const ids = Array.isArray(answer.optionIds) ? answer.optionIds.filter((id): id is string => typeof id === 'string') : [];
      return ids.map((id) => itemText(question.options, id)).join('; ');
    }
    case 'numeric': {
      const values = isRecord(answer.values) ? answer.values : {};
      return question.fields
        .map((field) => {
          const raw = String(values[field.id] ?? '');
          const label = field.label ? `${field.label}: ` : '';
          return `${label}${formatNumber(raw)}${field.suffix ? ` ${field.suffix}` : ''}`;
        })
        .join(' · ');
    }
    case 'true_false': {
      const values = isRecord(answer.values) ? answer.values : {};
      return question.statements.map((s) => `${s.text} → ${values[s.id] === true ? 'Đúng' : 'Sai'}`).join(' · ');
    }
    case 'matching': {
      const pairs = Array.isArray(answer.pairs) ? answer.pairs : [];
      return pairs
        .map((pair) => {
          if (!isRecord(pair)) return '';
          return `${itemText(question.left, String(pair.leftId))} → ${itemText(question.right, String(pair.rightId))}`;
        })
        .filter(Boolean)
        .join(' · ');
    }
    case 'classify': {
      const assignment = isRecord(answer.assignment) ? answer.assignment : {};
      return question.items
        .map((item) => `${item.text} → ${question.groups.find((g) => g.id === assignment[item.id])?.label ?? ''}`)
        .join(' · ');
    }
    case 'ordering': {
      const order = Array.isArray(answer.order) ? answer.order.filter((id): id is string => typeof id === 'string') : [];
      return order.map((id) => itemText(question.items, id)).join(' → ');
    }
    case 'fix_error': {
      const step = question.steps.find((s) => s.id === answer.stepId);
      const value = String(answer.value ?? '');
      const shown =
        question.correction.mode === 'choice' ? itemText(question.correction.options, value) : formatNumber(value);
      return `Bước sai: ${step?.text ?? ''}. Sửa thành: ${shown}`;
    }
    case 'digit_cards': {
      const main = String(answer.value ?? '');
      const extra = Array.isArray(answer.alsoAccept)
        ? answer.alsoAccept.filter((v): v is string => typeof v === 'string')
        : [];
      const all = [main, ...extra].filter(Boolean).map(formatNumber);
      return all.join(' hoặc ');
    }
    case 'compare_sign': {
      const signs = isRecord(answer.signs) ? answer.signs : {};
      return question.pairs.map((pair) => `${pair.left} ${String(signs[pair.id] ?? '')} ${pair.right}`).join(' · ');
    }
  }
}
