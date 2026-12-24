import { Hono } from 'hono';
import { gradeQuestion } from '../shared/grading';
import { requireJson, type AppDeps, type AppEnv } from './context';
import { createServerSupabase, pingDatabase } from './db';
import { createSupabaseRepository } from './repo/supabase';
import { createAttemptRoutes } from './routes/attempts';
import { createHealthRoutes } from './routes/health';
import { createMeRoutes } from './routes/me';
import { createStageRoutes } from './routes/stages';
import { createStudentRoutes } from './routes/student';

export type { AppDeps } from './context';

function requireSecret(): string {
  const secret = process.env.STUDENT_JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('Thiếu hoặc quá ngắn biến môi trường STUDENT_JWT_SECRET');
  return secret;
}

function defaultDeps(): AppDeps {
  return {
    pingDatabase: () => pingDatabase(),
    repo: createSupabaseRepository(createServerSupabase),
    jwtSecret: requireSecret,
    now: () => new Date(),
    grade: gradeQuestion,
  };
}

export function createApp(overrides: Partial<AppDeps> = {}) {
  const deps: AppDeps = { ...defaultDeps(), ...overrides };
  const app = new Hono<AppEnv>().basePath('/api');

  app.use('*', async (c, next) => {
    c.set('deps', deps);
    await next();
  });
  app.use('*', requireJson);

  app.route('/health', createHealthRoutes(deps));
  app.route('/student', createStudentRoutes());
  app.route('/me', createMeRoutes());
  app.route('/stages', createStageRoutes());
  app.route('/attempts', createAttemptRoutes());

  app.notFound((c) => c.json({ error: 'Không tìm thấy đường dẫn này.' }, 404));
  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: 'Máy chủ đang gặp sự cố, em thử lại sau nhé.' }, 500);
  });

  return app;
}
