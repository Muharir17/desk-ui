import { useContext, useMemo, useRef, useState } from 'react';
import { entries, isMac, modifiers, publish, register, unregister } from './hotkeyStore.js';
import { ModalFocusContext, isActiveModal } from './modalFocus.js';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';

const MODIFIERS = {
  mod: 'mod', ctrl: 'ctrl', control: 'ctrl', alt: 'alt', option: 'alt', shift: 'shift',
  meta: 'meta', cmd: 'meta', command: 'meta',
};
const KEYS = {
  esc: 'escape', del: 'delete', ins: 'insert', return: 'enter', space: ' ', plus: '+',
  up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright', pgup: 'pageup', pgdn: 'pagedown',
};
// Posisi fisik tombol simbol, untuk karakter yang berubah karena Option atau Shift.
const SYMBOL_CODES = {
  '/': 'Slash', '=': 'Equal', '-': 'Minus', '.': 'Period', ',': 'Comma', ';': 'Semicolon', "'": 'Quote',
  '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', '`': 'Backquote',
};
const TEXT_INPUT = 'input:not([type=button],[type=checkbox],[type=color],[type=file],[type=image],[type=radio],[type=range],[type=reset],[type=submit]),textarea,select';
// Perintah penyuntingan teks bawaan browser yang tetap berlaku di kolom isian.
const EDITING = /^([acvxyz]|backspace|delete|insert|home|end|enter|arrow\w+)$/;

// Tombol tanpa modifier yang dibutuhkan kontrol bawaan agar bisa dipakai dari keyboard.
const ACTIVATION = 'button,a[href],summary,input,select';
const ADJUSTABLE = 'input[type=radio],input[type=range],select';

let order = 0;

function parse(text) {
  const parts = String(text).split('+').map((part) => part.trim().toLowerCase());
  const last = parts.pop();
  const combo = { key: KEYS[last] ?? last };
  for (const part of parts) {
    if (!MODIFIERS[part]) throw new Error(`Invalid hotkey "${text}": unknown modifier "${part}".`);
    combo[MODIFIERS[part]] = true;
  }
  if (!combo.key || MODIFIERS[combo.key]) throw new Error(`Invalid hotkey "${text}": use a key such as "Mod+S" or "Mod+Plus".`);
  return combo;
}

function matches(event, combo, mac) {
  const want = modifiers(combo, mac);
  if (event.ctrlKey !== Boolean(want.ctrl) || event.altKey !== Boolean(want.alt) || event.metaKey !== Boolean(want.meta)) return false;
  const key = event.key.toLowerCase();
  const alphanumeric = /^[a-z0-9]$/;
  // Simbol seperti "?" sudah memuat Shift pada sebagian tata letak keyboard.
  const symbol = combo.key.length === 1 && combo.key !== ' ' && !alphanumeric.test(combo.key);
  if (event.shiftKey !== Boolean(want.shift) && !(symbol && event.shiftKey)) return false;
  if (key === combo.key) return true;
  const remapped = (mac && event.altKey) || key === 'dead' || (key.length === 1 && key > '\u007f');
  if (symbol) return event.code === SYMBOL_CODES[combo.key] && (remapped || Boolean(want.shift));
  if (!alphanumeric.test(combo.key) || alphanumeric.test(key)) return false;
  // Option di macOS, Shift+angka, dan tata letak non-Latin mengubah event.key.
  return event.code === `Digit${combo.key}` || (remapped && event.code === `Key${combo.key.toUpperCase()}`);
}

function belongsToControl(event, combo) {
  if (event.ctrlKey || event.altKey || event.metaKey) return false;
  const target = event.composedPath()[0];
  if (!target?.matches) return false;
  // Menu yang terbuka memakai tombol tanpa modifier untuk navigasi; F1-F12 tetap berlaku.
  if (target.closest('[role^=menu]') && !/^f\d+$/.test(combo.key)) return true;
  if (combo.key === 'enter' || combo.key === ' ') return target.matches(ACTIVATION) && !target.matches(TEXT_INPUT);
  return /^(arrow|page|home$|end$)/.test(combo.key) && target.matches(ADJUSTABLE);
}

function belongsToInput(event, combo, mac) {
  const target = event.composedPath()[0];
  if (!target?.matches || !(target.isContentEditable || target.matches(TEXT_INPUT))) return false;
  if (/^f\d+$/.test(combo.key) || combo.key === 'escape') return false;
  const { ctrl, alt, meta } = modifiers(combo, mac);
  if (!ctrl && !meta) return !alt || mac;
  return EDITING.test(combo.key);
}

function onKeyDown(event) {
  // Autofill browser dapat mengirim keydown tanpa key.
  if (event.defaultPrevented || event.isComposing || !event.key) return;
  const mac = isMac();
  // AltGr di Windows dilaporkan sebagai Ctrl+Alt dan dipakai untuk mengetik simbol.
  if (!mac && event.getModifierState?.('AltGraph')) return;
  let blocked = false;
  for (const { scope, items } of entries) {
    // Tanpa modal, stack kosong menghasilkan undefined, sama dengan scope halaman.
    const active = isActiveModal(scope, document);
    for (const { binding, combos } of items) {
      const { enabled = true, allowInInput, repeat, handler } = binding;
      if (!enabled) continue;
      const combo = combos.find((item) => matches(event, item, mac));
      if (!combo || belongsToControl(event, combo) || !(allowInInput ?? !belongsToInput(event, combo, mac))) continue;
      if (active) {
        event.preventDefault();
        if (!event.repeat || repeat) handler(event);
        return;
      }
      blocked ||= event.ctrlKey || event.metaKey || /^f\d+$/.test(combo.key);
    }
  }
  // Modal menahan perintah halaman; jangan jalankan padanan browser seperti F5 atau Ctrl+S.
  if (blocked) event.preventDefault();
}

/**
 * Hook: daftarkan pintasan keyboard selama komponen terpasang.
 *   useHotkeys([{ id: 'save', keys: 'Mod+S', handler: save }])
 * Item menu dengan `id` yang sama menampilkan pintasannya secara otomatis.
 */
export function useHotkeys(bindings) {
  const scope = useContext(ModalFocusContext) ?? undefined;
  const [priority] = useState(() => (order += 1)); // Render induk mendahului anak, jadi anak menang.
  const keys = JSON.stringify(bindings.map((binding) => binding.keys));
  const combos = useMemo(() => JSON.parse(keys).map((item) => [item].flat().map(parse)), [keys]);
  const labels = JSON.stringify(bindings.map(({ id, enabled = true }) => [id, Boolean(enabled)]));
  const entry = useRef(null);

  useBrowserLayoutEffect(() => {
    const own = { scope, order: priority, items: [] };
    entry.current = own;
    // window, bukan document: popup dan modal menangani Escape lebih dulu.
    if (!entries.length) window.addEventListener('keydown', onKeyDown);
    register(own);
    return () => {
      unregister(own);
      if (!entries.length) window.removeEventListener('keydown', onKeyDown);
      publish();
    };
  }, [scope, priority]);

  useBrowserLayoutEffect(() => {
    entry.current.items = bindings.map((binding, index) => ({ binding, combos: combos[index] }));
  });

  useBrowserLayoutEffect(publish, [scope, combos, labels]);
}
