// @vitest-environment node
import React from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { Chart, DeskUIProvider, Grid, List, RadioGroup } from '../../src/index.js';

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
