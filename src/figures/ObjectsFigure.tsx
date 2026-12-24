export interface ObjectsFigureProps {
  emoji: string;
  count: number;
  groups?: number;
}

export function ObjectsFigure({ emoji, count, groups }: ObjectsFigureProps) {
  const items = Array.from({ length: count }, (_, i) => i);
  const groupSize = groups && groups > 0 ? Math.ceil(count / groups) : count;
  const chunks = groups && groups > 0 ? Array.from({ length: groups }, (_, g) => items.slice(g * groupSize, (g + 1) * groupSize)) : [items];

  return (
    <div className="flex flex-wrap justify-center gap-3" aria-hidden="true">
      {chunks.map((chunk, gi) => (
        <div key={gi} className="flex flex-wrap justify-center gap-1 rounded-lg border-2 border-wood-light bg-surface-raised px-2 py-2 shadow-card">
          {chunk.map((i) => (
            <span key={i} className="text-3xl drop-shadow-md sm:text-4xl">
              {emoji}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
