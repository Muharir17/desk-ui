import React from 'react';
import { Icon } from './Icon.jsx';
import { cx, useControlled, hasText } from './utils.js';

/* =========================================================================
   CheckboxGroup & ToggleGroup
   ========================================================================= */
export const CheckboxGroup = React.forwardRef(function CheckboxGroup({ options, value, defaultValue = [], onChange, inline = true }, forwardedRef) {
  const [v, setV] = useControlled(value, defaultValue, onChange);
  return (
    <div ref={forwardedRef} className={cx('dui-radiogroup', inline && 'is-inline')} role="group">
      {options.map((o) => {
        const op = typeof o === 'object' ? o : { value: o, text: o };
        const on = v.includes(op.value);
        const off = Boolean(op.disabled);
        return (
          <label key={op.value} className={cx('dui-check', off && 'is-disabled')}>
            <input type="checkbox" checked={on} disabled={off} onChange={() => { if (!off) setV(on ? v.filter((x) => x !== op.value) : [...v, op.value]); }} />
            <span className={cx('dui-check-box', on && 'is-on')} /><span>{op.text}</span>
          </label>
        );
      })}
    </div>
  );
});

/** Tombol bersegmen. multi=false: satu pilihan (role=radiogroup/radio), multi=true: array (role=group). */
export const ToggleGroup = React.forwardRef(function ToggleGroup({ options, value, defaultValue, onChange, multi = false, size, full }, forwardedRef) {
  const [v, setV] = useControlled(value, defaultValue ?? (multi ? [] : null), onChange);
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, text: o }));
  const enabled = [];
  opts.forEach((op, idx) => { if (!op.disabled) enabled.push(idx); });
  const checkedIdx = !multi ? opts.findIndex((op) => !op.disabled && op.value === v) : -1;
  const tabStop = !multi ? (checkedIdx >= 0 ? checkedIdx : (enabled[0] ?? -1)) : -1;

  const onRadioKey = (i) => (e) => {
    if (multi || e.altKey || e.ctrlKey || e.metaKey || !enabled.length) return;
    let target = -1;
    const pos = enabled.indexOf(i);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      target = pos >= 0 ? enabled[(pos + 1) % enabled.length] : (enabled.find((idx) => idx > i) ?? enabled[0]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      target = pos >= 0 ? enabled[(pos - 1 + enabled.length) % enabled.length] : ([...enabled].reverse().find((idx) => idx < i) ?? enabled[enabled.length - 1]);
    } else if (e.key === 'Home') {
      target = enabled[0];
    } else if (e.key === 'End') {
      target = enabled[enabled.length - 1];
    }
    if (target < 0) return;
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll('button')[target]?.focus();
    if (!Object.is(opts[target].value, v)) setV(opts[target].value);
  };

  return (
    <div ref={forwardedRef} className={cx('dui-seg', size === 'sm' && 'is-sm', full && 'is-full')} role={multi ? 'group' : 'radiogroup'}>
      {opts.map((op, i) => {
        const on = multi ? v.includes(op.value) : v === op.value;
        const off = Boolean(op.disabled);
        return (
          <button type="button" key={op.value} className={cx(on && 'is-on')}
            role={multi ? undefined : 'radio'}
            aria-checked={multi ? undefined : on}
            aria-pressed={multi ? on : undefined}
            tabIndex={multi ? undefined : (i === tabStop ? 0 : -1)}
            disabled={off}
            aria-label={hasText(op.text) ? undefined : String(op.title || op.value)}
            {...((op.title || op.hotkey || !hasText(op.text)) ? { 'data-dui-tip': String(op.title || (typeof op.text === 'string' && op.text) || op.value) } : null)}
            {...(typeof op.hotkey === 'string' ? { 'data-dui-tip-key': op.hotkey } : null)}
            onKeyDown={multi ? undefined : onRadioKey(i)}
            onClick={() => {
              if (off) return;
              if (multi) setV(on ? v.filter((x) => x !== op.value) : [...v, op.value]);
              else setV(op.value);
            }}>
            {op.icon && <Icon name={op.icon} size={14} />}{op.text && <span>{op.text}</span>}
          </button>
        );
      })}
    </div>
  );
});
