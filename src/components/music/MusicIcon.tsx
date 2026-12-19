import { Emoji } from '../exercises/LiteracyVisuals';
import { noteColour } from '../../services/music';

const emojis: Record<string, string> = {
  piano: '🎹',
  bells: '🔔',
  guitar: '🎸',
  violin: '🎻',
  trumpet: '🎺',
  drum: '🥁',
  clap: '👏',
  bird: '🐦',
  bee: '🐝',
  owl: '🦉',
  frog: '🐸',
  duck: '🦆',
  cow: '🐄',
  clock: '⏰',
  doorbell: '🛎️',
  rain: '🌧️',
  horn: '🚗',
  high: '🐦',
  low: '🐻',
  loud: '🦁',
  quiet: '🐭',
  fast: '🐇',
  slow: '🐢',
  wind: '🌬️',
  rest: '🤫',
};

const C = '#3B3A36';

function Xylophone({ size }: { size: number }) {
  const bars = ['#D9796A', '#E39A5B', '#E5C35E', '#93B37E', '#5FA7A0', '#6F95C7'];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M10 34 L90 46 M10 74 L90 62" stroke="#A8764D" strokeWidth="5" strokeLinecap="round" />
      {bars.map((c, i) => {
        const x = 14 + i * 13;
        const h = 50 - i * 5;
        const y = 54 - h / 2;
        return <rect key={c} x={x} y={y} width="10" height={h} rx="3" fill={c} stroke={C} strokeOpacity="0.25" />;
      })}
      <path d="M62 12 L80 30" stroke="#A8764D" strokeWidth="4" strokeLinecap="round" />
      <circle cx="58" cy="9" r="6" fill="#E9A48A" stroke={C} strokeOpacity="0.3" />
    </svg>
  );
}

function Tambourine({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="34" fill="#F3E0C8" stroke="#C08D62" strokeWidth="9" />
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const r = (a * Math.PI) / 180;
        return <ellipse key={a} cx={50 + Math.cos(r) * 34} cy={50 + Math.sin(r) * 34} rx="7" ry="5" fill="#D9C27A" stroke={C} strokeOpacity="0.35" transform={`rotate(${a + 90} ${50 + Math.cos(r) * 34} ${50 + Math.sin(r) * 34})`} />;
      })}
    </svg>
  );
}

function Maracas({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g transform="rotate(-20 35 55)">
        <rect x="31" y="52" width="8" height="38" rx="4" fill="#A8764D" />
        <ellipse cx="35" cy="34" rx="17" ry="22" fill="#D9796A" />
        <path d="M22 30 Q35 38 48 30" stroke="#FAF2DD" strokeWidth="3" fill="none" />
      </g>
      <g transform="rotate(20 65 55)">
        <rect x="61" y="52" width="8" height="38" rx="4" fill="#A8764D" />
        <ellipse cx="65" cy="34" rx="17" ry="22" fill="#E5C35E" />
        <path d="M52 30 Q65 38 78 30" stroke="#FAF2DD" strokeWidth="3" fill="none" />
      </g>
    </svg>
  );
}

function Flute({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g transform="rotate(-30 50 50)">
        <rect x="6" y="43" width="88" height="14" rx="7" fill="#C9CED6" stroke={C} strokeOpacity="0.35" />
        {[30, 42, 54, 66, 78].map((x) => (
          <circle key={x} cx={x} cy="50" r="3.2" fill={C} fillOpacity="0.6" />
        ))}
        <ellipse cx="16" cy="50" rx="4" ry="3" fill={C} fillOpacity="0.6" />
      </g>
    </svg>
  );
}

/** Hit or shake: a beater striking a drum with little motion lines. */
function Percussion({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="45" cy="70" rx="30" ry="10" fill="#E9A48A" stroke={C} strokeOpacity="0.4" strokeWidth="2" />
      <path d="M15 70 V82 Q45 96 75 82 V70" fill="#D9796A" stroke={C} strokeOpacity="0.4" strokeWidth="2" />
      <path d="M85 18 L52 62" stroke="#A8764D" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="64" r="6" fill="#F3E0C8" stroke={C} strokeOpacity="0.4" />
      <path d="M22 50 l-8 -8 M32 44 l-3 -11 M64 46 l6 -9" stroke={C} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

/** Strings: four strings with a finger plucking one. */
function Strings({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="22" y="10" width="56" height="80" rx="10" fill="#F3E0C8" stroke="#C08D62" strokeWidth="3" />
      {[34, 46, 58, 70].map((x, i) => (
        <path key={x} d={i === 1 ? `M${x} 14 Q${x + 7} 50 ${x} 86` : `M${x} 14 V86`} stroke={C} strokeWidth="2.5" opacity="0.7" fill="none" />
      ))}
      <path d="M50 50 q8 -2 14 4" stroke="#E9A48A" strokeWidth="9" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Contour({ size, dir }: { size: number; dir: 'up' | 'down' | 'same' }) {
  const ys = dir === 'up' ? [78, 60, 42, 24] : dir === 'down' ? [24, 42, 60, 78] : [51, 51, 51, 51];
  const notes = dir === 'down' ? [7, 5, 4, 2] : dir === 'up' ? [0, 2, 4, 5] : [4, 4, 4, 4];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={`M14 ${ys[0]} L86 ${ys[3]}`} stroke={C} strokeOpacity="0.25" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
      {ys.map((y, i) => (
        <circle key={i} cx={14 + i * 24} cy={y} r="10" fill={noteColour(notes[i])} stroke={C} strokeOpacity="0.3" strokeWidth="2" />
      ))}
    </svg>
  );
}

function Numbered({ size, n }: { size: number; n: 1 | 2 }) {
  return (
    <span
      className="numeral flex items-center justify-center rounded-full bg-cream text-charcoal"
      style={{ width: size * 0.8, height: size * 0.8, fontSize: size * 0.55, border: '4px solid #D9D2C3' }}
      aria-hidden="true"
    >
      {n}
    </span>
  );
}

/** Picture for an instrument, a sound, or a music idea such as high, low, up or down. */
export function MusicIcon({ id, size = 64 }: { id: string; size?: number }) {
  switch (id) {
    case 'xylophone':
      return <Xylophone size={size} />;
    case 'tambourine':
      return <Tambourine size={size} />;
    case 'maracas':
      return <Maracas size={size} />;
    case 'flute':
      return <Flute size={size} />;
    case 'percussion':
      return <Percussion size={size} />;
    case 'strings':
      return <Strings size={size} />;
    case 'up':
    case 'down':
    case 'same':
      return <Contour size={size} dir={id} />;
    case 'first':
      return <Numbered size={size} n={1} />;
    case 'second':
      return <Numbered size={size} n={2} />;
    default:
      return <Emoji e={emojis[id] ?? '🎵'} size={size * 0.85} />;
  }
}

/** A coloured note bubble with its name. */
export function NoteBubble({ n, label, size = 56 }: { n: number; label: string; size?: number }) {
  return (
    <span
      className="flex items-center justify-center rounded-full font-black text-white shadow-soft"
      style={{ width: size, height: size, background: noteColour(n), fontSize: size * (label.length > 2 ? 0.3 : 0.42), textShadow: '0 1px 2px rgba(0,0,0,0.25)' }}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}

/** A tiny melody drawing: coloured dots higher or lower. */
export function MelodyDots({ notes, width = 150 }: { notes: number[]; width?: number }) {
  const min = Math.min(...notes) - 2;
  const max = Math.max(...notes) + 2;
  const h = 70;
  const step = width / notes.length;
  return (
    <svg width={width} height={h + 16} viewBox={`0 0 ${width} ${h + 16}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="0" x2={width} y1={8 + (i * h) / 4} y2={8 + (i * h) / 4} stroke="#D9D2C3" strokeWidth="1.5" />
      ))}
      {notes.map((n, i) => {
        const y = 8 + h - ((n - min) / (max - min || 1)) * h;
        return <circle key={i} cx={step * i + step / 2} cy={y} r="10" fill={noteColour(n)} stroke="#3B3A36" strokeOpacity="0.3" strokeWidth="2" />;
      })}
    </svg>
  );
}

/** A rhythm card: a clap for a sound, a small dot for a rest. */
export function RhythmDots({ pattern, size = 40, lit = -1 }: { pattern: number[]; size?: number; lit?: number }) {
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      {pattern.map((x, i) => (
        <span
          key={i}
          className={`flex items-center justify-center rounded-full transition ${lit === i ? 'scale-110 bg-mustard-soft' : ''}`}
          style={{ width: size, height: size }}
        >
          {x ? <Emoji e="👏" size={size * 0.8} /> : <span className="rounded-full bg-line" style={{ width: size * 0.3, height: size * 0.3 }} />}
        </span>
      ))}
    </span>
  );
}
