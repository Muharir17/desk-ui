import React, { useCallback, useRef, useState } from 'react';
import { Popup } from './Popup.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled, pad2 } from './utils.js';

/* =========================================================================
   TimePicker — 'HH:mm', popup jam & menit.
   ========================================================================= */
export const TimePicker = React.forwardRef(function TimePicker({ value, defaultValue = null, onChange, minuteStep = 5, placeholder, disabled, className, style, id, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedBy }, forwardedRef) {
  const { t, parseTime } = useLocale();
  const ph = placeholder ?? t('timePlaceholder');
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState(null);
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  const [h, m] = (v || '').split(':').map(Number);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const wanted = Number(minuteStep);
  const rawStep = Number.isFinite(wanted) && wanted > 0 ? wanted : 5;
  const step = rawStep < 1 ? 1 : rawStep;
  const mins = [];
  for (let mm = 0; mm < 60; mm += step) {
    const whole = Math.round(mm);
    if (whole < 60 && mins[mins.length - 1] !== whole) mins.push(whole);
  }
  const set = (hh, mm) => setV(`${pad2(hh)}:${pad2(mm)}`);
  const scrollTo = (el) => { if (el) { const s = el.querySelector('.is-sel'); if (s) el.scrollTop = s.offsetTop - 60; } };
  return (
    <div className={cx('dui-combo', disabled && 'is-disabled', className)} style={style} ref={ref}>
      <input ref={forwardedRef} id={id} aria-invalid={ariaInvalid} aria-describedby={ariaDescribedBy} className="dui-input" placeholder={ph} disabled={disabled} value={text ?? (v || '')}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text != null) {
            const parsed = parseTime(text);
            if (parsed) setV(parsed); else if (!text.trim()) setV(null);
            setText(null);
          }
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      <button type="button" className="dui-combo-btn" tabIndex={-1} disabled={disabled} aria-label={t('chooseTime')}
        onClick={() => (rect ? close() : setRect(ref.current.getBoundingClientRect()))}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
      </button>
      {rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} onClose={close} ignoreRef={ref} className="dui-timepop">
          <div className="dui-time-cols">
            <div className="dui-time-col" ref={scrollTo}>
              <div className="dui-time-h">{t('hour')}</div>
              {hours.map((x) => <button type="button" key={x} className={cx(x === h && 'is-sel')} onClick={() => set(x, Number.isNaN(m) ? 0 : m)}>{pad2(x)}</button>)}
            </div>
            <div className="dui-time-col" ref={scrollTo}>
              <div className="dui-time-h">{t('minute')}</div>
              {mins.map((x) => <button type="button" key={x} className={cx(x === m && 'is-sel')} onClick={() => { set(Number.isNaN(h) ? 0 : h, x); close(); }}>{pad2(x)}</button>)}
            </div>
          </div>
          <div className="dui-cal-foot"><button type="button" onClick={() => { const d = new Date(); set(d.getHours(), d.getMinutes()); close(); }}>{t('now')}</button></div>
        </Popup>
      )}
    </div>
  );
});
