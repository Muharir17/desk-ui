import React, { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';
import { ModalFocusContext, useModalFocus } from './modalFocus.js';
import { cx, clamp, startDrag } from './utils.js';

const DeskCtx = createContext(null);

/**
 * Area kerja tempat jendela-jendela melayang. Jendela yang diminimalkan
 * tampil sebagai tombol pada taskbar di bagian bawah.
 */
export function Desktop({ children, className, style, taskbar = true }) {
  const { t } = useLocale();
  const ref = useRef(null);
  const z = useRef(100);
  const [mins, setMins] = useState({});
  const api = useMemo(() => ({
    ref,
    nextZ: () => ++z.current,
    minimize: (id, info) => setMins((m) => ({ ...m, [id]: info })),
    unminimize: (id) => setMins((m) => { if (!(id in m)) return m; const n = { ...m }; delete n[id]; return n; }),
  }), []);
  const list = Object.entries(mins);
  return (
    <div className={cx('dui-desktop', className)} style={style} ref={ref}>
      <DeskCtx.Provider value={api}>{children}</DeskCtx.Provider>
      {taskbar && list.length > 0 && (
        <div className="dui-taskbar">
          {list.map(([id, m]) => (
            <button type="button" key={id} className="dui-task" onClick={m.restore} title={t('windowRestoreTask')}>
              {m.icon && <Icon name={m.icon} size={14} />}<span>{m.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function TitleBar({ icon, title, titleId, onClose, onMinimize, onMaximize, maximized, onPointerDown, onDoubleClick }) {
  const { t } = useLocale();
  return (
    <div className="dui-win-title" onPointerDown={onPointerDown} onDoubleClick={onDoubleClick}>
      {icon && <Icon name={icon} className="dui-win-icon" />}
      <div id={titleId} className="dui-win-text">{title}</div>
      <div className="dui-win-btns" onPointerDown={(e) => e.stopPropagation()}>
        {onMinimize && <button type="button" className="dui-win-btn is-min" onClick={onMinimize} aria-label={t('windowMinimize')}><Icon name="minimize" size={12} /></button>}
        {onMaximize && <button type="button" className="dui-win-btn is-max" onClick={onMaximize} aria-label={maximized ? t('windowRestore') : t('windowMaximize')}><Icon name={maximized ? 'restore' : 'maximize'} size={12} /></button>}
        {onClose && <button type="button" className="dui-win-btn is-close" onClick={onClose} aria-label={t('close')}><Icon name="close" size={12} /></button>}
      </div>
    </div>
  );
}

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

/**
 * Jendela yang bisa digeser, diubah ukuran, dimaksimalkan dan diminimalkan.
 * Letakkan di dalam <Desktop>. Tutup jendela dengan berhenti merendernya (onClose).
 */
export function Window({
  id, title, icon, x = 60, y = 40, width = 420, height = 300, minWidth = 220, minHeight = 120,
  resizable = true, maximizable = true, minimizable = true, onClose, children, footer, toolbar,
  padded, className, defaultMaximized = false, modal = false, initialFocusRef, 'aria-label': ariaLabel,
}) {
  const desk = useContext(DeskCtx);
  const { t } = useLocale();
  const titleId = useId();
  const hasTitle = title != null && title !== '';
  const uid = useRef(id || 'w' + Math.random().toString(36).slice(2));
  const [r, setR] = useState({ x, y, w: width, h: height });
  const [max, setMax] = useState(defaultMaximized);
  const [min, setMin] = useState(false);
  const [z, setZ] = useState(() => (desk ? desk.nextZ() : 100));
  const { ref, scope } = useModalFocus(modal && !min, { initialFocusRef, onClose });
  const front = () => { if (desk) setZ(desk.nextZ()); };

  useEffect(() => () => { if (desk) desk.unminimize(uid.current); }, [desk]);

  const bounds = () => {
    const el = desk && desk.ref.current;
    return el ? { w: el.clientWidth, h: el.clientHeight } : { w: window.innerWidth, h: window.innerHeight };
  };

  const drag = (e) => {
    if (max || e.button !== 0) return;
    front();
    const s = r;
    startDrag(e, (dx, dy) => {
      const b = bounds();
      setR((o) => ({ ...o, x: clamp(s.x + dx, 60 - s.w, b.w - 60), y: clamp(s.y + dy, 0, b.h - 30) }));
    }, null, 'move');
  };

  const resize = (dir, e) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    front();
    const s = r;
    startDrag(e, (dx, dy) => {
      let { x: nx, y: ny, w, h } = s;
      if (dir.includes('e')) w = Math.max(minWidth, s.w + dx);
      if (dir.includes('s')) h = Math.max(minHeight, s.h + dy);
      if (dir.includes('w')) { w = Math.max(minWidth, s.w - dx); nx = s.x + s.w - w; }
      if (dir.includes('n')) { h = Math.max(minHeight, s.h - dy); ny = Math.max(0, s.y + s.h - h); }
      setR({ x: nx, y: ny, w, h });
    }, null, dir + '-resize');
  };

  const minimize = desk && minimizable && !modal ? () => {
    setMin(true);
    desk.minimize(uid.current, {
      title, icon,
      restore: () => { setMin(false); desk.unminimize(uid.current); front(); },
    });
  } : null;

  const zIndex = modal ? 9000 + z * 2 : z;
  const style = max
    ? { left: 0, top: 0, right: 0, bottom: 0, zIndex }
    : { left: r.x, top: r.y, width: r.w, height: r.h, zIndex };
  if (min) style.display = 'none';

  const content = (
    <div ref={ref} className={cx('dui-window', max && 'is-max', className)} style={style}
      onPointerDownCapture={front} role="dialog" aria-modal={modal || undefined} tabIndex={modal ? -1 : undefined}
      aria-labelledby={!ariaLabel && hasTitle ? titleId : undefined}
      aria-label={ariaLabel || (!hasTitle ? t('modalLabel') : undefined)}>
      <TitleBar icon={icon} title={title} titleId={titleId} maximized={max}
        onPointerDown={drag} onDoubleClick={() => maximizable && setMax(!max)}
        onMinimize={minimize} onMaximize={maximizable ? () => setMax(!max) : null} onClose={onClose} />
      {toolbar}
      <div className={cx('dui-win-body', padded && 'is-padded')}>{children}</div>
      {footer && <div className="dui-win-foot">{footer}</div>}
      {resizable && !max && EDGES.map((d) => (
        <div key={d} className={`dui-rz dui-rz-${d}`} onPointerDown={(e) => resize(d, e)} />
      ))}
    </div>
  );
  return modal ? (
    <ModalFocusContext.Provider value={scope}>
      {!min && <div className="dui-window-backdrop" aria-hidden="true" style={{ zIndex: zIndex - 1 }} />}
      {content}
    </ModalFocusContext.Provider>
  ) : content;
}
