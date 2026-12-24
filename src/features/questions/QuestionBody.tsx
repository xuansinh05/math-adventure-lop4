import type { PublicQuestion, QuestionResponse } from '../../../shared/types';
import { ChoiceQuestion } from './choice/ChoiceQuestion';
import { ClassifyQuestion } from './classify/ClassifyQuestion';
import { CompareSignQuestion } from './compare-sign/CompareSignQuestion';
import { DigitCardsQuestion } from './digit-cards/DigitCardsQuestion';
import { FixErrorQuestion } from './fix-error/FixErrorQuestion';
import { MatchingQuestion } from './matching/MatchingQuestion';
import { NumericQuestion } from './numeric/NumericQuestion';
import { OrderingQuestion } from './ordering/OrderingQuestion';
import { TrueFalseQuestion } from './true-false/TrueFalseQuestion';
import type { QuestionFeedback } from './types';

export function QuestionBody({
  question,
  value,
  disabled,
  feedback,
  onChange,
}: {
  question: PublicQuestion;
  value: QuestionResponse | null;
  disabled?: boolean;
  feedback?: QuestionFeedback | null;
  onChange: (value: QuestionResponse) => void;
}) {
  switch (question.type) {
    case 'single_choice':
    case 'multi_choice':
      return <ChoiceQuestion question={question} value={value} disabled={disabled} feedback={feedback} onChange={onChange} />;
    case 'numeric':
      return <NumericQuestion question={question} value={value?.type === 'numeric' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'true_false':
      return <TrueFalseQuestion question={question} value={value?.type === 'true_false' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'matching':
      return <MatchingQuestion question={question} value={value?.type === 'matching' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'classify':
      return <ClassifyQuestion question={question} value={value?.type === 'classify' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'ordering':
      return <OrderingQuestion question={question} value={value?.type === 'ordering' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'fix_error':
      return <FixErrorQuestion question={question} value={value?.type === 'fix_error' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'digit_cards':
      return <DigitCardsQuestion question={question} value={value?.type === 'digit_cards' ? value : null} disabled={disabled} onChange={onChange} />;
    case 'compare_sign':
      return <CompareSignQuestion question={question} value={value?.type === 'compare_sign' ? value : null} disabled={disabled} onChange={onChange} />;
  }
}
