import type { Context, MiddlewareHandler } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ZodType } from 'zod';
import type { ApiError } from '../shared/api';
import type { ChallengeQuestion, QuestionResponse } from '../shared/types';
import type { Repository, StudentRecord } from './repo/types';
import { readSessionCookie, verifyStudentToken } from './session';

export interface AppDeps {
  pingDatabase: () => Promise<boolean>;
  repo: Repository;
  jwtSecret: () => string;
  now: () => Date;
  grade: (question: ChallengeQuestion, response: QuestionResponse) => boolean;
}

export type AppEnv = { Variables: { deps: AppDeps; student: StudentRecord } };
export type AppContext = Context<AppEnv>;

export function fail(c: Context, status: ContentfulStatusCode, error: string, code?: string) {
  const body: ApiError = code ? { error, code } : { error };
  return c.json(body, status);
}

/** Đọc và kiểm tra body JSON; trả null (kèm phản hồi lỗi đã gửi) khi không hợp lệ. */
export async function parseBody<T>(c: Context, schema: ZodType<T>): Promise<{ data: T } | { response: Response }> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    return { response: fail(c, 400, 'Dữ liệu gửi lên chưa đúng, em thử lại nhé.', 'BAD_REQUEST') };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { response: fail(c, 400, 'Dữ liệu gửi lên chưa đúng, em thử lại nhé.', 'BAD_REQUEST') };
  }
  return { data: parsed.data };
}

/** Yêu cầu POST phải là JSON, để form từ trang khác không gửi thay học sinh được. */
export const requireJson: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (c.req.method === 'POST' || c.req.method === 'PATCH') {
    const type = c.req.header('content-type') ?? '';
    if (!type.toLowerCase().startsWith('application/json')) {
      return fail(c, 415, 'Dữ liệu gửi lên chưa đúng, em thử lại nhé.', 'BAD_REQUEST');
    }
  }
  await next();
};

export const requireStudent: MiddlewareHandler<AppEnv> = async (c, next) => {
  const deps = c.get('deps');
  const token = readSessionCookie(c);
  const studentId = token ? await verifyStudentToken(token, deps.jwtSecret(), deps.now()) : null;
  const student = studentId ? await deps.repo.findStudentById(studentId) : null;
  if (!student) return fail(c, 401, 'Em cần đăng nhập để tiếp tục hành trình nhé.', 'UNAUTHENTICATED');
  c.set('student', student);
  await next();
};
