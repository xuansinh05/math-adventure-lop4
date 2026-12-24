import { describe, expect, it } from 'vitest';
import { avatarForName, normalizeClass, normalizeName } from './normalize';

function name(raw: string) {
  const result = normalizeName(raw);
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

function className(raw: string) {
  const result = normalizeClass(raw);
  if (!result.ok) throw new Error(result.error);
  return result.value.className;
}

describe('normalizeName', () => {
  it('cắt khoảng trắng thừa, viết hoa chữ cái đầu, giữ dấu', () => {
    expect(name('  nguyễn   minh  anh ')).toEqual({ fullName: 'Nguyễn Minh Anh', nameKey: 'nguyễn minh anh' });
    expect(name('ĐẶNG THỊ ÁNH')).toEqual({ fullName: 'Đặng Thị Ánh', nameKey: 'đặng thị ánh' });
  });

  it('khớp không phân biệt hoa thường nhưng phân biệt dấu', () => {
    expect(name('nguyễn  minh anh').nameKey).toBe(name('NGUYỄN MINH ANH').nameKey);
    expect(name('Nguyen Minh Anh').nameKey).not.toBe(name('Nguyễn Minh Anh').nameKey);
  });

  it('chuẩn hóa NFC để chữ tổ hợp và chữ dựng sẵn trùng nhau', () => {
    const decomposed = 'Nguyễn An'.normalize('NFD');
    expect(name(decomposed).nameKey).toBe(name('nguyễn an').nameKey);
  });

  it('giữ dấu nối và dấu nháy trong tên', () => {
    expect(name("o'neil mai-anh").fullName).toBe("O'Neil Mai-Anh");
  });

  it.each([
    ['', 'Em hãy nhập họ và tên nhé.'],
    ['   ', 'Em hãy nhập họ và tên nhé.'],
    ['A', 'Họ tên ngắn quá, em nhập đầy đủ nhé.'],
    ['Minh 123', 'Họ tên chỉ gồm chữ cái, không có số hay ký hiệu.'],
    ['<script>', 'Họ tên chỉ gồm chữ cái, không có số hay ký hiệu.'],
    ['a'.repeat(61), 'Họ tên dài quá, em kiểm tra lại nhé.'],
  ])('từ chối "%s"', (raw, error) => {
    expect(normalizeName(raw)).toEqual({ ok: false, error });
  });
});

describe('normalizeClass', () => {
  it.each([
    ['4/14', '4/14'],
    ['4-14', '4/14'],
    ['4.14', '4/14'],
    [' 4 / 14 ', '4/14'],
    ['4 14', '4/14'],
    ['4/01', '4/1'],
    ['4A', '4A'],
    ['4a', '4A'],
    ['4 a', '4A'],
    ['4A1', '4A1'],
    ['lớp 4/14', '4/14'],
    ['Lớp 4a', '4A'],
    ['4/demo', '4/DEMO'],
  ])('"%s" → "%s"', (raw, expected) => {
    expect(className(raw)).toBe(expected);
  });

  it('classKey trùng className', () => {
    expect(normalizeClass('4-2')).toEqual({ ok: true, value: { className: '4/2', classKey: '4/2' } });
  });

  it.each(['', '  ', 'abc', '4/', '4/0', '4/123', '4//14', '14', 'A4', '4ABCDE/1'])('từ chối "%s"', (raw) => {
    expect(normalizeClass(raw).ok).toBe(false);
  });

  it('báo rõ khi lớp không phải lớp 4', () => {
    expect(normalizeClass('5/2')).toEqual({
      ok: false,
      error: 'Đây là trò chơi cho học sinh lớp 4. Lớp phải bắt đầu bằng số 4, ví dụ 4/14.',
    });
    expect(normalizeClass('')).toEqual({ ok: false, error: 'Em hãy nhập lớp nhé.' });
    expect(normalizeClass('xyz')).toEqual({ ok: false, error: 'Lớp chưa đúng dạng. Ví dụ: 4/14 hoặc 4A.' });
  });
});

describe('avatarForName', () => {
  it('ổn định và chỉ trả boy hoặc girl', () => {
    expect(avatarForName('nguyễn minh anh')).toBe(avatarForName('nguyễn minh anh'));
    const kinds = new Set(['an', 'bình', 'chi', 'dũng', 'giang', 'hà'].map(avatarForName));
    expect(kinds).toEqual(new Set(['boy', 'girl']));
  });
});
