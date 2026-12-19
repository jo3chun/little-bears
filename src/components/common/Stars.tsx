import { ObjectIcon } from './ObjectIcon';

export function StarRow({ filled, total = 3, size = 28, label }: { filled: number; total?: number; size?: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ?? `${filled} / ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < filled ? '' : 'opacity-25 grayscale'}>
          <ObjectIcon kind="star" size={size} />
        </span>
      ))}
    </span>
  );
}
