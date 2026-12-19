import type { Subject } from '../../types';
import { ObjectIcon } from '../common/ObjectIcon';
import { MusicIcon } from '../music/MusicIcon';

/** A small, calm illustration for each learning world. */
export function SubjectArt({ subject, size = 56 }: { subject: Subject; size?: number }) {
  if (subject === 'numbers') {
    return (
      <span className="flex items-center gap-1" aria-hidden="true">
        <ObjectIcon kind="apple" size={size * 0.8} />
        <span className="numeral" style={{ fontSize: size * 0.8 }}>
          123
        </span>
      </span>
    );
  }
  if (subject === 'reading') {
    return (
      <span className="flex items-center gap-2" aria-hidden="true">
        <span className="letter font-black" style={{ fontSize: size * 0.85 }}>
          Abc
        </span>
        <span className="emoji" style={{ fontSize: size * 0.7 }}>
          📖
        </span>
      </span>
    );
  }
  if (subject === 'music') {
    return (
      <span className="flex items-center gap-1" aria-hidden="true">
        <MusicIcon id="xylophone" size={size * 1.05} />
        <span className="emoji" style={{ fontSize: size * 0.7 }}>
          🎵
        </span>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      <span className="letter font-black italic" style={{ fontSize: size * 0.85 }}>
        a
      </span>
      <svg width={size * 1.1} height={size * 0.6} viewBox="0 0 110 60" fill="none">
        <path d="M5 45 C 25 5, 45 5, 55 30 S 90 55, 105 15" stroke="#9C5239" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" />
      </svg>
      <span className="emoji" style={{ fontSize: size * 0.7 }}>
        ✏️
      </span>
    </span>
  );
}
