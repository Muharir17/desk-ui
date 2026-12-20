import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { cx, clamp, useControlled, pad2 } from './utils.js';

/* =========================================================================
   CheckboxGroup & ToggleGroup
   ========================================================================= */
export function CheckboxGroup({ options, value, defaultValue = [], onChange, inline = true }) {
  const [v, setV] = useControlled(value, defaultValue, onChange);
  return (
    <div className={cx('dui-radiogroup', inline && 'is-inline')} role="group">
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
}

/** Tombol bersegmen. multi=false: satu pilihan (value string), multi=true: array. */
export function ToggleGroup({ options, value, defaultValue, onChange, multi = false, size, full }) {
  const [v, setV] = useControlled(value, defaultValue ?? (multi ? [] : null), onChange);
  return (
    <div className={cx('dui-seg', size === 'sm' && 'is-sm', full && 'is-full')} role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const op = typeof o === 'object' ? o : { value: o, text: o };
        const on = multi ? v.includes(op.value) : v === op.value;
        return (
          <button type="button" key={op.value} className={cx(on && 'is-on')} aria-pressed={on} title={op.title || (op.icon && !op.text ? String(op.value) : undefined)}
            onClick={() => setV(multi ? (on ? v.filter((x) => x !== op.value) : [...v, op.value]) : op.value)}>
            {op.icon && <Icon name={op.icon} size={14} />}{op.text && <span>{op.text}</span>}
          </button>
        );
      })}
    </div>
  );
}

