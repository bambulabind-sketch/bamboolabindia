import type { CSSProperties } from 'react';
const paths: Record<string, string> = {
  dashboard:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  profile:'M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  addresses:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  orders:'m3 7 9-5 9 5v11l-9 5-9-5Zm0 0 9 5 9-5M12 12v11M7 4l10 6',
  wishlist:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  cart:'M2 3h3l3 13h11l3-9H6M9 20h.01M18 20h.01',
  reviews:'m12 2 3.1 6.3 7 .9-5.1 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9L2 9.2l7-.9Z',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M9 2h6l1 4 4 1 2 5-3 3 1 4-5 3-3-3-4 1-4-4 1-4-3-3 3-5 4 1Z',
  notifications:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 10h18c0-3-3-3-3-10M9 21h6',
  logout:'M9 21H3V3h6M9 12h13m-5-5 5 5-5 5',
  arrow:'M4 12h16m-6-6 6 6-6 6', check:'m5 12 4 4L20 5', lock:'M5 10h14v12H5zm3 0V6a4 4 0 1 1 8 0v4',
};
export function AccountIcon({ name, size = 21, style }: { name: string; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.profile}/></svg>;
}
