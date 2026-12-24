import { Group } from '@visx/group';
import { useId } from 'react';
import { FigureDefs } from './FigureDefs';
import { polar } from './geometry';
import { FIGURE_INK, FIGURE_STROKE } from './style';

export interface ProtractorFigureProps {
  degrees: number;
  vertexLabel?: string;
  rayLabels?: [string, string];
  compact?: boolean;
}

export function ProtractorFigure({ degrees, vertexLabel, rayLabels, compact = false }: ProtractorFigureProps) {
  const w = compact ? 180 : 280;
  const h = compact ? 110 : 170;
  const cx = w / 2;
  const cy = h - (compact ? 16 : 22);
  const r = compact ? 78 : 128;
  const uid = `prot-${useId().replace(/:/g, '')}`;
  const ticks = Array.from({ length: 19 }, (_, i) => i * 10);
  const rayB = polar(cx, cy, r - 8, degrees);
  const rayA = polar(cx, cy, r - 8, 0);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full max-w-[20rem]" role="img">
      <FigureDefs id={uid} />
      <Group filter={`url(#${uid}-shadow)`}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`}
          fill={`url(#${uid}-paper)`}
          stroke={FIGURE_INK}
          strokeWidth={FIGURE_STROKE}
        />
        <path
          d={`M ${cx - r + 10} ${cy} A ${r - 10} ${r - 10} 0 0 1 ${cx + r - 10} ${cy}`}
          fill="none"
          stroke="#fff"
          strokeWidth={3}
          opacity={0.7}
        />
        {ticks.map((deg) => {
          const outer = polar(cx, cy, r - 2, deg);
          const inner = polar(cx, cy, r - (deg % 30 === 0 ? 16 : 10), deg);
          const label = polar(cx, cy, r - 26, deg);
          return (
            <g key={deg}>
              <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke={FIGURE_INK} strokeWidth={deg % 30 === 0 ? 2 : 1.2} />
              {deg % 10 === 0 && (
                <text
                  x={label.x}
                  y={label.y + 3}
                  textAnchor="middle"
                  fill={FIGURE_INK}
                  fontSize={compact ? 7 : 9}
                  fontWeight={700}
                  fontFamily="Nunito, sans-serif"
                >
                  {deg}
                </text>
              )}
            </g>
          );
        })}
        <line x1={cx} y1={cy} x2={rayA.x} y2={rayA.y} stroke="#c2410c" strokeWidth={FIGURE_STROKE} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={rayB.x} y2={rayB.y} stroke="#1d5fbf" strokeWidth={FIGURE_STROKE} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} fill={`url(#${uid}-gold)`} stroke={FIGURE_INK} strokeWidth={2} />
      </Group>
      {vertexLabel && (
        <text x={cx - 16} y={cy + 16} fill={FIGURE_INK} fontSize={14} fontWeight={800} fontFamily="Baloo 2, Nunito, sans-serif">
          {vertexLabel}
        </text>
      )}
      {rayLabels?.[0] && (
        <text x={rayA.x + 6} y={rayA.y + 4} fill={FIGURE_INK} fontSize={14} fontWeight={800}>
          {rayLabels[0]}
        </text>
      )}
      {rayLabels?.[1] && (
        <text x={rayB.x} y={rayB.y - 6} fill={FIGURE_INK} fontSize={14} fontWeight={800}>
          {rayLabels[1]}
        </text>
      )}
    </svg>
  );
}
