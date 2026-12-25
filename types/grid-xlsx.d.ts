import type { GridExportSource, GridRow, GridXlsxOptions } from './index.js';
export type { GridExportSource, GridXlsxOptions } from './index.js';

/** Serializes a Grid export snapshot or plain { columns, rows } data to an .xlsx Blob. */
export function gridToXLSX<Row extends GridRow = GridRow>(data: GridExportSource<Row>, options?: GridXlsxOptions): Promise<Blob>;
