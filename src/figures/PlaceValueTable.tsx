import { FIGURE_INK } from './style';

export interface PlaceValueTableProps {
  columns: string[];
  values: string[];
  highlight?: number;
}

export function PlaceValueTable({ columns, values, highlight }: PlaceValueTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto min-w-[16rem] border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th
                key={col}
                className={`rounded-md border-2 px-2 py-1 font-display text-sm font-bold sm:text-base ${
                  highlight === i ? 'border-challenge bg-challenge-soft text-ink' : 'border-border-strong bg-primary-soft text-ink'
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {values.map((value, i) => (
              <td
                key={`${columns[i] ?? i}-${value}`}
                className={`rounded-md border-2 px-2 py-2 font-display text-2xl font-extrabold shadow-card ${
                  highlight === i ? 'border-challenge bg-reward-soft' : 'border-wood-light bg-surface-raised'
                }`}
                style={{ color: FIGURE_INK }}
              >
                {value}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
