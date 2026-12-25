import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

const edgeEnabled = (items, dir) => {
  for (let i = dir > 0 ? 0 : items.length - 1; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return -1;
};

const stepEnabled = (items, current, dir) => {
  if (current < 0 || current >= items.length || items[current]?.disabled) return edgeEnabled(items, dir);
  for (let i = current + dir; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return current;
};

/* =========================================================================
   MultiCombo — combo dengan banyak pilihan (tag).
   ========================================================================= */
export const MultiCombo = React.forwardRef(function MultiCombo({ options, value, defaultValue = [], onChange, placeholder, className, style }, forwardedRef) {
  const { t } = useLocale();
  const ph = placeholder ?? t('multiComboPlaceholder');
  const opts = useMemo(() => options.map((o) => (typeof o === 'object' ? o : { value: o, text: String(o) })), [options]);
  const [val, setVal] = useControlled(value, defaultValue, onChange);
  const [q, setQ] = useState('');
  const [rect, setRect] = useState(null);
  const [hi, setHi] = useState(0);
  const ref = useRef(null);
  const input = useRef(null);
  React.useImperativeHandle(forwardedRef, () => input.current, []);
  const close = useCallback(() => { setRect(null); setQ(''); }, []);
  const list = q ? opts.filter((o) => o.text.toLowerCase().includes(q.toLowerCase())) : opts;
  const activeHi = hi >= 0 && hi < list.length && !list[hi].disabled ? hi : edgeEnabled(list, 1);
  const isDisabledVal = (x) => Boolean(opts.find((o) => o.value === x)?.disabled);
  const toggle = (o) => {
    if (o.disabled) return;
    setVal(val.includes(o.value) ? val.filter((x) => x !== o.value) : [...val, o.value]);
  };
  const open = (items = list) => {
    setRect(ref.current.getBoundingClientRect());
    setHi(edgeEnabled(items, 1));
  };
  const selectAll = () => {
    const extra = val.filter((x) => !opts.some((o) => o.value === x));
    const next = [...opts.filter((o) => !o.disabled || val.includes(o.value)).map((o) => o.value), ...extra];
    if (next.length !== val.length || next.some((x, i) => !Object.is(x, val[i]))) setVal(next);
  };
  const clearAll = () => {
    const next = val.filter((x) => isDisabledVal(x));
    if (next.length !== val.length) setVal(next);
  };
  return (
    <div className={cx('dui-multicombo', rect && 'is-open', className)} style={style} ref={ref} onClick={(e) => { if (e.target.closest('.dui-chip')) return; input.current.focus(); if (!rect) open(); }}>
      {val.map((x) => {
        const o = opts.find((k) => k.value === x);
        const off = Boolean(o?.disabled);
        return (
          <span key={x} className="dui-chip">
            {o?.icon && <Icon name={o.icon} size={12} />}
            {o ? o.text : x}
            <button type="button" disabled={off} aria-label={t('remove')} onClick={(e) => { e.stopPropagation(); if (!off) setVal(val.filter((k) => k !== x)); }}><Icon name="close" size={10} /></button>
          </span>
        );
      })}
      <input ref={input} value={q} placeholder={val.length ? '' : ph} aria-label={ph}
        onChange={(e) => {
          const nextQ = e.target.value;
          const nextList = nextQ ? opts.filter((o) => o.text.toLowerCase().includes(nextQ.toLowerCase())) : opts;
          setQ(nextQ);
          setHi(edgeEnabled(nextList, 1));
          if (!rect) setRect(ref.current.getBoundingClientRect());
        }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' && !q && val.length) {
            for (let i = val.length - 1; i >= 0; i--) {
              if (!isDisabledVal(val[i])) {
                setVal([...val.slice(0, i), ...val.slice(i + 1)]);
                break;
              }
            }
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!rect) open(); else setHi(stepEnabled(list, activeHi, 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (rect) setHi(stepEnabled(list, activeHi, -1));
          } else if (e.key === 'Enter' && rect && activeHi >= 0 && list[activeHi] && !list[activeHi].disabled) {
            e.preventDefault();
            toggle(list[activeHi]);
          } else if (e.key === 'Escape') close();
        }} />
      {rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} minWidth={rect.width} onClose={close} ignoreRef={ref} className="dui-listpop">
          <div className="dui-listpop-tools">
            <button type="button" className="dui-linkbtn" onClick={selectAll}>{t('selectAll')}</button>
            <button type="button" className="dui-linkbtn" onClick={clearAll}>{t('clearSelection')}</button>
          </div>
          <div role="listbox" aria-label={t('listLabel')} aria-multiselectable="true" onMouseDown={(e) => e.preventDefault()}>
            {list.map((o, i) => (
              <div key={o.value} role="option" aria-selected={val.includes(o.value)} aria-disabled={o.disabled ? true : undefined}
                className={cx('dui-listpop-item', i === activeHi && 'is-hi', o.disabled && 'is-disabled')}
                onMouseEnter={() => { if (!o.disabled) setHi(i); }} onClick={() => toggle(o)}>
                <span className={cx('dui-check-box is-sm', val.includes(o.value) && 'is-on')} />
                {o.icon && <Icon name={o.icon} />}
                {o.text}
              </div>
            ))}
            {!list.length && <div className="dui-listpop-empty">{t('noResults')}</div>}
          </div>
        </Popup>
      )}
    </div>
  );
});
