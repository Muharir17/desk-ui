import { useCallback, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';

function readLayout(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function useLayoutState(component, stateKey, defaults, restore) {
  const key = stateKey ? `deskui:layout:v1:${component}:${stateKey}` : null;
  const [entry, setEntry] = useState(() => ({ key, value: defaults(), dirty: false }));
  const pending = useRef(null);

  const flush = useCallback(() => {
    if (!pending.current) return;
    const { timer, key: destination, value } = pending.current;
    pending.current = null;
    clearTimeout(timer);
    try {
      window.localStorage.setItem(destination, JSON.stringify(value));
    } catch {
      // The layout continues to work when browser storage is unavailable.
    }
  }, []);

  useBrowserLayoutEffect(() => {
    if (key || entry.key !== null) {
      const value = defaults();
      setEntry({ key, value: key ? restore(readLayout(key), value) : value, dirty: false });
    }
    if (!key) return;
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [key, flush]);

  useBrowserLayoutEffect(() => {
    if (!key || entry.key !== key || !entry.dirty) return;
    clearTimeout(pending.current?.timer);
    pending.current = { key, value: entry.value, timer: setTimeout(flush, 100) };
  }, [key, entry, flush]);

  const setValue = useCallback((update) => {
    setEntry((previous) => {
      if (previous.key !== key) return previous;
      const value = typeof update === 'function' ? update(previous.value) : update;
      return value === previous.value ? previous : { key, value, dirty: true };
    });
  }, [key]);

  return [entry.value, setValue];
}
