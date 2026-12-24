// @vitest-environment node
import React from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { Chart, DeskUIProvider, Grid, List, Pane, RadioGroup, Splitter, Window, useHotkeys } from '../../src/index.js';

it('renders with stable radio names and without client layout effects on the server', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const tree = (
    <DeskUIProvider>
      <RadioGroup options={['A', 'B']} />
      <Grid columns={[{ id: 'name', header: 'Name' }]} data={[{ id: 1, name: 'DeskUI' }]} />
      <List data={[{ id: 1, text: 'Item' }]} template={(entry) => entry.text} />
      <Chart
        data={[{ name: 'A', value: 1 }]}
        category="name"
        series={[{ value: 'value', text: 'Value' }]}
      />
    </DeskUIProvider>
  );

  try {
    const first = renderToString(tree);
    expect(first).toContain('DeskUI');
    expect(renderToString(tree)).toBe(first);
    expect(error).not.toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});

it('renders default layout geometry on the server with persistence enabled', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const markup = renderToString(
    <Splitter stateKey="server-layout">
      <Pane size={220}>Navigation</Pane>
      <Pane><Window title="Editor" stateKey="server-window" x={30} y={35} /></Pane>
    </Splitter>,
  );
  expect(markup).toContain('flex:0 0 220px');
  expect(markup).toContain('left:30px;top:35px');
  expect(error).not.toHaveBeenCalled();
});

it('renders on the server with shortcuts registered', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  function App() {
    useHotkeys([{ id: 'save', keys: 'Mod+S', handler() {} }]);
    return 'Ready';
  }
  expect(renderToString(<DeskUIProvider><App /></DeskUIProvider>)).toContain('Ready');
  expect(error).not.toHaveBeenCalled();
});
