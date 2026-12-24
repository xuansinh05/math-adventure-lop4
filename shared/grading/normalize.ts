const SPACES = /[\s\u00a0\u202f\u2009]+/g;
const THOUSANDS_WITH_DOTS = /^-?\d{1,3}(\.\d{3})+$/;
const DECIMAL = /^(-?)(\d+)(?:\.(\d+))?$/;

/**
 * Chuẩn hóa một giá trị học sinh nhập để so sánh:
 * - bỏ mọi dấu cách (kể cả NBSP) và dấu chấm phân cách hàng nghìn ("6.000" → "6000");
 * - dấu phẩy là dấu thập phân ("2,5" → "2.5"); bỏ số 0 thừa ở đầu và ở cuối phần thập phân;
 * - phân số giữ nguyên dạng ("6/8" khác "3/4"); chữ được viết thường.
 */
export function normalizeValue(input: string): string {
  let value = input.replace(SPACES, '').toLowerCase();
  if (THOUSANDS_WITH_DOTS.test(value)) value = value.replaceAll('.', '');
  value = value.replace(',', '.');
  const match = DECIMAL.exec(value);
  if (!match) return value;
  const [, sign, int = '', frac = ''] = match;
  const intPart = int.replace(/^0+(?=\d)/, '');
  const fracPart = frac.replace(/0+$/, '');
  return `${sign}${intPart}${fracPart ? `.${fracPart}` : ''}`;
}

/** So sánh câu trả lời với đáp án sau khi chuẩn hóa; giá trị rỗng hoặc không phải chuỗi luôn sai. */
export function valuesEqual(response: unknown, answer: string): boolean {
  if (typeof response !== 'string') return false;
  const normalized = normalizeValue(response);
  return normalized !== '' && normalized === normalizeValue(answer);
}
