import { createContext, useContext, useMemo, useRef } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';

export const ModalFocusContext = /* @__PURE__ */ createContext(null);

const stacks = new WeakMap();
const focusable = 'a[href],area[href],button,input,select,textarea,iframe,summary,[tabindex],[contenteditable]';

function isVisible(element) {
  if (!element?.isConnected || element.closest('[hidden],[inert]')) return false;
  const { defaultView } = element.ownerDocument;
  if (defaultView.getComputedStyle(element).visibility !== 'visible') return false;
  for (let node = element; node; node = node.parentElement) {
    if (defaultView.getComputedStyle(node).display === 'none') return false;
  }
  return true;
}

function canFocus(element) {
  return isVisible(element) && !element.matches(':disabled,input[type="hidden"]');
}

function contains(scope, element) {
  return scope.node.contains(element) || [...scope.popups.keys()].some((popup) => popup.contains(element));
}

function tabStops(nodes) {
  const candidates = nodes.flatMap((root) => [...root.querySelectorAll(focusable)]);
  const enabled = candidates.filter((element) =>
    (element.tabIndex >= 0 || (!element.hasAttribute('tabindex') && element.isContentEditable)) &&
    canFocus(element),
  );
  return enabled.filter((element) => {
    if (!element.matches('input[type="radio"][name]') || !element.name) return true;
    const group = enabled.filter((other) => other.matches('input[type="radio"]') &&
      other.name === element.name && other.form === element.form);
    return (group.find((radio) => radio.checked) || group[0]) === element;
  }).sort((a, b) => (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity));
}

function modalTabStops(scope) {
  return tabStops([scope.node, ...scope.popups.keys()]);
}

function focus(element) {
  element?.focus({ preventScroll: true });
}

function initialFocus(scope) {
  const requested = scope.options.current.initialFocusRef?.current;
  if (requested && contains(scope, requested) && canFocus(requested)) {
    focus(requested);
    if (scope.node.ownerDocument.activeElement === requested) return;
  }
  focus(modalTabStops(scope)[0] || scope.node);
}

function isNested(scope, ancestor) {
  for (let parent = scope.parent; parent; parent = parent.parent) {
    if (parent === ancestor) return true;
  }
  return false;
}

export function useModalFocus(active, { initialFocusRef, onClose }) {
  const parent = useContext(ModalFocusContext);
  const ref = useRef(null);
  const options = useRef(null);
  options.current = { initialFocusRef, onClose };
  const scope = useMemo(() => ({ parent, options, popups: new Map(), node: null }), [parent]);

  useBrowserLayoutEffect(() => {
    if (!active || !ref.current) return undefined;
    const node = ref.current;
    const doc = node.ownerDocument;
    const stack = stacks.get(doc) ?? [];
    const top = () => stack[stack.length - 1];
    scope.node = node;
    scope.lastFocus = null;
    const restore = [doc.activeElement, ...(top()?.restore ?? [])];
    const entry = { scope, restore };
    const childIndex = stack.findIndex(({ scope: child }) => isNested(child, scope));
    stack.splice(childIndex === -1 ? stack.length : childIndex, 0, entry);
    stacks.set(doc, stack);

    const onFocusIn = (event) => {
      if (top() !== entry) return;
      if (contains(scope, event.target)) scope.lastFocus = event.target;
      else if (canFocus(scope.lastFocus) && contains(scope, scope.lastFocus)) focus(scope.lastFocus);
      else initialFocus(scope);
    };
    const blockOutside = (event) => {
      if (top() === entry && !contains(scope, event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const onKeyDown = (event) => {
      if (top() !== entry || event.defaultPrevented) return;
      if (event.key === 'Escape' && options.current.onClose && ![...scope.popups.values()].some(Boolean)) {
        event.preventDefault();
        options.current.onClose();
      }
      if (event.key !== 'Tab') return;
      const stops = modalTabStops(scope);
      const index = stops.indexOf(doc.activeElement);
      const next = event.shiftKey
        ? (index <= 0 ? stops.length - 1 : index - 1)
        : (index === stops.length - 1 ? 0 : index + 1);
      event.preventDefault();
      focus(stops[next] || node);
    };
    doc.addEventListener('focusin', onFocusIn);
    doc.addEventListener('pointerdown', blockOutside, true);
    doc.addEventListener('click', blockOutside, true);
    doc.addEventListener('keydown', onKeyDown);
    if (top() === entry) initialFocus(scope);

    return () => {
      doc.removeEventListener('focusin', onFocusIn);
      doc.removeEventListener('pointerdown', blockOutside, true);
      doc.removeEventListener('click', blockOutside, true);
      doc.removeEventListener('keydown', onKeyDown);
      const wasTop = top() === entry;
      stack.splice(stack.indexOf(entry), 1);
      if (!stack.length) stacks.delete(doc);
      if (!wasTop) return;
      const next = top()?.scope;
      const opener = restore.find((item) => item !== doc.body && canFocus(item) &&
        !contains(scope, item) && (!next || contains(next, item)));
      if (opener) focus(opener);
      else if (next) initialFocus(next);
    };
  }, [active, scope]);

  return { ref, scope };
}

export function useModalPopup(ref, portaled, canClose) {
  const scope = useContext(ModalFocusContext);
  useBrowserLayoutEffect(() => {
    const popup = ref.current;
    if (!scope || !portaled || !popup) return undefined;
    const doc = popup.ownerDocument;
    const opener = doc.activeElement;
    scope.popups.set(popup, canClose);
    return () => {
      scope.popups.delete(popup);
      if (popup.contains(scope.lastFocus) && isActiveModal(scope, doc)) {
        if (canFocus(opener) && contains(scope, opener)) focus(opener);
        else initialFocus(scope);
      }
    };
  }, [scope, ref, portaled, canClose]);
  return scope;
}

export function isActiveModal(scope, doc) {
  const stack = stacks.get(doc);
  return stack?.[stack.length - 1]?.scope === scope;
}

export function nextTabStop(element, backwards) {
  const doc = element.ownerDocument;
  const stack = stacks.get(doc);
  const scope = stack?.[stack.length - 1]?.scope;
  const stops = scope ? modalTabStops(scope) : tabStops([doc.body]);
  const index = stops.indexOf(element);
  if (index !== -1) {
    return stops[index + (backwards ? -1 : 1)] ?? (scope ? stops[backwards ? stops.length - 1 : 0] : null);
  }
  const order = backwards ? [...stops].reverse() : stops;
  const { DOCUMENT_POSITION_PRECEDING, DOCUMENT_POSITION_FOLLOWING } = doc.defaultView.Node;
  const position = backwards ? DOCUMENT_POSITION_PRECEDING : DOCUMENT_POSITION_FOLLOWING;
  return order.find((stop) => element.compareDocumentPosition(stop) & position) ?? (scope ? order[0] : null);
}
