import React, { useMemo, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { SkeletonList } from './Skeleton.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   List — daftar dengan template, seleksi, keyboard dan seret untuk mengurutkan.
   Dengan itemHeight + data > virtualThreshold, hanya item yang terlihat dirender.
   ========================================================================= */
export function List({ data, template, selected, defaultSelected = [], onSelectionChange, multiselect = false, onItemDoubleClick, onReorder, itemHeight, virtualThreshold = 150, loading = false, className, style, emptyText, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy }) {
  const { t: tr } = useLocale();
  const empty = emptyText ?? tr('listEmpty');
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelectionChange);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const [vp, setVp] = useState({ top: 0, h: 400 });
  const box = useRef(null);
  const selSet = useMemo(() => new Set(sel), [sel]);
  const virtual = !!itemHeight && data.length > virtualThreshold;
  useBrowserLayoutEffect(() => {
    if (!virtual || loading) return undefined;
    const el = box.current;
    const ro = new ResizeObserver(() => setVp((v) => ({ ...v, h: el.clientHeight })));
    ro.observe(el);
    return () => ro.disconnect();
  }, [virtual, loading]);
  const start = virtual ? Math.max(0, Math.floor(vp.top / itemHeight) - 5) : 0;
  const end = virtual ? Math.min(data.length, Math.ceil((vp.top + vp.h) / itemHeight) + 5) : data.length;

  const pick = (id, e) => {
    if (multiselect && (e.ctrlKey || e.metaKey)) setSel(selSet.has(id) ? sel.filter((x) => x !== id) : [...sel, id]);
    else setSel([id]);
  };
  const onKey = (e) => {
    const i = data.findIndex((x) => x.id === sel[sel.length - 1]);
    let j = i;
    if (e.key === 'ArrowDown') j = Math.min(data.length - 1, i + 1);
    else if (e.key === 'ArrowUp') j = Math.max(0, i - 1);
    else if (e.key === 'Enter' && i >= 0 && onItemDoubleClick) return onItemDoubleClick(data[i]);
    else return;
    e.preventDefault();
    if (data[j]) setSel([data[j].id]);
    const el = box.current;
    if (virtual) {
      const t = j * itemHeight;
      if (t < el.scrollTop) el.scrollTop = t; else if (t + itemHeight > el.scrollTop + el.clientHeight) el.scrollTop = t + itemHeight - el.clientHeight;
    } else if (el.children[j]) el.children[j].scrollIntoView({ block: 'nearest' });
  };
  const onScroll = (event) => {
    const top = event.currentTarget.scrollTop;
    setVp((current) => ({ ...current, top }));
  };
  if (loading) return <div className={cx('dui-list', className)} style={style}><SkeletonList /></div>;
  return (
    <div ref={box} className={cx('dui-list', className)} style={style} tabIndex={0} role="listbox" aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : tr('listLabel'))}
      aria-labelledby={ariaLabelledBy} aria-multiselectable={multiselect} onKeyDown={onKey}
      onScroll={virtual ? onScroll : undefined}>
      {virtual && <div style={{ height: start * itemHeight }} />}
      {data.slice(start, end).map((it, k) => {
        const i = start + k;
        return (
          <div key={it.id} role="option" aria-selected={selSet.has(it.id)} draggable={!!onReorder}
            className={cx('dui-list-item', selSet.has(it.id) && 'is-selected', over === i && drag != null && drag !== i && (drag < i ? 'is-over-after' : 'is-over'))}
            style={itemHeight ? { height: itemHeight } : null}
            onClick={(e) => pick(it.id, e)} onDoubleClick={() => onItemDoubleClick && onItemDoubleClick(it)}
            onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(it.id)); }}
            onDragOver={(e) => { if (drag != null) { e.preventDefault(); setOver(i); } }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            onDrop={(e) => { e.preventDefault(); if (drag != null && drag !== i && onReorder) { const n = [...data]; const [m] = n.splice(drag, 1); n.splice(i, 0, m); onReorder(n); } setDrag(null); setOver(null); }}>
            {template ? template(it) : it.text ?? it.value}
          </div>
        );
      })}
      {virtual && <div style={{ height: (data.length - end) * itemHeight }} />}
      {!data.length && <div className="dui-list-empty">{empty}</div>}
    </div>
  );
}

