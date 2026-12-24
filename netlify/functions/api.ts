import type { Config } from '@netlify/functions';
import { createApp } from '../../server/app';

const app = createApp();
const FUNCTION_PREFIX = '/.netlify/functions/api';

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  // Khi được gọi qua đường dẫn mặc định của function, đưa về /api/* để Hono định tuyến.
  if (url.pathname.startsWith(FUNCTION_PREFIX)) {
    url.pathname = `/api${url.pathname.slice(FUNCTION_PREFIX.length)}`;
    return app.fetch(new Request(url, req));
  }
  return app.fetch(req);
}

export const config: Config = { path: '/api/*' };
