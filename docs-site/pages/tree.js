export default {
  title: 'Tree',
  group: 'Data',
  order: 20,
  summary:
    'Hierarchical list with expand and collapse, tri-state checkboxes, lazy child loading, and drag-and-drop reordering.',
  symbols: ['Tree'],
  types: ['TreeProps', 'TreeNode', 'TreeMove'],
  examples: [
    {
      file: 'checkboxes',
      title: 'Checkboxes',
      description:
        'With `checkboxes`, checking a parent checks its whole subtree and mixed states show an indeterminate mark.',
      height: 320,
    },
    {
      file: 'lazy',
      title: 'Lazy loading',
      description:
        'Mark a node `hasChildren` without `items` and the tree calls `loadChildren(node, signal)` when it expands. Loaded children are cached; a failed load offers a retry.',
      height: 320,
    },
    {
      file: 'drag',
      title: 'Drag and drop',
      description:
        'Set `onMove` to enable dragging. Drop near the top, middle, or bottom of a row to place the node before, inside, or after it; the callback receives the new tree and the `TreeMove` details.',
      height: 320,
    },
  ],
  keyboard: [
    { keys: 'ArrowUp / ArrowDown', action: 'Move the selection' },
    { keys: 'ArrowRight', action: 'Expand the node, retry a failed lazy node, or move to its first child' },
    { keys: 'ArrowLeft', action: 'Collapse the node or move to its parent' },
    { keys: 'Space', action: 'Toggle the node checkbox with `checkboxes`' },
    { keys: 'Enter', action: 'Call `onDoubleClick` for the selected node' },
  ],
  notes: [
    {
      title: 'Lazy nodes',
      body: 'Use stable, unique node ids and change `loadKey` when switching data sources to reset the cache and the tree\'s internal state. A successful empty array removes the expand control.',
    },
    {
      title: 'Moving nodes',
      body: '`onMove(nextData, move)` fires after a drop with the reordered tree and the destination `parentId` and `index`. Apply the new tree in your state and use `move` to persist the change. Nodes cannot be dropped inside their own descendants or inside an unloaded lazy node.',
    },
  ],
};
