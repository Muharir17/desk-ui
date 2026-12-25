export default {
  title: 'Sidebar',
  group: 'Navigation',
  order: 30,
  summary: 'Collapsible vertical navigation with sections, nested branches, icons, and badges.',
  symbols: ['Sidebar'],
  types: ['SidebarItem', 'SidebarProps'],
  examples: [
    { file: 'basic', title: 'Application navigation', description: 'A collapsible sidebar with nested inventory navigation, badges, a header, and a footer.', height: 360 },
  ],
  keyboard: [
    { keys: 'Enter / Space', action: 'Activate the focused navigation item.' },
  ],
  notes: [
    {
      title: 'Items and branches',
      body: 'Leaf item clicks call `onSelect(id)`. Clicking a branch toggles it while expanded; in a collapsed sidebar it expands the sidebar and opens that branch. Top-level items with `open` start expanded. Use `{ type: \'title\', text }` for section headings and `\'-\'` for separators.',
    },
    {
      title: 'Collapsed state',
      body: 'The expanded width defaults to 220 pixels; the collapsed width is 52 pixels. Text and section titles are hidden while icons remain visible. String labels become tooltips, and any badge collapses to a red dot.',
    },
    {
      title: 'Controlled state',
      body: 'Selection and collapse are uncontrolled by default. Pair `selected` with `onSelect`, or `collapsed` with `onCollapse`, when application state owns them. The `footer` can be React content or a function of the collapsed state.',
    },
  ],
};
