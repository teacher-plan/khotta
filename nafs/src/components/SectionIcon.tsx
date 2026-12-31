import type { ReactNode } from 'react';
import { COLORS } from '../content/money.ts';

const PATHS: Record<string, ReactNode> = {
  home: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9.5 20v-6h5v6" />,
  receipt: <path d="M5 3.5 7.3 5l2.4-1.5L12 5l2.3-1.5L16.7 5 19 3.5v17L16.7 19l-2.4 1.5L12 19l-2.3 1.5L7.3 19 5 20.5zM9 10h6M9 14h6" />,
  car: <><path d="M5 17H4a1 1 0 0 1-1-1v-3a2 2 0 0 1 2-2l2-4.2A2 2 0 0 1 8.800 5.700h4.700a2 2 0 0 1 1.600.800L18.500 11l1 .2A2 2 0 0 1 21 13.200V16a1 1 0 0 1-1 1h-1M9.500 17h5M5.500 11h13" /><circle cx="7.200" cy="17" r="2.200" /><circle cx="16.800" cy="17" r="2.200" /></>,
  food: <path d="M7 3v7M4 3v4.500a3 3 0 0 0 6 0V3M7 10.500V21M17.500 21v-7M17.500 14H14V7.500C14 5 15.500 3.500 17.500 3z" />,
  game: <path d="M8 7h8a5.500 5.500 0 0 1 5.300 4.600l.6 4a2.600 2.600 0 0 1-4.700 1.900L15.500 15h-7l-1.700 2.500a2.600 2.600 0 0 1-4.700-1.900l.6-4A5.500 5.500 0 0 1 8 7zM8.500 9.700v3M7 11.200h3M15 10.200h.01M17 12.200h.01" />,
  bag: <path d="M6 4h12l2 4v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19V8zM4 8h16M8.500 11.500a3.500 3.500 0 0 0 7 0" />,
  heart: <path d="M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20zM4.500 12H9l1.500-2.500 2.500 4.500 1.300-2h5.200" />,
  bus: <path d="M5 5.500A1.500 1.500 0 0 1 6.500 4h11A1.500 1.500 0 0 1 19 5.500V17H5zM5 11.500h14M12 4v7.500M7.500 17v2.500M16.500 17v2.500M8 14.300h.01M16 14.300h.01" />,
  people: <><circle cx="9" cy="8" r="3.300" /><path d="M3 20a6 6 0 0 1 12 0M15.500 5a3.200 3.200 0 0 1 0 6M17.500 14.500A6 6 0 0 1 21 20" /></>,
  gift: <path d="M4 8.500h16v4H4zM5.500 12.500h13V20h-13zM12 8.500V20M12 8.500C9 8.500 7.500 7 8 5.500S11 4 12 8.500c1-4.500 3.500-4.500 4-3s-1 3-4 3" />,
  tag: <path d="M4 4h8l8.300 8.300a1.500 1.500 0 0 1 0 2.100l-5.900 5.900a1.500 1.500 0 0 1-2.100 0L4 12zM8 8h.01" />,
  phone: <path d="M8.500 3h7A1.500 1.500 0 0 1 17 4.500v15a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19.500v-15A1.500 1.500 0 0 1 8.500 3zM11 18h2" />,
  book: <path d="M12 6.500C10 5 7 4.500 3.500 5v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20" />,
  plane: <path d="m10.500 13.500-7-2 1-2 7 .5 4.300-4.700a2 2 0 0 1 3 0 2 2 0 0 1 0 3L14 12.500l.5 7-2 1zM10.500 13.500l-3.500 4" />,
  cup: <path d="M4.500 9h12v6a4.500 4.500 0 0 1-4.500 4.500H9A4.500 4.500 0 0 1 4.500 15zM16.500 10.500H18a2.500 2.500 0 0 1 0 5h-1.500M8 3v2.500M12.500 3v2.500" />,
  star: <path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" />,
};

export const Glyph = ({ name, className = 'size-6' }: { name: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {PATHS[name] ?? PATHS.tag}
  </svg>
);

export const colorOf = (color: string) => (COLORS[color] ?? COLORS.slate)!;

export function SectionIcon({ icon, color, small = false }: { icon: string; color: string; small?: boolean }) {
  return (
    <span aria-hidden="true" style={{ background: colorOf(color)[0] }} className={`grid shrink-0 place-items-center text-white ${small ? 'size-7 rounded-lg' : 'size-11 rounded-2xl'}`}>
      <Glyph name={icon} className={small ? 'size-4.5' : 'size-6'} />
    </span>
  );
}
