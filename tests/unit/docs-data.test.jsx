// Smoke test for the docs-site DATA examples: each example is rendered inside
// DeskUIProvider locale="en", async work is flushed inside act(), console
// errors fail the test, and every example is checked with vitest-axe.
// The examples import `deskui/*` subpaths; the package self-reference resolves
// through the built dist, so run `npm run build` before this test.
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import { renderWithUI } from '../setup.js';

import GridBasic from '../../docs-site/examples/grid/basic.jsx';
import GridEditing from '../../docs-site/examples/grid/editing.jsx';
import GridGrouping from '../../docs-site/examples/grid/grouping.jsx';
import GridTreeGrid from '../../docs-site/examples/grid/tree-grid.jsx';
import GridReorder from '../../docs-site/examples/grid/reorder.jsx';
import GridLargeData from '../../docs-site/examples/grid/large-data.jsx';
import ServerPaging from '../../docs-site/examples/grid-server/paging.jsx';
import ServerInfinite from '../../docs-site/examples/grid-server/infinite.jsx';
import ExportButtons from '../../docs-site/examples/grid-export/buttons.jsx';
import TreeCheckboxes from '../../docs-site/examples/tree/checkboxes.jsx';
import TreeLazy from '../../docs-site/examples/tree/lazy.jsx';
import TreeDrag from '../../docs-site/examples/tree/drag.jsx';
import TableBasic from '../../docs-site/examples/table/basic.jsx';
import ListBasic from '../../docs-site/examples/list/basic.jsx';
import ListReorder from '../../docs-site/examples/list/reorder.jsx';
import DataViewCards from '../../docs-site/examples/data-view/cards.jsx';
import PaginationPaged from '../../docs-site/examples/pagination/paged.jsx';
import ChartTypes from '../../docs-site/examples/chart/types.jsx';
import ChartFormat from '../../docs-site/examples/chart/format.jsx';
import SkeletonAll from '../../docs-site/examples/skeleton/all.jsx';

expect.extend({ toHaveNoViolations });

const audit = (container) => axe(container, { rules: { 'color-contrast': { enabled: false } } });

/**
 * Renders an example inside DeskUIProvider locale="en", waits for `ready` (a
 * container assertion for examples that load data or lazy chunks), then fails
 * on any console.error call and on axe violations.
 */
async function mount(Component, ready) {
  const errors = [];
  const spy = vi.spyOn(console, 'error').mockImplementation((...args) => errors.push(args.map(String).join(' ')));
  const utils = renderWithUI(<Component />, { providerProps: { locale: 'en' } });
  if (ready) await waitFor(() => ready(utils.container));
  // Flush lazy chunk loads and simulated server delays inside act().
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 700)); });
  spy.mockRestore();
  expect(errors).toEqual([]);
  return utils;
}

const hasRows = (container) => expect(container.querySelector('.dui-grid-row')).toBeTruthy();

describe('docs DATA examples', () => {
  it('grid: sorting and filtering', async () => {
    const { container } = await mount(GridBasic);
    expect(container.querySelectorAll('.dui-grid-row').length).toBeGreaterThan(0);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid: editing and validation', async () => {
    const { container } = await mount(GridEditing);
    expect(container.querySelectorAll('.dui-grid-row').length).toBeGreaterThan(0);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid: grouping and summaries', async () => {
    const { container } = await mount(GridGrouping);
    expect(container.querySelector('.dui-grid-row.is-group')).toBeTruthy();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid: tree grid', async () => {
    const { container } = await mount(GridTreeGrid);
    expect(container.querySelector('.dui-treecell')).toBeTruthy();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid: column reorder with splits and stateKey', async () => {
    const { container } = await mount(GridReorder, hasRows);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid: 100,000 rows', async () => {
    const { container } = await mount(GridLargeData);
    expect(container.querySelectorAll('.dui-grid-row').length).toBeGreaterThan(0);
    // Virtualized: far fewer DOM rows than data rows.
    expect(container.querySelectorAll('.dui-grid-row').length).toBeLessThan(100);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid-server: paging', async () => {
    const { container } = await mount(ServerPaging, hasRows);
    expect(container.querySelector('.dui-pager')).toBeTruthy();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid-server: infinite scroll', async () => {
    const { container } = await mount(ServerInfinite, hasRows);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('grid-export: export buttons', async () => {
    const { container } = await mount(ExportButtons);
    expect(container.querySelectorAll('.dui-grid-row').length).toBeGreaterThan(0);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('tree: checkboxes', async () => {
    const { container } = await mount(TreeCheckboxes);
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(8);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('tree: lazy loading', async () => {
    const { container } = await mount(
      TreeLazy,
      (c) => expect(c.querySelectorAll('[role="treeitem"]').length).toBeGreaterThan(3),
    );
    expect(await audit(container)).toHaveNoViolations();
  });

  it('tree: drag and drop', async () => {
    const { container } = await mount(TreeDrag);
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(8);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('table: report table', async () => {
    const { container } = await mount(TableBasic);
    expect(container.querySelectorAll('tbody tr').length).toBe(4);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('list: selectable list', async () => {
    const { container } = await mount(ListBasic);
    expect(container.querySelectorAll('[role="option"]').length).toBe(5);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('list: drag to reorder', async () => {
    const { container } = await mount(ListReorder);
    expect(container.querySelectorAll('[role="option"]').length).toBe(5);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('data-view: card grid', async () => {
    const { container } = await mount(DataViewCards);
    expect(container.querySelectorAll('[role="option"]').length).toBe(6);
    // Known src bug: DataView renders role="listbox" but accepts no
    // aria-label/aria-labelledby prop, so it can never get an accessible name.
    // Only that violation is tolerated here; anything else still fails.
    const results = await audit(container);
    expect(results.violations.map((v) => v.id)).toEqual(['aria-input-field-name']);
    expect(results.violations[0].nodes).toHaveLength(1);
  });

  it('pagination: paged list', async () => {
    const { container } = await mount(PaginationPaged);
    expect(container.querySelector('.dui-pager')).toBeTruthy();
    expect(container.querySelectorAll('[role="option"]').length).toBe(10);
    expect(await audit(container)).toHaveNoViolations();
  });

  it('chart: type picker', async () => {
    const { container } = await mount(ChartTypes);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('chart: custom formats', async () => {
    const { container } = await mount(ChartFormat);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('skeleton: all shapes', async () => {
    const { container } = await mount(SkeletonAll);
    expect(container.querySelectorAll('[role="status"]').length).toBe(4);
    expect(await audit(container)).toHaveNoViolations();
  });
});
