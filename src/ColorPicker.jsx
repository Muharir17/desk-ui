import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { useLocale } from './locale.js';
import { cx, clamp, useControlled } from './utils.js';

/* =========================================================================
   ColorPicker — palet + pemilih HSV + input hex.
   ========================================================================= */
const SWATCHES = ['#000000', '#434343', '#666666', '#999999', '#cccccc', '#efefef', '#ffffff',
  '#e53935', '#fb8c00', '#fdd835', '#43a047', '#00acc1', '#1e88e5', '#8e24aa',
  '#ef9a9a', '#ffcc80', '#fff59d', '#a5d6a7', '#80deea', '#90caf9', '#ce93d8',
  '#b71c1c', '#e65100', '#f9a825', '#1b5e20', '#006064', '#0d47a1', '#4a148c'];

const hexToRgb = (h) => {
  const s = String(h || '').trim().replace(/^#/, '');
  const full = /^[\da-f]{3}$/i.test(s) ? s.replace(/./g, '$&$&') : /^[\da-f]{6}$/i.test(s) ? s : null;
  if (!full) return null;
  const n = parseInt(full, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
function rgbToHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; }
function hsvToRgb(h, s, v) { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5) * 255, f(3) * 255, f(1) * 255]; }
const sameColor = (a, b) => {
  const sa = String(a || '').trim().toLowerCase(), sb = String(b || '').trim().toLowerCase();
  if (sa && sa === sb) return true;
  const ra = hexToRgb(sa), rb = hexToRgb(sb);
  return Boolean(ra && rb && ra[0] === rb[0] && ra[1] === rb[1] && ra[2] === rb[2]);
};

export const ColorPicker = React.forwardRef(function ColorPicker({ value, defaultValue = '#1e88e5', onChange, inline = false, swatches = SWATCHES, className }, forwardedRef) {
  const { t } = useLocale();
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  const panel = <ColorPanel value={v} onChange={setV} swatches={swatches} inputRef={inline ? forwardedRef : undefined} />;
  if (inline) return <div className={cx('dui-colorpanel-wrap', className)}>{panel}</div>;
  return (
    <div className={cx('dui-combo dui-color', className)} ref={ref}>
      <span className="dui-color-swatch" style={{ background: v }} />
      <input ref={forwardedRef} className="dui-input" value={v || ''} onChange={(e) => setV(e.target.value)} aria-label={t('colorCode')} />
      <button type="button" className="dui-combo-btn" tabIndex={-1} aria-label={t('chooseColor')} onClick={() => (rect ? close() : setRect(ref.current.getBoundingClientRect()))}>
        <Icon name="chevron-down" size={12} />
      </button>
      {rect && <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} onClose={close} ignoreRef={ref}>{panel}</Popup>}
    </div>
  );
});

function ColorPanel({ value, onChange, swatches, inputRef }) {
  const { t } = useLocale();
  const [hsv, setHsv] = useState(() => rgbToHsv(...(hexToRgb(value) || [30, 136, 229])));
  const [mode, setMode] = useState('palette');
  const sv = useRef(null);
  const prevValue = useRef(value);
  // Nilai yang dikirim panel ini tetapi belum kembali lewat `value`. Induk boleh
  // menerapkannya belakangan (transition, setTimeout) tanpa menghapus hue.
  const pending = useRef([]);
  const send = (next) => {
    pending.current = [...pending.current.slice(-49), String(next).toLowerCase()];
    onChange(next);
  };

  useEffect(() => {
    if (value === prevValue.current) return;
    prevValue.current = value;
    const at = pending.current.lastIndexOf(String(value || '').toLowerCase());
    if (at >= 0) { pending.current = pending.current.slice(at + 1); return; }
    pending.current = [];
    const c = hexToRgb(value);
    if (c) setHsv(rgbToHsv(...c));
  }, [value]);

  const emit = (h, s, v) => {
    setHsv([h, s, v]);
    send(rgbToHex(...hsvToRgb(h, s, v)));
  };
  const dragSV = (e) => {
    const r = sv.current.getBoundingClientRect();
    if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY) || !r.width || !r.height) return;
    const s = clamp((e.clientX - r.left) / r.width, 0, 1), v = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);
    emit(hsv[0], s, v);
  };
  return (
    <div className="dui-colorpanel">
      <div className="dui-seg is-sm">
        <button type="button" className={cx(mode === 'palette' && 'is-on')} onClick={() => setMode('palette')}>{t('colorPalette')}</button>
        <button type="button" className={cx(mode === 'custom' && 'is-on')} onClick={() => setMode('custom')}>{t('colorCustom')}</button>
      </div>
      {mode === 'palette' ? (
        <div className="dui-swatches">
          {swatches.map((c) => (
            <button type="button" key={c} data-dui-tip={c} aria-label={c} className={cx(sameColor(c, value) && 'is-sel')}
              style={{ background: c }} onClick={() => {
                const parsed = hexToRgb(c);
                if (parsed) setHsv(rgbToHsv(...parsed));
                send(c);
              }} />
          ))}
        </div>
      ) : (
        <>
          <div className="dui-sv" ref={sv} style={{ background: `hsl(${hsv[0]} 100% 50%)` }}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragSV(e); }}
            onPointerMove={(e) => { if (e.buttons) dragSV(e); }}>
            <span style={{ left: hsv[1] * 100 + '%', top: (1 - hsv[2]) * 100 + '%' }} />
          </div>
          <input type="range" min="0" max="359" value={Math.round(hsv[0])} className="dui-hue" aria-label={t('colorHue')}
            onChange={(e) => emit(Number(e.target.value), hsv[1], hsv[2])} />
        </>
      )}
      <div className="dui-color-row">
        <span className="dui-color-swatch is-lg" style={{ background: value }} />
        <input ref={inputRef} className="dui-input" value={value || ''} aria-label={t('colorHex')}
          onChange={(e) => {
            const next = e.target.value;
            const c = hexToRgb(next);
            if (c) setHsv(rgbToHsv(...c));
            send(next);
          }} />
      </div>
    </div>
  );
}
