import React, { useId, useState, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { useTabNavigation } from './keyboardNavigation.js';
import { useLocale } from './locale.js';
import { useLayoutState } from './useLayoutState.js';
import { cx, clamp, startDrag, useControlled } from './utils.js';

/**
 * Pane: bagian dari Splitter.
 *   size        : ukuran awal dalam px (tanpa size = mengisi sisa ruang)
 *   min / max   : batas ukuran saat diseret
 *   collapsible : klik ganda pada pembatas untuk menutup/membuka
 */
export function Pane({ children }) { return children; }

/** Tata letak berpembatas. direction: 'horizontal' (kiri-kanan) | 'vertical' (atas-bawah) */
export function Splitter({ direction = 'horizontal', children, className, style, stateKey }) {
  const { t: tr } = useLocale();
  const panes = React.Children.toArray(children).filter(Boolean);
  const [layout, setLayout] = useLayoutState('splitter', stateKey, () => ({}), (saved, defaults) => (
    saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : defaults
  ));
  const sizes = panes.map(({ key, props }) => {
    const size = layout[key]?.size;
    return Number.isFinite(size) && size >= 0 ? clamp(size, props.min ?? 60, props.max ?? 5000) : props.size;
  });
  const collapsed = panes.map(({ key, props }) => {
    const saved = layout[key]?.collapsed;
    return saved === false || (saved === true && props.collapsible) ? saved : Boolean(props.collapsed);
  });
  const refs = useRef([]);
  const horiz = direction === 'horizontal';

  const target = (i) => (sizes[i] != null ? i : sizes[i + 1] != null ? i + 1 : i);

  const onDown = (i, e) => {
    if (e.button !== 0) return;
    const t = target(i);
    const el = refs.current[t];
    const start = collapsed[t] ? 0 : (horiz ? el.offsetWidth : el.offsetHeight);
    const sign = t === i ? 1 : -1;
    const { key, props } = panes[t];
    startDrag(e, (dx, dy) => {
      const size = clamp(start + (horiz ? dx : dy) * sign, props.min ?? 60, props.max ?? 5000);
      setLayout((previous) => ({ ...previous, [key]: { size, collapsed: false } }));
    }, null, horiz ? 'col-resize' : 'row-resize');
  };

  const toggle = (i) => {
    const t = target(i);
    const { key, props } = panes[t];
    if (!props.collapsible) return;
    setLayout((previous) => ({
      ...previous,
      [key]: { ...previous[key], collapsed: !collapsed[t] },
    }));
  };

  return (
    <div className={cx('dui-splitter', horiz ? 'is-h' : 'is-v', className)} style={style}>
      {panes.map((p, i) => {
        const fixed = sizes[i] != null;
        const isCol = collapsed[i];
        const st = isCol ? { flex: '0 0 0px', display: 'none' } : fixed ? { flex: `0 0 ${sizes[i]}px` } : { flex: '1 1 0' };
        return (
          <React.Fragment key={p.key ?? i}>
            <div className={cx('dui-pane', p.props.className)} ref={(el) => (refs.current[i] = el)} style={st}>
              {p.props.children}
            </div>
            {i < panes.length - 1 && (
              <div className={cx('dui-divider', (collapsed[i] || collapsed[i + 1]) && 'is-collapsed')}
                onPointerDown={(e) => onDown(i, e)} onDoubleClick={() => toggle(i)}
                {...(panes[target(i)].props.collapsible ? { 'data-dui-tip': tr('splitterResizeCollapseHint') } : null)}
                role="separator" aria-orientation={horiz ? 'vertical' : 'horizontal'} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** Panel dengan kepala judul dan area isi yang bisa digulir. */
export function Panel({ title, icon, tools, children, className, style, padded, footer, collapsible, defaultCollapsed }) {
  const { t: tr } = useLocale();
  const [col, setCol] = useState(!!defaultCollapsed);
  return (
    <section className={cx('dui-panel', col && 'is-collapsed', className)} style={style}>
      {title != null && (
        <header className="dui-panel-head" onDoubleClick={() => collapsible && setCol(!col)}>
          {collapsible && (
            <button type="button" className="dui-panel-twisty" onClick={() => setCol(!col)} aria-label={tr('panelToggle')}>
              <Icon name={col ? 'chevron-right' : 'chevron-down'} size={14} />
            </button>
          )}
          {icon && <Icon name={icon} />}
          <span className="dui-panel-title">{title}</span>
          <div className="dui-spacer" />
          {tools}
        </header>
      )}
      {!col && <div className={cx('dui-panel-body', padded && 'is-padded')}>{children}</div>}
      {!col && footer && <footer className="dui-panel-foot">{footer}</footer>}
    </section>
  );
}

/**
 * Tab. items: [{ id, text, icon, closable, content }]
 * keepAlive (default true) mempertahankan state isi tab yang tidak aktif.
 */
export function Tabs({ items, active, defaultActive, onChange, onClose, extra, className, style, keepAlive = true }) {
  const { t: tr } = useLocale();
  const [cur, setCur] = useControlled(active, defaultActive ?? (items[0] && items[0].id), onChange);
  const current = items.find((t) => t.id === cur) || items[0];
  const id = useId();
  const navigation = useTabNavigation(current, items, (tab) => setCur(tab.id), onClose);
  // Tab baru dirender saat pertama kali dibuka, lalu dipertahankan (lazy + keepAlive)
  const visited = useRef(new Set());
  if (current) visited.current.add(current.id);
  return (
    <div className={cx('dui-tabs', className)} style={style}>
      <div className="dui-tabbar">
        <div className="dui-tab-list" role="tablist" aria-label={tr('tabListLabel')} onBlur={navigation.onBlur}>
          {items.map((t, index) => (
            <div key={t.id} id={`${id}-tab-${index}`} role="tab" aria-selected={t === current}
              aria-controls={`${id}-panel-${index}`} aria-keyshortcuts={t.closable && onClose ? 'Delete' : undefined}
              {...navigation.tab(t)}
              className={cx('dui-tab', t === current && 'is-active')}
              onAuxClick={(e) => { if (e.button === 1 && t.closable && onClose) onClose(t.id); }}>
              {t.icon && <Icon name={t.icon} />}
              <span>{t.text}</span>
              {t.closable && (
                <span className="dui-tab-close" role="button" aria-label={tr('tabClose')}
                  onClick={(e) => { e.stopPropagation(); if (onClose) onClose(t.id); }}>
                  <Icon name="close" size={12} />
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="dui-spacer" />
        {extra}
      </div>
      <div className="dui-tab-body">
        {items.map((t, index) => (
          <div key={t.id} id={`${id}-panel-${index}`} className="dui-tab-page" role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`} tabIndex={0}
            hidden={t !== current} style={t === current ? null : { display: 'none' }}>
            {(t === current || (keepAlive && visited.current.has(t.id))) && t.content}
          </div>
        ))}
      </div>
    </div>
  );
}
