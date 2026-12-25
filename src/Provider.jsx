import React, { lazy, Suspense, useEffect, useState, useCallback, useMemo, useRef, useSyncExternalStore } from 'react';
import { cx } from './utils.js';
import { Icon } from './Icon.jsx';
import { DeskUIContext, useDeskUI } from './providerContext.js';
import {
  DEFAULT_LOCALE, INTL_LOCALES, LOCALES, SUPPORTED_LOCALES,
  LocaleContext, LocaleProvider, createLocaleValue, useLocale,
  resolveLocale, getIntlLocale, translate, getThemes,
  formatNumber, formatCompactNumber, parseLocaleNumber,
  formatDate, parseDateInput, formatMonthYear, getMonthNames,
  getWeekdayNames, getCalendarWeekdays, parseTimeInput, formatFileSize,
} from './locale.js';

export {
  DEFAULT_LOCALE, INTL_LOCALES, LOCALES, SUPPORTED_LOCALES,
  LocaleContext, LocaleProvider, useLocale,
  resolveLocale, getIntlLocale, translate, getThemes,
  formatNumber, formatCompactNumber, parseLocaleNumber,
  formatDate, parseDateInput, formatMonthYear, getMonthNames,
  getWeekdayNames, getCalendarWeekdays, parseTimeInput, formatFileSize,
};

const TOAST_ICON = { info: 'info', success: 'check', warning: 'warning', error: 'error' };
const TIP_SELECTOR = '[data-dui-tip],[data-dui-tip-overflow]';

// Pemicu kecil ini hanya memuat manager tooltip saat atributnya pertama kali terlibat.
function forwardTooltipEvent(event) {
  if (event.target?.closest?.(TIP_SELECTOR)) {
    import('./tooltipLayer.js').then((m) => m.handleTooltipEvent(event), () => {}); // tanpa tooltip bila gagal dimuat
  }
}
const ContextMenu = lazy(() => import('./MenuPopup.js'));
// Kotak dialog (alert/confirm/prompt) dimuat setelah Provider terpasang;
// potongan yang gagal dimuat jatuh ke dialog bawaan window.
const EmptyBox = () => null;
const loadMessageBox = () => import('./Dialog.jsx').then((m) => m.MessageBox, () => null);
const MessageBox = lazy(() => loadMessageBox().then((C) => ({ default: C ?? EmptyBox })));
// Hanya OK yang menyetujui. Pilihan yang tidak bisa ditampilkan dialog bawaan (teks JSX,
// tombol batal bernilai khusus, tanpa tombol utama) selesai dengan undefined, bukan nilai tombol.
const nativeBox = ({ type, text, input, buttons }) => {
  try {
    if (text && typeof text === 'object') throw new Error('DeskUI: this message box cannot be shown natively');
    if (type === 'prompt') return window.prompt(text, input);
    if (!buttons || buttons.length < 2) { window.alert(text); return buttons?.[0] ? buttons[0].value : true; }
    const primary = buttons.find((b) => b.primary);
    if (primary && window.confirm(text)) return primary.value;
    return buttons.find((b) => !b.primary && !b.value)?.value;
  } catch (error) { console.error(error); return undefined; } // juga window.prompt di Electron
};

export { useDeskUI };

export const THEMES = getThemes();

const DARK_MODE = '(prefers-color-scheme: dark)';
const getLightTheme = () => 'flat';
const subscribeToFixedTheme = () => () => {};

function getSystemTheme() {
  return window.matchMedia?.(DARK_MODE)?.matches ? 'flat-dark' : 'flat';
}

function subscribeToSystemTheme(onChange) {
  const query = window.matchMedia?.(DARK_MODE);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

/**
 * Akar setiap aplikasi DeskUI. Menyediakan tema, lapisan popup,
 * menu konteks global dan kotak pesan (alert / confirm / prompt).
 */
export function DeskUIProvider({ theme = 'flat', locale = DEFAULT_LOCALE, className, style, children }) {
  const automatic = theme === 'auto';
  const systemTheme = useSyncExternalStore(
    automatic ? subscribeToSystemTheme : subscribeToFixedTheme,
    automatic ? getSystemTheme : getLightTheme,
    getLightTheme,
  );
  const activeTheme = automatic ? systemTheme : theme;
  const loc = useMemo(() => createLocaleValue(locale), [locale]);
  const [layer, setLayer] = useState(null);
  const [menu, setMenu] = useState(null);
  const [boxes, setBoxes] = useState([]);
  const pendingBoxes = useRef([]);
  const dialogImpl = useRef(); // undefined: belum selesai dimuat, false: gagal

  useEffect(() => {
    let live = true;
    loadMessageBox().then((C) => {
      if (!live) return;
      if (C) { dialogImpl.current = C; return; }
      dialogImpl.current = false;
      pendingBoxes.current.splice(0).forEach((b) => b.resolve(nativeBox(b)));
      setBoxes([]);
    });
    return () => { live = false; };
  }, []);

  const showContextMenu = useCallback((e, items, onSelect) => {
    e.preventDefault();
    const opener = e.currentTarget?.ownerDocument?.activeElement;
    setMenu({ x: e.clientX, y: e.clientY, items, onSelect, key: Date.now(), triggerRef: { current: opener } });
  }, []);
  const closeMenu = useCallback(() => setMenu(null), []);

  const open = useCallback((opts) => new Promise((resolve) => {
    if (dialogImpl.current === false) return resolve(nativeBox(opts));
    const id = Math.random().toString(36).slice(2);
    const box = { ...opts, id, resolve };
    pendingBoxes.current.push(box);
    setBoxes((b) => [...b, box]);
  }), []);

  const close = useCallback((id, value) => {
    const box = pendingBoxes.current.find((b) => b.id === id);
    if (box) {
      box.resolve(value);
      pendingBoxes.current = pendingBoxes.current.filter((x) => x !== box);
    }
    setBoxes((b) => b.filter((x) => x.id !== id));
  }, []);

  const dialog = useMemo(() => ({
    alert: (text, o = {}) => open({
      type: 'info', title: loc.t('dialogInfoTitle'), text,
      buttons: [{ text: loc.t('ok'), value: true, primary: true }], ...o,
    }),
    confirm: (text, o = {}) => open({
      type: 'question', title: loc.t('dialogConfirmTitle'), text,
      buttons: [{ text: loc.t('yes'), value: true, primary: true }, { text: loc.t('cancel'), value: false }], ...o,
    }),
    prompt: (text, o = {}) => open({
      type: 'prompt', title: loc.t('dialogPromptTitle'), text, input: o.value ?? '',
      buttons: [{ text: loc.t('ok'), value: 'ok', primary: true }, { text: loc.t('cancel'), value: null }], ...o,
    }),
  }), [open, loc]);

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

  const value = useMemo(() => ({
    theme: activeTheme,
    locale: loc.locale,
    intlLocale: loc.intlLocale,
    themes: loc.themes,
    t: loc.t,
    layer,
    showContextMenu,
    dialog,
    message,
  }), [activeTheme, loc, layer, showContextMenu, dialog, message]);

  return (
    <div className={cx('dui', `dui-theme-${activeTheme}`, className)} style={style} lang={loc.locale}
      onPointerOver={forwardTooltipEvent} onPointerOut={forwardTooltipEvent} onFocus={forwardTooltipEvent} onBlur={forwardTooltipEvent}>
      <LocaleContext.Provider value={loc}>
        <DeskUIContext.Provider value={value}>
          {children}
          <div className="dui-layer" ref={setLayer} />
          {menu && layer && (
            <Suspense fallback={null}>
              <ContextMenu key={menu.key} items={menu.items} x={menu.x} y={menu.y} flipX={menu.x} flipY={menu.y}
                onSelect={menu.onSelect} onClose={closeMenu} triggerRef={menu.triggerRef} />
            </Suspense>
          )}
          {toasts.length > 0 && (
            <div className="dui-toasts" role="status" aria-live="polite">
              {toasts.map((item) => (
                <div key={item.id} className={cx('dui-toast', `is-${item.type}`)}>
                  <Icon name={item.icon || TOAST_ICON[item.type] || 'info'} size={18} className="dui-toast-icon" />
                  <div className="dui-toast-body">
                    {item.title && <b>{item.title}</b>}
                    <span>{item.text}</span>
                  </div>
                  <button type="button" className="dui-toast-x" aria-label={loc.t('close')} onClick={() => dismiss(item.id)}><Icon name="close" size={12} /></button>
                </div>
              ))}
            </div>
          )}
          {layer && boxes.length > 0 && (
            <Suspense fallback={null}>
              {boxes.map((b) => <MessageBox key={b.id} {...b} onDone={(v) => close(b.id, v)} />)}
            </Suspense>
          )}
        </DeskUIContext.Provider>
      </LocaleContext.Provider>
    </div>
  );
}

/** Hook: buka menu konteks. Pakai di onContextMenu={e => menu(e, items, onSelect)} */
export function useContextMenu() { return useDeskUI().showContextMenu; }

/** Hook: { alert, confirm, prompt } yang mengembalikan Promise. */
export function useDialog() { return useDeskUI().dialog; }

/** Hook: message('teks') atau message({ text, title, type: 'info'|'success'|'warning'|'error', expire }) */
export function useMessage() { return useDeskUI().message; }
