import { Group } from '@visx/group';
import { useId } from 'react';
import { FigureDefs } from './FigureDefs';
import { polar } from './geometry';
import { FIGURE_INK, FIGURE_STROKE } from './style';

export interface AngleFigureProps {
  degrees: number;
  vertexLabel?: string;
  rayLabels?: [string, string];
  showArc?: boolean;
  compact?: boolean;
}

export function AngleFigure({ degrees, vertexLabel, rayLabels, showArc = true, compact = false }: AngleFigureProps) {
  const size = compact ? 120 : 220;
  const cx = compact ? 28 : 48;
  const cy = compact ? 92 : 168;
  const len = compact ? 78 : 148;
  const uid = `angle-${useId().replace(/:/g, '')}`;
  const endA = polar(cx, cy, len, 0);
  const endB = polar(cx, cy, len, degrees);
  const arcR = compact ? 22 : 36;
  const square = degrees === 90 && showArc;
  const arcEnd = polar(cx, cy, arcR, degrees);
  const labelA = polar(cx, cy, len + (compact ? 10 : 16), 0);
  const labelB = polar(cx, cy, len + (compact ? 10 : 16), degrees);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full max-w-[16rem]" role="img" aria-hidden={compact}>
      <FigureDefs id={uid} />
      <Group filter={`url(#${uid}-shadow)`}>
        <line x1={cx} y1={cy} x2={endA.x} y2={endA.y} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE + 3} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={endB.x} y2={endB.y} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE + 3} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={endA.x} y2={endA.y} stroke={`url(#${uid}-ray)`} strokeWidth={FIGURE_STROKE} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={endB.x} y2={endB.y} stroke={`url(#${uid}-ray)`} strokeWidth={FIGURE_STROKE} strokeLinecap="round" />
        {showArc && !square && (
          <path
            d={`M ${polar(cx, cy, arcR, 0).x} ${polar(cx, cy, arcR, 0).y} A ${arcR} ${arcR} 0 ${degrees > 180 ? 1 : 0} 0 ${arcEnd.x} ${arcEnd.y}`}
            fill="none"
            stroke="#c2410c"
            strokeWidth={FIGURE_STROKE}
            strokeLinecap="round"
          />
        )}
        {square && (
          <path
            d={`M ${cx + 16} ${cy} L ${cx + 16} ${cy - 16} L ${cx} ${cy - 16}`}
            fill="none"
            stroke="#c2410c"
            strokeWidth={FIGURE_STROKE}
            strokeLinejoin="round"
          />
        )}
        <circle cx={cx} cy={cy} r={compact ? 5 : 7} fill={`url(#${uid}-gold)`} stroke={FIGURE_INK} strokeWidth={2} />
        <ellipse cx={cx - 1.5} cy={cy - 2} rx={2} ry={1.2} fill="#fff" opacity={0.8} />
      </Group>
      {vertexLabel && (
        <text x={cx - 14} y={cy + 18} fill={FIGURE_INK} fontSize={compact ? 12 : 16} fontWeight={800} fontFamily="Baloo 2, Nunito, sans-serif">
          {vertexLabel}
        </text>
      )}
      {rayLabels?.[0] && (
        <text x={labelA.x} y={labelA.y + 4} fill={FIGURE_INK} fontSize={compact ? 12 : 16} fontWeight={800} fontFamily="Baloo 2, Nunito, sans-serif">
          {rayLabels[0]}
        </text>
      )}
      {rayLabels?.[1] && (
        <text x={labelB.x - 6} y={labelB.y} fill={FIGURE_INK} fontSize={compact ? 12 : 16} fontWeight={800} fontFamily="Baloo 2, Nunito, sans-serif">
          {rayLabels[1]}
        </text>
      )}
    </svg>
  );
}
