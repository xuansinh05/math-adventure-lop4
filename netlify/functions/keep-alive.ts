import type { Config } from '@netlify/functions';
import { pingDatabase } from '../../server/db';

// Supabase gói miễn phí tạm dừng project sau 7 ngày không có truy vấn.
export default async function handler(): Promise<Response> {
  const ok = await pingDatabase();
  console.log(`keep-alive: db=${ok}`);
  return new Response(null, { status: ok ? 200 : 500 });
}

export const config: Config = { schedule: '@daily' };
