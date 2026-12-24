import { describe, expect, it } from 'vitest';
import { verifyPin } from '../pin';
import { createTestApp } from '../test-helpers';

describe('POST /api/student/identify', () => {
  it('người mới → new, kèm họ tên và lớp đã chuẩn hóa', async () => {
    const { call } = createTestApp();
    const r = await call('/api/student/identify', { body: { fullName: '  nguyễn  minh anh', className: '4-14' } });
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ status: 'new', fullName: 'Nguyễn Minh Anh', className: '4/14' });
  });

  it('đã có hồ sơ trùng tên và lớp (khác cách viết) → needs_pin', async () => {
    const { call, register } = createTestApp();
    await register('Nguyễn Minh Anh', '4/14');
    const r = await call('/api/student/identify', { body: { fullName: 'NGUYỄN MINH ANH', className: '4.14' } });
    expect(r.json.status).toBe('needs_pin');
  });

  it('báo lỗi tiếng Việt khi tên hoặc lớp sai', async () => {
    const { call } = createTestApp();
    const badName = await call('/api/student/identify', { body: { fullName: '123', className: '4/1' } });
    expect(badName.status).toBe(400);
    expect(badName.json).toMatchObject({ code: 'INVALID_NAME' });
    const badClass = await call('/api/student/identify', { body: { fullName: 'An Bình', className: 'abc' } });
    expect(badClass.json).toMatchObject({ code: 'INVALID_CLASS', error: 'Lớp chưa đúng dạng. Ví dụ: 4/14 hoặc 4A.' });
    const missing = await call('/api/student/identify', { body: { fullName: 'An' } });
    expect(missing.status).toBe(400);
  });

  it('từ chối body không phải JSON', async () => {
    const { app } = createTestApp();
    const res = await app.request('http://localhost/api/student/identify', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{"fullName":"An Bình","className":"4/1"}',
    });
    expect(res.status).toBe(415);
    const broken = await app.request('http://localhost/api/student/identify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    });
    expect(broken.status).toBe(400);
  });
});

describe('POST /api/student/register', () => {
  it('tạo hồ sơ, trả mã 4 số, lưu mã đã băm, đặt cookie phiên', async () => {
    const { call, repo } = createTestApp();
    const r = await call('/api/student/register', { body: { fullName: 'trần an', className: '4a' } });
    expect(r.status).toBe(201);
    expect(r.json.pin).toMatch(/^\d{4}$/);
    expect(r.json.student).toMatchObject({ fullName: 'Trần An', className: '4A' });
    const stored = [...repo.students.values()][0];
    expect(stored?.pinHash).not.toContain(r.json.pin as string);
    expect(await verifyPin(r.json.pin as string, stored?.pinHash ?? '')).toBe(true);
    expect(r.setCookie).toMatch(/ma_session=/);
    expect(r.setCookie).toMatch(/HttpOnly/);
    expect(r.setCookie).toMatch(/SameSite=Lax/);
    expect(r.setCookie).toMatch(/Max-Age=2592000/);
    expect(r.setCookie).not.toMatch(/Secure/);
  });

  it('cookie có Secure khi không chạy ở localhost', async () => {
    const { app } = createTestApp();
    const res = await app.request('https://math-adventure-lop4.netlify.app/api/student/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fullName: 'Lê Hoa', className: '4/2' }),
    });
    expect(res.headers.get('set-cookie')).toMatch(/Secure/);
  });

  it('hai bạn trùng họ tên và lớp có hai hồ sơ với mã khác nhau', async () => {
    const { register, repo } = createTestApp();
    const pins = new Set<string>();
    for (let i = 0; i < 5; i += 1) pins.add((await register('Phạm Văn Nam', '4/3')).pin);
    expect(repo.students.size).toBe(5);
    expect(pins.size).toBe(5);
  });
});

describe('POST /api/student/login', () => {
  it('mã đúng → đăng nhập, /me trả hồ sơ', async () => {
    const { call, register } = createTestApp();
    const { pin } = await register('Võ Thu', '4/5');
    const r = await call('/api/student/login', { body: { fullName: 'võ thu', className: '4-5', pin } });
    expect(r.status).toBe(200);
    expect(r.cookie).toBeDefined();
    const me = await call('/api/me', { cookie: r.cookie });
    expect(me.status).toBe(200);
    expect(me.json.student).toMatchObject({ fullName: 'Võ Thu', className: '4/5' });
  });

  it('trùng tên: mã của hồ sơ nào thì vào đúng hồ sơ đó', async () => {
    const { call, register } = createTestApp();
    const first = await register('Phạm Nam', '4/3');
    const second = await register('Phạm Nam', '4/3');
    const r = await call('/api/student/login', { body: { fullName: 'Phạm Nam', className: '4/3', pin: second.pin } });
    expect((r.json.student as { id: string }).id).toBe(second.id);
    const r1 = await call('/api/student/login', { body: { fullName: 'Phạm Nam', className: '4/3', pin: first.pin } });
    expect((r1.json.student as { id: string }).id).toBe(first.id);
  });

  it('sai 5 lần liên tiếp → khóa 5 phút, hết 5 phút thì vào lại được', async () => {
    const { call, register, clock } = createTestApp();
    const { pin } = await register('Đỗ Mai', '4/1');
    const wrong = pin === '0000' ? '1111' : '0000';
    const body = { fullName: 'Đỗ Mai', className: '4/1', pin: wrong };
    for (let i = 1; i <= 4; i += 1) {
      const r = await call('/api/student/login', { body });
      expect(r.status).toBe(401);
      expect(r.json.error).toBe(`Mã thám hiểm chưa đúng. Em còn ${5 - i} lần thử.`);
    }
    const fifth = await call('/api/student/login', { body });
    expect(fifth.status).toBe(423);
    expect(fifth.json.error).toBe('Em đã nhập sai mã 5 lần. Hãy đợi 5 phút rồi thử lại nhé.');

    const lockedRight = await call('/api/student/login', { body: { ...body, pin } });
    expect(lockedRight.status).toBe(423);

    clock.now = new Date(clock.now.getTime() + 5 * 60 * 1000 + 1000);
    const after = await call('/api/student/login', { body: { ...body, pin } });
    expect(after.status).toBe(200);
  });

  it('đăng nhập đúng thì đặt lại bộ đếm sai', async () => {
    const { call, register, repo } = createTestApp();
    const { pin, id } = await register('Hồ Lan', '4/1');
    const wrong = pin === '0000' ? '1111' : '0000';
    await call('/api/student/login', { body: { fullName: 'Hồ Lan', className: '4/1', pin: wrong } });
    expect(repo.students.get(id)?.failedPinCount).toBe(1);
    await call('/api/student/login', { body: { fullName: 'Hồ Lan', className: '4/1', pin } });
    expect(repo.students.get(id)?.failedPinCount).toBe(0);
  });

  it('không có hồ sơ → 404; mã sai định dạng → 400', async () => {
    const { call } = createTestApp();
    const none = await call('/api/student/login', { body: { fullName: 'Ai Đó', className: '4/1', pin: '1234' } });
    expect(none.status).toBe(404);
    const bad = await call('/api/student/login', { body: { fullName: 'Ai Đó', className: '4/1', pin: '12a' } });
    expect(bad.status).toBe(400);
    expect(bad.json.error).toBe('Mã thám hiểm gồm đúng 4 chữ số.');
  });
});

describe('phiên đăng nhập', () => {
  it('chưa đăng nhập hoặc token bị sửa → 401', async () => {
    const { call, register } = createTestApp();
    expect((await call('/api/me')).status).toBe(401);
    const { cookie } = await register();
    expect((await call('/api/me', { cookie: `${cookie}x` })).status).toBe(401);
  });

  it('hết hạn sau 30 ngày', async () => {
    const { call, register, clock } = createTestApp();
    const { cookie } = await register();
    clock.now = new Date(clock.now.getTime() + 31 * 24 * 3600 * 1000);
    expect((await call('/api/me', { cookie })).status).toBe(401);
  });

  it('đăng xuất xóa cookie', async () => {
    const { call, register } = createTestApp();
    const { cookie } = await register();
    const r = await call('/api/student/logout', { body: {}, cookie });
    expect(r.status).toBe(200);
    expect(r.setCookie).toMatch(/ma_session=;/);
    expect(r.setCookie).toMatch(/Max-Age=0/);
  });
});
