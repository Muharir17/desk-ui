import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Splitter, Pane } from '../../src/Layout.jsx';
import { Desktop, Window } from '../../src/Window.jsx';
import { Grid } from '../../src/Grid.jsx';
import { renderWithUI } from '../setup.js';

const storageKey = (component, key) => `deskui:layout:v1:${component}:${key}`;
const divider = (container) => container.querySelector('.dui-divider');
const paneOf = (text) => screen.getByText(text).closest('.dui-pane');
const headerOf = (text) => screen.getByText(text, { selector: '.dui-grid-htext' }).closest('.dui-grid-hcell');

function drag(element, dx, dy = 0) {
  fireEvent(element, new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
  fireEvent(window, new MouseEvent('pointermove', { clientX: dx, clientY: dy }));
  fireEvent(window, new MouseEvent('pointerup'));
}

beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

describe('layout persistence', () => {
  it('restores keyed Splitter panes after reordering and gives new panes their defaults', () => {
    const split = (children) => <Splitter stateKey="project">{children}</Splitter>;
    const left = <Pane key="left" size={200} collapsible><span>Left</span></Pane>;
    const right = <Pane key="right"><span>Right</span></Pane>;
    const first = render(split([left, right]));
    drag(divider(first.container), 130);
    expect(paneOf('Left').style.flexBasis).toBe('250px');
    expect(localStorage.getItem(storageKey('splitter', 'project'))).toBeNull();
    fireEvent(window, new Event('pagehide'));
    expect(localStorage.getItem(storageKey('splitter', 'project'))).toContain('"size":250');
    fireEvent.doubleClick(divider(first.container));
    first.unmount();

    const second = render(split([right, left, <Pane key="new" size={145}><span>New pane</span></Pane>]));
    expect(paneOf('Left').style.display).toBe('none');
    expect(paneOf('New pane').style.flexBasis).toBe('145px');
    fireEvent.doubleClick(divider(second.container));
    expect(paneOf('Left').style.flexBasis).toBe('250px');
  });

  it('flushes the current layout when switching keys and preserves the mounted pane contents', () => {
    const ui = (stateKey) => <Splitter stateKey={stateKey}><Pane size={200}><span>Left</span></Pane><Pane /></Splitter>;
    const { container, rerender } = render(ui('primary'));
    const child = screen.getByText('Left');
    drag(divider(container), 180);
    rerender(ui('secondary'));
    expect(paneOf('Left').style.flexBasis).toBe('200px');
    expect(screen.getByText('Left')).toBe(child);
    expect(localStorage.getItem(storageKey('splitter', 'secondary'))).toBeNull();

    rerender(ui('primary'));
    expect(paneOf('Left').style.flexBasis).toBe('300px');
  });

  it('restores a Window position and size and keeps the title within the workspace', () => {
    const ui = <Desktop><Window title="Editor" stateKey="editor" /></Desktop>;
    const first = render(ui);
    const dialog = screen.getByRole('dialog', { name: 'Editor' });
    drag(dialog.querySelector('.dui-win-title'), 390, 210);
    drag(dialog.querySelector('.dui-rz-se'), 50, 20);
    fireEvent.click(dialog.querySelector('.dui-win-btn.is-max'));
    first.unmount();

    const currentWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth').get;
    const currentHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight').get;
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function () {
      return this.classList.contains('dui-desktop') ? 280 : currentWidth.call(this);
    });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function () {
      return this.classList.contains('dui-desktop') ? 180 : currentHeight.call(this);
    });
    render(ui);
    expect(screen.getByRole('dialog', { name: 'Editor' })).toHaveStyle({
      left: '220px', top: '150px', width: '470px', height: '320px',
    });
  });

  it('handles malformed records and unavailable storage without blocking layout changes', () => {
    const key = storageKey('window', 'recover');
    localStorage.setItem(key, '{bad JSON');
    const { unmount } = render(<Window title="Recover" stateKey="recover" />);
    expect(screen.getByRole('dialog')).toHaveStyle({ left: '60px', top: '40px' });
    unmount();
    expect(localStorage.getItem(key)).toBe('{bad JSON');

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Unavailable'); });
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Unavailable'); });
    const second = render(<Window title="Recover" stateKey="recover" />);
    const dialog = screen.getByRole('dialog');
    drag(dialog.querySelector('.dui-win-title'), 75, 50);
    expect(dialog).toHaveStyle({ left: '135px', top: '90px' });
    second.unmount();
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('restores Grid widths and visibility by column ID in local and server mode', async () => {
    const user = userEvent.setup();
    const firstColumn = { id: 'first', header: 'First column' };
    const secondColumn = { id: 'second', header: 'Second column' };
    const columns = [firstColumn, secondColumn];
    const first = renderWithUI(<Grid stateKey="inventory" columns={columns} data={[]} />);
    await screen.findByText('First column');
    drag(headerOf('First column').querySelector('.dui-grid-resizer'), 70);
    expect(headerOf('First column').style.width).toBe('190px');
    fireEvent.contextMenu(headerOf('First column'));
    const menu = await screen.findByRole('menu');
    await user.click(within(menu).getByText('Kolom'));
    await user.click(await screen.findByText('Second column', { selector: '.dui-menu-text' }));
    first.unmount();

    const changed = [secondColumn, { id: 'new', header: 'New column', width: 88 }, firstColumn];
    const second = renderWithUI(<Grid stateKey="inventory" columns={changed} data={[]} />);
    await screen.findByText('First column');
    expect(headerOf('First column').style.width).toBe('190px');
    expect(headerOf('New column').style.width).toBe('88px');
    expect(screen.queryByText('Second column')).toBeNull();
    second.unmount();

    const onRequest = vi.fn(() => ({ rows: [{ id: 1, first: 'Loaded row' }], total: 1 }));
    renderWithUI(<Grid stateKey="inventory" columns={changed} onRequest={onRequest} />);
    expect(await screen.findByText('Loaded row')).toBeVisible();
    expect(headerOf('First column').style.width).toBe('190px');
    expect(screen.queryByText('Second column')).toBeNull();
    expect(onRequest).toHaveBeenCalledTimes(1);
  });
});
