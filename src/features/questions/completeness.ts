import type { PublicQuestion, QuestionResponse } from '../../../shared/types';

export function isResponseComplete(question: PublicQuestion, response: QuestionResponse | null): boolean {
  if (!response || response.type !== question.type) return false;
  switch (question.type) {
    case 'single_choice':
      return response.type === 'single_choice' && Boolean(response.optionId);
    case 'multi_choice':
      return response.type === 'multi_choice' && response.optionIds.length > 0;
    case 'numeric':
      return response.type === 'numeric' && question.fields.every((field) => Boolean(response.values[field.id]?.trim()));
    case 'true_false':
      return response.type === 'true_false' && question.statements.every((s) => typeof response.values[s.id] === 'boolean');
    case 'matching':
      return response.type === 'matching' && question.left.every((item) => response.pairs.some((p) => p.leftId === item.id));
    case 'classify':
      return response.type === 'classify' && question.items.every((item) => Boolean(response.assignment[item.id]));
    case 'ordering':
      return response.type === 'ordering' && response.order.length === question.items.length;
    case 'fix_error':
      return response.type === 'fix_error' && Boolean(response.stepId) && Boolean(response.value.trim());
    case 'digit_cards':
      return response.type === 'digit_cards' && response.value.length === question.slots;
    case 'compare_sign':
      return response.type === 'compare_sign' && question.pairs.every((pair) => Boolean(response.signs[pair.id]));
  }
}
