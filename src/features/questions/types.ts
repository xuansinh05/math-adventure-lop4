import type { PublicQuestion, QuestionResponse, QuestionType } from '../../../shared/types';

export interface QuestionFeedback {
  isCorrect: boolean;
  correctAnswer: unknown;
}

export interface QuestionWidgetProps<T extends QuestionType = QuestionType> {
  question: Extract<PublicQuestion, { type: T }>;
  value: Extract<QuestionResponse, { type: T }> | null;
  disabled?: boolean;
  feedback?: QuestionFeedback | null;
  onChange: (value: Extract<QuestionResponse, { type: T }>) => void;
}

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
