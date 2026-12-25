export default {
  title: 'DataView',
  group: 'Data',
  order: 50,
  summary: 'Responsive card grid with single or multi selection, suited to catalogs and dashboards.',
  symbols: ['DataView'],
  types: ['DataViewProps'],
  examples: [
    {
      file: 'cards',
      title: 'Card grid',
      description:
        'Cards fill the row at a minimum width of `minItemWidth` pixels. `template` renders each card; `multiselect` adds Ctrl/Cmd-click multi-selection.',
      height: 400,
    },
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move focus between cards' },
    { keys: 'Enter', action: 'Select the focused card and call `onItemDoubleClick`' },
  ],
  notes: [
    {
      title: 'Loading state',
      body: 'With `loading` the view renders `SkeletonCards` placeholders that follow `minItemWidth`.',
    },
    {
      title: 'Paging cards',
      body: 'Combine `DataView` with `Pagination`: slice `data` by the current page and pass the same item shape to both.',
    },
  ],
};
