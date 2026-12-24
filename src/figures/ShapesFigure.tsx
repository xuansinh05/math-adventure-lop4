import { Group } from '@visx/group';
import { useId } from 'react';
import { FigureDefs } from './FigureDefs';
import { FIGURE_INK, FIGURE_STROKE } from './style';

export type ShapeKind = 'circle' | 'closed-curve' | 'separate-segments' | 'rectangle';

export interface ShapesFigureProps {
  shape: ShapeKind;
  label?: string;
  compact?: boolean;
}

export function ShapesFigure({ shape, label, compact = false }: ShapesFigureProps) {
  const size = compact ? 110 : 180;
  const uid = `shape-${useId().replace(/:/g, '')}`;

  return (
    <svg viewBox={`0 0 ${size} ${size + (label ? 22 : 0)}`} className="mx-auto h-auto w-full max-w-[11rem]" role="img">
      <FigureDefs id={uid} />
      <Group filter={`url(#${uid}-shadow)`}>
        {shape === 'circle' && (
          <>
            <circle cx={size / 2} cy={size / 2} r={size * 0.32} fill={`url(#${uid}-ray)`} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE} />
            <ellipse cx={size / 2 - 10} cy={size / 2 - 12} rx={12} ry={6} fill="#fff" opacity={0.45} />
          </>
        )}
        {shape === 'closed-curve' && (
          <path
            d={`M ${size * 0.28} ${size * 0.55} C ${size * 0.22} ${size * 0.28}, ${size * 0.55} ${size * 0.18}, ${size * 0.72} ${size * 0.38} C ${size * 0.9} ${size * 0.58}, ${size * 0.7} ${size * 0.82}, ${size * 0.42} ${size * 0.78} C ${size * 0.22} ${size * 0.74}, ${size * 0.3} ${size * 0.68}, ${size * 0.28} ${size * 0.55} Z`}
            fill={`url(#${uid}-mint)`}
            stroke={FIGURE_INK}
            strokeWidth={FIGURE_STROKE}
          />
        )}
        {shape === 'separate-segments' && (
          <>
            <line x1={size * 0.18} y1={size * 0.38} x2={size * 0.48} y2={size * 0.28} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE + 1} strokeLinecap="round" />
            <line x1={size * 0.52} y1={size * 0.7} x2={size * 0.84} y2={size * 0.52} stroke="#1d5fbf" strokeWidth={FIGURE_STROKE + 1} strokeLinecap="round" />
          </>
        )}
        {shape === 'rectangle' && (
          <>
            <rect x={size * 0.18} y={size * 0.28} width={size * 0.64} height={size * 0.42} rx={6} fill={`url(#${uid}-wood)`} stroke={FIGURE_INK} strokeWidth={FIGURE_STROKE} />
            <rect x={size * 0.24} y={size * 0.34} width={size * 0.52} height={size * 0.3} rx={3} fill={`url(#${uid}-paper)`} stroke={FIGURE_INK} strokeWidth={1.6} />
          </>
        )}
      </Group>
      {label && (
        <text x={size / 2} y={size + 14} textAnchor="middle" fill={FIGURE_INK} fontSize={13} fontWeight={700} fontFamily="Nunito, sans-serif">
          {label}
        </text>
      )}
    </svg>
  );
}
