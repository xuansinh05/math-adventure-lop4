import { describe, expect, it } from 'vitest';
import { clockHandDegrees, polar, rayEnd } from './geometry';

describe('geometry', () => {
  it('tia 0° nằm ngang sang phải', () => {
    expect(rayEnd(0, 0, 10, 0)).toEqual({ x: 10, y: 0 });
  });

  it('góc 90° hướng lên trên màn hình', () => {
    const p = polar(0, 0, 10, 90);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(-10);
  });

  it('góc 120° đúng số đo', () => {
    const p = polar(0, 0, 100, 120);
    expect(p.x).toBeCloseTo(-50);
    expect(p.y).toBeCloseTo(-86.6025, 3);
  });

  it('kim đồng hồ lúc 3 giờ tạo góc vuông với kim phút', () => {
    expect(clockHandDegrees(3, 0)).toEqual({ hour: 90, minute: 0 });
  });

  it('kim giờ lúc 3 giờ 30 lệch nửa giờ', () => {
    expect(clockHandDegrees(3, 30).hour).toBe(105);
  });
});
