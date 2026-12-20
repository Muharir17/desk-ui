import React, { useState, useRef, useCallback } from 'react';
import { Icon } from './Icon.jsx';
import { MenuList } from './Menu.jsx';
import { cx } from './utils.js';

/** Tombol standar. variant: 'default' | 'primary' | 'danger' | 'flat' */
export const Button = React.forwardRef(function Button({ variant = 'default', icon, children, className, size, block, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={cx('dui-btn', `dui-btn-${variant}`, size && `dui-btn-${size}`, block && 'is-block', className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children != null && <span>{children}</span>}
    </button>
  );
});

export function ButtonGroup({ children, className }) {
  return <div className={cx('dui-btngroup', className)}>{children}</div>;
}

/* ---------- Toolbar ---------- */

export function Toolbar({ children, className, style }) {
  return <div className={cx('dui-toolbar', className)} style={style} role="toolbar">{children}</div>;
}

export function ToolButton({ icon, text, title, active, showText = true, className, ...rest }) {
  return (
    <button type="button" title={title || text} aria-pressed={active || undefined}
      className={cx('dui-toolbtn', active && 'is-active', !showText && 'is-icon', className)} {...rest}>
      {icon && <Icon name={icon} />}
      {text && showText && <span>{text}</span>}
    </button>
  );
}

export function ToolMenuButton({ icon, text, items, onSelect, showText = true, title }) {
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  return (
    <>
      <button type="button" ref={ref} title={title || text} className={cx('dui-toolbtn', rect && 'is-active')}
        onClick={(e) => (rect ? close() : setRect(e.currentTarget.getBoundingClientRect()))}>
        {icon && <Icon name={icon} />}
        {text && showText && <span>{text}</span>}
        <Icon name="chevron-down" size={12} className="dui-caret" />
      </button>
      {rect && <MenuList items={items} x={rect.left} y={rect.bottom} flipY={rect.top}
        onSelect={onSelect} onClose={close} ignoreRef={ref} />}
    </>
  );
}

export const ToolSeparator = () => <div className="dui-toolsep" role="separator" />;
export const ToolSpacer = () => <div className="dui-spacer" />;
export const ToolLabel = ({ children }) => <span className="dui-toollabel">{children}</span>;

/* ---------- Status bar ---------- */

export function StatusBar({ children, className }) {
  return <div className={cx('dui-statusbar', className)}>{children}</div>;
}
export function StatusItem({ children, icon, grow, className }) {
  return <div className={cx('dui-status-item', grow && 'is-grow', className)}>{icon && <Icon name={icon} size={14} />}{children}</div>;
}

/* ---------- Progress ---------- */

export function Progress({ value = 0, max = 100, label, className }) {
  const p = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('dui-progress', className)} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className="dui-progress-bar" style={{ width: p + '%' }} />
      {label !== false && <span className="dui-progress-label">{label ?? Math.round(p) + '%'}</span>}
    </div>
  );
}
