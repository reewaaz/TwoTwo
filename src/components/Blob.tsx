import { useId, type CSSProperties } from 'react';

export type BlobMood = 'chill' | 'happy' | 'hyped' | 'think' | 'smug' | 'sore';

interface BlobProps {
  index: 0 | 1;
  mood?: BlobMood;
  size?: number;
  className?: string;
  /** Add the idle bobbing animation. */
  bounce?: boolean;
  /** Squash & stretch on entry (used for big winner moments). */
  pop?: boolean;
}

/**
 * Pip (pink, star antenna) and Lulu (lime, leaf sprout): the two Squabble
 * mascots that stand in for the players across the app.
 */
export function Blob({ index, mood = 'chill', size, className = '', bounce = false, pop = false }: BlobProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isPink = index === 0;
  const bodyA = isPink ? '#FF93D0' : '#E6FFA6';
  const bodyB = isPink ? '#FF4FA8' : '#B8FF3D';
  const bodyC = isPink ? '#D92782' : '#83D61B';
  const stroke = isPink ? '#3C0F3E' : '#1F330B';
  const feature = '#24103F';
  const style: CSSProperties | undefined = size ? { width: size, height: size } : undefined;
  const classes = [
    'blob',
    `blob--${index}`,
    `blob--${mood}`,
    bounce ? 'blob--bounce' : '',
    pop ? 'blob--pop' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const happyEyes = (
    <>
      <path d="M35 64q8.5-11 17 0" fill="none" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
      <path d="M68 64q8.5-11 17 0" fill="none" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
    </>
  );

  const openEyes = (
    <>
      <ellipse cx="44" cy="62" rx="7.2" ry="9.8" fill={feature} />
      <ellipse cx="76" cy="62" rx="7.2" ry="9.8" fill={feature} />
      <circle cx="41.4" cy="58.2" r="2.7" fill="#fff" />
      <circle cx="73.4" cy="58.2" r="2.7" fill="#fff" />
      <circle cx="46.5" cy="66.2" r="1.2" fill="#fff" opacity="0.75" />
      <circle cx="78.5" cy="66.2" r="1.2" fill="#fff" opacity="0.75" />
    </>
  );

  const soreEyes = (
    <>
      <path d="M36 60q8 8 16 1" fill="none" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
      <path d="M68 61q8 8 16-1" fill="none" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
    </>
  );

  let eyes = openEyes;
  if (mood === 'happy') eyes = happyEyes;
  if (mood === 'sore') eyes = soreEyes;

  return (
    <span className={classes} style={style} aria-hidden>
      <svg viewBox="0 0 120 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={`${uid}-body`} x1="26" y1="18" x2="94" y2="114" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={bodyA} />
            <stop offset="0.52" stopColor={bodyB} />
            <stop offset="1" stopColor={bodyC} />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="0.32" cy="0.24" r="0.55">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Accessory sits behind the body so it looks planted on top */}
        {isPink ? (
          <g>
            <path d="M61 22C62 12 69 7 77 10" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
            <path
              d="M84-2l2.7 6.28 6.51.87-4.9 4.51 1.41 6.35L84 12.6l-5.72 3.41 1.41-6.35-4.9-4.51 6.51-.87z"
              fill="#FFD43B"
              stroke={stroke}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g>
            <path
              d="M62 21C59 10 50 5 41 8c0 10 9 16 21 13z"
              fill="#2EE6D6"
              stroke={stroke}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M64 21c3-11 12-16 21-13 0 10-9 16-21 13z"
              fill="#FFD43B"
              stroke={stroke}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M63 25c0-6 0-9 0-11" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {/* Squishy gumdrop body */}
        <path
          d="M61 17c25-1 43 19 43 47 0 31-17 52-44 52S16 95 16 65c0-28 21-47 45-48z"
          fill={`url(#${uid}-body)`}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M24 89c12 20 61 23 76 1-7 19-21 30-39 30s-31-11-37-31z"
          fill={bodyC}
          opacity="0.55"
        />
        <ellipse cx="39" cy="37" rx="17" ry="8.5" transform="rotate(-25 39 37)" fill={`url(#${uid}-glow)`} />
        <ellipse cx="33" cy="31" rx="7" ry="3.4" transform="rotate(-25 33 31)" fill="#fff" opacity="0.65" />

        {/* Blush */}
        <ellipse cx="29" cy="81" rx="8.5" ry="5.4" fill="#fff" opacity="0.3" />
        <ellipse cx="91" cy="81" rx="8.5" ry="5.4" fill="#fff" opacity="0.3" />

        {/* Face */}
        {mood === 'hyped' && (
          <>
            <path d="M33 45l15 5" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
            <path d="M87 45l-15 5" stroke={feature} strokeWidth="5.6" strokeLinecap="round" />
          </>
        )}
        {mood === 'think' && (
          <>
            <path d="M33 44q8-6 16-1" fill="none" stroke={feature} strokeWidth="5.4" strokeLinecap="round" />
            <path d="M72 44q8-3 15 1" fill="none" stroke={feature} strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {mood === 'smug' && (
          <>
            <path d="M33 45q8-7 16-2" fill="none" stroke={feature} strokeWidth="5.4" strokeLinecap="round" />
            <path d="M72 47q8-2 14 2" fill="none" stroke={feature} strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {mood === 'sore' && (
          <>
            <path d="M34 46l14-4" stroke={feature} strokeWidth="5.4" strokeLinecap="round" />
            <path d="M86 46l-14-4" stroke={feature} strokeWidth="5.4" strokeLinecap="round" />
          </>
        )}
        {eyes}

        {/* Mouths */}
        {mood === 'chill' && (
          <path d="M50 83q10.5 9 21 0" fill="none" stroke={feature} strokeWidth="5.2" strokeLinecap="round" />
        )}
        {mood === 'happy' && (
          <>
            <path d="M46 80q15 5 29 0c-1 12-7 19-14.5 19S47 92 46 80z" fill={feature} />
            <ellipse cx="60.5" cy="94" rx="7.2" ry="4.2" fill="#FF7CB4" />
          </>
        )}
        {mood === 'hyped' && (
          <>
            <path d="M47 81q13 3 27 0c-2 11-8 18-13.5 18S49 92 47 81z" fill={feature} />
            <ellipse cx="60.5" cy="95" rx="6.8" ry="4" fill="#FF7CB4" />
          </>
        )}
        {mood === 'smug' && (
          <path d="M48 84q10 7 19 1 4-2 6-6" fill="none" stroke={feature} strokeWidth="5.2" strokeLinecap="round" />
        )}
        {mood === 'think' && <ellipse cx="61" cy="88" rx="5.6" ry="6.8" fill={feature} />}
        {mood === 'sore' && (
          <>
            <path d="M50 88q4.5-4.5 9 0t9 0" fill="none" stroke={feature} strokeWidth="4.8" strokeLinecap="round" />
            <path
              d="M101 37c4 6 6.5 9.5 6.5 13a6.5 6.5 0 11-13 0c0-3.5 2.5-7 6.5-13z"
              fill="#2EE6D6"
              stroke="#23103F"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </span>
  );
}

/** Two blobs nose-to-nose with a burst between them. Sized by CSS. */
export function BlobFaceOff({ className = '' }: { className?: string }) {
  return (
    <div className={`blob-faceoff ${className}`} aria-hidden>
      <div className="blob-faceoff__side blob-faceoff__side--0">
        <Blob index={0} mood="hyped" />
      </div>
      <div className="blob-faceoff__burst">
        <svg viewBox="0 0 100 100" fill="none">
          <path
            d="M50 3l9.5 21.5 22.3-8.6-8.6 22.3L94.7 48 73.2 57.5l8.6 22.3-22.3-8.6L50 92.7 40.5 71.2l-22.3 8.6 8.6-22.3L5.3 48l21.5-9.5-8.6-22.3 22.3 8.6z"
            fill="#FFD43B"
            stroke="#2A0B52"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M53 25L34 53h13l-4 24 22-32H52z" fill="#FF4FA8" stroke="#2A0B52" strokeWidth="4.5" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="blob-faceoff__side blob-faceoff__side--1">
        <Blob index={1} mood="hyped" />
      </div>
    </div>
  );
}
