import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 24, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  };
}

export function IconX(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h16M13 5l7 7-7 7" />
    </svg>
  );
}

export function IconArrowLeft(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M20 12H4M11 5l-7 7 7 7" />
    </svg>
  );
}

export function IconChevronRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function IconShuffle(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.4 0 2.6-.9 3.7-2.2M14.3 8.9C15.3 7.7 16.3 7 17.5 7H21" />
      <path d="M18 4l3 3-3 3M18 14l3 3-3 3" />
    </svg>
  );
}

export function IconClock(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function IconPhone(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
      <path d="M10.5 18.5h3" />
    </svg>
  );
}

export function IconUsers(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M2.8 19.5c.5-3.1 2.9-5 6.2-5s5.7 1.9 6.2 5" />
      <path d="M16 5.7a3 3 0 010 5.8M17.8 14.9c2 .6 3.2 2.2 3.5 4.6" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  );
}

export function IconXCircle(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />
    </svg>
  );
}

export function IconReset(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 4v5h5" />
      <path d="M4.6 9A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-6.7-3.2" />
    </svg>
  );
}

export function IconEye(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function IconEyeOff(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 4l16 16M9.8 6.1A9.6 9.6 0 0112 5.8c6 0 9.5 6.2 9.5 6.2a16 16 0 01-3 3.7M6.2 7.7A16 16 0 002.5 12s3.5 6.2 9.5 6.2c1 0 2-.2 2.8-.5" />
      <path d="M9.9 9.9a3 3 0 004.2 4.2" />
    </svg>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4.8l12 7.2-12 7.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconBolt(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M13 2.5L5 13.5h6l-1 8 9-11.5h-6z" />
    </svg>
  );
}

export function IconStar(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.8l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.4l6.3-.8z" />
    </svg>
  );
}

export function IconInfo(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </svg>
  );
}

export function IconTrophy(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4h10v4.5a5 5 0 01-10 0z" />
      <path d="M7 5.5H4.5v1.2A3.3 3.3 0 007.7 10M17 5.5h2.5v1.2a3.3 3.3 0 01-3.2 3.3M12 13.5V17M8.5 20h7M9.5 17h5" />
    </svg>
  );
}

export function IconHand(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8.5 12V5.8a1.6 1.6 0 013.2 0V10M11.7 10V4.6a1.6 1.6 0 013.2 0V10M14.9 10V5.8a1.6 1.6 0 013.2 0v7.7c0 4.3-2.6 7.5-6.7 7.5-3.2 0-5.1-1.5-6.6-4.1L3 12.8c-.7-1.2.7-2.5 1.8-1.7l2.3 1.6V6.2" />
    </svg>
  );
}

export function IconSparkle(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.5l2 6.7 6.8 2-6.8 2-2 6.8-2-6.8-6.8-2 6.8-2z" />
    </svg>
  );
}

export function IconSwap(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" />
    </svg>
  );
}

export function IconMusic(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 18V6.2l10-2.2v11.5" />
      <circle cx="6.5" cy="18" r="2.8" />
      <circle cx="16.5" cy="15.5" r="2.8" />
    </svg>
  );
}

export function IconSoundOn(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 9.5h3.4L12 5.5v13l-4.6-4H4z" />
      <path d="M15.5 9a4.2 4.2 0 010 6M18.2 6.3a8 8 0 010 11.4" />
    </svg>
  );
}

export function IconSoundOff(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 9.5h3.4L12 5.5v13l-4.6-4H4z" />
      <path d="M15.8 9.2l5 5.6M20.8 9.2l-5 5.6" />
    </svg>
  );
}

export function IconVibrate(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="8" y="4" width="8" height="16" rx="2.4" />
      <path d="M4.2 8.5v7M19.8 8.5v7M2 10.5v3M22 10.5v3" />
    </svg>
  );
}

export function IconBook(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 5.5c2.7-.8 5.4-.5 8 1.2 2.6-1.7 5.3-2 8-1.2v13c-2.7-.8-5.4-.5-8 1.2-2.6-1.7-5.3-2-8-1.2z" />
      <path d="M12 6.7v13" />
    </svg>
  );
}
