import { useState } from 'react';

export function navigationTarget(event, elements, previousKey, nextKey) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || !elements.length) return null;
  const { key, currentTarget } = event;
  const current = elements.indexOf(currentTarget);
  if (key === 'Home') return elements[0];
  if (key === 'End') return elements[elements.length - 1];
  if (key === nextKey) return elements[(current + 1) % elements.length];
  if (key === previousKey) return elements[(current <= 0 ? elements.length : current) - 1];
  if (key.length !== 1 || !key.trim()) return null;

  const ordered = elements.slice(current + 1).concat(elements.slice(0, current + 1));
  return ordered.find((element) => {
    const label = element.getAttribute('aria-label') ||
      element.querySelector('[data-dui-label]')?.textContent || element.textContent;
    return label.trim().toLocaleLowerCase().startsWith(key.toLocaleLowerCase());
  }) ?? null;
}

export function directItems(group, role) {
  return [...group.children].filter((element) => element.getAttribute('role')?.startsWith(role));
}
export function useTabNavigation(selected, items, activate, closeTab) {
  const [focused, setFocused] = useState(null);
  const current = items.find((item) => item.id === focused) ?? selected;
  return {
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
    },
    tab(item) {
      return {
        tabIndex: item === current ? 0 : -1,
        onFocus: () => setFocused(item.id),
        onClick: () => activate(item),
        onKeyDown(event) {
          if (event.target !== event.currentTarget) return;
          const entries = directItems(event.currentTarget.parentElement, 'tab');
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            activate(item);
          } else if (event.key === 'Delete' && item.closable && closeTab) {
            event.preventDefault();
            const index = entries.indexOf(event.currentTarget);
            (entries[index + 1] ?? entries[index - 1])?.focus();
            closeTab(item.id);
          } else {
            const target = navigationTarget(event, entries, 'ArrowLeft', 'ArrowRight');
            if (target) {
              event.preventDefault();
              target.focus();
            }
          }
        },
      };
    },
  };
}
