import type { Group } from '../../types';
import { ObjectIcon } from './ObjectIcon';

/**
 * Shows a group of objects in calm rows of up to five (like a ten-frame),
 * which helps children see quantities at a glance.
 */
export function ObjectGroup({ group, size = 44, className = '' }: { group: Group; size?: number; className?: string }) {
  const rows: number[] = [];
  let left = group.count;
  while (left > 0) {
    rows.push(Math.min(5, left));
    left -= 5;
  }
  return (
    <div className={`flex flex-col items-center gap-1 ${className}`} aria-hidden="true">
      {rows.map((n, r) => (
        <div key={r} className="flex gap-1">
          {Array.from({ length: n }, (_, i) => (
            <ObjectIcon key={i} kind={group.object} size={size} />
          ))}
        </div>
      ))}
    </div>
  );
}
