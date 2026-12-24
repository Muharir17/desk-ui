import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Grid } from '../../src/Grid.jsx';
import { DeskUIProvider } from '../../src/Provider.jsx';

const columns = [
  { id: 'name', header: 'Name', filter: 'text' },
  { id: 'category', header: 'Category', filter: 'select', filterOptions: ['Zulu', 'Alpha', 'Other'] },
];
const row = (id, name, category = 'Zulu') => ({ id, name, category });

function TestGrid({ gridRef, ...props }) {
  return <DeskUIProvider locale="en"><Grid ref={gridRef} columns={columns} pageSize={2} {...props} /></DeskUIProvider>;
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

describe('server Grid', () => {
  it('requests zero-based pages, resets on query changes, and keeps server ordering and rows', async () => {
    const first = [row(1, 'Zena'), row(2, 'Ari', 'Alpha')];
    const onRequest = vi.fn(({ page }) => ({
      rows: page === 0 ? first : [row(3, 'Bela')],
      total: 3,
    }));
    const { container, rerender } = render(<TestGrid onRequest={onRequest} rowNumbers />);
    await screen.findByText('Zena');
    expect(onRequest).toHaveBeenLastCalledWith({
      page: 0, pageSize: 2, sort: null, filter: {}, group: null,
    }, expect.any(AbortSignal));

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    const bela = await screen.findByText('Bela');
    expect(screen.queryByText('Zena')).toBeNull();
    expect(within(bela.closest('.dui-grid-row')).getByText('3')).toBeVisible();
    expect(onRequest.mock.lastCall[0].page).toBe(1);

    fireEvent.click(screen.getByText('Name'));
    await screen.findByText('Zena');
    expect(onRequest.mock.lastCall[0]).toMatchObject({ page: 0, sort: { id: 'name', dir: 'asc' } });
    const firstCells = [...container.querySelectorAll('.dui-grid-body .dui-grid-row .dui-grid-cell:nth-child(2)')];
    expect(firstCells.map((cell) => cell.textContent)).toEqual(['Zena', 'Ari']);

    fireEvent.change(screen.getByRole('textbox', { name: 'Filter Name' }), { target: { value: 'alias' } });
    await waitFor(() => expect(onRequest.mock.lastCall[0].filter).toEqual({ name: 'alias' }));
    expect(await screen.findByText('Zena')).toBeVisible();
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter Category' }), { target: { value: 'Other' } });
    await waitFor(() => expect(onRequest.mock.lastCall[0].filter).toEqual({ name: 'alias', category: 'Other' }));

    rerender(<TestGrid onRequest={onRequest} rowNumbers groupBy="category" />);
    await waitFor(() => expect(onRequest.mock.lastCall[0].group).toBe('category'));
    await screen.findByText('Zena');
    expect([...container.querySelectorAll('.dui-grid-glabel b')].map((label) => label.textContent)).toEqual(['Zulu', 'Alpha']);
  });

  it('cancels superseded work, ignores late replies, and reloads when requestKey changes', async () => {
    const older = deferred();
    const newer = deferred();
    const onRequest = vi.fn()
      .mockReturnValueOnce(older.promise)
      .mockReturnValueOnce(newer.promise)
      .mockReturnValue({ rows: [row(3, 'Refreshed')], total: 1 });
    const { rerender, unmount } = render(
      <React.StrictMode><TestGrid onRequest={onRequest} requestKey={0} /></React.StrictMode>,
    );
    const input = await screen.findByRole('textbox', { name: 'Filter Name' });
    await waitFor(() => expect(onRequest).toHaveBeenCalledTimes(1));
    fireEvent.change(input, { target: { value: 'new' } });
    await waitFor(() => expect(onRequest).toHaveBeenCalledTimes(2));
    expect(onRequest.mock.calls[0][1].aborted).toBe(true);

    newer.resolve({ rows: [row(2, 'Current')], total: 1 });
    expect(await screen.findByText('Current')).toBeVisible();
    await act(async () => older.resolve({ rows: [row(1, 'Outdated')], total: 1 }));
    expect(screen.queryByText('Outdated')).toBeNull();

    const latest = vi.fn((...args) => onRequest(...args));
    rerender(<React.StrictMode><TestGrid onRequest={latest} requestKey={0} /></React.StrictMode>);
    expect(latest).not.toHaveBeenCalled();
    rerender(<React.StrictMode><TestGrid onRequest={latest} requestKey={1} /></React.StrictMode>);
    expect(await screen.findByText('Refreshed')).toBeVisible();
    expect(latest.mock.lastCall[0]).toMatchObject({ page: 0, filter: { name: 'new' } });
    const signal = latest.mock.lastCall[1];
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('appends near the bottom, retries a failed page without losing rows, and stops at the total', async () => {
    const append = deferred();
    const onRequest = vi.fn()
      .mockReturnValueOnce({ rows: [row(1, 'First'), row(2, 'Second')], total: 3 })
      .mockReturnValueOnce(append.promise)
      .mockReturnValueOnce({ rows: [row(3, 'Third')], total: 3 })
      .mockReturnValueOnce({ rows: [row(4, 'New result')], total: 1 });
    const { container } = render(<TestGrid onRequest={onRequest} loadMode="infinite" />);
    await screen.findByText('First');
    const body = container.querySelector('.dui-grid-body');
    Object.defineProperties(body, { clientHeight: { value: 30 }, scrollHeight: { value: 200 } });
    fireEvent.scroll(body);
    expect(onRequest).toHaveBeenCalledTimes(1);

    body.scrollTop = 160;
    fireEvent.scroll(body);
    fireEvent.scroll(body);
    await waitFor(() => expect(onRequest).toHaveBeenCalledTimes(2));
    expect(onRequest.mock.lastCall[0].page).toBe(1);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    body.scrollTop = 0;
    fireEvent.scroll(body);
    append.reject(new Error('offline'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load data.');
    expect(screen.getByText('First')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Third')).toBeVisible();
    expect(onRequest.mock.lastCall[0].page).toBe(1);
    expect(screen.getAllByText('First')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
    fireEvent.scroll(body);
    expect(onRequest).toHaveBeenCalledTimes(3);

    fireEvent.change(screen.getByRole('textbox', { name: 'Filter Name' }), { target: { value: 'New' } });
    expect(await screen.findByText('New result')).toBeVisible();
    expect(onRequest.mock.lastCall[0]).toMatchObject({ page: 0, filter: { name: 'New' } });
    expect(screen.queryByText('First')).toBeNull();
    expect(screen.queryByText('Third')).toBeNull();
  });

  it('returns to the last available page when results shrink', async () => {
    const onRequest = vi.fn()
      .mockReturnValueOnce({ rows: [row(1, 'Original')], total: 6 })
      .mockReturnValueOnce({ rows: [], total: 1 })
      .mockReturnValueOnce({ rows: [row(1, 'Remaining')], total: 1 });
    render(<TestGrid onRequest={onRequest} />);
    await screen.findByText('Original');
    fireEvent.click(screen.getByRole('button', { name: 'Last page' }));
    expect(await screen.findByText('Remaining')).toBeVisible();
    expect(onRequest.mock.calls.map(([query]) => query.page)).toEqual([0, 2, 0]);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('exposes loaded server rows through the ref and sends ref filters to the API', async () => {
    const ref = React.createRef();
    const onRequest = vi.fn()
      .mockReturnValueOnce({ rows: [row(1, 'Current page')], total: 3 })
      .mockReturnValueOnce({ rows: [row(2, 'Filtered page')], total: 1 });
    render(<TestGrid gridRef={ref} onRequest={onRequest} defaultSelected={[3]} />);
    await screen.findByText('Current page');
    expect(ref.current.getSelected()).toEqual([3]);
    expect(ref.current.scrollToRow(3)).toBe(false);
    expect(ref.current.exportCSV()).toBe('Name;Category\nCurrent page;Zulu');

    act(() => expect(ref.current.setFilter('name', 'query')).toBe(true));
    await screen.findByText('Filtered page');
    expect(onRequest.mock.lastCall[0]).toMatchObject({ page: 0, filter: { name: 'query' } });
    expect(ref.current.exportCSV()).toBe('Name;Category\nFiltered page;Zulu');
  });

  it('validates an edited server row before handing the update to the application', async () => {
    const current = row(7, 'Current booking');
    const onRequest = vi.fn(() => ({ rows: [current], total: 1 }));
    const onCellEdit = vi.fn();
    const columns = [{
      id: 'name', header: 'Name', editable: true,
      validate: (name) => name.trim() ? undefined : 'Enter a booking name.',
    }];
    render(<TestGrid columns={columns} onRequest={onRequest} onCellEdit={onCellEdit} />);
    const cell = (await screen.findByText(current.name)).closest('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const input = await within(cell).findByRole('textbox');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(within(cell).getByRole('alert')).toHaveTextContent('Enter a booking name.');
    expect(onCellEdit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'New booking' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(7, 'name', 'New booking', current);
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});
