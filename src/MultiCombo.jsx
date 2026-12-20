import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { cx, clamp, useControlled, pad2 } from './utils.js';

/* =========================================================================
   MultiCombo — combo dengan banyak pilihan (tag).
   ========================================================================= */
export function MultiCombo({ options, value, defaultValue = [], onChange, placeholder = 'Pilih…', className, style }) {
  const opts = useMemo(() => options.map((o) => (typeof o === 'object' ? o : { value: o, text: String(o) })), [options]);
  const [val, setVal] = useControlled(value, defaultValue, onChange);
  const [q, setQ] = useState('');
  const [rect, setRect] = useState(null);
  const [hi, setHi] = useState(0);
  const ref = useRef(null);
  const input = useRef(null);
  const close = useCallback(() => { setRect(null); setQ(''); }, []);
  const list = q ? opts.filter((o) => o.text.toLowerCase().includes(q.toLowerCase())) : opts;
  const toggle = (o) => setVal(val.includes(o.value) ? val.filter((x) => x !== o.value) : [...val, o.value]);
  const open = () => { setRect(ref.current.getBoundingClientRect()); };
  return (
    <div className={cx('dui-multicombo', rect && 'is-open', className)} style={style} ref={ref} onClick={() => { input.current.focus(); if (!rect) open(); }}>
      {val.map((x) => {
        const o = opts.find((k) => k.value === x);
        return (
          <span key={x} className="dui-chip">{o ? o.text : x}
            <button type="button" aria-label="Hapus" onClick={(e) => { e.stopPropagation(); setVal(val.filter((k) => k !== x)); }}><Icon name="close" size={10} /></button>
          </span>
        );
      })}
      <input ref={input} value={q} placeholder={val.length ? '' : placeholder} aria-label={placeholder}
        onChange={(e) => { setQ(e.target.value); setHi(0); if (!rect) open(); }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' && !q && val.length) setVal(val.slice(0, -1));
          else if (e.key === 'ArrowDown') { e.preventDefault(); if (!rect) open(); else setHi((h) => Math.min(list.length - 1, h + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
          else if (e.key === 'Enter' && rect && list[hi]) { e.preventDefault(); toggle(list[hi]); }
          else if (e.key === 'Escape') close();
        }} />
      {rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} minWidth={rect.width} onClose={close} ignoreRef={ref} className="dui-listpop">
          <div className="dui-listpop-tools">
            <button type="button" className="dui-linkbtn" onClick={() => setVal(opts.map((o) => o.value))}>Pilih semua</button>
            <button type="button" className="dui-linkbtn" onClick={() => setVal([])}>Kosongkan</button>
          </div>
          {list.map((o, i) => (
            <div key={o.value} role="option" aria-selected={val.includes(o.value)} className={cx('dui-listpop-item', i === hi && 'is-hi')}
              onMouseEnter={() => setHi(i)} onClick={() => toggle(o)}>
              <span className={cx('dui-check-box is-sm', val.includes(o.value) && 'is-on')} />{o.text}
            </div>
          ))}
          {!list.length && <div className="dui-listpop-empty">Tidak ditemukan</div>}
        </Popup>
      )}
    </div>
  );
}

