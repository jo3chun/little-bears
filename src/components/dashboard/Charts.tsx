/** Small, accessible single-series bar charts (one hue, values written as text). */

export function HBarList({
  rows,
  color,
  emptyLabel,
}: {
  rows: { label: string; value: number | null; detail?: string }[];
  color: string;
  emptyLabel: string;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-3 sm:grid-cols-[9rem_1fr_4rem]">
          <span className="truncate text-sm font-bold">{r.label}</span>
          <span className="relative h-4 rounded-full bg-cream-deep" title={r.detail}>
            {r.value !== null ? (
              <span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${Math.max(2, Math.round(r.value * 100))}%`, background: color }}
              />
            ) : null}
          </span>
          <span className="text-right text-sm font-extrabold tabular-nums">
            {r.value !== null ? `${Math.round(r.value * 100)}%` : <span className="font-semibold text-muted">{emptyLabel}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({
  data,
  color,
  label,
  unit,
}: {
  data: { key: string; label: string; value: number }[];
  color: string;
  label: string;
  unit: (n: number) => string;
}) {
  const max = Math.max(5, ...data.map((d) => d.value));
  return (
    <figure>
      <figcaption className="sr-only">{label}</figcaption>
      <div className="relative flex h-40 items-end gap-2 border-b-2 border-line px-1 sm:gap-4">
        {[0.5, 1].map((g) => (
          <span key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${g * 100}%` }} aria-hidden="true" />
        ))}
        {data.map((d) => (
          <div key={d.key} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${d.label}: ${unit(d.value)}`}>
            <span className="mb-1 text-xs font-extrabold tabular-nums">{d.value > 0 ? d.value : ''}</span>
            <span
              className="w-full max-w-10 rounded-t-[4px]"
              style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? 4 : 0, background: color }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 px-1 sm:gap-4" aria-hidden="true">
        {data.map((d) => (
          <span key={d.key} className="flex-1 text-center text-xs font-semibold text-muted">
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.label}</th>
              <td>{unit(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
