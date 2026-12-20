import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { cx, clamp, useControlled, pad2 } from './utils.js';

/* =========================================================================
   TimePicker — 'HH:mm', popup jam & menit.
   ========================================================================= */
export function TimePicker({ value, defaultValue = null, onChange, minuteStep = 5, placeholder = 'hh:mm', disabled, className, style, id }) {
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState(null);
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  const [h, m] = (v || '').split(':').map(Number);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const mins = Array.from({ length: 60 / minuteStep }, (_, i) => i * minuteStep);
  const set = (hh, mm) => setV(`${pad2(hh)}:${pad2(mm)}`);
  const scrollTo = (el) => { if (el) { const s = el.querySelector('.is-sel'); if (s) el.scrollTop = s.offsetTop - 60; } };
  return (
    <div className={cx('dui-combo', disabled && 'is-disabled', className)} style={style} ref={ref}>
      <input id={id} className="dui-input" placeholder={placeholder} disabled={disabled} value={text ?? (v || '')}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text != null) {
            const mt = /^(\d{1,2})[:.](\d{2})$/.exec(text.trim());
            if (mt && +mt[1] < 24 && +mt[2] < 60) set(+mt[1], +mt[2]); else if (!text.trim()) setV(null);
            setText(null);
          }
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      <button type="button" className="dui-combo-btn" tabIndex={-1} disabled={disabled} aria-label="Pilih jam"
        onClick={() => (rect ? close() : setRect(ref.current.getBoundingClientRect()))}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
      </button>
      {rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} onClose={close} ignoreRef={ref} className="dui-timepop">
          <div className="dui-time-cols">
            <div className="dui-time-col" ref={scrollTo}>
              <div className="dui-time-h">Jam</div>
              {hours.map((x) => <button type="button" key={x} className={cx(x === h && 'is-sel')} onClick={() => set(x, Number.isNaN(m) ? 0 : m)}>{pad2(x)}</button>)}
            </div>
            <div className="dui-time-col" ref={scrollTo}>
              <div className="dui-time-h">Menit</div>
              {mins.map((x) => <button type="button" key={x} className={cx(x === m && 'is-sel')} onClick={() => { set(Number.isNaN(h) ? 0 : h, x); close(); }}>{pad2(x)}</button>)}
            </div>
          </div>
          <div className="dui-cal-foot"><button type="button" onClick={() => { const d = new Date(); set(d.getHours(), d.getMinutes()); close(); }}>Sekarang</button></div>
        </Popup>
      )}
    </div>
  );
}

