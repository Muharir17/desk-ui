import type { GridExportSource, GridPdfOptions, GridRow } from './index.js';
export type { GridExportSource, GridPdfOptions } from './index.js';

/** Renders a Grid export snapshot or plain { columns, rows } data to a PDF Blob. Requires the optional peer dependency `jspdf`. */
export function gridToPDF<Row extends GridRow = GridRow>(data: GridExportSource<Row>, options?: GridPdfOptions): Promise<Blob>;
