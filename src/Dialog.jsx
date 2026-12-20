import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskUI } from './Provider.jsx';
import { useLocale } from './locale.js';
import { TitleBar } from './Window.jsx';
import { Icon } from './Icon.jsx';
import { Button } from './Button.jsx';
import { cx, startDrag } from './utils.js';

/** Jendela modal di tengah layar. Bisa digeser lewat judulnya. */
export function Dialog({ open = true, title, icon, onClose, children, footer, width = 420, className, padded = true }) {
  const ctx = useDeskUI();
  const [off, setOff] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (!open || !onClose) return;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open || !ctx || !ctx.layer) return null;

  const drag = (e) => {
    if (e.button !== 0) return;
    const s = off;
    startDrag(e, (dx, dy) => setOff({ x: s.x + dx, y: s.y + dy }), null, 'move');
  };

  return createPortal(
    <div className="dui-modal">
      <div className={cx('dui-window dui-dialog', className)} role="dialog" aria-modal="true"
        style={{ width, transform: `translate(${off.x}px, ${off.y}px)` }}>
        <TitleBar icon={icon} title={title} onClose={onClose} onPointerDown={drag} />
        <div className={cx('dui-win-body', padded && 'is-padded')}>{children}</div>
        {footer && <div className="dui-win-foot is-buttons">{footer}</div>}
      </div>
    </div>,
    ctx.layer,
  );
}

const TYPE_ICON = { info: 'info', question: 'question', warning: 'warning', error: 'error', prompt: 'edit' };

/** Kotak pesan internal yang dipakai useDialog(). */
export function MessageBox({ type = 'info', title, text, input, buttons, onDone, width = 380 }) {
  const { t } = useLocale();
  const btns = buttons ?? [{ text: t('ok'), value: true, primary: true }];
  const [val, setVal] = useState(input ?? '');
  const inputRef = useRef(null);
  const firstBtn = useRef(null);
  useEffect(() => { (inputRef.current || firstBtn.current)?.focus(); }, []);
  const cancel = btns.find((b) => !b.primary);
  const done = (b) => onDone(type === 'prompt' ? (b.value === null ? null : val) : b.value);

  return (
    <Dialog title={title} onClose={() => onDone(cancel ? (type === 'prompt' ? null : cancel.value) : undefined)} width={width}
      footer={btns.map((b, i) => (
        <Button key={i} ref={i === 0 ? firstBtn : undefined} variant={b.primary ? 'primary' : 'default'}
          onClick={() => done(b)}>{b.text}</Button>
      ))}>
      <div className={cx('dui-msg', `is-${type}`)}>
        <Icon name={TYPE_ICON[type] || 'info'} size={32} className="dui-msg-icon" />
        <div className="dui-msg-body">
          <div className="dui-msg-text">{text}</div>
          {type === 'prompt' && (
            <input ref={inputRef} className="dui-input" value={val} onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') done(btns.find((b) => b.primary) || btns[0]); }} />
          )}
        </div>
      </div>
    </Dialog>
  );
}
