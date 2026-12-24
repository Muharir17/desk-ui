import { useSyncExternalStore } from 'react';

// Registry pintasan sehalaman. Menu hanya membaca label dari sini, sehingga
// berkas ini tidak boleh mengimpor modul fokus atau Provider.
const NONE = new Map();
const listeners = new Set();
let labels = NONE;

/** { scope, order, items: [{ binding, combos }] }, terurut dari prioritas tertinggi. */
export const entries = [];

export function register(entry) {
  const index = entries.findIndex(({ order }) => order < entry.order);
  entries.splice(index === -1 ? entries.length : index, 0, entry);
}

export function unregister(entry) {
  entries.splice(entries.indexOf(entry), 1);
}

export function publish() {
  const next = new Map();
  // Binding aktif didahulukan agar label sama dengan pintasan yang dijalankan.
  for (const active of [true, false]) {
    for (const { scope, items } of entries) {
      if (!next.has(scope)) next.set(scope, new Map());
      const ids = next.get(scope);
      for (const { binding: { id, enabled = true }, combos } of items) {
        if (id != null && Boolean(enabled) === active && !ids.has(id)) ids.set(id, combos);
      }
    }
  }
  labels = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Map scope modal -> Map id perintah -> kombinasi tombol yang terdaftar. */
export function useHotkeyLabels() {
  return useSyncExternalStore(subscribe, () => labels, () => NONE);
}

export function isMac() {
  return typeof navigator !== 'undefined' &&
    /mac|iphone|ipad|ipod/i.test(navigator.userAgentData?.platform || navigator.platform || '');
}

/** Selesaikan Mod menjadi Cmd di macOS dan Ctrl di platform lain. */
export function modifiers(combo, mac = isMac()) {
  return {
    ctrl: combo.ctrl || (combo.mod && !mac),
    alt: combo.alt,
    shift: combo.shift,
    meta: combo.meta || (combo.mod && mac),
  };
}

// event.key -> [label, nilai aria-keyshortcuts] bila berbeda dari nama aslinya.
const NAMES = {
  ' ': ['Space', 'Space'], '+': ['+', 'Plus'], escape: ['Esc', 'Escape'], delete: ['Del', 'Delete'], insert: ['Ins', 'Insert'],
  arrowup: ['↑', 'ArrowUp'], arrowdown: ['↓', 'ArrowDown'], arrowleft: ['←', 'ArrowLeft'], arrowright: ['→', 'ArrowRight'],
  pageup: ['PgUp', 'PageUp'], pagedown: ['PgDn', 'PageDown'],
};

function names(key) {
  const name = key[0].toUpperCase() + key.slice(1);
  return NAMES[key] ?? [name, name];
}

export function hotkeyLabel(combo) {
  const mac = isMac();
  const { ctrl, alt, shift, meta } = modifiers(combo, mac);
  const parts = mac
    ? [ctrl && '⌃', alt && '⌥', shift && '⇧', meta && '⌘']
    : [ctrl && 'Ctrl', alt && 'Alt', shift && 'Shift', meta && 'Meta'];
  return [...parts, names(combo.key)[0]].filter(Boolean).join(mac ? '' : '+');
}

export function ariaShortcuts(combos) {
  return combos.map((combo) => {
    const { ctrl, alt, shift, meta } = modifiers(combo);
    return [ctrl && 'Control', alt && 'Alt', shift && 'Shift', meta && 'Meta', names(combo.key)[1]].filter(Boolean).join('+');
  }).join(' ');
}
