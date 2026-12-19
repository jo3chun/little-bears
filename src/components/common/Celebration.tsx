import { ObjectIcon } from './ObjectIcon';

/** A soft burst of a few stars floating up. Hidden entirely when reduced motion is preferred. */
export function Celebration({ seed }: { seed: number }) {
  const items = [-110, -60, -15, 35, 85, 125];
  return (
    <div key={seed} className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center" aria-hidden="true">
      {items.map((dx, i) => (
        <span
          key={i}
          className="anim-float absolute"
          style={{ ['--dx' as string]: `${dx}px`, animationDelay: `${i * 70}ms` }}
        >
          <ObjectIcon kind={i % 3 === 1 ? 'flower' : 'star'} size={i % 2 ? 26 : 34} />
        </span>
      ))}
    </div>
  );
}
