import type { ReactElement } from 'react';
import type { ObjectKind } from '../../types';

/**
 * Simple, calm SVG illustrations in the Montessori palette.
 * All drawings share a 64x64 viewBox so they line up neatly in groups.
 */
const drawings: Record<ObjectKind, ReactElement> = {
  apple: (
    <g>
      <path d="M32 18c-4-4-14-5-19 3-5 9-1 24 6 30 4 4 8 4 13 2 5 2 9 2 13-2 7-6 11-21 6-30-5-8-15-7-19-3z" fill="#D98B76" />
      <path d="M20 26c-2 4-2 9 0 13" stroke="#F3C9BA" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M32 19c0-5 1-8 4-11" stroke="#7A5C44" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M35 12c4-5 10-5 13-3-2 5-8 7-13 3z" fill="#8FA582" />
    </g>
  ),
  block: (
    <g>
      <path d="M12 22l20-10 20 10-20 10z" fill="#EBD3A8" />
      <path d="M12 22v22l20 10V32z" fill="#E2C08D" />
      <path d="M52 22v22L32 54V32z" fill="#C9A574" />
      <path d="M12 22l20-10 20 10v22L32 54 12 44z" fill="none" stroke="#A9865A" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="22" cy="38" r="3.2" fill="#A9865A" opacity=".55" />
    </g>
  ),
  star: (
    <g>
      <path
        d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z"
        fill="#E5C77A"
        stroke="#C9A957"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M26 26l4-8" stroke="#F6E6B8" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  flower: (
    <g>
      <path d="M32 36v20" stroke="#8FA582" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 50c-6-1-10-5-11-10 6 0 10 4 11 10z" fill="#A8B9A0" />
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="32" cy="17" rx="7" ry="10" fill="#E3A48F" transform={`rotate(${r} 32 27)`} />
      ))}
      <circle cx="32" cy="27" r="6.5" fill="#E5C77A" />
    </g>
  ),
  ball: (
    <g>
      <circle cx="32" cy="33" r="21" fill="#A9C3D5" />
      <path d="M13 28c10 6 28 6 38 0" stroke="#FAF7F0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M17 44c9-6 22-6 31 0" stroke="#E5C77A" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="33" r="21" fill="none" stroke="#7E9DB2" strokeWidth="1.5" />
    </g>
  ),
  duck: (
    <g>
      <path d="M14 38c0-6 6-9 12-8l6 1c4-1 6-4 6-9 0-6 5-10 10-10s9 4 9 9c0 4-2 7-5 8 4 4 4 13-3 18-6 4-16 5-24 3-7-2-11-6-11-12z" fill="#E8CF86" />
      <path d="M56 21l7 2-7 3z" fill="#D99A82" />
      <circle cx="50" cy="19" r="2.2" fill="#343A35" />
      <path d="M22 38c5 4 13 4 17 0" stroke="#D4B865" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  fish: (
    <g>
      <path d="M8 32c8-12 26-16 38-6l10-8v28l-10-8C34 48 16 44 8 32z" fill="#8FB0C6" />
      <path d="M26 24c3 5 3 11 0 16" stroke="#C7DAE6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="17" cy="30" r="2.4" fill="#343A35" />
    </g>
  ),
  cat: (
    <g>
      <path d="M14 22l4-14 10 8h8l10-8 4 14c3 5 3 13 0 18-4 8-12 12-18 12s-14-4-18-12c-3-5-3-13 0-18z" fill="#C9B8A6" />
      <path d="M19 13l2 7M45 13l-2 7" stroke="#E3A48F" strokeWidth="3" strokeLinecap="round" />
      <circle cx="25" cy="32" r="2.6" fill="#343A35" />
      <circle cx="39" cy="32" r="2.6" fill="#343A35" />
      <path d="M30 38h4l-2 2.5z" fill="#D99A82" />
      <path d="M32 40.5c-1 2-3 3-5 2M32 40.5c1 2 3 3 5 2" stroke="#6D6158" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M12 36l8 1M12 41l8-1M52 36l-8 1M52 41l-8-1" stroke="#8E7F72" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  ),
  bird: (
    <g>
      <path d="M10 36c0-12 10-20 22-20 8 0 14 4 17 10l8 1-7 5c0 10-9 18-21 18S10 46 10 36z" fill="#A8B9A0" />
      <path d="M20 36c4-6 12-7 18-3-3 7-12 9-18 3z" fill="#8FA582" />
      <circle cx="42" cy="27" r="2.4" fill="#343A35" />
      <path d="M26 50l-2 6M33 50l1 6" stroke="#B88A70" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  leaf: (
    <g>
      <path d="M12 52C10 30 24 12 52 10c2 26-14 42-40 42z" fill="#A8B9A0" />
      <path d="M12 52C22 40 32 30 46 16" stroke="#7F9776" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M24 40l-2-9M30 34l-1-9M36 28l8 1M28 38l9 1" stroke="#7F9776" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  car: (
    <g>
      <path d="M6 40v-6c0-3 2-5 5-5h6l6-9c1-2 3-3 5-3h12c2 0 4 1 5 3l5 9h3c3 0 5 2 5 5v6z" fill="#D99A82" />
      <path d="M24 29l4-7h6v7zM38 29v-7h3l4 7z" fill="#DCEAF2" />
      <rect x="6" y="38" width="52" height="5" rx="2.5" fill="#C27E66" />
      <circle cx="18" cy="44" r="6" fill="#343A35" />
      <circle cx="18" cy="44" r="2.2" fill="#C9C2B5" />
      <circle cx="46" cy="44" r="6" fill="#343A35" />
      <circle cx="46" cy="44" r="2.2" fill="#C9C2B5" />
    </g>
  ),
  snail: (
    <g>
      <path d="M6 50c4-2 8-2 12-2h32c4 0 7-3 8-7l2-6c1 4 0 9-2 12-3 4-7 6-12 6H8z" fill="#E1CDB2" />
      <path d="M52 37l1-10M57 38l4-9" stroke="#C2AC8E" strokeWidth="2" strokeLinecap="round" />
      <circle cx="53" cy="26" r="2" fill="#343A35" />
      <circle cx="61" cy="28" r="2" fill="#343A35" />
      <circle cx="30" cy="33" r="16" fill="#E5C77A" />
      <path d="M30 33c0-3 4-3 4 0 0 5-8 5-8 0 0-7 12-8 12 0 0 9-16 10-16 0 0-10 19-12 20 0" stroke="#B99A4E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </g>
  ),
};

interface Props {
  kind: ObjectKind;
  size?: number | string;
  className?: string;
  title?: string;
}

export function ObjectIcon({ kind, size = 48, className, title }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {drawings[kind]}
    </svg>
  );
}

export const objectKinds = Object.keys(drawings) as ObjectKind[];
