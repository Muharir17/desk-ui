export default {
  title: 'Splitter, panes, and panels',
  group: 'Layout & windows',
  order: 10,
  summary: 'Resizable pane layouts, persistent pane state, and titled content panels.',
  symbols: ['Splitter', 'Pane', 'Panel'],
  types: ['PaneProps', 'SplitterProps', 'PanelProps'],
  examples: [
    { file: 'splitter', title: 'Resizable panes', description: 'A persisted two-pane application layout with a collapsible navigation pane.', height: 310 },
    { file: 'panel', title: 'Collapsible panel', description: 'A standalone panel with tools, padding, and a footer.', height: 210 },
  ],
  notes: [
    {
      title: 'Pane sizing',
      body: 'A Pane with `size` starts at that fixed pixel size; a Pane without `size` flexes to fill remaining space. Dragging a divider resizes an adjacent pane and clamps it between `min` and `max`, which default to 60 and 5000 pixels.',
    },
    {
      title: 'Collapsing',
      body: 'Set `collapsible` on a Pane to collapse or expand it by double-clicking the adjacent divider. Changing `collapsed` updates the pane until the user toggles it through the divider; from then on Splitter keeps the user choice.',
    },
    {
      title: 'Persisting layout',
      body: 'A stable `stateKey` stores pane sizes and collapsed states in browser local storage under the `deskui:layout:v1:splitter:` namespace. Give panes stable React keys so their state still matches after panes are reordered or new panes are added. `stateKey` belongs to Splitter, not Panel.',
      code: `<Splitter stateKey="inventory-layout">
  <Pane key="navigation" size={220} collapsible>…</Pane>
  <Pane key="content">…</Pane>
</Splitter>`,
    },
    {
      title: 'Panels',
      body: 'Panel is a presentational section with an optional title, icon, tools, footer, padding, and collapse button. Its collapsed state is uncontrolled and starts from `defaultCollapsed`.',
    },
  ],
};
