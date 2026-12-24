import { Hono } from 'hono';
import { pingDatabase } from './db';
import { createHealthRoutes } from './routes/health';

export interface AppDeps {
  pingDatabase: () => Promise<boolean>;
}

const defaultDeps: AppDeps = { pingDatabase: () => pingDatabase() };

export function createApp(deps: AppDeps = defaultDeps) {
  const app = new Hono().basePath('/api');

  app.route('/health', createHealthRoutes(deps));

  app.notFound((c) => c.json({ error: 'Không tìm thấy đường dẫn này.' }, 404));
  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: 'Máy chủ đang gặp sự cố, em thử lại sau nhé.' }, 500);
  });

  return app;
}
