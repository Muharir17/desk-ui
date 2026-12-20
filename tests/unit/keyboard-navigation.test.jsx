import React, { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ToolMenuButton } from '../../src/Button.jsx';
import { MenuBar } from '../../src/Menu.jsx';
import { Tabs } from '../../src/Layout.jsx';
import { Ribbon } from '../../src/Ribbon.jsx';
import { renderWithUI } from '../setup.js';

const menu = [
  {
    id: 'file', text: 'File', items: [
      { id: 'new', text: 'New', hotkey: 'Ctrl+N' },
      '-',
      { id: 'import', text: 'Import', items: [
        { id: 'csv', text: 'CSV' },
        { id: 'excel', text: 'Excel' },
      ] },
      { id: 'exit', text: 'Exit', disabled: true },
    ],
  },
  { id: 'edit', text: 'Edit', items: [{ id: 'undo', text: 'Undo' }] },
  { id: 'help', text: 'Help' },
];

describe('MenuBar and MenuList keyboard navigation', () => {
  it('provides one tab stop and navigates by arrows, boundaries, and first letters', async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    renderWithUI(<MenuBar items={menu} onSelect={select} />);
    const file = screen.getByRole('menuitem', { name: 'File' });
    const edit = screen.getByRole('menuitem', { name: 'Edit' });
    const help = screen.getByRole('menuitem', { name: 'Help' });

    await user.tab();
    expect(file).toHaveFocus();
    expect(edit).toHaveAttribute('tabindex', '-1');
    await user.keyboard('{ArrowLeft}');
    expect(help).toHaveFocus();
    await user.keyboard('{Home}e');
    expect(edit).toHaveFocus();
    await user.keyboard('{End} ');
    expect(select).toHaveBeenCalledWith('help', expect.objectContaining({ id: 'help' }));
    expect(help).toHaveAttribute('tabindex', '0');
  });

  it('moves through items and nested menus, leaving disabled items inert', async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    renderWithUI(<MenuBar items={menu} onSelect={select} />);
    const file = screen.getByRole('menuitem', { name: 'File' });
    await user.tab();
    await user.keyboard('{ArrowUp}');
    const exit = await screen.findByRole('menuitem', { name: 'Exit' });
    expect(exit).toHaveFocus();
    await user.keyboard('{Enter}{Home}');
    expect(select).not.toHaveBeenCalled();
    expect(screen.getByRole('menuitem', { name: /^New/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowRight}e');
    expect(screen.getByRole('menuitem', { name: 'Excel' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    const parent = screen.getByRole('menuitem', { name: 'Import' });
    expect(parent).toHaveFocus();
    expect(parent).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{Enter}{End}{Escape}');
    expect(parent).toHaveFocus();
    await user.keyboard('{ArrowRight}{End}{Enter}');
    expect(select).toHaveBeenCalledWith('excel', expect.objectContaining({ id: 'excel' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(file).toHaveFocus();
  });

  it('switches top-level menus from a popup and lets Tab continue after the bar', async () => {
    const user = userEvent.setup();
    renderWithUI(<><button>Before bar</button><MenuBar items={menu} /><button>After bar</button></>);
    await user.tab();
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowRight}');
    expect(await screen.findByRole('menuitem', { name: 'Undo' })).toHaveFocus();
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(screen.getByRole('button', { name: 'After bar' })).toHaveFocus();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.tab({ shift: true });
    await user.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menuitem', { name: 'Undo' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Before bar' })).toHaveFocus();
  });

  it('opens a toolbar menu at its last item with Arrow Up and restores the trigger on Escape', async () => {
    const user = userEvent.setup();
    renderWithUI(<ToolMenuButton text="Commands" items={menu[0].items} />);
    const trigger = screen.getByRole('button', { name: 'Commands' });
    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(await screen.findByRole('menuitem', { name: 'Exit' })).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});

const pages = [
  { id: 'overview', text: 'Overview', content: 'Overview details' },
  { id: 'billing', text: 'Billing', content: 'Billing details', closable: true },
  { id: 'reports', text: 'Reports', content: 'Report details' },
];

describe('Tabs keyboard navigation', () => {
  it('moves focus without mounting a lazy panel, then activates through Space or Enter', async () => {
    const user = userEvent.setup();
    renderWithUI(<Tabs items={pages} />);
    const overview = screen.getByRole('tab', { name: 'Overview' });
    const reports = screen.getByRole('tab', { name: 'Reports' });
    await user.tab();
    expect(overview).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(reports).toHaveFocus();
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('Report details')).not.toBeInTheDocument();
    await user.keyboard('{Home}b ');
    const billing = screen.getByRole('tab', { name: /^Billing/ });
    const panel = screen.getByRole('tabpanel', { name: /^Billing/ });
    expect(billing).toHaveFocus();
    expect(billing).toHaveAttribute('aria-selected', 'true');
    expect(panel.id).toBe(billing.getAttribute('aria-controls'));
    await user.keyboard('{End}{Enter}');
    expect(screen.getByRole('tabpanel', { name: 'Reports' })).toHaveTextContent('Report details');
  });

  it('focuses the next tab when deleting a closable tab', async () => {
    const user = userEvent.setup();
    function ClosableTabs() {
      const [items, setItems] = useState(pages);
      return <Tabs items={items} onClose={(id) => setItems(items.filter((item) => item.id !== id))} />;
    }
    renderWithUI(<ClosableTabs />);
    await user.tab();
    await user.keyboard('{ArrowRight}{Delete}');
    expect(screen.queryByRole('tab', { name: /^Billing/ })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Reports' })).toHaveFocus();
  });
});

describe('Ribbon keyboard navigation', () => {
  const commands = [
    { id: 'home', text: 'Home', groups: [{ items: [
      { id: 'save', text: 'Save' },
      { id: 'delete', text: 'Delete', disabled: true },
      { id: 'export', text: 'Export', items: [{ id: 'csv', text: 'CSV' }, { id: 'pdf', text: 'PDF' }] },
      { type: 'custom', render: () => <input aria-label="Search" /> },
    ] }] },
    { id: 'review', text: 'Review', groups: [{ items: [{ id: 'inspect', text: 'Inspect' }] }] },
  ];

  it('navigates tabs and commands, opens command menus, and preserves custom input keys', async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    renderWithUI(<Ribbon tabs={commands} collapsible={false} onClick={select} />);
    await user.tab();
    await user.keyboard('r{Enter}');
    expect(screen.getByRole('tabpanel', { name: 'Review' })).toBeVisible();
    await user.keyboard('{Home} ');
    await user.tab();
    const save = screen.getByRole('button', { name: 'Save' });
    const exportButton = screen.getByRole('button', { name: 'Export' });
    expect(save).toHaveFocus();
    await user.keyboard('{End}{Home}e{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'PDF' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(select).toHaveBeenCalledWith('pdf', expect.objectContaining({ id: 'pdf' }));
    expect(exportButton).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowRight}');
    expect(exportButton).toHaveFocus();
    await user.tab();
    const search = screen.getByRole('textbox', { name: 'Search' });
    expect(search).toHaveFocus();
    await user.keyboard('value{Home}{ArrowRight}');
    expect(search).toHaveFocus();
    expect(search).toHaveValue('value');
  });
});
