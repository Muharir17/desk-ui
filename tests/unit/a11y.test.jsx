// Uji aksesibilitas awal (N-04) untuk perilaku yang disentuh 0.3.
// color-contrast dimatikan: CSS tema tidak dimuat di jsdom sehingga
// perbandingan kontras tidak bisa dihitung — cakupan kontras adalah
// pekerjaan uji visual/token di rilis berikutnya.
import { describe, it, expect } from 'vitest';
import { renderWithUI } from '../setup.js';
import React from 'react';
import { Button, Progress, Toolbar, ToolButton } from '../../src/Button.jsx';
import { Form, Field, Input, Checkbox } from '../../src/Form.jsx';
import { Pagination } from '../../src/Pagination.jsx';
import { Table } from '../../src/Table.jsx';
import { List } from '../../src/List.jsx';

import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';

expect.extend({ toHaveNoViolations });

const run = async (ui) => {
  const { container } = renderWithUI(ui);
  return axe(container, { rules: { 'color-contrast': { enabled: false } } });
};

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
});
