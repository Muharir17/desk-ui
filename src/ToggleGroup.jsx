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
        return (
          <label key={op.value} className="dui-check">
            <input type="checkbox" checked={on} onChange={() => setV(on ? v.filter((x) => x !== op.value) : [...v, op.value])} />
            <span className={cx('dui-check-box', on && 'is-on')} /><span>{op.text}</span>
          </label>
        );
      })}
    </div>
  );
});

/** Tombol bersegmen. multi=false: satu pilihan (value string), multi=true: array. */
export const ToggleGroup = React.forwardRef(function ToggleGroup({ options, value, defaultValue, onChange, multi = false, size, full }, forwardedRef) {
  const [v, setV] = useControlled(value, defaultValue ?? (multi ? [] : null), onChange);
  return (
    <div ref={forwardedRef} className={cx('dui-seg', size === 'sm' && 'is-sm', full && 'is-full')} role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const op = typeof o === 'object' ? o : { value: o, text: o };
        const on = multi ? v.includes(op.value) : v === op.value;
        return (
          <button type="button" key={op.value} className={cx(on && 'is-on')} aria-pressed={on}
            aria-label={hasText(op.text) ? undefined : String(op.title || op.value)}
            {...((op.title || op.hotkey || !hasText(op.text)) ? { 'data-dui-tip': String(op.title || (typeof op.text === 'string' && op.text) || op.value) } : null)}
            {...(typeof op.hotkey === 'string' ? { 'data-dui-tip-key': op.hotkey } : null)}
            onClick={() => setV(multi ? (on ? v.filter((x) => x !== op.value) : [...v, op.value]) : op.value)}>
            {op.icon && <Icon name={op.icon} size={14} />}{op.text && <span>{op.text}</span>}
          </button>
        );
      })}
    </div>
  );
});

