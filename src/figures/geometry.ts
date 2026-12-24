/** Hình học SVG: 0° nằm ngang sang phải, góc tăng ngược chiều kim đồng hồ. */

export function polar(cx: number, cy: number, radius: number, degrees: number): { x: number; y: number } {
  const rad = (degrees * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
}

export function rayEnd(cx: number, cy: number, length: number, degrees: number): { x: number; y: number } {
  return polar(cx, cy, length, degrees);
}

/** Góc kim giờ / kim phút trên đồng hồ, 0° là hướng 12 giờ, tăng theo chiều kim đồng hồ. */
export function clockHandDegrees(hour: number, minute: number): { hour: number; minute: number } {
  const minuteDeg = minute * 6;
  const hourDeg = (hour % 12) * 30 + minute * 0.5;
  return { hour: hourDeg, minute: minuteDeg };
}

export function clockPoint(cx: number, cy: number, radius: number, degreesFrom12: number): { x: number; y: number } {
  const rad = ((degreesFrom12 - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

export function arcPath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  const start = polar(cx, cy, radius, startDeg);
  const end = polar(cx, cy, radius, endDeg);
  const sweep = endDeg - startDeg;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} ${sweepFlag} ${end.x} ${end.y}`;
}
