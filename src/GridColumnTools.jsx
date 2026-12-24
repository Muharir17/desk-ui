import React, { useEffect, useRef, useState } from 'react';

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

export default function GridCellEditor({ col, value, onCommit, onCancel }) {
  const [v, setV] = useState(value ?? '');
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(() => { ref.current.focus(); if (ref.current.select) ref.current.select(); }, []);
  const finish = (val) => { if (done.current) return; done.current = true; onCommit(val); };
  const key = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') finish(v);
    if (e.key === 'Escape') { done.current = true; onCancel(); }
  };
  if (col.options) {
    return (
      <select ref={ref} className="dui-cell-editor" value={v} onChange={(e) => finish(e.target.value)} onBlur={() => finish(v)} onKeyDown={key}>
        {col.options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }
  return (
    <input ref={ref} className="dui-cell-editor" type={col.type === 'date' ? 'date' : 'text'}
      inputMode={col.type === 'number' ? 'decimal' : undefined}
      value={v} onChange={(e) => setV(e.target.value)} onBlur={() => finish(v)} onKeyDown={key} />
  );
}
