import type { CSSProperties } from 'react';
type IconName =
  | 'chevron'
  | 'user'
  | 'menu'
  | 'close'
  | 'left'
  | 'right'
  | 'pause'
  | 'play'
  | 'support';
const paths: Record<IconName, React.ReactNode> = {
  chevron: <path d="m6 9 6 6 6-6" />,
  user: (
    <>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="9" r="3.2" />
      <path d="M5 19c.8-4 3-6 7-6s6.2 2 7 6" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  left: <path d="m14 5-7 7 7 7" />,
  right: <path d="m10 5 7 7-7 7" />,
  pause: (
    <>
      <path d="M9 5v14M15 5v14" />
    </>
  ),
  play: <path d="m9 5 10 7-10 7Z" />,
  support: (
    <>
      <rect x="4" y="7" width="16" height="12" rx="3" />
      <path d="M12 3v4M1 11v5M23 11v5M8 22h8M8 15h.01M16 15h.01" />
      <circle cx="8" cy="12" r=".6" />
      <circle cx="16" cy="12" r=".6" />
    </>
  ),
};
export function Icon({
  name,
  size = 24,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
