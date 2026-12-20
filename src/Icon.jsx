import React from 'react';
import { cx } from './utils.js';

/** Kumpulan ikon garis 24x24. Tambahkan ikon sendiri lewat registerIcon(). */
const P = {
  file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z M14 3v5h5',
  folder: 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
  'folder-open': 'M3 18V6a1 1 0 0 1 1-1h5l2 2h7a1 1 0 0 1 1 1v2 M3 18l3-7h15l-3 8H4a1 1 0 0 1-1-1z',
  save: 'M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M8 3v5h7V3 M7 21v-7h10v7',
  plus: 'M12 5v14 M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5-5',
  close: 'M6 6l12 12 M18 6L6 18',
  minimize: 'M6 17h12',
  maximize: 'M5 5h14v14H5z',
  restore: 'M8 9h11v10H8z M5 15V5h11',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M6 15l6-6 6 6',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  check: 'M5 12l5 5 9-10',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5v.5',
  warning: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
  question: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6 M12 17.5v.5',
  error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9 9l6 6 M15 9l-6 6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 4-6 8-6s8 2 8 6',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
  grid: 'M4 4h16v16H4z M4 9.5h16 M4 15h16 M10 4v16',
  window: 'M3 5h18v14H3z M3 9h18',
  settings: 'M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M9 10v4 M17 16v4',
  print: 'M7 9V3h10v6 M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3 M7 14h10v7H7z',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  cut: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8.5 7.5L20 19 M8.5 16.5L20 5',
  paste: 'M8 3h8v4H8z M6 5H5v16h14V5h-1',
  undo: 'M9 14L4 9l5-5 M4 9h11a5 5 0 0 1 0 10h-3',
  redo: 'M15 14l5-5-5-5 M20 9H9a5 5 0 0 0 0 10h3',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 21h16',
  upload: 'M12 21V9 M7 14l5-5 5 5 M4 3h16',
  home: 'M3 11l9-8 9 8 M5 9v12h14V9',
  chart: 'M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-3',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.5 6.4 20.4l1.1-6.3L3 9.7l6.2-.9z',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  tag: 'M3 12V3h9l9 9-9 9z M7.5 7.5v.5',
  warehouse: 'M3 21V8l9-5 9 5v13 M7 21v-9h10v9 M7 16h10',
  more: 'M5 12v.5 M12 12v.5 M19 12v.5',
};

export function registerIcon(name, path) { P[name] = path; }
export const iconNames = () => Object.keys(P);

export function Icon({ name, size = 16, className, style, title }) {
  const d = P[name];
  if (!d) return null;
  return (
    <svg className={cx('dui-icon', `dui-icon-${name}`, className)} style={style}
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}
