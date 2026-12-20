import React from 'react';
import { useLocale } from './locale.js';
import { cx } from './utils.js';

/**
 * Skeleton — placeholder saat data atau modul sedang dimuat.
 * Animasi kilau hanya memakai transform/opacity (murah untuk GPU) dan
 * otomatis mati saat pengguna memilih "reduce motion".
 */
export function Skeleton({ width = '100%', height = 12, radius, circle = false, className, style, animated = true }) {
  return (
    <span aria-hidden="true" className={cx('dui-skel', animated && 'is-anim', className)}
      style={{ width: circle ? height : width, height, borderRadius: circle ? '50%' : radius, ...style }} />
  );
}

/** Beberapa baris teks; baris terakhir lebih pendek. */
export function SkeletonText({ lines = 3, lineHeight = 12, gap = 8, lastWidth = '60%', className }) {
  return (
    <div className={cx('dui-skel-text', className)} style={{ gap }} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} height={lineHeight} width={i === lines - 1 && lines > 1 ? lastWidth : `${92 - ((i * 7) % 18)}%`} />
      ))}
    </div>
  );
}

/** Kerangka tabel/grid: header + baris. */
export function SkeletonTable({ rows = 10, columns = 6, rowHeight = 28, header = true, className }) {
  const { t } = useLocale();
  const widths = Array.from({ length: columns }, (_, i) => [70, 55, 85, 40, 65, 50, 75][i % 7]);
  return (
    <div className={cx('dui-skel-table', className)} role="status" aria-label={t('loadingData')}>
      {header && (
        <div className="dui-skel-trow is-head" style={{ height: 30 }}>
          {widths.map((w, i) => <div key={i}><Skeleton width={w * 0.6 + '%'} height={10} /></div>)}
        </div>
      )}
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="dui-skel-trow" style={{ height: rowHeight }}>
          {widths.map((w, i) => <div key={i}><Skeleton width={((w + r * 13) % 50) + 40 + '%'} height={10} /></div>)}
        </div>
      ))}
    </div>
  );
}

/** Kerangka kartu (untuk DataView / dasbor). */
export function SkeletonCards({ count = 8, minItemWidth = 200, height = 120, className }) {
  const { t } = useLocale();
  return (
    <div className={cx('dui-skel-cards', className)} role="status" aria-label={t('loading')}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minItemWidth}px), 1fr))` }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="dui-skel-card" style={{ minHeight: height }}>
          <div className="dui-skel-row"><Skeleton circle height={36} /><SkeletonText lines={2} lineHeight={10} gap={6} /></div>
          <Skeleton width="45%" height={16} />
          <Skeleton width="70%" height={9} />
        </div>
      ))}
    </div>
  );
}

/** Kerangka chart batang. */
export function SkeletonChart({ height = 220, bars = 12, className }) {
  const { t } = useLocale();
  return (
    <div className={cx('dui-skel-chart', className)} style={{ height }} role="status" aria-label={t('loadingChart')}>
      {Array.from({ length: bars }, (_, i) => (
        <Skeleton key={i} width="100%" height={`${30 + ((i * 37) % 60)}%`} radius="3px 3px 0 0" />
      ))}
    </div>
  );
}

/** Kerangka daftar (avatar + 2 baris). */
export function SkeletonList({ count = 6, avatar = true, className }) {
  const { t } = useLocale();
  return (
    <div className={cx('dui-skel-list', className)} role="status" aria-label={t('loading')}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="dui-skel-litem">
          {avatar && <Skeleton circle height={30} />}
          <SkeletonText lines={2} lineHeight={10} gap={6} lastWidth="40%" />
        </div>
      ))}
    </div>
  );
}
