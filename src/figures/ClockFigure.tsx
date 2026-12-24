import { Group } from '@visx/group';
import { useId } from 'react';
import { FigureDefs } from './FigureDefs';
import { clockHandDegrees, clockPoint } from './geometry';
import { FIGURE_INK, FIGURE_STROKE } from './style';

export interface ClockFigureProps {
  hour: number;
  minute: number;
  compact?: boolean;
}

export function ClockFigure({ hour, minute, compact = false }: ClockFigureProps) {
  const size = compact ? 120 : 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 10;
  const uid = `clock-${useId().replace(/:/g, '')}`;
  const hands = clockHandDegrees(hour, minute);
  const hourTip = clockPoint(cx, cy, r * 0.5, hands.hour);
  const minTip = clockPoint(cx, cy, r * 0.72, hands.minute);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[12rem]" role="img">
      <FigureDefs id={uid} />
      <Group filter={`url(#${uid}-shadow)`}>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-gold)`} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE} />
        <circle cx={cx} cy={cy} r={r - 8} fill={`url(#${uid}-face)`} stroke={FIGURE_INK} strokeWidth={2} />
        <ellipse cx={cx - r * 0.25} cy={cy - r * 0.35} rx={r * 0.28} ry={r * 0.12} fill="#fff" opacity={0.45} />
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const p = clockPoint(cx, cy, r - 22, n * 30);
          return (
            <text key={n} x={p.x} y={p.y + 4} textAnchor="middle" fill={FIGURE_INK} fontSize={compact ? 10 : 14} fontWeight={800} fontFamily="Baloo 2, Nunito, sans-serif">
              {n}
            </text>
          );
        })}
        <line x1={cx} y1={cy} x2={hourTip.x} y2={hourTip.y} stroke={FIGURE_INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={minTip.x} y2={minTip.y} stroke="#1d5fbf" strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} fill="#c2410c" stroke={FIGURE_INK} strokeWidth={1.5} />
      </Group>
    </svg>
  );
}
