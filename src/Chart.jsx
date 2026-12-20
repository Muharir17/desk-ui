import React, { useMemo, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { useLocale } from './locale.js';
import { cx } from './utils.js';
import { SkeletonChart } from './Skeleton.jsx';

/**
 * Chart SVG ringan.
 * type: 'bar' | 'barH' | 'stacked' | 'line' | 'area' | 'pie' | 'donut'
 * data: [{ bulan: 'Jan', masuk: 10, keluar: 7 }]
 * category: 'bulan'
 * series: [{ value: 'masuk', text: 'Barang masuk', color }]
 * format: (n) => string  — untuk sumbu, label & tooltip
 */
const PALETTE = ['var(--dui-c1)', 'var(--dui-c2)', 'var(--dui-c3)', 'var(--dui-c4)', 'var(--dui-c5)', 'var(--dui-c6)'];

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export const Chart = React.memo(function Chart({ type = 'bar', data, category, series, height = 260, legend = true, format, axisFormat, className, style, title, loading = false }) {
  const { locale, formatNumber, formatCompactNumber } = useLocale();
  const ref = useRef(null);
  const [w, setW] = useState(400);
  const [hover, setHover] = useState(null);
  useBrowserLayoutEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 400));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fmt = format || formatNumber;
  const axisFmt = axisFormat || formatCompactNumber;
  const ser = series.map((s, i) => ({ ...s, color: s.color || PALETTE[i % PALETTE.length] }));

  const pie = type === 'pie' || type === 'donut';
  const body = useMemo(
    () => (pie ? renderPie() : renderXY()),
    [w, height, data, type, series, hover, category, title, locale, fmt, axisFmt],
  );

  function renderPie() {
    const s = ser[0];
    const vals = data.map((d) => Math.max(0, Number(d[s.value]) || 0));
    const total = vals.reduce((a, b) => a + b, 0) || 1;
    const size = Math.min(w, height);
    const cx0 = size / 2, cy0 = height / 2, R = size / 2 - 8, r = type === 'donut' ? R * 0.58 : 0;
    let a0 = -Math.PI / 2;
    const arcs = vals.map((v, i) => {
      const a1 = a0 + (v / total) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = (rad, a) => `${cx0 + rad * Math.cos(a)},${cy0 + rad * Math.sin(a)}`;
      const d = r
        ? `M${p(R, a0)}A${R},${R} 0 ${large} 1 ${p(R, a1 - 1e-6)}L${p(r, a1 - 1e-6)}A${r},${r} 0 ${large} 0 ${p(r, a0)}Z`
        : `M${cx0},${cy0}L${p(R, a0)}A${R},${R} 0 ${large} 1 ${p(R, a1 - 1e-6)}Z`;
      const mid = (a0 + a1) / 2;
      a0 = a1;
      const on = hover && hover.i === i;
      return (
        <path key={i} d={d} style={{ fill: PALETTE[i % PALETTE.length], stroke: 'var(--dui-surface)', strokeWidth: 2, transform: on ? `translate(${Math.cos(mid) * 5}px,${Math.sin(mid) * 5}px)` : null, transition: 'transform .15s' }}
          onMouseEnter={() => setHover({ i, x: cx0 + Math.cos(mid) * R * 0.7, y: cy0 + Math.sin(mid) * R * 0.7 })}
          onMouseLeave={() => setHover(null)} />
      );
    });
    return (
      <svg width={w} height={height} role="img" aria-label={title || s.text}>
        <g transform={`translate(${(w - size) / 2},0)`}>{arcs}
          {type === 'donut' && (
            <text x={cx0} y={cy0} textAnchor="middle" dominantBaseline="central" className="dui-chart-center">{axisFmt(total)}</text>
          )}
        </g>
      </svg>
    );
  }

  function renderXY() {
    const horiz = type === 'barH';
    const stacked = type === 'stacked';
    const m = { t: 10, r: 16, b: 26, l: horiz ? 124 : 52 };
    const iw = Math.max(10, w - m.l - m.r), ih = Math.max(10, height - m.t - m.b);
    const maxV = niceMax(Math.max(0, ...data.map((d) => (stacked ? ser.reduce((s, x) => s + (Number(d[x.value]) || 0), 0) : Math.max(...ser.map((x) => Number(d[x.value]) || 0))))));
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * maxV);
    const n = data.length;
    const band = (horiz ? ih : iw) / Math.max(1, n);
    const scale = (v) => (v / maxV) * (horiz ? iw : ih);
    const grid = ticks.map((t, i) => (horiz
      ? <g key={i}><line x1={m.l + scale(t)} x2={m.l + scale(t)} y1={m.t} y2={m.t + ih} className="dui-chart-grid" /><text x={m.l + scale(t)} y={height - 8} textAnchor="middle" className="dui-chart-axis">{axisFmt(t)}</text></g>
      : <g key={i}><line x1={m.l} x2={m.l + iw} y1={m.t + ih - scale(t)} y2={m.t + ih - scale(t)} className="dui-chart-grid" /><text x={m.l - 6} y={m.t + ih - scale(t)} textAnchor="end" dominantBaseline="central" className="dui-chart-axis">{axisFmt(t)}</text></g>));
    const every = Math.ceil(n / Math.max(1, Math.floor((horiz ? ih : iw) / (horiz ? 18 : 46))));
    const cats = data.map((d, i) => (i % every ? null : horiz
      ? <text key={i} x={m.l - 6} y={m.t + band * (i + 0.5)} textAnchor="end" dominantBaseline="central" className="dui-chart-axis">{String(d[category]).slice(0, 19)}</text>
      : <text key={i} x={m.l + band * (i + 0.5)} y={height - 8} textAnchor="middle" className="dui-chart-axis">{d[category]}</text>));
    const tip = (i, x, y) => setHover({ i, x, y });

    let marks;
    if (type === 'line' || type === 'area') {
      marks = ser.map((s, k) => {
        const pts = data.map((d, i) => [m.l + band * (i + 0.5), m.t + ih - scale(Number(d[s.value]) || 0)]);
        const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join('');
        return (
          <g key={k}>
            {type === 'area' && <path d={`${line}L${pts[pts.length - 1][0]},${m.t + ih}L${pts[0][0]},${m.t + ih}Z`} style={{ fill: s.color, opacity: 0.16 }} />}
            <path d={line} style={{ fill: 'none', stroke: s.color, strokeWidth: 2.2, strokeLinejoin: 'round' }} />
            {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={hover && hover.i === i ? 4.5 : 3} style={{ fill: 'var(--dui-surface)', stroke: s.color, strokeWidth: 2 }} />)}
          </g>
        );
      });
      marks = [<g key="m">{marks}</g>, ...data.map((d, i) => (
        <rect key={'h' + i} x={m.l + band * i} y={m.t} width={band} height={ih} fill="transparent"
          onMouseEnter={() => tip(i, m.l + band * (i + 0.5), m.t + 10)} onMouseLeave={() => setHover(null)} />
      ))];
    } else {
      const inner = band * 0.72;
      marks = data.map((d, i) => {
        let acc = 0;
        const bars = ser.map((s, k) => {
          const v = Number(d[s.value]) || 0;
          const len = scale(v);
          const bw = stacked ? inner : inner / ser.length;
          const off = band * 0.14 + (stacked ? 0 : bw * k);
          const el = horiz
            ? <rect key={k} x={m.l + (stacked ? scale(acc) : 0)} y={m.t + band * i + off} width={Math.max(0, len)} height={Math.max(1, bw - 1)} rx="2" style={{ fill: s.color }} />
            : <rect key={k} x={m.l + band * i + off} y={m.t + ih - len - (stacked ? scale(acc) : 0)} width={Math.max(1, bw - 1)} height={Math.max(0, len)} rx="2" style={{ fill: s.color }} />;
          acc += v;
          return el;
        });
        return (
          <g key={i} className={cx('dui-chart-band', hover && hover.i === i && 'is-hover')}
            onMouseEnter={() => tip(i, horiz ? m.l + iw / 2 : m.l + band * (i + 0.5), horiz ? m.t + band * i : m.t + 10)} onMouseLeave={() => setHover(null)}>
            {horiz ? <rect x={m.l} y={m.t + band * i} width={iw} height={band} fill="transparent" /> : <rect x={m.l + band * i} y={m.t} width={band} height={ih} fill="transparent" />}
            {bars}
          </g>
        );
      });
    }
    return (
      <svg width={w} height={height} role="img" aria-label={title || ser.map((s) => s.text).join(', ')}>
        {grid}{cats}{marks}
        <line x1={m.l} x2={horiz ? m.l : m.l + iw} y1={horiz ? m.t : m.t + ih} y2={m.t + ih} className="dui-chart-base" />
      </svg>
    );
  }

  if (loading) return <div ref={ref} className={cx('dui-chart', className)} style={style}><SkeletonChart height={height} /></div>;

  const legendItems = pie ? data.map((d, i) => [PALETTE[i % PALETTE.length], d[category]]) : ser.map((s) => [s.color, s.text]);
  const hoverItem = hover && data[hover.i];
  const hoverLines = hoverItem ? (pie
    ? (() => {
      const s = ser[0];
      const v = Math.max(0, Number(hoverItem[s.value]) || 0);
      const total = data.reduce((a, d) => a + Math.max(0, Number(d[s.value]) || 0), 0) || 1;
      return [[PALETTE[hover.i % PALETTE.length], s.text, `${fmt(v)} (${Math.round((v / total) * 100)}%)`]];
    })()
    : ser.map((s) => [s.color, s.text, fmt(Number(hoverItem[s.value]) || 0)])) : null;

  return (
    <div className={cx('dui-chart', className)} style={style}>
      <div ref={ref} className="dui-chart-plot" style={{ height }}>
        {body}
        {hover && hoverItem && (
          <div className="dui-chart-tip" style={{ left: Math.min(hover.x + 12, w - 170), top: hover.y }}>
            <b>{hoverItem[category]}</b>
            {hoverLines.map(([c, t, v], i) => <div key={i}><i style={{ background: c }} />{t}: <b>{v}</b></div>)}
          </div>
        )}
      </div>
      {legend && (
        <div className="dui-chart-legend">
          {legendItems.map(([c, t], i) => <span key={i}><i style={{ background: c }} />{t}</span>)}
        </div>
      )}
    </div>
  );
});
