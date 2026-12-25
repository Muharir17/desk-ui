import React, { useRef, useState } from 'react';
import { useLocale } from './locale.js';
import { cx, clamp, useControlled } from './utils.js';

/* =========================================================================
   Slider — satu nilai atau rentang [min, max]. Mendukung tick & label.
   ========================================================================= */
export const Slider = React.forwardRef(function Slider({ value, defaultValue, onChange, min = 0, max = 100, step = 1, range = false, ticks, tooltip = true, format, disabled, className, label }, forwardedRef) {
  const { formatNumber } = useLocale();
  const fmt = format || formatNumber;
  const [v, setV] = useControlled(value, defaultValue ?? (range ? [min, max] : min), onChange);
  const track = useRef(null);
  const [active, setActive] = useState(null);
  const vals = range ? v : [v];
  const span = max - min;
  const pct = (x) => (span <= 0 ? 0 : clamp(((x - min) / span) * 100, 0, 100));
  const snap = (x) => (span <= 0 || !(step > 0) ? clamp(x, min, Math.max(min, max)) : clamp(Math.round((x - min) / step) * step + min, min, max));

  const setAt = (i, x) => {
    const n = snap(x);
    if (!range) return setV(n);
    const out = [...v];
    out[i] = i === 0 ? Math.min(n, v[1]) : Math.max(n, v[0]);
    setV(out);
  };
  const fromEvent = (e) => { const r = track.current.getBoundingClientRect(); return r.width > 0 && span > 0 ? min + ((e.clientX - r.left) / r.width) * span : min; };
  const down = (e) => {
    if (disabled) return;
    const x = fromEvent(e);
    const i = range ? (Math.abs(x - v[0]) <= Math.abs(x - v[1]) ? 0 : 1) : 0;
    setActive(i); setAt(i, x);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => { if (active != null) setAt(active, fromEvent(e)); };
  const key = (i) => (e) => {
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    if (d) { e.preventDefault(); setAt(i, vals[i] + d); }
    else if (e.key === 'Home') { e.preventDefault(); setAt(i, min); }
    else if (e.key === 'End') { e.preventDefault(); setAt(i, max); }
  };
  const tickList = ticks === true ? (span <= 0 ? [min] : Array.from({ length: 5 }, (_, i) => min + (span * i) / 4)) : ticks || [];

  return (
    <div className={cx('dui-slider', disabled && 'is-disabled', tickList.length && 'has-ticks', className)}>
      <div className="dui-slider-track" ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={() => setActive(null)}>
        <div className="dui-slider-fill" style={range ? { left: pct(v[0]) + '%', width: pct(v[1]) - pct(v[0]) + '%' } : { width: pct(v) + '%' }} />
        {vals.map((x, i) => (
          <div key={i} ref={i === 0 ? forwardedRef : undefined} className={cx('dui-slider-thumb', active === i && 'is-active')} style={{ left: pct(x) + '%' }}
            role="slider" tabIndex={disabled ? -1 : 0} aria-valuemin={min} aria-valuemax={max} aria-valuenow={x} aria-label={label}
            onKeyDown={key(i)}>
            {tooltip && <span className="dui-slider-tip">{fmt(x)}</span>}
          </div>
        ))}
      </div>
      {tickList.length > 0 && (
        <div className="dui-slider-ticks">
          {tickList.map((t) => <span key={t} style={{ left: pct(t) + '%' }}>{fmt(t)}</span>)}
        </div>
      )}
    </div>
  );
});
