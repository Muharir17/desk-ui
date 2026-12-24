import React, { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { DatePicker, DeskUIProvider, Dialog, Grid, MenuBar, ToolMenuButton, useContextMenu, useHotkeys } from '../../src/index.js';
import { renderWithUI } from '../setup.js';

const platform = Object.getOwnPropertyDescriptor(navigator, 'platform');
const setPlatform = (value) => Object.defineProperty(navigator, 'platform', { configurable: true, value });
afterEach(() => {
  if (platform) Object.defineProperty(navigator, 'platform', platform);
  else delete navigator.platform;
});

function Hotkeys({ bindings, children = null }) {
  useHotkeys(bindings);
  return children;
}
/** true bila perilaku bawaan browser dicegah. */
const press = (init, target = document.body) => !fireEvent.keyDown(target, init);

describe('useHotkeys', () => {
  it('runs the latest handler and stops after unmount', () => {
    const first = vi.fn();
    const second = vi.fn();
    const ui = (handler) => <StrictMode><Hotkeys bindings={[{ keys: 'Ctrl+S', handler }]} /></StrictMode>;
    const { rerender, unmount } = render(ui(first));
    rerender(ui(second));
    expect(press({ key: 's', ctrlKey: true })).toBe(true);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    unmount();
    expect(press({ key: 's', ctrlKey: true })).toBe(false);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('requires the exact modifiers and accepts several combinations and aliases', () => {
    const redo = vi.fn();
    const remove = vi.fn();
    render(<Hotkeys bindings={[
      { keys: ['Ctrl+Y', 'ctrl + shift + z'], handler: redo },
      { keys: 'Del', handler: remove },
    ]} />);
    press({ key: 'y', ctrlKey: true });
    press({ key: 'Z', ctrlKey: true, shiftKey: true });
    expect(redo).toHaveBeenCalledTimes(2);
    press({ key: 'z', ctrlKey: true });
    press({ key: 'y', ctrlKey: true, altKey: true });
    press({ key: 'y', ctrlKey: true, shiftKey: true });
    press({ key: 'y' });
    expect(redo).toHaveBeenCalledTimes(2);
    press({ key: 'Delete' });
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('resolves Mod for the current platform', () => {
    const save = vi.fn();
    render(<Hotkeys bindings={[{ keys: 'Mod+S', handler: save }]} />);
    setPlatform('Win32');
    press({ key: 's', metaKey: true });
    expect(save).not.toHaveBeenCalled();
    press({ key: 's', ctrlKey: true });
    expect(save).toHaveBeenCalledTimes(1);
    setPlatform('MacIntel');
    press({ key: 's', ctrlKey: true });
    expect(save).toHaveBeenCalledTimes(1);
    press({ key: 's', metaKey: true });
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('handles symbols, remapped characters, and AltGr across keyboard layouts', () => {
    const run = { n: vi.fn(), one: vi.fn(), help: vi.fn(), plus: vi.fn(), z: vi.fn(), q: vi.fn() };
    render(<Hotkeys bindings={[
      { keys: 'Alt+N', handler: run.n }, { keys: 'Shift+1', handler: run.one }, { keys: '?', handler: run.help },
      { keys: 'Ctrl+Plus', handler: run.plus }, { keys: 'Ctrl+Z', handler: run.z }, { keys: 'Ctrl+Alt+Q', handler: run.q },
    ]} />);
    setPlatform('MacIntel');
    press({ key: 'Dead', code: 'KeyN', altKey: true });
    expect(run.n).toHaveBeenCalledTimes(1);
    setPlatform('Win32');
    press({ key: '!', code: 'Digit1', shiftKey: true });
    expect(run.one).toHaveBeenCalledTimes(1);
    press({ key: '?', code: 'Slash', shiftKey: true });
    expect(run.help).toHaveBeenCalledTimes(1);
    press({ key: '+', code: 'Equal', ctrlKey: true, shiftKey: true });
    expect(run.plus).toHaveBeenCalledTimes(1);
    press({ key: 'я', code: 'KeyZ', ctrlKey: true }); // Kiril
    expect(run.z).toHaveBeenCalledTimes(1);
    press({ key: 'w', code: 'KeyZ', ctrlKey: true }); // AZERTY
    press({ key: ';', code: 'KeyZ', ctrlKey: true }); // Dvorak
    expect(run.z).toHaveBeenCalledTimes(1);
    press({ key: '@', code: 'KeyQ', ctrlKey: true, altKey: true, modifierAltGraph: true });
    expect(run.q).not.toHaveBeenCalled();
  });

  it('leaves typing and text editing to focused inputs', () => {
    setPlatform('Win32');
    const calls = [];
    const add = (keys, extra) => ({ keys, handler: () => calls.push(keys), ...extra });
    render(<Hotkeys bindings={[add('N'), add('Del'), add('Ctrl+Z'), add('Ctrl+S'), add('Alt+N'), add('F5'), add('Ctrl+Enter', { allowInInput: true }), add('Ctrl+K', { allowInInput: false })]}>
      <input aria-label="name" /><input type="checkbox" />
    </Hotkeys>);
    const input = screen.getByLabelText('name');
    expect(press({ key: 'n' }, input)).toBe(false);
    press({ key: 'Delete' }, input);
    expect(press({ key: 'z', ctrlKey: true }, input)).toBe(false);
    press({ key: 'k', ctrlKey: true }, input);
    expect(calls).toEqual([]);
    press({ key: 's', ctrlKey: true }, input);
    press({ key: 'n', altKey: true }, input);
    press({ key: 'F5' }, input);
    press({ key: 'Enter', ctrlKey: true }, input);
    expect(calls).toEqual(['Ctrl+S', 'Alt+N', 'F5', 'Ctrl+Enter']);
    press({ key: 'n' }, screen.getByRole('checkbox'));
    expect(calls).toHaveLength(5);
    setPlatform('MacIntel');
    press({ key: 'Dead', code: 'KeyN', altKey: true }, input);
    expect(calls).toHaveLength(5);
  });

  it('skips disabled bindings, handled events, composition, and held keys unless repeat is set', () => {
    const save = vi.fn();
    const undo = vi.fn();
    const off = vi.fn();
    render(<Hotkeys bindings={[
      { keys: 'Ctrl+S', handler: save }, { keys: 'Ctrl+Z', repeat: true, handler: undo }, { keys: 'F2', enabled: false, handler: off },
    ]}><button type="button" onKeyDown={(event) => event.preventDefault()}>Handled</button></Hotkeys>);
    expect(press({ key: 'F2' })).toBe(false);
    expect(off).not.toHaveBeenCalled();
    press({ key: 's', ctrlKey: true }, screen.getByRole('button'));
    press({ key: 's', ctrlKey: true, isComposing: true });
    expect(press({ key: 's', ctrlKey: true, repeat: true })).toBe(true);
    expect(save).not.toHaveBeenCalled();
    press({ key: 'z', ctrlKey: true, repeat: true });
    expect(undo).toHaveBeenCalledTimes(1);
    expect(() => fireEvent(document.body, new Event('keydown', { bubbles: true }))).not.toThrow();
  });

  it('lets the later component win and falls back when it is disabled', () => {
    const page = vi.fn();
    const panel = vi.fn();
    const ui = (enabled) => <>
      <Hotkeys bindings={[{ keys: 'F2', handler: page }]} />
      <Hotkeys bindings={[{ keys: 'F2', handler: panel, enabled }]} />
    </>;
    const { rerender } = render(ui(true));
    press({ key: 'F2' });
    expect([page.mock.calls.length, panel.mock.calls.length]).toEqual([0, 1]);
    rerender(ui(false));
    press({ key: 'F2' });
    expect([page.mock.calls.length, panel.mock.calls.length]).toEqual([1, 1]);
  });

  it('gives a child priority over a parent mounted in the same commit', () => {
    const parent = vi.fn();
    const child = vi.fn();
    render(<StrictMode><Hotkeys bindings={[{ keys: 'F2', handler: parent }]}>
      <Hotkeys bindings={[{ keys: 'F2', handler: child }]} />
    </Hotkeys></StrictMode>);
    press({ key: 'F2' });
    expect(parent).not.toHaveBeenCalled();
    expect(child).toHaveBeenCalledTimes(1);
  });

  it('keeps handlers aligned when bindings are added and removed', () => {
    const save = vi.fn();
    const help = vi.fn();
    const ui = (more) => <Hotkeys bindings={[...(more ? [{ keys: 'F1', handler: help }] : []), { keys: 'F2', handler: save }]} />;
    const { rerender } = render(ui(false));
    rerender(ui(true));
    press({ key: 'F2' });
    rerender(ui(false));
    press({ key: 'F2' });
    press({ key: 'F1' });
    expect(save).toHaveBeenCalledTimes(2);
    expect(help).not.toHaveBeenCalled();
  });

  it('limits shortcuts to the active modal and holds back browser commands', () => {
    const page = vi.fn();
    const outer = vi.fn();
    const inner = vi.fn();
    const ui = (depth) => <DeskUIProvider><Hotkeys bindings={[{ keys: ['Ctrl+S', 'F5', 'Ctrl+Z', 'Alt+N'], handler: page }]}>
      {depth > 0 && <Dialog title="Outer" onClose={() => {}}>
        <Hotkeys bindings={[{ keys: 'Ctrl+Enter', handler: outer }]} /><input aria-label="note" />
        {depth > 1 && <Dialog title="Inner" onClose={() => {}}><Hotkeys bindings={[{ keys: 'Ctrl+Enter', handler: inner }]} /></Dialog>}
      </Dialog>}
    </Hotkeys></DeskUIProvider>;
    const { rerender } = render(ui(2));
    expect(press({ key: 's', ctrlKey: true })).toBe(true);
    expect(press({ key: 'F5' })).toBe(true);
    expect(press({ key: 'n', altKey: true })).toBe(false);
    press({ key: 'Enter', ctrlKey: true });
    expect([outer.mock.calls.length, inner.mock.calls.length]).toEqual([0, 1]);
    rerender(ui(1));
    press({ key: 'Enter', ctrlKey: true });
    expect([outer.mock.calls.length, inner.mock.calls.length]).toEqual([1, 1]);
    expect(press({ key: 'z', ctrlKey: true }, screen.getByLabelText('note'))).toBe(false);
    expect(page).not.toHaveBeenCalled();
    rerender(ui(0));
    press({ key: 's', ctrlKey: true });
    expect(page).toHaveBeenCalledTimes(1);
  });

  it('lets popups and dialogs handle Escape first', async () => {
    const user = userEvent.setup();
    const clear = vi.fn();
    const close = vi.fn();
    const ui = (dialog) => <DeskUIProvider><Hotkeys bindings={[{ keys: 'Esc', handler: clear }]}>
      {dialog ? <Dialog title="Edit" onClose={close}><Hotkeys bindings={[{ keys: 'Esc', handler: clear }]} /></Dialog>
        : <DatePicker aria-label="date" />}
    </Hotkeys></DeskUIProvider>;
    const { container, rerender } = render(ui(false));
    await user.click(container.querySelector('.dui-combo button, .dui-combo-btn, button'));
    expect(container.querySelector('.dui-popup')).toBeInTheDocument();
    press({ key: 'Escape' });
    expect(container.querySelector('.dui-popup')).not.toBeInTheDocument();
    expect(clear).not.toHaveBeenCalled();
    press({ key: 'Escape' });
    expect(clear).toHaveBeenCalledTimes(1);
    rerender(ui(true));
    press({ key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it('leaves unmodified keys to native controls and open menus', async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    renderWithUI(<Hotkeys bindings={[{ keys: ['Enter', 'Space', 'Left', 'Del', 'F2', 'Ctrl+Enter'], handler: run }]}>
      <button type="button">Go</button><a href="#x">Link</a><input type="checkbox" /><input type="range" />
      <MenuBar items={[{ text: 'File', items: [{ id: 'a', text: 'A' }] }]} />
    </Hotkeys>);
    const go = screen.getByRole('button', { name: 'Go' });
    expect(press({ key: 'Enter' }, go)).toBe(false);
    expect(press({ key: 'Enter' }, screen.getByRole('link'))).toBe(false);
    expect(press({ key: ' ' }, screen.getByRole('checkbox'))).toBe(false);
    expect(press({ key: 'ArrowLeft' }, screen.getByRole('slider'))).toBe(false);
    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    const item = await screen.findByRole('menuitem', { name: 'A' });
    press({ key: 'Delete' }, item);
    expect(run).not.toHaveBeenCalled();
    press({ key: 'F2' }, item);
    press({ key: 'Enter', ctrlKey: true }, go);
    press({ key: 'ArrowLeft' }, go);
    press({ key: 'Enter' });
    expect(run).toHaveBeenCalledTimes(4);
  });

  it('matches punctuation changed by Option or Shift', () => {
    const run = vi.fn();
    render(<Hotkeys bindings={[{ keys: ['Alt+/', 'Shift+/', 'Ctrl+Shift+.', 'Ctrl+/'], handler: run }]} />);
    setPlatform('MacIntel');
    press({ key: '÷', code: 'Slash', altKey: true });
    press({ key: '?', code: 'Slash', shiftKey: true });
    press({ key: '>', code: 'Period', ctrlKey: true, shiftKey: true });
    expect(run).toHaveBeenCalledTimes(3);
    press({ key: '-', code: 'Slash', ctrlKey: true }); // Jerman
    expect(run).toHaveBeenCalledTimes(3);
  });

  it('yields to Grid shortcuts while the grid has focus', () => {
    const page = vi.fn();
    const select = vi.fn();
    const { container } = renderWithUI(<Hotkeys bindings={[{ keys: 'Ctrl+A', handler: page }]}>
      <Grid columns={[{ id: 'name', header: 'Name' }]} data={[{ id: 1, name: 'A' }]} selection="multi" onSelectionChange={select} />
    </Hotkeys>);
    press({ key: 'a', ctrlKey: true }, container.querySelector('.dui-grid-body'));
    expect(select).toHaveBeenCalled();
    expect(page).not.toHaveBeenCalled();
    press({ key: 'a', ctrlKey: true });
    expect(page).toHaveBeenCalledTimes(1);
  });

  it.each(['', 'Ctrl+', 'Ctrl', 'Foo+S'])('rejects invalid keys %j', (keys) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Hotkeys bindings={[{ keys, handler() {} }]} />)).toThrow(/Invalid hotkey/);
  });
});

describe('menu shortcuts', () => {
  const items = [{ text: 'File', items: [
    { id: 'save', text: 'Save' },
    { id: 'print', text: 'Print', hotkey: 'Custom' },
    { id: 'hidden', text: 'Hidden', hotkey: null },
    { id: 'more', text: 'More', items: [{ id: 'redo', text: 'Redo' }] },
  ] }];
  const bindings = (save = 'Mod+S') => [
    { id: 'save', keys: save }, { id: 'print', keys: 'F1' }, { id: 'hidden', keys: 'F2' }, { id: 'redo', keys: ['Mod+Y', 'Mod+Shift+Z'] },
  ].map((binding) => ({ ...binding, handler() {} }));

  it('shows registered shortcuts by item id, including submenus and updates', async () => {
    setPlatform('Win32');
    const user = userEvent.setup();
    const ui = (save) => <Hotkeys bindings={bindings(save)}><MenuBar items={items} /></Hotkeys>;
    const { container, rerender } = renderWithUI(ui());
    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    const save = await screen.findByRole('menuitem', { name: 'Save' });
    expect(save).toHaveTextContent('SaveCtrl+S');
    expect(save).toHaveAttribute('aria-keyshortcuts', 'Control+S');
    expect(screen.getByText('Custom')).toBeInTheDocument();
    expect(screen.queryByText('F1')).not.toBeInTheDocument();
    expect(screen.queryByText('F2')).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'More' }));
    const redo = await screen.findByRole('menuitem', { name: 'Redo' });
    expect(redo).toHaveTextContent('Ctrl+Y');
    expect(redo).toHaveAttribute('aria-keyshortcuts', 'Control+Y Control+Shift+Z');
    expect((await axe(container)).violations).toEqual([]);
    rerender(<DeskUIProvider>{ui('Ctrl+Alt+Del')}</DeskUIProvider>);
    expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveTextContent('Ctrl+Alt+Del');
  });

  it('uses macOS symbols in toolbar menus', async () => {
    setPlatform('MacIntel');
    const user = userEvent.setup();
    renderWithUI(<Hotkeys bindings={[
      { id: 'a', keys: 'Mod+Shift+Up', handler() {} }, { id: 'b', keys: 'Ctrl+Alt+Plus', handler() {} },
    ]}><ToolMenuButton text="Tools" items={[{ id: 'a', text: 'Raise' }, { id: 'b', text: 'Zoom' }]} /></Hotkeys>);
    await user.click(screen.getByRole('button', { name: 'Tools' }));
    const raise = await screen.findByRole('menuitem', { name: 'Raise' });
    expect(raise).toHaveTextContent('⇧⌘↑');
    expect(raise).toHaveAttribute('aria-keyshortcuts', 'Shift+Meta+ArrowUp');
    const zoom = screen.getByRole('menuitem', { name: 'Zoom' });
    expect(zoom).toHaveTextContent('⌃⌥+');
    expect(zoom).toHaveAttribute('aria-keyshortcuts', 'Control+Alt+Plus');
  });

  it('shows shortcuts in context menus', async () => {
    setPlatform('Win32');
    function Row() {
      const menu = useContextMenu();
      useHotkeys([{ id: 'del', keys: 'Del', handler() {} }]);
      return <div onContextMenu={(event) => menu(event, [{ id: 'del', text: 'Remove' }])}>Row</div>;
    }
    renderWithUI(<Row />);
    fireEvent.contextMenu(screen.getByText('Row'));
    expect(await screen.findByRole('menuitem', { name: 'Remove' })).toHaveTextContent('RemoveDel');
  });

  it('labels the binding that runs and hides page shortcuts inside a dialog', async () => {
    setPlatform('Win32');
    const user = userEvent.setup();
    const handler = () => {};
    const tools = <ToolMenuButton text="Tools" items={[{ id: 'a', text: 'Act' }, { id: 'b', text: 'Page' }]} />;
    const ui = (dialog) => <DeskUIProvider><Hotkeys bindings={[
      { id: 'a', keys: 'F2', enabled: false, handler }, { id: 'a', keys: 'F3', handler }, { id: 'a', keys: 'F4', handler }, { id: 'b', keys: 'F6', handler },
    ]}>
      {dialog ? <Dialog title="Edit"><Hotkeys bindings={[{ id: 'a', keys: 'F8', handler }]}>{tools}</Hotkeys></Dialog> : tools}
    </Hotkeys></DeskUIProvider>;
    const { rerender } = render(ui(false));
    await user.click(screen.getByRole('button', { name: 'Tools' }));
    expect(await screen.findByRole('menuitem', { name: 'Act' })).toHaveTextContent('ActF3');
    await user.keyboard('{Escape}');
    rerender(ui(true));
    await user.click(screen.getByRole('button', { name: 'Tools' }));
    expect(await screen.findByRole('menuitem', { name: 'Act' })).toHaveTextContent('ActF8');
    expect(screen.getByRole('menuitem', { name: 'Page' })).not.toHaveTextContent('F6');
  });
});
