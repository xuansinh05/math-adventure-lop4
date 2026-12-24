import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app';

describe('GET /api/health', () => {
  it('trả về db: true khi truy vấn thử cơ sở dữ liệu thành công', async () => {
    const pingDatabase = vi.fn().mockResolvedValue(true);
    const res = await createApp({ pingDatabase }).request('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ ok: true, db: true });
    expect(pingDatabase).toHaveBeenCalledTimes(1);
  });

  it('vẫn trả 200 với db: false khi không kết nối được cơ sở dữ liệu', async () => {
    const res = await createApp({ pingDatabase: async () => false }).request('/api/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, db: false });
  });

  it('đường dẫn không tồn tại trả 404 bằng tiếng Việt', async () => {
    const res = await createApp({ pingDatabase: async () => true }).request('/api/khong-co');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Không tìm thấy đường dẫn này.' });
  });
});
