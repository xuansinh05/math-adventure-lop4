import { describe, expect, it } from 'vitest';
import { normalizeValue, valuesEqual } from './normalize';

describe('normalizeValue', () => {
  it('bỏ dấu cách, NBSP và dấu chấm phân cách hàng nghìn', () => {
    expect(normalizeValue('6 000')).toBe('6000');
    expect(normalizeValue('6\u00a0000')).toBe('6000');
    expect(normalizeValue('6\u202f000')).toBe('6000');
    expect(normalizeValue('6.000')).toBe('6000');
    expect(normalizeValue('1.234.567')).toBe('1234567');
    expect(normalizeValue(' 6000 ')).toBe('6000');
  });

  it('đổi dấu phẩy thập phân sang dấu chấm và bỏ số 0 thừa', () => {
    expect(normalizeValue('2,5')).toBe('2.5');
    expect(normalizeValue('2,50')).toBe('2.5');
    expect(normalizeValue('3,0')).toBe('3');
    expect(normalizeValue('0,25')).toBe('0.25');
  });

  it('bỏ số 0 ở đầu số nguyên', () => {
    expect(normalizeValue('007')).toBe('7');
    expect(normalizeValue('0')).toBe('0');
  });

  it('giữ dạng phân số, chỉ bỏ dấu cách', () => {
    expect(normalizeValue(' 3 / 4 ')).toBe('3/4');
    expect(normalizeValue('6/8')).toBe('6/8');
  });

  it('giá trị không phải số được so không phân biệt hoa thường và dấu cách', () => {
    expect(normalizeValue(' Góc Nhọn ')).toBe('gócnhọn');
    expect(valuesEqual('GÓC nhọn', 'góc nhọn')).toBe(true);
  });
});

describe('valuesEqual', () => {
  it('chấp nhận các cách viết khác nhau của cùng một số', () => {
    expect(valuesEqual('6 000', '6000')).toBe(true);
    expect(valuesEqual('6.000', '6000')).toBe(true);
    expect(valuesEqual('2.5', '2,5')).toBe(true);
  });

  it('từ chối số khác và phân số khác dạng', () => {
    expect(valuesEqual('6001', '6000')).toBe(false);
    expect(valuesEqual('6/8', '3/4')).toBe(false);
  });

  it('từ chối giá trị rỗng hoặc không phải chuỗi', () => {
    expect(valuesEqual('', '')).toBe(false);
    expect(valuesEqual('   ', '0')).toBe(false);
    expect(valuesEqual(undefined, '0')).toBe(false);
    expect(valuesEqual(6000 as unknown as string, '6000')).toBe(false);
  });
});
