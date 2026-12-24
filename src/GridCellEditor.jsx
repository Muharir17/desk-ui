import React, { useEffect, useRef, useState } from 'react';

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
