// Setup Vitest untuk DeskUI: matcher jest-dom, polyfill jsdom, dan
// pembungkus renderWithUI() yang memasang DeskUIProvider di sekitar komponen.
// Seluruh bagian DOM dijaga agar suite dengan `@vitest-environment node`
// (mis. uji SSR) tetap berjalan tanpa window/document.
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { DeskUIProvider } from '../src/Provider.jsx';

const HAS_DOM = typeof window !== 'undefined' && typeof document !== 'undefined';

if (HAS_DOM) await import('@testing-library/jest-dom/vitest');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/* ---------- polyfill jsdom ---------- */

if (HAS_DOM) {
  // ResizeObserver dipakai Grid, List, dan Chart. Langsung panggil callback
  // sekali saat observe() agar komponen membaca ukuran tiruan di bawah.
  globalThis.ResizeObserver = class FakeResizeObserver {
    constructor(callback) {
      this.callback = callback;
      FakeResizeObserver.instances.push(this);
    }
    observe(el) {
      this.el = el;
      this.callback([{ target: el, contentRect: el.getBoundingClientRect() }], this);
    }
    unobserve() {}
    disconnect() {}
    static instances = [];
  };

  // jsdom tidak melakukan layout: ukuran dibuat tetap agar jalur virtualisasi
  // dan pengukuran popup/chart berjalan deterministik.
  const rect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 120, bottom: 28, width: 120, height: 28, toJSON: () => ({}) });
  Object.defineProperties(HTMLElement.prototype, {
    clientWidth: { configurable: true, get() { return this.__mockCW ?? 800; } },
    clientHeight: { configurable: true, get() { return this.__mockCH ?? 300; } },
    offsetWidth: { configurable: true, get() { return this.__mockOW ?? 120; } },
    offsetHeight: { configurable: true, get() { return this.__mockOH ?? 28; } },
    scrollTop: { configurable: true, get() { return this.__scrollTop ?? 0; }, set(v) { this.__scrollTop = v; } },
    scrollLeft: { configurable: true, get() { return this.__scrollLeft ?? 0; }, set(v) { this.__scrollLeft = v; } },
  });
  if (!Element.prototype.getBoundingClientRect.__mocked) {
    Element.prototype.getBoundingClientRect = function () {
      return this.__mockRect || { DOMRect: 0, ...rect() };
    };
    Element.prototype.getBoundingClientRect.__mocked = true;
  }
  if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
    Element.prototype.releasePointerCapture = () => {};
  }

  // Grid autoFit memakai kanvas untuk mengukur teks; jsdom mengembalikan null.
  HTMLCanvasElement.prototype.getContext = () => ({
    font: '',
    measureText: (s) => ({ width: String(s ?? '').length * 7 }),
  });

  // Clipboard untuk uji salin (Ctrl+C) di Grid.
  if (typeof navigator !== 'undefined' && !navigator.clipboard) {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  }
}

/* ---------- pembungkus render ---------- */

/**
 * Render komponen di dalam DeskUIProvider (diperlukan Popup, Dialog, menu
 * konteks, dan Grid yang memakai useDeskUI()).
 *   renderWithUI(<Grid ... />, { providerProps: { theme: 'mac', locale: 'en' } })
 */
export function renderWithUI(ui, { providerProps, ...options } = {}) {
  return render(React.createElement(DeskUIProvider, providerProps || {}, ui), options);
}
