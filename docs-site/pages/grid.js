export default {
  title: 'Grid',
  group: 'Data',
  order: 10,
  summary:
    'Virtualized data grid with sorting, header filters, in-place editing, row grouping, tree rows, frozen and reorderable columns, and CSV export.',
  symbols: ['Grid', 'gridToCSV', 'aggregate'],
  types: ['GridProps', 'GridColumn', 'GridRow', 'GridHandle'],
  examples: [
    {
      file: 'basic',
      title: 'Sorting and filtering',
      description:
        'Click a column header to sort; a second click reverses, a third clears. Columns with `filter` get a filter row under the header: `text` matches freely, `select` offers fixed choices, and number columns also accept `>100`, `<=5`, `=0`, and `10..20`.',
      height: 420,
    },
    {
      file: 'editing',
      title: 'Editing and validation',
      description:
        'Set `editable` on a column and handle `onCellEdit`. Double-click a cell or press Enter/F2 to edit. `options` turns the editor into a dropdown and `validate` rejects a bad value with an inline message.',
      height: 360,
    },
    {
      file: 'grouping',
      title: 'Grouping and summaries',
      description:
        'With `groupable` the grid shows a panel to drag headers into; `defaultGroupBy` starts grouped. Columns with `summary` show a total in the footer and a subtotal in each group row, except `count` summaries and the first column, where the group label and row count appear.',
      height: 420,
    },
    {
      file: 'tree-grid',
      title: 'Tree grid',
      description:
        'Point `treeColumn` at the column that renders the expander and put child rows in `items`. Nodes with `open` start expanded. Row grouping and server loading are not available with `treeColumn`.',
      height: 360,
    },
    {
      file: 'reorder',
      title: 'Column order, splits, and saved layout',
      description:
        'With `reorderable`, drag a header onto another header or use the header menu to move a column. `leftSplit` and `rightSplit` freeze edge columns; moves never cross section boundaries. `stateKey` restores column order, widths, and visibility after a reload.',
      height: 340,
    },
    {
      file: 'large-data',
      title: '100,000 rows',
      description:
        'The grid renders only the visible window of rows, so sorting, filtering, and scrolling stay fast on very large datasets.',
      height: 400,
    },
  ],
  keyboard: [
    { keys: 'ArrowUp / ArrowDown', action: 'Move the row focus' },
    { keys: 'ArrowLeft / ArrowRight', action: 'Move between cells; on a group row or a focused tree column cell, collapse or expand it' },
    { keys: 'PageUp / PageDown', action: 'Move a screen of rows up or down' },
    { keys: 'Home / End', action: 'Jump to the first or last row' },
    { keys: 'Enter / F2', action: 'Edit the focused editable cell; toggles a group row' },
    { keys: 'Enter', action: 'Call `onRowDoubleClick` on a row whose cell is not editable' },
    { keys: 'Space', action: 'Toggle an editable check cell' },
    { keys: 'Escape', action: 'Discard the cell editor draft' },
    { keys: 'Ctrl+A / Cmd+A', action: 'Select all rows with `selection="multi"`' },
    { keys: 'Ctrl+C / Cmd+C', action: 'Copy the selected rows as tab-separated text' },
    { keys: 'Alt+Shift+ArrowLeft / ArrowRight', action: 'With `reorderable`, move the focused column one step inside its section' },
  ],
  notes: [
    {
      title: 'Give the grid a bounded height',
      body: 'Rows are virtualized against the height of the grid, so an ancestor must limit it. Put `Grid` in a flex column with a fixed or viewport-based height, or in a `Pane`, `Panel`, or `Window` that has one. Without a limit the grid grows to fit its content and renders every row, which is slow for large data and stops infinite loading from detecting the scroll position.',
      code: "<div style={{ display: 'flex', flexDirection: 'column', height: 400 }}>\n  <Grid columns={columns} data={rows} />\n</div>",
    },
    {
      title: 'Header context menu',
      body: 'Right-click a column header for sort commands, group-by, clearing filters, auto-fit, and a submenu to hide or show columns. With `reorderable` the menu also offers Move left and Move right. Double-clicking the resize handle auto-fits the column to its content.',
    },
    {
      title: 'Grid ref methods',
      body: 'Pass a ref to `Grid` to call `scrollToRow(id)`, `getSelected()`, `setFilter(columnId, value)`, `exportCSV(separator)`, and `getExportData()`. The last one returns a snapshot of the current view for file exports.',
      code: "const grid = useRef(null);\n\nfunction exportActive() {\n  grid.current.setFilter('status', 'Active');\n  return grid.current.exportCSV(';');\n}\n\n<Grid ref={grid} columns={columns} data={rows} />",
    },
    {
      title: 'CSV export',
      body: '`gridToCSV(columns, rows, separator)` serializes plain data to CSV text and skips hidden columns; the default separator is `;`. `aggregate(column, rows)` runs a column `summary` — `sum`, `avg`, `min`, `max`, `count`, or the column\'s own function — over any row set.',
      code: "import { gridToCSV, aggregate } from 'deskui/Grid';\n\nconst text = gridToCSV(columns, products);\nconst total = aggregate({ id: 'price', summary: 'sum' }, products);",
    },
  ],
};
