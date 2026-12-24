import { useQuery } from '@tanstack/react-query';
import type { StageDetailResponse } from '../../../shared/api';
import { api, ApiError } from '../../lib/api';

export function useStageDetail(stageId: number, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['stage', stageId],
    queryFn: () => api<StageDetailResponse>(`/stages/${stageId}`),
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
    staleTime: 0,
  });
}
