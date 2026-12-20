import React from 'react';
import { cx } from './utils.js';

/**
 * Tabel HTML sederhana bergaya desktop (untuk laporan / data statis).
 * columns: [{ id, header, align, width, format(v,row) }]
 * footer:  objek { kolom: isi } untuk baris total.
 */
export function Table({ columns, data, striped = true, hover = true, bordered = false, compact = false, caption, footer, className, style }) {
  return (
    <div className={cx('dui-table-wrap', className)} style={style}>
      <table className={cx('dui-table', striped && 'is-striped', hover && 'is-hover', bordered && 'is-bordered', compact && 'is-compact')}>
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>{columns.map((c) => <th key={c.id} style={{ width: c.width, textAlign: c.align }}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={r.id ?? i}>
              {columns.map((c) => <td key={c.id} style={{ textAlign: c.align }}>{c.format ? c.format(r[c.id], r) : r[c.id]}</td>)}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr>{columns.map((c) => <td key={c.id} style={{ textAlign: c.align }}>{footer[c.id]}</td>)}</tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
