import { Hono } from 'hono';

export interface HealthResponse {
  ok: true;
  db: boolean;
}

export function createHealthRoutes(deps: { pingDatabase: () => Promise<boolean> }) {
  return new Hono().get('/', async (c) => {
    const body: HealthResponse = { ok: true, db: await deps.pingDatabase() };
    c.header('Cache-Control', 'no-store');
    return c.json(body);
  });
}
