import { createServerSupabase } from '../server/db';

// Khung tạm: nạp câu hỏi (T20), tài khoản giáo viên demo (T16) và lớp 4/DEMO (T39) sẽ thêm sau.
async function main(): Promise<void> {
  const db = createServerSupabase();
  const { error } = await db.from('students').select('id', { head: true, count: 'exact' });
  if (error) throw new Error(`Không kết nối được cơ sở dữ liệu: ${error.message}`);
  console.log('db:seed – kết nối được cơ sở dữ liệu, chưa có dữ liệu nào để nạp.');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
