import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Thiếu biến môi trường ${name}`);
  return value;
}

/** Client Supabase phía máy chủ, dùng secret key nên bỏ qua RLS. Không bao giờ import từ src/. */
export function createServerSupabase(): SupabaseClient {
  if (cached) return cached;
  cached = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cached;
}

/** Truy vấn nhẹ để kiểm tra kết nối. Trả false thay vì ném lỗi. */
export async function pingDatabase(db: SupabaseClient = createServerSupabase()): Promise<boolean> {
  try {
    const { error } = await db.from('students').select('id', { head: true, count: 'exact' }).limit(1);
    return !error;
  } catch {
    return false;
  }
}
