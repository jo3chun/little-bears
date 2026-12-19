/** Little Bears mascot: a friendly bear cub who guides the children. Drawn in SVG, no images. */

const FUR = '#C08D62';
const FUR_DARK = '#A8764D';
const CREAM = '#F3E0C8';
const EAR_IN = '#E6BE98';
const EYE = '#3B2A20';
const CHEEK = '#E9A48A';

export type BearMood = 'happy' | 'cheer';

/** The bear's head, centred in a 120 x 120 box. */
function Head({ mood = 'happy' }: { mood?: BearMood }) {
  return (
    <g>
      <circle cx="28" cy="30" r="17" fill={FUR_DARK} />
      <circle cx="92" cy="30" r="17" fill={FUR_DARK} />
      <circle cx="28" cy="30" r="8.5" fill={EAR_IN} />
      <circle cx="92" cy="30" r="8.5" fill={EAR_IN} />
      <ellipse cx="60" cy="64" rx="44" ry="40" fill={FUR} />
      <ellipse cx="60" cy="80" rx="21" ry="16" fill={CREAM} />
      <ellipse cx="34" cy="76" rx="7" ry="4.5" fill={CHEEK} opacity="0.55" />
      <ellipse cx="86" cy="76" rx="7" ry="4.5" fill={CHEEK} opacity="0.55" />
      {mood === 'cheer' ? (
        <g fill="none" stroke={EYE} strokeWidth="3.5" strokeLinecap="round">
          <path d="M37 60 Q43 53 49 60" />
          <path d="M71 60 Q77 53 83 60" />
        </g>
      ) : (
        <g>
          <circle cx="43" cy="59" r="5" fill={EYE} />
          <circle cx="77" cy="59" r="5" fill={EYE} />
          <circle cx="44.6" cy="57.4" r="1.6" fill="#fff" />
          <circle cx="78.6" cy="57.4" r="1.6" fill="#fff" />
        </g>
      )}
      <ellipse cx="60" cy="72" rx="7.5" ry="5.5" fill={EYE} />
      {mood === 'cheer' ? (
        <path d="M51 81 Q60 94 69 81 Z" fill="#9C4A3A" stroke={EYE} strokeWidth="2.5" strokeLinejoin="round" />
      ) : (
        <path d="M53 81 Q60 88 67 81" fill="none" stroke={EYE} strokeWidth="2.8" strokeLinecap="round" />
      )}
    </g>
  );
}

/** Round app logo: the bear's face on a honey tile. */
export function BearLogo({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="116" height="116" rx="34" fill="#FAF2DD" />
      <g transform="translate(12 16) scale(0.8)">
        <Head />
      </g>
    </svg>
  );
}

/** The whole bear cub. `wave` lifts one paw; `cheer` throws both paws up. */
export function Bear({ size = 120, mood = 'happy', wave = false, className = '' }: { size?: number; mood?: BearMood; wave?: boolean; className?: string }) {
  const up = mood === 'cheer';
  return (
    <svg viewBox="0 0 120 160" width={size} height={(size * 160) / 120} aria-hidden="true" focusable="false" className={className}>
      {/* feet */}
      <ellipse cx="40" cy="150" rx="15" ry="9" fill={FUR_DARK} />
      <ellipse cx="80" cy="150" rx="15" ry="9" fill={FUR_DARK} />
      {/* body */}
      <ellipse cx="60" cy="122" rx="36" ry="31" fill={FUR} />
      <ellipse cx="60" cy="127" rx="21" ry="19" fill={CREAM} />
      {/* arms */}
      {up ? (
        <>
          <ellipse cx="22" cy="96" rx="9" ry="19" fill={FUR_DARK} transform="rotate(35 22 96)" />
          <ellipse cx="98" cy="96" rx="9" ry="19" fill={FUR_DARK} transform="rotate(-35 98 96)" />
        </>
      ) : (
        <>
          <ellipse cx="26" cy="122" rx="9" ry="19" fill={FUR_DARK} transform="rotate(20 26 122)" />
          {wave ? (
            <g className="bear-wave" style={{ transformOrigin: '92px 112px' }}>
              <ellipse cx="100" cy="96" rx="9" ry="19" fill={FUR_DARK} transform="rotate(-30 100 96)" />
            </g>
          ) : (
            <ellipse cx="94" cy="122" rx="9" ry="19" fill={FUR_DARK} transform="rotate(-20 94 122)" />
          )}
        </>
      )}
      <Head mood={mood} />
    </svg>
  );
}
