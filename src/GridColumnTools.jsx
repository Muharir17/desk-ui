import React, { useEffect, useId, useRef, useState } from 'react';
import { useLocale } from './locale.js';

export function fitColumn(column, rows, body, widthBeforeFit, setWidths) {
  if (!body) return;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return;
  context.font = getComputedStyle(body).font;
  const width = (text) => context.measureText(text).width;
  const cellText = (row) => {
    const value = row[column.id];
    return String(column.format ? column.format(value, row) : (column.value ? column.value(row) : value) ?? '');
  };
  const fitted = Math.min(500, Math.ceil(Math.max(
    width(column.header) + 40,
    ...rows.slice(0, 300).map((row) => width(cellText(row)) + 24),
  )));
  // A resize can complete while the column tools are loading.
  setWidths((widths) => widths[column.id] === widthBeforeFit ? { ...widths, [column.id]: fitted } : widths);
}

function ValidationFeedback({ id, error, children }) {
  return (
    <div className="dui-cell-validation">
      {children}
      {error && <span id={id} className="dui-cell-error" role="alert" data-dui-tip-overflow="">{error}</span>}
    </div>
  );
}

export default function GridCellEditor({ checkError, children, ...props }) {
  return checkError ? <ValidationFeedback error={checkError}>{children}</ValidationFeedback> : <ValueEditor {...props} />;
}

function ValueEditor({ col, value, onCommit, onCancel }) {
  const [draft, setDraft] = useState(value ?? '');
  const [error, setError] = useState('');
  const errorId = useId();
  const { locale, parseNumber } = useLocale();
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(() => { ref.current.focus(); if (ref.current.select) ref.current.select(); }, []);

  function finish(raw, restoreFocus) {
    if (done.current) return;
    let next = col.validate ? String(raw) : raw;
    if (col.type === 'number') {
      next = parseNumber(raw);
      if (col.validate) {
        if (raw === '' || (typeof raw === 'string' && !raw.trim())) next = null;
        else if (!Number.isFinite(next)) {
          setError(locale === 'id' ? 'Masukkan angka yang valid.' : 'Enter a valid number.');
          return;
        }
      } else if (Number.isNaN(next)) next = value;
    }

    const gridBody = restoreFocus ? ref.current.closest('.dui-grid-body') : null;
    done.current = true;
    const message = onCommit(next);
    if (message) {
      done.current = false;
      setError(message);
    } else gridBody?.focus();
  }

  function key(event) {
    event.stopPropagation();
    if (event.key === 'Enter') {
      event.preventDefault();
      finish(draft, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      const gridBody = ref.current.closest('.dui-grid-body');
      done.current = true;
      onCancel();
      gridBody?.focus();
    }
  }

  const control = {
    ref, className: 'dui-cell-editor', value: draft, onKeyDown: key, onBlur: () => finish(draft, false),
    'aria-label': typeof col.header === 'string' ? col.header : col.id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  };
  const input = col.options ? (
    <select {...control} onChange={(event) => {
      const next = event.target.value;
      setDraft(next);
      finish(next, true);
    }}>
      {col.options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  ) : (
    <input {...control} type={col.type === 'date' ? 'date' : 'text'}
      inputMode={col.type === 'number' ? 'decimal' : undefined}
      onChange={(event) => { setDraft(event.target.value); setError(''); }} />
  );
  return col.validate ? <ValidationFeedback id={errorId} error={error}>{input}</ValidationFeedback> : input;
}
