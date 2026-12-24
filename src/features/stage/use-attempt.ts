import type { FinishAttemptResponse, StartAttemptResponse, SubmitAnswerResponse } from '../../../shared/api';
import type { QuestionResponse } from '../../../shared/types';
import { api } from '../../lib/api';

export function startAttempt(stageId: number, restart: boolean) {
  return api<StartAttemptResponse>(`/stages/${stageId}/attempts`, { body: restart ? { restart: true } : {} });
}

export function submitAnswer(attemptId: string, questionId: string, response: QuestionResponse) {
  return api<SubmitAnswerResponse>(`/attempts/${attemptId}/answers`, { body: { questionId, response } });
}

export function finishAttempt(attemptId: string) {
  return api<FinishAttemptResponse>(`/attempts/${attemptId}/finish`, { body: {} });
}

export const RESULT_STORAGE_PREFIX = 'ma-result-';
