import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IdentifyResponse, LoginResponse, MeResponse, RegisterResponse } from '../../../shared/api';
import { api, ApiError } from '../../lib/api';

export const ME_QUERY_KEY = ['me'] as const;

export interface IdentityInput {
  fullName: string;
  className: string;
}

export function useMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: () => {
      if (!document.cookie.split('; ').includes('ma_auth=1')) {
        return Promise.reject(new ApiError(401, 'Em cần đăng nhập để tiếp tục hành trình nhé.', 'UNAUTHENTICATED'));
      }
      return api<MeResponse>('/me');
    },
    retry: (count, error) => !(error instanceof ApiError && error.status === 401) && count < 2,
  });
}

export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function useIdentify() {
  return useMutation({
    mutationFn: (input: IdentityInput) => api<IdentifyResponse>('/student/identify', { body: input }),
  });
}

/** Không làm mới /me ngay: học sinh phải bấm "Em đã ghi nhớ" trước khi vào bản đồ. */
export function useRegister() {
  return useMutation({
    mutationFn: (input: IdentityInput) => api<RegisterResponse>('/student/register', { body: input }),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: IdentityInput & { pin: string }) => api<LoginResponse>('/student/login', { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<{ ok: true }>('/student/logout', { body: {} }),
    onSettled: () => {
      queryClient.removeQueries();
    },
  });
}
