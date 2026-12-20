import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SkeletonList, SkeletonCards } from './Skeleton.jsx';
import { Icon } from './Icon.jsx';
import { MenuList } from './Menu.jsx';
import { Popup } from './Popup.jsx';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   Pagination — navigasi halaman, bisa dipasang ke Grid/List/DataView.
   ========================================================================= */
export function Pagination({ page, defaultPage = 0, onChange, total, pageSize, onPageSizeChange, pageSizes = [10, 20, 50, 100], className }) {
  const [p, setP] = useControlled(page, defaultPage, onChange);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(p, pages - 1);
  const go = (n) => setP(Math.max(0, Math.min(pages - 1, n)));
  const nums = [];
  const lo = Math.max(0, Math.min(cur - 2, pages - 5)), hi = Math.min(pages, lo + 5);
  for (let i = lo; i < hi; i++) nums.push(i);
  const from = total ? cur * pageSize + 1 : 0, to = Math.min(total, (cur + 1) * pageSize);
  return (
    <div className={cx('dui-pager', className)} role="navigation" aria-label="Halaman">
      <button type="button" className="dui-pager-btn" disabled={cur === 0} onClick={() => go(0)} aria-label="Halaman pertama"><Icon name="chevron-left" size={12} /><Icon name="chevron-left" size={12} style={{ marginLeft: -8 }} /></button>
      <button type="button" className="dui-pager-btn" disabled={cur === 0} onClick={() => go(cur - 1)} aria-label="Sebelumnya"><Icon name="chevron-left" size={14} /></button>
      {lo > 0 && <span className="dui-pager-gap">…</span>}
      {nums.map((n) => (
        <button type="button" key={n} className={cx('dui-pager-btn', n === cur && 'is-active')} aria-current={n === cur ? 'page' : undefined} onClick={() => go(n)}>{n + 1}</button>
      ))}
      {hi < pages && <span className="dui-pager-gap">…</span>}
      <button type="button" className="dui-pager-btn" disabled={cur >= pages - 1} onClick={() => go(cur + 1)} aria-label="Berikutnya"><Icon name="chevron-right" size={14} /></button>
      <button type="button" className="dui-pager-btn" disabled={cur >= pages - 1} onClick={() => go(pages - 1)} aria-label="Halaman terakhir"><Icon name="chevron-right" size={12} /><Icon name="chevron-right" size={12} style={{ marginLeft: -8 }} /></button>
      <span className="dui-pager-info">{from.toLocaleString('id-ID')}–{to.toLocaleString('id-ID')} dari {total.toLocaleString('id-ID')}</span>
      {onPageSizeChange && (
        <select className="dui-input dui-pager-size" value={pageSize} onChange={(e) => { onPageSizeChange(Number(e.target.value)); go(0); }} aria-label="Baris per halaman">
          {pageSizes.map((s) => <option key={s} value={s}>{s} / halaman</option>)}
        </select>
      )}
    </div>
  );
}

