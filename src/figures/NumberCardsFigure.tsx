export function NumberCardsFigure({ values }: { values: string[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Các thẻ số">
      {values.map((value) => (
        <li
          key={value}
          className="flex min-h-14 min-w-14 items-center justify-center rounded-lg border-[3px] border-wood-light bg-linear-to-b from-surface-raised to-parchment px-3 font-display text-2xl font-extrabold text-ink shadow-card"
        >
          {value}
        </li>
      ))}
    </ul>
  );
}
