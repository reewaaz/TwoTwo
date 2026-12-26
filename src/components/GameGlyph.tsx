import type { GameId } from '../lib/types';

interface Props {
  id: GameId;
  size?: number;
  className?: string;
}

const PINK = '#FF4FA8';
const LIME = '#B8FF3D';
const AQUA = '#2EE6D6';
const AQUA_L = '#A6F8F2';
const SUN = '#FFD43B';
const SUN_L = '#FFF0A6';
const ORANGE = '#FF8A3D';
const RED = '#FF4D5E';
const VIOLET = '#9B6CFF';
const BLUE = '#5B8CFF';
const PLUM = '#2A0B52';
const WHITE = '#FFF8F2';

/** Chunky, glossy vector stickers for each game. 64 × 64 viewBox. */
export function GameGlyph({ id, size = 64, className }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
    className,
  } as const;

  switch (id) {
    case 'missing-link':
      return (
        <svg {...common}>
          <g transform="rotate(-31 32 32)">
            <rect x="3" y="23" width="29" height="18" rx="9" fill="none" stroke={PLUM} strokeWidth="11.5" />
            <rect x="3" y="23" width="29" height="18" rx="9" fill="none" stroke={AQUA} strokeWidth="6" />
            <path d="M10 28c3-2.5 7-3.5 11-3.5" stroke={AQUA_L} strokeWidth="2.5" strokeLinecap="round" />
            <rect x="29" y="23" width="32" height="18" rx="9" fill={PLUM} stroke={PLUM} strokeWidth="11.5" />
            <rect x="29" y="23" width="32" height="18" rx="9" fill="none" stroke={SUN} strokeWidth="6" />
            <path d="M37 28c4-2.5 9-3.5 14-3.5" stroke={SUN_L} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <path d="M50 3l2.8 6.7 6.7 2.8-6.7 2.8L50 22l-2.8-6.7L40.5 12.5l6.7-2.8z" fill={PINK} stroke={PLUM} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'plot-twist':
      return (
        <svg {...common}>
          <path d="M6 22c8.5-4 16-3 25 1.5V53c-9-4.5-16.5-5.5-25-1.5z" fill={WHITE} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
          <path d="M58 22c-8.5-4-16-3-25 1.5V53c9-4.5 16.5-5.5 25-1.5z" fill={SUN} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
          <path d="M31 23.5V53" stroke={PLUM} strokeWidth="3" strokeLinecap="round" />
          <path d="M11 30h11M11 36h7M42 30h11M42 36h7" stroke={PLUM} strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
          <path d="M36 3l-9 15h7l-3 12 11-16h-7z" fill={PINK} stroke={PLUM} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M52 8l1.8 4.2 4.2 1.8-4.2 1.8L52 20l-1.8-4.2L46 14l4.2-1.8z" fill={AQUA} stroke={PLUM} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'morph':
      return (
        <svg {...common}>
          <rect x="4" y="24" width="26" height="30" rx="9" fill={AQUA} stroke={PLUM} strokeWidth="3" />
          <path d="M10 30c3-2 6-2.8 9-2.4" stroke={AQUA_L} strokeWidth="3" strokeLinecap="round" />
          <rect x="34" y="24" width="26" height="30" rx="9" fill={SUN} stroke={PLUM} strokeWidth="3" />
          <path d="M40 30c3-2 6-2.8 9-2.4" stroke={SUN_L} strokeWidth="3" strokeLinecap="round" />
          <text x="17" y="46" textAnchor="middle" fontFamily="'Bagel Fat One', sans-serif" fontSize="22" fill={PLUM}>C</text>
          <text x="47" y="46" textAnchor="middle" fontFamily="'Bagel Fat One', sans-serif" fontSize="22" fill={PLUM}>T</text>
          <path d="M15 17c5-8 12-11 20-9 5 1.2 8.5 4.2 10.5 8" stroke={PINK} strokeWidth="5" strokeLinecap="round" />
          <path d="M39 12l7.5 4.5-8.5 4" stroke={PINK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="55" cy="11" r="4.5" fill={LIME} stroke={PLUM} strokeWidth="2.4" />
        </svg>
      );
    case 'straight-face':
      return (
        <svg {...common}>
          <circle cx="29" cy="35" r="24" fill={PINK} stroke={PLUM} strokeWidth="3.2" />
          <ellipse cx="21" cy="24" rx="10" ry="5" transform="rotate(-24 21 24)" fill="#fff" opacity="0.4" />
          <ellipse cx="19" cy="32" rx="3.4" ry="4.8" fill={PLUM} />
          <circle cx="18" cy="30.4" r="1.2" fill="#fff" />
          <circle cx="41" cy="34" r="10" fill={SUN_L} fillOpacity="0.6" stroke={PLUM} strokeWidth="3.2" />
          <ellipse cx="41" cy="34" rx="3.4" ry="4.8" fill={PLUM} />
          <circle cx="40" cy="32.4" r="1.2" fill="#fff" />
          <path d="M49 42c4 4 4 9 1 13" stroke={SUN} strokeWidth="3" strokeLinecap="round" />
          <path d="M13 23q6-6 13-3" stroke={PLUM} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M22 49h15" stroke={PLUM} strokeWidth="4" strokeLinecap="round" />
          <path d="M37 49q2.5 0 4-2.5" stroke={PLUM} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M52 5l2.3 5.4 5.4 2.3-5.4 2.3L52 20.5l-2.3-5.5L44.3 12.7l5.4-2.3z" fill={SUN} stroke={PLUM} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 'forbidden':
      return (
        <svg {...common}>
          <g transform="translate(0 5)">
            <rect x="6" y="22" width="28" height="20" rx="8" fill={SUN} stroke={PLUM} strokeWidth="3" />
            <path d="M15 42l-4 12 10 2 4-11" fill={ORANGE} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
            <path d="M34 20l21-11v40L34 38z" fill={RED} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
            <path d="M39 20l12-6v10z" fill="#fff" opacity="0.3" />
            <path d="M10 27h12" stroke={PLUM} strokeWidth="2.8" strokeLinecap="round" opacity="0.4" />
          </g>
          <circle cx="52" cy="14" r="11.5" fill={PINK} stroke={PLUM} strokeWidth="3" />
          <path d="M47.5 9.5l9 9" stroke={WHITE} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'read-my-mind':
      return (
        <svg {...common}>
          <circle cx="32" cy="29" r="21" fill={BLUE} stroke={PLUM} strokeWidth="3.2" />
          <path d="M31 48c8 0 15-4 18-11-1 8-8 14-18 14-9 0-16-5-18-13 4 6 10 10 18 10z" fill={VIOLET} opacity="0.85" />
          <path d="M22 32c0-7 6.5-12 13-9.5 5.5 2 5.5 9.5 0 10.5-4.5 1-7-3.5-3.8-6.5" stroke={AQUA} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="22" cy="19" rx="8" ry="4" transform="rotate(-28 22 19)" fill="#fff" opacity="0.5" />
          <path d="M15 48h34l4.5 9.5c-13 3.5-30 3.5-43 0z" fill={SUN} stroke={PLUM} strokeWidth="3" strokeLinejoin="round" />
          <path d="M26 53h12" stroke={PLUM} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
          <path d="M51 5l2.5 5.8 5.8 2.5-5.8 2.5L51 21.6l-2.5-5.8-5.8-2.5 5.8-2.5z" fill={SUN} stroke={PLUM} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M10 10l1.7 4 4 1.7-4 1.7-1.7 4-1.7-4-4-1.7 4-1.7z" fill={PINK} stroke={PLUM} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'letter-grab':
      return (
        <svg {...common}>
          <rect x="4" y="5" width="26" height="25" rx="9" fill={AQUA} stroke={PLUM} strokeWidth="3" />
          <rect x="34" y="5" width="26" height="25" rx="9" fill={PINK} stroke={PLUM} strokeWidth="3" />
          <rect x="4" y="34" width="26" height="25" rx="9" fill={LIME} stroke={PLUM} strokeWidth="3" />
          <rect x="34" y="34" width="26" height="25" rx="9" fill={SUN} stroke={PLUM} strokeWidth="3" />
          <path d="M9 10c3-2 6-2.5 9-2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <path d="M39 10c3-2 6-2.5 9-2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
          <text x="17" y="24.5" textAnchor="middle" fontFamily="'Bagel Fat One', sans-serif" fontSize="20" fill={PLUM}>A</text>
          <text x="47" y="24.5" textAnchor="middle" fontFamily="'Bagel Fat One', sans-serif" fontSize="20" fill={PLUM}>B</text>
          <text x="17" y="53.5" textAnchor="middle" fontFamily="'Bagel Fat One', sans-serif" fontSize="20" fill={PLUM}>C</text>
          <path d="M41 48l4.2 4.2 8-9" stroke={PLUM} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'frequency':
      return (
        <svg {...common}>
          <rect x="4" y="34" width="56" height="15" rx="7.5" fill="#3B1478" stroke={PLUM} strokeWidth="3" />
          <path d="M10 41.5h31" stroke={AQUA} strokeWidth="4" strokeLinecap="round" />
          <circle cx="16" cy="41.5" r="1.8" fill={WHITE} opacity="0.7" />
          <circle cx="26" cy="41.5" r="1.8" fill={WHITE} opacity="0.7" />
          <circle cx="36" cy="41.5" r="1.8" fill={PLUM} opacity="0.6" />
          <circle cx="46" cy="41.5" r="1.8" fill={WHITE} opacity="0.7" />
          <circle cx="55" cy="41.5" r="1.8" fill={WHITE} opacity="0.7" />
          <path d="M47 19v13" stroke={PINK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M47 3l8.5 9.5-8.5 9-8.5-9z" fill={PINK} stroke={PLUM} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="31" cy="41.5" r="12.5" fill={SUN} stroke={PLUM} strokeWidth="3.2" />
          <ellipse cx="27" cy="37" rx="5.5" ry="2.8" transform="rotate(-24 27 37)" fill="#fff" opacity="0.55" />
          <ellipse cx="31" cy="39.5" rx="5" ry="2.2" fill={PLUM} opacity="0.35" />
          <path d="M15 54c3 3 7 4.5 11 4.5" stroke={AQUA} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

/** Squabble mark: two squishy rivals bonking heads with a spark between them. */
export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden className={className}>
      <defs>
        <linearGradient id="sq-bm-bg" x1="4" y1="2" x2="60" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8A4BFF" />
          <stop offset="0.55" stopColor="#5520D8" />
          <stop offset="1" stopColor="#2A0B64" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill="url(#sq-bm-bg)" />
      <circle cx="21" cy="42" r="16.5" fill={PINK} />
      <ellipse cx="15" cy="31" rx="7" ry="3.4" transform="rotate(-24 15 31)" fill="#fff" opacity="0.45" />
      <circle cx="13.5" cy="39" r="2.7" fill={PLUM} />
      <circle cx="22" cy="38.5" r="2.7" fill={PLUM} />
      <path d="M13 47q5 4.5 10 0" fill="none" stroke={PLUM} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="43" cy="41" r="16.5" fill={LIME} />
      <ellipse cx="40" cy="30" rx="7" ry="3.4" transform="rotate(-24 40 30)" fill="#fff" opacity="0.55" />
      <circle cx="42" cy="38" r="2.7" fill={PLUM} />
      <circle cx="50.5" cy="38.5" r="2.7" fill={PLUM} />
      <path d="M41 46q5 4.5 10 0" fill="none" stroke={PLUM} strokeWidth="2.8" strokeLinecap="round" />
      <path
        d="M32 3l3.6 9.6L45 16l-9.4 3.4L32 29l-3.6-9.6L19 16l9.4-3.4z"
        fill={SUN}
        stroke={PLUM}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
