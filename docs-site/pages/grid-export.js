export default {
  title: 'Grid export',
  group: 'Data',
  order: 12,
  summary:
    'Export a grid view to XLSX or PDF from separate entry points that load with a dynamic import, so the writers stay out of the initial bundle.',
  symbols: ['gridToXLSX', 'gridToPDF'],
  types: ['GridExportSource', 'GridExportData', 'GridExportRowEntry', 'GridExportGroupEntry', 'GridXlsxOptions', 'GridPdfOptions', 'GridPdfFont'],
  examples: [
    {
      file: 'buttons',
      title: 'Export the current view',
      description:
        'Both writers take the `gridRef.current.getExportData()` snapshot or a plain `{ columns, rows }` object, and resolve to a `Blob` ready for `downloadBlob`.',
      height: 400,
    },
  ],
  notes: [
    {
      title: 'What is exported',
      body: 'The snapshot contains the visible columns in display order with their current widths, and the rows in filtered and sorted order. Collapsed groups and tree nodes are exported in full; group subtotals, tree indentation, and the summary totals row are preserved. In server mode only the loaded rows are included. Hidden columns are skipped.',
    },
    {
      title: 'XLSX output',
      body: '`gridToXLSX` is dependency-free: numbers, dates, and booleans become real Excel cells, the header row is frozen and bold, and an autofilter covers the data. `options` accepts `sheetName`, `title`, and `totals: false` to skip the totals row.',
      code: "const { gridToXLSX } = await import('deskui/grid-xlsx');\nconst blob = await gridToXLSX(data, { sheetName: 'Products', title: 'Inventory' });",
    },
    {
      title: 'PDF output',
      body: '`gridToPDF` requires the optional peer dependency `jspdf` 4.x (`npm install jspdf`). The header repeats on every page and columns that do not fit continue on following pages with the first column repeated. The built-in font covers Western European text; pass `font: { name, data, boldData }` with a TrueType file for other scripts.',
      code: "const { gridToPDF } = await import('deskui/grid-pdf');\nconst blob = await gridToPDF(data, {\n  title: 'Inventory',\n  pageSize: 'f4',\n  pageNumbers: (page, pages) => `Page ${page} of ${pages}`,\n});",
    },
  ],
};
