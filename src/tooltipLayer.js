const SELECTOR = '[data-dui-tip],[data-dui-tip-overflow]';
const PLACEMENTS = ['bottom', 'top', 'right', 'left'];
const OPPOSITE = { bottom: 'top', top: 'bottom', right: 'left', left: 'right' };
const HOVER_DELAY = 400;
const QUICK_DELAY = 60;
const CLOSE_DELAY = 120;
const WARM_MS = 800;
const EDGE = 4;

const managers = new WeakMap();
const seenEvents = new WeakSet();
let nextId = 0;

/** Hitung posisi tooltip; dipakai juga oleh komponen Tooltip. */
export function placeTooltip(rect, width, height, preferred = 'bottom', view, gap = 6) {
  const vw = view?.width ?? 1024;
  const vh = view?.height ?? 768;
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const at = {
    bottom: { x: centerX - width / 2, y: rect.bottom + gap },
    top: { x: centerX - width / 2, y: rect.top - height - gap },
    right: { x: rect.right + gap, y: centerY - height / 2 },
    left: { x: rect.left - width - gap, y: centerY - height / 2 },
  };
  const order = [preferred, OPPOSITE[preferred], ...PLACEMENTS]
    .filter((side, index, all) => PLACEMENTS.includes(side) && all.indexOf(side) === index);
  const clamp = (x, y) => ({
    x: Math.max(EDGE, Math.min(x, Math.max(EDGE, vw - width - EDGE))),
    y: Math.max(EDGE, Math.min(y, Math.max(EDGE, vh - height - EDGE))),
  });
  for (const side of order) {
    const p = at[side];
    const fits = side === 'top' || side === 'bottom'
      ? p.y >= EDGE && p.y + height <= vh - EDGE
      : p.x >= EDGE && p.x + width <= vw - EDGE;
    if (fits) return { ...clamp(p.x, p.y), placement: side };
  }
  // Bila tidak ada sisi yang muat, posisi tetap diklem di dalam viewport.
  return { ...clamp(at[preferred].x, at[preferred].y), placement: preferred };
}

/** Tambah/cabut id tooltip saja, supaya nilai baru dari React tidak tertimpa. */
export function setDescribedBy(element, id, on) {
  const ids = (element.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== id);
  if (on) ids.push(id);
  if (ids.length) element.setAttribute('aria-describedby', ids.join(' '));
  else element.removeAttribute('aria-describedby');
}

/** Terima event delegasi pertama dari Provider, lalu satu manager per dokumen mengambil alih. */
export function handleTooltipEvent(event) {
  event = event?.nativeEvent || event;
  if (!event?.target || seenEvents.has(event)) return;
  seenEvents.add(event);
  const doc = event.target.ownerDocument;
  if (!doc) return;
  let manager = managers.get(doc);
  if (!manager) {
    manager = createManager(doc);
    managers.set(doc, manager);
  }
  manager.handle(event);
}

function normalize(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

function elementOf(node) {
  return node?.nodeType === 1 ? node : node?.parentElement;
}

function createManager(doc) {
  const win = doc.defaultView;
  const tip = doc.createElement('div');
  const id = `dui-shared-tip-${++nextId}`;
  tip.id = id;
  tip.className = 'dui-tooltip dui-shared-tip';
  tip.setAttribute('role', 'tooltip');

  const state = {
    anchor: null,
    open: false,
    timer: 0,
    closeTimer: 0,
    warmUntil: 0,
    described: null,
    trigger: null,
    repeatsName: false,
    byPointer: false,
  };

  const clearTimers = () => {
    win.clearTimeout(state.timer);
    win.clearTimeout(state.closeTimer);
    state.timer = 0;
    state.closeTimer = 0;
  };

  const accessibleName = (el) => {
    const label = normalize(el.getAttribute('aria-label'));
    if (label) return label;
    const ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    const labelled = normalize(ids.map((x) => doc.getElementById(x)?.textContent || '').join(' '));
    return labelled || normalize(el.textContent);
  };

  const clipped = (anchor) => {
    const nodes = [anchor, ...anchor.querySelectorAll('*')].slice(0, 32);
    return nodes.some((node) => {
      const style = win.getComputedStyle(node);
      return (style.overflowX !== 'visible' && node.scrollWidth > node.clientWidth + 1) ||
        (style.overflowY !== 'visible' && node.scrollHeight > node.clientHeight + 1);
    });
  };

  const menuOpen = (anchor) => anchor.matches('[aria-haspopup="menu"][aria-expanded="true"]') ||
    Boolean(anchor.querySelector?.('[aria-haspopup="menu"][aria-expanded="true"]'));

  const targetOf = (event) => elementOf(event.target)?.closest?.(SELECTOR);

  const read = (anchor) => {
    if (!anchor.isConnected || menuOpen(anchor)) return null;
    // <Tooltip> pembungkus menggantikan tooltip bawaan kontrolnya.
    if (anchor.parentElement?.matches('.dui-tip-anchor:not([data-off])')) return null;
    const overflowOnly = anchor.hasAttribute('data-dui-tip-overflow');
    const attr = overflowOnly ? 'data-dui-tip-overflow' : 'data-dui-tip';
    let text = normalize(anchor.getAttribute(attr));
    if (overflowOnly && !anchor.hasAttribute(attr)) return null;
    if (overflowOnly && !text) text = normalize(anchor.textContent);
    if (!text) return null;
    const cut = clipped(anchor);
    if (overflowOnly && !cut) return null;
    const key = normalize(anchor.getAttribute('data-dui-tip-key'));
    const visible = normalize(anchor.textContent);
    // Tooltip yang hanya mengulang teks terlihat penuh tidak menambah informasi.
    if (!overflowOnly && !key && visible && visible === text && !cut) return null;
    const place = anchor.getAttribute('data-dui-tip-place');
    return {
      text,
      key,
      placement: PLACEMENTS.includes(place) ? place : 'bottom',
      repeatsName: !key && accessibleName(anchor) === text,
    };
  };

  const restoreDescription = () => {
    if (state.described) setDescribedBy(state.described, id, false);
    state.described = null;
  };

  const hide = () => {
    if (!state.anchor && !state.open) {
      clearTimers();
      return;
    }
    const wasOpen = state.open;
    clearTimers();
    observer?.disconnect();
    restoreDescription();
    tip.remove();
    state.anchor = null;
    state.open = false;
    if (wasOpen) state.warmUntil = Date.now() + WARM_MS;
  };

  const describe = (anchor, info) => {
    if (info.repeatsName) return;
    state.described = anchor;
    setDescribedBy(anchor, id, true);
  };

  const hostFor = (anchor) => {
    const portaled = anchor.closest('.dui-layer');
    if (portaled) return portaled;
    const root = anchor.closest('.dui');
    const own = root && [...root.children].find((child) => child.classList?.contains('dui-layer'));
    return own || doc.body;
  };

  const write = (info) => {
    tip.replaceChildren();
    const body = doc.createElement('span');
    body.textContent = info.text;
    tip.append(body);
    if (info.key) {
      const key = doc.createElement('span');
      key.className = 'dui-tip-key';
      key.textContent = info.key;
      tip.append(key);
    }
  };

  const show = (anchor) => {
    if (state.anchor !== anchor) return;
    const info = read(anchor);
    if (!info) {
      hide();
      return;
    }
    restoreDescription();
    write(info);
    const host = hostFor(anchor);
    if (tip.parentNode !== host) host.appendChild(tip);
    tip.style.visibility = 'hidden';
    const rect = anchor.getBoundingClientRect();
    const pos = placeTooltip(rect, tip.offsetWidth, tip.offsetHeight, info.placement, {
      width: win.innerWidth,
      height: win.innerHeight,
    });
    tip.style.left = `${pos.x}px`;
    tip.style.top = `${pos.y}px`;
    tip.dataset.placement = pos.placement;
    tip.style.visibility = '';
    state.open = true;
    state.repeatsName = info.repeatsName;
    describe(anchor, info);
  };

  const request = (anchor, trigger) => {
    if (!anchor) return;
    win.clearTimeout(state.closeTimer);
    state.trigger = trigger;
    if (state.anchor === anchor) return;
    const quick = state.open || Date.now() < state.warmUntil;
    hide();
    state.anchor = anchor;
    state.trigger = trigger;
    watch();
    state.timer = win.setTimeout(() => show(anchor), quick ? QUICK_DELAY : HOVER_DELAY);
  };

  const leave = (anchor, related) => {
    if (anchor !== state.anchor) return;
    if (related && anchor.contains(related)) return;
    win.clearTimeout(state.closeTimer);
    state.closeTimer = win.setTimeout(hide, CLOSE_DELAY);
  };

  // Tooltip bersama tembus pointer agar tidak menghalangi kontrol di bawahnya;
  // hoverability WCAG dipenuhi dengan menguji posisi pointer secara geometris.
  const inside = (event, rect, pad) => rect &&
    event.clientX >= rect.left - pad && event.clientX <= rect.right + pad &&
    event.clientY >= rect.top - pad && event.clientY <= rect.bottom + pad;
  const onPointerMove = (event) => {
    if (!state.open || state.trigger !== 'pointer' || event.pointerType === 'touch') return;
    if (inside(event, tip.getBoundingClientRect(), 2) || inside(event, state.anchor?.getBoundingClientRect(), 0)) {
      win.clearTimeout(state.closeTimer);
      state.closeTimer = 0;
      return;
    }
    if (!state.closeTimer) state.closeTimer = win.setTimeout(hide, CLOSE_DELAY);
  };

  const onPointerOver = (event) => {
    // Tombol mouse ditahan berarti sedang menyeret atau memilih teks.
    if (event.pointerType === 'touch' || event.buttons) return;
    const anchor = targetOf(event);
    // Pindah antar-anak kontrol yang sama tidak membuka lagi tooltip yang sudah ditutup.
    if (!anchor || elementOf(event.relatedTarget)?.closest?.(SELECTOR) === anchor) return;
    // Pointer di atas tooltip: elemen di baliknya baru mengambil alih bila punya tooltip sendiri.
    if (state.open && state.trigger === 'pointer' && anchor !== state.anchor &&
      inside(event, tip.getBoundingClientRect(), 2) && !read(anchor)) return;
    request(anchor, 'pointer');
  };
  const onPointerOut = (event) => {
    const anchor = targetOf(event);
    if (anchor) leave(anchor, elementOf(event.relatedTarget));
  };
  const onFocusIn = (event) => {
    if (state.byPointer) return;
    const anchor = targetOf(event);
    const focused = elementOf(event.target);
    try {
      if (anchor && focused?.matches(':focus-visible')) request(anchor, 'focus');
    } catch { /* jsdom lama tidak mengenal :focus-visible */ }
  };
  const onFocusOut = (event) => {
    const anchor = targetOf(event);
    if (anchor) leave(anchor, elementOf(event.relatedTarget));
  };
  const onKeyDown = (event) => {
    state.byPointer = false;
    // Aktivasi lewat keyboard bisa mengubah atau memindahkan kontrolnya.
    if (event.key === 'Enter' || event.key === ' ') hide();
    if (event.key !== 'Escape') return;
    if (!state.open) {
      // Tooltip yang masih menunggu cukup dibatalkan; Escape tetap milik dialog/menu.
      if (state.anchor) {
        hide();
      }
      return;
    }
    // Fokus awal dialog membuka tooltip "Tutup"; Escape pertama tetap harus menutup dialog.
    if (state.trigger !== 'focus' || !state.repeatsName) {
      event.preventDefault();
      event.stopPropagation();
    }
    hide();
  };
  const close = () => hide();
  const onPointerDown = () => {
    state.byPointer = true;
    hide();
  };

  const observer = win.MutationObserver ? new win.MutationObserver((records) => {
    const { anchor } = state;
    if (!anchor) return;
    if (!anchor.isConnected || menuOpen(anchor)) hide();
    else if (state.open && records.some((r) => r.attributeName !== 'aria-expanded' && anchor.contains(r.target))) show(anchor);
  }) : null;
  // Hanya mengamati selama ada jangkar, supaya guliran Grid tidak ikut dicatat.
  const watch = () => observer?.observe(doc.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
    attributeFilter: ['aria-expanded', 'data-dui-tip', 'data-dui-tip-overflow', 'data-dui-tip-key'],
  });

  // Tandai event supaya kiriman ulang dari Provider tidak diproses dua kali.
  const once = (handler) => (event) => {
    seenEvents.add(event);
    handler(event);
  };
  const over = once(onPointerOver);
  const out = once(onPointerOut);
  const focusIn = once(onFocusIn);
  const focusOut = once(onFocusOut);

  doc.addEventListener('pointerover', over, true);
  doc.addEventListener('pointerout', out, true);
  doc.addEventListener('pointermove', onPointerMove, true);
  doc.addEventListener('focusin', focusIn, true);
  doc.addEventListener('focusout', focusOut, true);
  doc.addEventListener('pointerdown', onPointerDown, true);
  doc.addEventListener('scroll', close, true);
  doc.addEventListener('keydown', onKeyDown, true);
  win.addEventListener('resize', close);

  return {
    handle(event) {
      if (event.type === 'pointerover') onPointerOver(event);
      else if (event.type === 'pointerout') onPointerOut(event);
      else if (event.type === 'focusin' || event.type === 'focus') onFocusIn(event);
      else if (event.type === 'focusout' || event.type === 'blur') onFocusOut(event);
    },
    destroy() {
      hide();
      observer?.disconnect();
      doc.removeEventListener('pointerover', over, true);
      doc.removeEventListener('pointerout', out, true);
      doc.removeEventListener('pointermove', onPointerMove, true);
      doc.removeEventListener('focusin', focusIn, true);
      doc.removeEventListener('focusout', focusOut, true);
      doc.removeEventListener('pointerdown', onPointerDown, true);
      doc.removeEventListener('scroll', close, true);
      doc.removeEventListener('keydown', onKeyDown, true);
      win.removeEventListener('resize', close);
    },
  };
}

/** Bersihkan singleton antar-uji; bukan bagian API publik paket. */
export function resetTooltipLayer(doc = document) {
  managers.get(doc)?.destroy();
  managers.delete(doc);
}
