import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { useLocale } from './locale.js';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { cx, useControlled, toISODate, parseISODate } from './utils.js';

const FormCtx = createContext({ labelWidth: 110, labelPosition: 'left' });

/** Field validators run before onSubmit. */
export const Form = React.forwardRef(function Form({
  children, labelWidth = 110, labelPosition = 'left', onSubmit, className, ...rest
}, forwardedRef) {
  const validators = useRef(new Set());
  const registerValidator = useCallback((validator) => {
    const fields = validators.current;
    fields.add(validator);
    return () => { fields.delete(validator); };
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const fields = [...validators.current];
    if (fields.length) {
      const values = new FormData(event.currentTarget, event.nativeEvent.submitter ?? undefined);
      let valid = true;
      for (const validate of fields) {
        if (!validate(values)) valid = false;
      }
      if (!valid) return;
    }
    onSubmit?.(event);
  }

  return (
    <FormCtx.Provider value={{ labelWidth, labelPosition, registerValidator }}>
      <form {...rest} className={cx('dui-form', className)} ref={forwardedRef} onSubmit={handleSubmit}>
        {children}
      </form>
    </FormCtx.Provider>
  );
});

export function Field({ label, children, hint, error, required, labelWidth, htmlFor, className, validate }) {
  const { labelPosition, labelWidth: defaultLabelWidth, registerValidator } = useContext(FormCtx);
  const [validationError, setValidationError] = useState();
  const fieldId = React.useId();
  const noteId = `${fieldId}-note`;
  const renderControl = typeof children === 'function';
  const controlId = htmlFor ?? (renderControl ? fieldId : undefined);
  const top = labelPosition === 'top';

  useBrowserLayoutEffect(() => {
    if (!validate || !registerValidator) {
      setValidationError(undefined);
      return;
    }
    return registerValidator((values) => {
      const message = validate(values);
      setValidationError(message);
      return !message;
    });
  }, [registerValidator, validate]);

  const displayedError = (validate && validationError) || error;
  const note = displayedError || hint;
  return (
    <div className={cx('dui-field', top && 'is-top', displayedError && 'has-error', className)}>
      {label != null && (
        <label className="dui-field-label" htmlFor={controlId} style={top ? null : { width: labelWidth ?? defaultLabelWidth }}>
          {label}{required && <b className="dui-req">*</b>}
        </label>
      )}
      <div className="dui-field-ctl">
        {renderControl ? children({
          id: controlId,
          'aria-invalid': displayedError ? true : undefined,
          'aria-describedby': note ? noteId : undefined,
        }) : children}
        {(note || validate) && (
          <div id={noteId} className={cx('dui-field-note', displayedError && 'is-error')} aria-live={validate ? 'polite' : undefined}>
            {note}
          </div>
        )}
      </div>
    </div>
  );
}

export function FieldSet({ legend, children, className }) {
  return <fieldset className={cx('dui-fieldset', className)}><legend>{legend}</legend>{children}</fieldset>;
}

export const FormRow = ({ children }) => <div className="dui-form-row">{children}</div>;

export const Input = React.forwardRef(function Input({ icon, className, style, ...rest }, ref) {
  if (!icon) return <input ref={ref} className={cx('dui-input', className)} style={style} {...rest} />;
  return (
    <div className={cx('dui-inputwrap', className)} style={style}>
      <Icon name={icon} className="dui-inputwrap-icon" />
      <input ref={ref} className="dui-input" {...rest} />
    </div>
  );
});

export const TextArea = React.forwardRef(function TextArea({ className, ...rest }, forwardedRef) {
  return <textarea ref={forwardedRef} className={cx('dui-input dui-textarea', className)} {...rest} />;
});

export const NumberInput = React.forwardRef(function NumberInput({ value, defaultValue = 0, onChange, step = 1, min = -Infinity, max = Infinity, className, style, id, disabled }, forwardedRef) {
  const { t, formatNumber, parseNumber } = useLocale();
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState(null);
  const set = (n) => setV(Math.min(max, Math.max(min, Math.round(n * 1e6) / 1e6)));
  const stepBy = (delta) => {
    const parsed = text != null ? parseNumber(text) : Number.NaN;
    const fallback = v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : 0;
    const base = !Number.isNaN(parsed) ? parsed : fallback;
    setText(null);
    set(base + delta);
  };
  return (
    <div className={cx('dui-number', className)} style={style}>
      <input ref={forwardedRef} id={id} className="dui-input" inputMode="decimal" disabled={disabled}
        value={text ?? (v == null || v === '' ? '' : formatNumber(v))}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => { if (text != null) { const n = parseNumber(text); if (!Number.isNaN(n)) set(n); setText(null); } }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') { stepBy(step); e.preventDefault(); }
          if (e.key === 'ArrowDown') { stepBy(-step); e.preventDefault(); }
          if (e.key === 'Enter') e.currentTarget.blur();
        }} />
      <div className="dui-number-spin">
        <button type="button" tabIndex={-1} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => stepBy(step)} aria-label={t('increase')}><Icon name="chevron-up" size={10} /></button>
        <button type="button" tabIndex={-1} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => stepBy(-step)} aria-label={t('decrease')}><Icon name="chevron-down" size={10} /></button>
      </div>
    </div>
  );
});

export const Checkbox = React.forwardRef(function Checkbox({ checked, defaultChecked = false, onChange, label, disabled, id }, forwardedRef) {
  const [v, setV] = useControlled(checked, defaultChecked, onChange);
  return (
    <label className={cx('dui-check', disabled && 'is-disabled')}>
      <input ref={forwardedRef} type="checkbox" id={id} checked={!!v} disabled={disabled} onChange={(e) => setV(e.target.checked)} />
      <span className={cx('dui-check-box', v && 'is-on')} />
      {label != null && <span>{label}</span>}
    </label>
  );
});

export const Switch = React.forwardRef(function Switch({ checked, defaultChecked = false, onChange, label, disabled, id }, forwardedRef) {
  const [v, setV] = useControlled(checked, defaultChecked, onChange);
  return (
    <label className={cx('dui-switch', v && 'is-on', disabled && 'is-disabled')}>
      <input ref={forwardedRef} type="checkbox" role="switch" id={id} checked={!!v} disabled={disabled} onChange={(e) => setV(e.target.checked)} />
      <span className="dui-switch-track"><span className="dui-switch-knob" /></span>
      {label != null && <span>{label}</span>}
    </label>
  );
});

export const RadioGroup = React.forwardRef(function RadioGroup({ options, value, defaultValue, onChange, name, inline = true }, forwardedRef) {
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const id = React.useId();
  const nm = name || `dui-r${id}`;
  return (
    <div ref={forwardedRef} className={cx('dui-radiogroup', inline && 'is-inline')} role="radiogroup">
      {options.map((o) => {
        const op = typeof o === 'object' ? o : { value: o, text: o };
        const off = Boolean(op.disabled);
        return (
          <label key={op.value} className={cx('dui-check', off && 'is-disabled')}>
            <input type="radio" name={nm} checked={v === op.value} disabled={off} onChange={() => { if (!off) setV(op.value); }} />
            <span className={cx('dui-radio-box', v === op.value && 'is-on')} />
            <span>{op.text}</span>
          </label>
        );
      })}
    </div>
  );
});

const edgeEnabledOption = (items, dir) => {
  for (let i = dir > 0 ? 0 : items.length - 1; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return -1;
};

const stepEnabledOption = (items, current, dir) => {
  if (current < 0 || current >= items.length || items[current]?.disabled) return edgeEnabledOption(items, dir);
  for (let i = current + dir; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return current;
};

/**
 * Combo box dengan filter ketik. options: ['A','B'] atau [{ value, text, icon, disabled }]
 * editable={false} menjadikannya select biasa.
 */
export const Combo = React.forwardRef(function Combo({ options, value, defaultValue = null, onChange, placeholder, editable = true, disabled, className, style, id }, forwardedRef) {
  const { t } = useLocale();
  const opts = useMemo(() => options.map((o) => (typeof o === 'object' ? o : { value: o, text: String(o) })), [options]);
  const [val, setVal] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(null);
  const [hi, setHi] = useState(0);
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const cur = opts.find((o) => o.value === val);
  const list = q ? opts.filter((o) => o.text.toLowerCase().includes(q.toLowerCase())) : opts;
  const activeHi = hi >= 0 && hi < list.length && !list[hi].disabled ? hi : edgeEnabledOption(list, 1);

  const show = (items = list) => {
    if (disabled) return;
    setRect(ref.current.getBoundingClientRect());
    const sel = items.findIndex((o) => o.value === val && !o.disabled);
    setHi(sel >= 0 ? sel : edgeEnabledOption(items, 1));
    setOpen(true);
  };
  const close = useCallback(() => { setOpen(false); setQ(null); }, []);
  const choose = (o) => { if (o.disabled) return; setVal(o.value); close(); };

  const key = (e) => {
    if (e.key === 'ArrowDown') { if (!open) show(list); else setHi(stepEnabledOption(list, activeHi, 1)); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { if (open) setHi(stepEnabledOption(list, activeHi, -1)); e.preventDefault(); }
    else if (e.key === 'Enter') { if (open && activeHi >= 0 && list[activeHi] && !list[activeHi].disabled) { choose(list[activeHi]); e.preventDefault(); } }
    else if (e.key === 'Escape') close();
  };

  return (
    <div className={cx('dui-combo', open && 'is-open', disabled && 'is-disabled', className)} style={style} ref={ref}>
      {cur && cur.icon && <Icon name={cur.icon} className="dui-combo-icon" />}
      <input ref={forwardedRef} id={id} className="dui-input" placeholder={placeholder} disabled={disabled} readOnly={!editable}
        value={q ?? (cur ? cur.text : '')} role="combobox" aria-expanded={open}
        onChange={(e) => {
          const nextQ = e.target.value;
          const nextList = nextQ ? opts.filter((o) => o.text.toLowerCase().includes(nextQ.toLowerCase())) : opts;
          setQ(nextQ);
          setHi(edgeEnabledOption(nextList, 1));
          if (!open) { setRect(ref.current.getBoundingClientRect()); setOpen(true); }
        }}
        onClick={() => (open ? (editable ? null : close()) : show())}
        onKeyDown={key} />
      <button type="button" tabIndex={-1} className="dui-combo-btn" disabled={disabled}
        onClick={() => (open ? close() : (ref.current.querySelector('input').focus(), show()))} aria-label={t('openList')}>
        <Icon name="chevron-down" size={12} />
      </button>
      {open && rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} minWidth={rect.width} onClose={close} ignoreRef={ref} className="dui-listpop">
          <div role="listbox" aria-label={t('listLabel')} onMouseDown={(e) => e.preventDefault()}>
            {list.length === 0 && <div className="dui-listpop-empty">{t('noResults')}</div>}
            {list.map((o, i) => (
              <div key={o.value} role="option" aria-selected={o.value === val} aria-disabled={o.disabled ? true : undefined}
                className={cx('dui-listpop-item', i === activeHi && 'is-hi', o.value === val && 'is-sel', o.disabled && 'is-disabled')}
                onMouseEnter={() => { if (!o.disabled) setHi(i); }} onClick={() => choose(o)}>
                {o.icon && <Icon name={o.icon} />}{o.text}
              </div>
            ))}
          </div>
        </Popup>
      )}
    </div>
  );
});

export const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const DAYS = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];

/** Kalender bulanan (Senin di awal minggu). value: 'YYYY-MM-DD' */
export const Calendar = React.forwardRef(function Calendar({ value, defaultValue = null, onChange, className }, forwardedRef) {
  const { t, formatMonthYear, getCalendarWeekdays } = useLocale();
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const d = parseISODate(v) || new Date();
  const [view, setView] = useState({ y: d.getFullYear(), m: d.getMonth() });
  const prevValue = useRef(value);
  const picked = useRef(null);
  useEffect(() => {
    if (value === prevValue.current) return;
    prevValue.current = value;
    if (picked.current !== null && value === picked.current) {
      picked.current = null;
      return;
    }
    picked.current = null;
    const next = parseISODate(value);
    if (next) setView({ y: next.getFullYear(), m: next.getMonth() });
  }, [value]);
  const today = toISODate(new Date());
  const first = new Date(view.y, view.m, 1);
  const offset = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => new Date(view.y, view.m, i - offset + 1));
  const nav = (k) => {
    picked.current = null;
    setView(({ y, m }) => { const next = new Date(y, m + k, 1); return { y: next.getFullYear(), m: next.getMonth() }; });
  };
  const days = getCalendarWeekdays();

  return (
    <div ref={forwardedRef} className={cx('dui-cal', className)}>
      <div className="dui-cal-head">
        <button type="button" onClick={() => nav(-1)} aria-label={t('previousMonth')}><Icon name="chevron-left" size={14} /></button>
        <span>{formatMonthYear(view.y, view.m)}</span>
        <button type="button" onClick={() => nav(1)} aria-label={t('nextMonth')}><Icon name="chevron-right" size={14} /></button>
      </div>
      <div className="dui-cal-grid">
        {days.map((x) => <div key={x} className="dui-cal-dow">{x}</div>)}
        {cells.map((c) => {
          const iso = toISODate(c);
          return (
            <button type="button" key={iso} onClick={() => { picked.current = iso; setV(iso); }}
              className={cx('dui-cal-day', c.getMonth() !== view.m && 'is-out', iso === today && 'is-today', iso === v && 'is-sel', c.getDay() === 0 && 'is-sun')}>
              {c.getDate()}
            </button>
          );
        })}
      </div>
      <div className="dui-cal-foot">
        <button type="button" onClick={() => { picked.current = today; setV(today); const now = new Date(); setView({ y: now.getFullYear(), m: now.getMonth() }); }}>{t('today')}</button>
      </div>
    </div>
  );
});

/** Input tanggal dengan kalender popup. value: 'YYYY-MM-DD', tampil DD/MM/YYYY. */
export const DatePicker = React.forwardRef(function DatePicker({ value, defaultValue = null, onChange, placeholder, disabled, className, style, id }, forwardedRef) {
  const { t, formatDate, parseDate } = useLocale();
  const ph = placeholder ?? t('datePlaceholder');
  const [v, setV] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState(null);
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  return (
    <div className={cx('dui-combo dui-date', disabled && 'is-disabled', className)} style={style} ref={ref}>
      <input ref={forwardedRef} id={id} className="dui-input" placeholder={ph} disabled={disabled} value={text ?? formatDate(v)}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => { if (text != null) { const p = parseDate(text); if (p) setV(p); else if (!text.trim()) setV(null); setText(null); } }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'ArrowDown') setRect(ref.current.getBoundingClientRect()); }} />
      <button type="button" className="dui-combo-btn" tabIndex={-1} disabled={disabled} aria-label={t('chooseDate')}
        onClick={() => (rect ? close() : setRect(ref.current.getBoundingClientRect()))}>
        <Icon name="calendar" size={14} />
      </button>
      {rect && (
        <Popup x={rect.left} y={rect.bottom + 1} flipY={rect.top - 1} onClose={close} ignoreRef={ref} className="dui-datepop">
          <Calendar value={v} onChange={(x) => { setV(x); close(); }} />
        </Popup>
      )}
    </div>
  );
});
