import React, { lazy, Suspense, useId, useState, useRef, useCallback } from 'react';
import { Icon } from './Icon.jsx';
import { cx, hasText } from './utils.js';
import { useLocale } from './locale.js';

const MenuPopup = /* @__PURE__ */ lazy(() => import('./MenuPopup.js'));

const firstText = (values) => values.find((value) => typeof value === 'string' && value);

function tipParts(values, hotkey) {
  const text = firstText(values);
  const key = typeof hotkey === 'string' ? hotkey : undefined;
  return {
    ...(text ? { 'data-dui-tip': text } : null),
    ...(key ? { 'data-dui-tip-key': key } : null),
  };
}

/** Tombol standar. variant: 'default' | 'primary' | 'danger' | 'flat' */
export const Button = React.forwardRef(function Button({ variant = 'default', icon, children, className, size, block, type = 'button', title, tooltip, hotkey, ...rest }, ref) {
  const tips = tipParts([tooltip, title, hotkey && children], hotkey);
  const label = rest['aria-label'] ?? (hasText(children) ? undefined : firstText([title, tooltip]));
  return (
    <button ref={ref} type={type} className={cx('dui-btn', `dui-btn-${variant}`, size && `dui-btn-${size}`, block && 'is-block', className)} {...rest}
      aria-label={label}
      {...tips}>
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

export const ToolButton = React.forwardRef(function ToolButton({ icon, text, title, tooltip, hotkey, active, showText = true, className, ...rest }, forwardedRef) {
  const tips = tipParts([tooltip, title, text], hotkey);
  const label = rest['aria-label'] ?? (showText && hasText(text) ? undefined : firstText([title, text, tooltip]));
  return (
    <button ref={forwardedRef} type="button" aria-pressed={active || undefined}
      className={cx('dui-toolbtn', active && 'is-active', !showText && 'is-icon', className)} {...rest}
      aria-label={label}
      {...tips}>
      {icon && <Icon name={icon} />}
      {text && showText && <span>{text}</span>}
    </button>
  );
});

export const ToolMenuButton = React.forwardRef(function ToolMenuButton({ icon, text, items, onSelect, showText = true, title, tooltip, hotkey }, forwardedRef) {
  const [menu, setMenu] = useState(null);
  const ref = useRef(null);
  const id = useId();
  React.useImperativeHandle(forwardedRef, () => ref.current, []);
  const tips = tipParts([tooltip, title, text], hotkey);
  const close = useCallback(() => setMenu(null), []);
  const open = (element, focus = 'first') => setMenu({ rect: element.getBoundingClientRect(), focus });
  return (
    <>
      <button type="button" id={id} ref={ref} className={cx('dui-toolbtn', menu && 'is-active')}
        aria-haspopup="menu" aria-expanded={Boolean(menu)} aria-label={showText && hasText(text) ? undefined : firstText([title, text, tooltip])}
        {...tips}
        onClick={(e) => (menu ? close() : open(e.currentTarget))}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && menu) {
            e.preventDefault();
            close();
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            open(e.currentTarget, e.key === 'ArrowUp' ? 'last' : 'first');
          }
        }}>
        {icon && <Icon name={icon} />}
        {text && showText && <span>{text}</span>}
        <Icon name="chevron-down" size={12} className="dui-caret" />
      </button>
      {menu && <Suspense fallback={null}>
        <MenuPopup items={items} x={menu.rect.left} y={menu.rect.bottom} flipY={menu.rect.top}
          focus={menu.focus} labelledBy={id} triggerRef={ref} onSelect={onSelect} onClose={close} ignoreRef={ref} />
      </Suspense>}
    </>
  );
});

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

export function Progress({ value = 0, max = 100, label, className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy }) {
  const { t } = useLocale();
  const name = typeof label === 'string' && label.trim() ? label : t('progressLabel');
  const p = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('dui-progress', className)} role="progressbar" aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : name)}
      aria-labelledby={ariaLabelledBy} aria-valuenow={value} aria-valuemax={max}>
      <div className="dui-progress-bar" style={{ width: p + '%' }} />
      {label !== false && <span className="dui-progress-label">{label ?? Math.round(p) + '%'}</span>}
    </div>
  );
}
