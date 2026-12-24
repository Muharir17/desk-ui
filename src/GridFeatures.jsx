import React from 'react';
import GridServer from './GridServer.jsx';
import { useLayoutState } from './useLayoutState.js';

const defaults = () => ({ widths: {}, hidden: {}, order: null });
const dictionary = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
// Id kolom dijamin string oleh tipe, tapi simpanan tetap menerima id angka dari konsumen JS.
const idList = (value) => Array.isArray(value) ? value.filter((id) => typeof id === 'string' || typeof id === 'number') : null;

function restore(saved) {
  return { widths: dictionary(saved?.widths), hidden: dictionary(saved?.hidden), order: idList(saved?.order) };
}

function columnWidths(columns, saved) {
  return Object.fromEntries(columns.map(({ id, width, minWidth }) => {
    const stored = saved[id];
    const size = Number.isFinite(stored) && stored > 0 ? Math.max(minWidth ?? 40, stored) : width || 120;
    return [id, size];
  }));
}

function hiddenColumns(columns, saved) {
  const hidden = new Set(columns.filter((column) =>
    typeof saved[column.id] === 'boolean' ? saved[column.id] : column.hidden,
  ).map((column) => column.id));
  if (hidden.size === columns.length) {
    const first = columns.find((column) => !column.hidden);
    if (first) hidden.delete(first.id);
  }
  return hidden;
}

export default function GridFeatures({ View, stateKey, onRequest, columns, ...props }) {
  const [saved, setLayout] = useLayoutState('grid', stateKey, defaults, restore);
  const layout = stateKey ? [
    columnWidths(columns, saved.widths),
    (update) => setLayout((previous) => ({ ...previous, widths: update(columnWidths(columns, previous.widths)) })),
    hiddenColumns(columns, saved.hidden),
    (update) => setLayout((previous) => {
      const hidden = update(hiddenColumns(columns, previous.hidden));
      return { ...previous, hidden: Object.fromEntries(columns.map(({ id }) => [id, hidden.has(id)])) };
    }),
  ] : undefined;
  const view = { ...props, columnState: layout, columns,
    // Dengan stateKey urutan ikut tersimpan: urutan tersimpan menjadi nilai
    // controlled kecuali konsumen mengirim columnOrder sendiri (controlled menang).
    columnOrder: props.columnOrder !== undefined ? props.columnOrder : (layout ? saved.order ?? props.defaultColumnOrder ?? null : undefined),
    onColumnOrderChange: layout
      ? (ids) => { if (props.columnOrder === undefined) setLayout((previous) => ({ ...previous, order: ids })); props.onColumnOrderChange?.(ids); }
      : props.onColumnOrderChange };
  return onRequest ? <GridServer {...view} View={View} onRequest={onRequest} /> : <View {...view} />;
}
