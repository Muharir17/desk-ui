import React, { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';
import { cx } from './utils.js';
import { MenuList } from './Menu.jsx';
import { MessageBox } from './Dialog.jsx';
import { Icon } from './Icon.jsx';

const TOAST_ICON = { info: 'info', success: 'check', warning: 'warning', error: 'error' };

const Ctx = createContext(null);
export const useDeskUI = () => useContext(Ctx);

export const THEMES = [
  { id: 'flat', text: 'Modern flat' },
  { id: 'flat-dark', text: 'Flat gelap' },
  { id: 'classic', text: 'Klasik Windows' },
  { id: 'mac', text: 'macOS' },
];

/**
 * Akar setiap aplikasi DeskUI. Menyediakan tema, lapisan popup,
 * menu konteks global dan kotak pesan (alert / confirm / prompt).
 */
export function DeskUIProvider({ theme = 'flat', className, style, children }) {
  const [layer, setLayer] = useState(null);
  const [menu, setMenu] = useState(null);
  const [boxes, setBoxes] = useState([]);
  const boxesRef = useRef(boxes);
  boxesRef.current = boxes;

  const showContextMenu = useCallback((e, items, onSelect) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, items, onSelect, key: Date.now() });
  }, []);
  const closeMenu = useCallback(() => setMenu(null), []);

  const open = useCallback((opts) => new Promise((resolve) => {
    const id = Math.random().toString(36).slice(2);
    setBoxes((b) => [...b, { ...opts, id, resolve }]);
  }), []);

  const close = useCallback((id, value) => {
    const box = boxesRef.current.find((b) => b.id === id);
    if (box) box.resolve(value);
    setBoxes((b) => b.filter((x) => x.id !== id));
  }, []);

  const dialog = useMemo(() => ({
    alert: (text, o = {}) => open({
      type: 'info', title: 'Informasi', text,
      buttons: [{ text: 'OK', value: true, primary: true }], ...o,
    }),
    confirm: (text, o = {}) => open({
      type: 'question', title: 'Konfirmasi', text,
      buttons: [{ text: 'Ya', value: true, primary: true }, { text: 'Batal', value: false }], ...o,
    }),
    prompt: (text, o = {}) => open({
      type: 'prompt', title: 'Masukan', text, input: o.value ?? '',
      buttons: [{ text: 'OK', value: 'ok', primary: true }, { text: 'Batal', value: null }], ...o,
    }),
  }), [open]);

  /* ---- pesan singkat (toast) ---- */
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const message = useCallback((o) => {
    const m = typeof o === 'string' ? { text: o } : o;
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-4), { type: 'info', expire: 3500, ...m, id }]);
    if ((m.expire ?? 3500) > 0) setTimeout(() => dismiss(id), m.expire ?? 3500);
    return id;
  }, [dismiss]);

  const value = useMemo(() => ({ theme, layer, showContextMenu, dialog, message }), [theme, layer, showContextMenu, dialog, message]);

  return (
    <div className={cx('dui', `dui-theme-${theme}`, className)} style={style}>
      <Ctx.Provider value={value}>
        {children}
        <div className="dui-layer" ref={setLayer} />
        {menu && layer && (
          <MenuList key={menu.key} items={menu.items} x={menu.x} y={menu.y} flipX={menu.x} flipY={menu.y}
            onSelect={menu.onSelect} onClose={closeMenu} />
        )}
        {toasts.length > 0 && (
          <div className="dui-toasts" role="status" aria-live="polite">
            {toasts.map((t) => (
              <div key={t.id} className={cx('dui-toast', `is-${t.type}`)}>
                <Icon name={t.icon || TOAST_ICON[t.type] || 'info'} size={18} className="dui-toast-icon" />
                <div className="dui-toast-body">
                  {t.title && <b>{t.title}</b>}
                  <span>{t.text}</span>
                </div>
                <button type="button" className="dui-toast-x" aria-label="Tutup" onClick={() => dismiss(t.id)}><Icon name="close" size={12} /></button>
              </div>
            ))}
          </div>
        )}
        {layer && boxes.map((b) => <MessageBox key={b.id} {...b} onDone={(v) => close(b.id, v)} />)}
      </Ctx.Provider>
    </div>
  );
}

/** Hook: buka menu konteks. Pakai di onContextMenu={e => menu(e, items, onSelect)} */
export function useContextMenu() { return useDeskUI().showContextMenu; }

/** Hook: { alert, confirm, prompt } yang mengembalikan Promise. */
export function useDialog() { return useDeskUI().dialog; }

/** Hook: message('teks') atau message({ text, title, type: 'info'|'success'|'warning'|'error', expire }) */
export function useMessage() { return useDeskUI().message; }
