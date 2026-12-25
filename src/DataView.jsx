import React, { useMemo } from 'react';
import { SkeletonCards } from './Skeleton.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   DataView — kartu dalam grid responsif.
   ========================================================================= */
export function DataView({ data, template, minItemWidth = 200, gap = 10, selected, defaultSelected = [], onSelectionChange, multiselect = false, onItemDoubleClick, loading = false, className, style, emptyText, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy }) {
  const { t } = useLocale();
  const empty = emptyText ?? t('noData');
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelectionChange);
  const selSet = useMemo(() => new Set(sel), [sel]);
  if (loading) return <SkeletonCards count={12} minItemWidth={minItemWidth} className={className} />;
  return (
    <div className={cx('dui-dataview', className)} role="listbox"
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : t('listLabel'))} aria-labelledby={ariaLabelledBy} aria-multiselectable={multiselect || undefined}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minItemWidth}px), 1fr))`, gap, ...style }}>
      {data.map((it) => (
        <div key={it.id} role="option" tabIndex={0} aria-selected={selSet.has(it.id)}
          className={cx('dui-dv-item', selSet.has(it.id) && 'is-selected')}
          onClick={(e) => setSel(multiselect && (e.ctrlKey || e.metaKey) ? (selSet.has(it.id) ? sel.filter((x) => x !== it.id) : [...sel, it.id]) : [it.id])}
          onDoubleClick={() => onItemDoubleClick && onItemDoubleClick(it)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setSel([it.id]); if (onItemDoubleClick) onItemDoubleClick(it); } }}>
          {template ? template(it) : it.text}
        </div>
      ))}
      {!data.length && <div className="dui-list-empty" style={{ gridColumn: '1/-1' }}>{empty}</div>}
    </div>
  );
}

