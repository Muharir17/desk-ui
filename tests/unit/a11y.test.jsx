// Uji aksesibilitas awal (N-04) untuk perilaku yang disentuh 0.3.
// color-contrast dimatikan: CSS tema tidak dimuat di jsdom sehingga
// perbandingan kontras tidak bisa dihitung — cakupan kontras adalah
// pekerjaan uji visual/token di rilis berikutnya.
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import React from 'react';
import { Button, Progress, Toolbar, ToolButton } from '../../src/Button.jsx';
import { Form, Field, Input, Checkbox } from '../../src/Form.jsx';
import { Pagination } from '../../src/Pagination.jsx';
import { Table } from '../../src/Table.jsx';
import { List } from '../../src/List.jsx';
import { MenuBar } from '../../src/Menu.jsx';
import { Tabs } from '../../src/Layout.jsx';
import { Ribbon } from '../../src/Ribbon.jsx';

import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';

expect.extend({ toHaveNoViolations });

const audit = (container) => axe(container, { rules: { 'color-contrast': { enabled: false } } });
const run = (ui) => audit(renderWithUI(ui).container);

describe('a11y: pelanggaran axe serius/kritis', () => {
  it('Button dan Toolbar', async () => {
    const r = await run(
      <Toolbar>
        <ToolButton text="Tebal" />
        <Button>Simpan</Button>
      </Toolbar>,
    );
    expect(r).toHaveNoViolations();
  });

  it('Progress memiliki nama aksesibel bawaan', async () => {
    const r = await run(<Progress value={40} />);
    expect(r).toHaveNoViolations();
  });

  it('Form dengan label Field + kontrol', async () => {
    const r = await run(
      <Form>
        <Field label="Nama" htmlFor="nm" required><Input id="nm" /></Field>
        <Field label="Setuju" htmlFor="ok"><Checkbox id="ok" /></Field>
      </Form>,
    );
    expect(r).toHaveNoViolations();
  });

  it('connects submitted validation errors to their controls', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(
      <Form>
        <Field label="Guest" validate={(values) => {
          if (!values.get('guest')) return 'Enter the guest name.';
        }}>
          {(control) => <Input {...control} name="guest" />}
        </Field>
        <Button type="submit">Save</Button>
      </Form>,
    );
    await user.tab();
    await user.keyboard('{Enter}');
    const input = screen.getByRole('textbox', { name: 'Guest' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter the guest name.');
    expect(await audit(container)).toHaveNoViolations();
  });

  it('Pagination', async () => {
    const r = await run(<Pagination total={100} pageSize={10} />);
    expect(r).toHaveNoViolations();
  });

  it('Table dengan caption', async () => {
    const r = await run(
      <Table caption="Ringkasan" columns={[{ id: 'a', header: 'A' }]} data={[{ a: 1 }]} />,
    );
    expect(r).toHaveNoViolations();
  });

  it('List memiliki nama aksesibel bawaan', async () => {
    const r = await run(<List data={[{ id: 1, text: 'Satu' }, { id: 2, text: 'Dua' }]} />);
    expect(r).toHaveNoViolations();
  });

  it('exposes valid roles and names with a portaled submenu open', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<MenuBar items={[{
      id: 'view', text: 'View', items: [
        { id: 'grid', text: 'Show grid', checked: true },
        '-',
        { id: 'zoom', text: 'Zoom', items: [{ id: 'fit', text: 'Fit to screen' }] },
      ],
    }]} />);
    await user.tab();
    await user.keyboard('{ArrowDown}{End}{ArrowRight}');
    expect(screen.getByRole('menu', { name: 'Zoom' })).toBeVisible();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show grid' })).toHaveAttribute('aria-checked', 'true');
    expect(await audit(container)).toHaveNoViolations();
  });

  it('retains valid tab and panel relationships after keyboard activation', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Tabs items={[
      { id: 'summary', text: 'Summary', content: 'Summary content' },
      { id: 'audit', text: 'Audit', closable: true, content: 'Audit content' },
    ]} />);
    await user.tab();
    await user.keyboard('{ArrowRight}{Enter}');
    const panel = screen.getByRole('tabpanel', { name: /^Audit/ });
    expect(panel).toBeVisible();
    expect(await audit(container)).toHaveNoViolations();
  });

  it('exposes a named Ribbon toolbar and an accessible command popup', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Ribbon collapsible={false} tabs={[{
      id: 'home', text: 'Home', groups: [{ items: [
        { id: 'format', text: 'Format', items: [{ id: 'currency', text: 'Currency' }] },
      ] }],
    }]} />);
    await user.tab();
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('toolbar', { name: 'Home' })).toBeVisible();
    expect(screen.getByRole('menuitem', { name: 'Currency' })).toHaveFocus();
    expect(await audit(container)).toHaveNoViolations();
  });
});
