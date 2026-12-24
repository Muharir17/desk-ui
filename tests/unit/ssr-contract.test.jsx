// @vitest-environment node
import React from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import {
  Chart, CurrencyInput, DeskUIProvider, Grid, List, MaskedInput, Pane, RadioGroup, Splitter, Window, useHotkeys,
} from '../../src/index.js';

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

it('renders MaskedInput and CurrencyInput deterministically on the server with raw hidden values', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const tree = (
    <DeskUIProvider locale="id">
      <MaskedInput mask="nik" name="nik" defaultValue="1111222233334444" />
      <MaskedInput mask="phone" name="phone" value="+62 812-3456-7890" onChange={() => {}} />
      <CurrencyInput name="amount" value={1234567.89} decimals={2} onChange={() => {}} />
    </DeskUIProvider>
  );
  try {
    const html = renderToString(tree);
    expect(html).toContain('value="1111 2222 3333 4444"');
    expect(html).toContain('name="nik" value="1111222233334444"');
    expect(html).toContain('value="0812-3456-7890"');
    expect(html).toContain('name="phone" value="081234567890"');
    expect(html).toContain('value="1.234.567,89"');
    expect(html).toContain('name="amount" value="1234567.89"');
    expect(renderToString(tree)).toBe(html);
    expect(error).not.toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});
