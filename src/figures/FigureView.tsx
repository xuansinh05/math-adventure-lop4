import type { ReactNode } from 'react';
import type { Figure } from '../../shared/types';
import { AngleFigure } from './AngleFigure';
import { ClockFigure } from './ClockFigure';
import { NumberCardsFigure } from './NumberCardsFigure';
import { ObjectsFigure } from './ObjectsFigure';
import { PlaceValueTable } from './PlaceValueTable';
import { ProtractorFigure } from './ProtractorFigure';
import { ShapesFigure, type ShapeKind } from './ShapesFigure';

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function strList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function rayLabels(value: unknown): [string, string] | undefined {
  if (!Array.isArray(value) || value.length < 2) return undefined;
  const a = value[0];
  const b = value[1];
  return typeof a === 'string' && typeof b === 'string' ? [a, b] : undefined;
}

export function FigureView({ figure, compact = false }: { figure: Figure; compact?: boolean }) {
  const p = figure.props;
  const alt = figure.alt ?? 'Hình minh họa';

  let body: ReactNode;
  switch (figure.kind) {
    case 'angle':
      body = (
        <AngleFigure
          degrees={num(p.degrees, 60)}
          vertexLabel={typeof p.vertexLabel === 'string' ? p.vertexLabel : undefined}
          rayLabels={rayLabels(p.rayLabels)}
          showArc={p.showArc !== false}
          compact={compact}
        />
      );
      break;
    case 'protractor':
      body = (
        <ProtractorFigure
          degrees={num(p.degrees, 90)}
          vertexLabel={typeof p.vertexLabel === 'string' ? p.vertexLabel : undefined}
          rayLabels={rayLabels(p.rayLabels)}
          compact={compact}
        />
      );
      break;
    case 'clock':
      body = <ClockFigure hour={num(p.hour, 3)} minute={num(p.minute, 0)} compact={compact} />;
      break;
    case 'shapes':
      body = <ShapesFigure shape={(str(p.shape, 'circle') as ShapeKind) || 'circle'} label={typeof p.label === 'string' ? p.label : undefined} compact={compact} />;
      break;
    case 'place-value-table':
      body = (
        <PlaceValueTable
          columns={strList(p.columns)}
          values={strList(p.values)}
          highlight={typeof p.highlight === 'number' ? p.highlight : undefined}
        />
      );
      break;
    case 'number-cards':
      body = <NumberCardsFigure values={strList(p.values)} />;
      break;
    case 'objects':
      body = <ObjectsFigure emoji={str(p.emoji, '📦')} count={num(p.count, 1)} groups={typeof p.groups === 'number' ? p.groups : undefined} />;
      break;
    default:
      body = <p className="text-ink-muted">Hình chưa hỗ trợ.</p>;
  }

  return (
    <figure className={compact ? 'm-0' : 'mx-auto my-3 max-w-lg rounded-xl border-2 border-wood-light bg-parchment/80 p-3 shadow-card'}>
      {body}
      {!compact && <figcaption className="sr-only">{alt}</figcaption>}
    </figure>
  );
}
