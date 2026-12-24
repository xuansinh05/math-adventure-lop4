export type NormalizeResult<T> = { ok: true; value: T } | { ok: false; error: string };

export interface NormalizedName {
  /** Họ tên để hiển thị, ví dụ "Nguyễn Minh Anh". */
  fullName: string;
  /** Khóa so khớp: chữ thường, NFC, giữ dấu. */
  nameKey: string;
}

export interface NormalizedClass {
  /** Tên lớp chuẩn, ví dụ "4/14", "4A", "4/DEMO". */
  className: string;
  classKey: string;
}

const NAME_MAX = 60;
const NAME_WORD = /^[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*$/u;

function capitalize(word: string): string {
  return word
    .split(/(['’-])/)
    .map((part) => part.charAt(0).toLocaleUpperCase('vi') + part.slice(1).toLocaleLowerCase('vi'))
    .join('');
}

export function normalizeName(raw: string): NormalizeResult<NormalizedName> {
  const collapsed = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (collapsed.length === 0) return { ok: false, error: 'Em hãy nhập họ và tên nhé.' };
  if (collapsed.length > NAME_MAX) return { ok: false, error: 'Họ tên dài quá, em kiểm tra lại nhé.' };
  const words = collapsed.split(' ');
  if (!words.every((word) => NAME_WORD.test(word))) {
    return { ok: false, error: 'Họ tên chỉ gồm chữ cái, không có số hay ký hiệu.' };
  }
  if (collapsed.replace(/[\s'’-]/g, '').length < 2) {
    return { ok: false, error: 'Họ tên ngắn quá, em nhập đầy đủ nhé.' };
  }
  const fullName = words.map(capitalize).join(' ');
  return { ok: true, value: { fullName, nameKey: fullName.toLocaleLowerCase('vi').normalize('NFC') } };
}

const CLASS_WITH_SEPARATOR = /^4\s*[/.\-\s]\s*(\d{1,2}|[A-Z]{1,4})$/;
const CLASS_LETTER = /^4([A-Z])(\d{0,2})$/;
const CLASS_ERROR = 'Lớp chưa đúng dạng. Ví dụ: 4/14 hoặc 4A.';

export function normalizeClass(raw: string): NormalizeResult<NormalizedClass> {
  const compact = raw
    .normalize('NFC')
    .trim()
    .toLocaleUpperCase('vi')
    .replace(/^LỚP\s*/, '')
    .replace(/\s+/g, ' ');
  if (compact.length === 0) return { ok: false, error: 'Em hãy nhập lớp nhé.' };

  const lettered = CLASS_LETTER.exec(compact.replace(/\s/g, ''));
  if (lettered) return ok(`4${lettered[1]}${lettered[2] ?? ''}`);

  const separated = CLASS_WITH_SEPARATOR.exec(compact);
  if (separated?.[1]) {
    const suffix = separated[1];
    if (/^\d+$/.test(suffix)) {
      const number = Number(suffix);
      if (number < 1) return { ok: false, error: CLASS_ERROR };
      return ok(`4/${number}`);
    }
    return ok(`4/${suffix}`);
  }

  if (/^[0-9]/.test(compact) && !compact.startsWith('4')) {
    return { ok: false, error: 'Đây là trò chơi cho học sinh lớp 4. Lớp phải bắt đầu bằng số 4, ví dụ 4/14.' };
  }
  return { ok: false, error: CLASS_ERROR };
}

function ok(className: string): NormalizeResult<NormalizedClass> {
  return { ok: true, value: { className, classKey: className } };
}

export type AvatarKind = 'boy' | 'girl';

/** Chọn ảnh đại diện ổn định theo tên (cùng tên luôn ra cùng ảnh). */
export function avatarForName(nameKey: string): AvatarKind {
  let hash = 0;
  for (const char of nameKey) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return hash % 2 === 0 ? 'boy' : 'girl';
}
