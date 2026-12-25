import React from 'react';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  LOCALES, INTL_LOCALES, SUPPORTED_LOCALES,
  resolveLocale, getIntlLocale, formatNumber, formatCompactNumber,
  parseLocaleNumber, formatDate, parseDateInput, formatMonthYear,
  getMonthNames, getWeekdayNames, parseTimeInput, formatFileSize, getThemes,
} from '../../src/locale.js';
import { DeskUIProvider, THEMES, useDialog, useMessage } from '../../src/Provider.jsx';
import { Calendar, Combo, DatePicker, NumberInput, MONTHS, DAYS } from '../../src/Form.jsx';
import { TimePicker } from '../../src/TimePicker.jsx';
import { ColorPicker } from '../../src/ColorPicker.jsx';
import { MultiCombo } from '../../src/MultiCombo.jsx';
import { FileUpload } from '../../src/FileUpload.jsx';
import { Avatar } from '../../src/Avatar.jsx';
import { Pagination } from '../../src/Pagination.jsx';
import { List } from '../../src/List.jsx';
import { DataView } from '../../src/DataView.jsx';
import { Grid } from '../../src/Grid.jsx';
import { Chart } from '../../src/Chart.jsx';
import { SkeletonCards, SkeletonChart, SkeletonList, SkeletonTable } from '../../src/Skeleton.jsx';
import { Panel, Splitter, Pane, Tabs } from '../../src/Layout.jsx';
import { Ribbon } from '../../src/Ribbon.jsx';
import { Sidebar } from '../../src/Sidebar.jsx';
import { Desktop, Window } from '../../src/Window.jsx';

describe('kamus locale (paritas id & en)', () => {
  it('memiliki daftar kunci yang identik antara id dan en tanpa string kosong', () => {
    expect(SUPPORTED_LOCALES).toEqual(['id', 'en']);
    const idKeys = Object.keys(LOCALES.id).sort();
    const enKeys = Object.keys(LOCALES.en).sort();
    expect(enKeys).toEqual(idKeys);
    expect(idKeys.length).toBeGreaterThanOrEqual(60);

    for (const key of idKeys) {
      expect(typeof LOCALES.id[key]).toBe('string');
      expect(typeof LOCALES.en[key]).toBe('string');
      expect(LOCALES.id[key].trim().length).toBeGreaterThan(0);
      expect(LOCALES.en[key].trim().length).toBeGreaterThan(0);

      // Token interpolasi {nama} wajib setara di kedua bahasa
      const idTokens = [...LOCALES.id[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      const enTokens = [...LOCALES.en[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(enTokens).toEqual(idTokens);
    }
  });

  it('tidak menyisakan label UI/ARIA atau toLocaleString tertanam di komponen src', () => {
    const files = readdirSync('src').filter((f) => /\.(js|jsx)$/.test(f) && f !== 'locale.js' && f !== 'Icon.jsx');
    for (const file of files) {
      const code = readFileSync(`src/${file}`, 'utf8');
      expect(code, file).not.toMatch(/toLocaleString\(/);
      expect(code, file).not.toMatch(/(?:aria-label|placeholder|emptyText)\s*=\s*['"`]/);
    }
  });

  it('mempertahankan MONTHS, DAYS, dan THEMES publik berbahasa Indonesia', () => {
    expect(MONTHS[0]).toBe('Januari');
    expect(MONTHS[11]).toBe('Desember');
    expect(DAYS).toEqual(['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg']);
    expect(THEMES.map((t) => t.text)).toEqual(['Modern flat', 'Flat gelap', 'Klasik Windows', 'macOS', 'Kontras tinggi', 'Ikuti sistem']);
    expect(getThemes('en').map((t) => t.text)).toEqual(['Modern flat', 'Flat dark', 'Classic Windows', 'macOS', 'High contrast', 'Follow system']);
  });
});

describe('helper format & parsing Intl (id-ID vs en-GB)', () => {
  it('memetakan kode locale ke id-ID dan en-GB dengan fallback id', () => {
    expect(INTL_LOCALES).toEqual({ id: 'id-ID', en: 'en-GB' });
    expect(resolveLocale()).toBe('id');
    expect(resolveLocale('id')).toBe('id');
    expect(resolveLocale('fr')).toBe('id');
    expect(resolveLocale('en')).toBe('en');
    expect(resolveLocale('en-GB')).toBe('en');
    expect(getIntlLocale('id')).toBe('id-ID');
    expect(getIntlLocale('en')).toBe('en-GB');
  });

  it('memformat dan mem-parse angka sesuai pemisah ribuan dan desimal per locale', () => {
    expect(formatNumber(1234567.89, 'id')).toBe('1.234.567,89');
    expect(formatNumber(1234567.89, 'en')).toBe('1,234,567.89');

    expect(formatCompactNumber(1500, 'id')).toBe('1,5 rb');
    expect(formatCompactNumber(2500000, 'id')).toBe('2,5 jt');
    expect(formatCompactNumber(1500, 'en')).toBe('1.5k');
    expect(formatCompactNumber(2500000, 'en')).toBe('2.5m');

    expect(parseLocaleNumber('1.234', 'id')).toBe(1234);
    expect(parseLocaleNumber('1,234', 'id')).toBe(1.234);
    expect(parseLocaleNumber('1.234,56', 'id')).toBe(1234.56);
    expect(Number.isNaN(parseLocaleNumber('1,234.56', 'id'))).toBe(true);

    expect(parseLocaleNumber('1,234', 'en')).toBe(1234);
    expect(parseLocaleNumber('1.234', 'en')).toBe(1.234);
    expect(parseLocaleNumber('1,234.56', 'en')).toBe(1234.56);
    expect(Number.isNaN(parseLocaleNumber('1.234,56', 'en'))).toBe(true);
  });

  it('memformat dan mem-parse tanggal lokal YYYY-MM-DD serta waktu HH:mm', () => {
    expect(formatDate('2026-12-31', 'id')).toBe('31/12/2026');
    expect(formatDate('2026-12-31', 'en')).toBe('31/12/2026');
    expect(formatMonthYear(2026, 11, 'id')).toBe('Desember 2026');
    expect(formatMonthYear(2026, 11, 'en')).toBe('December 2026');
    expect(getMonthNames('en')[0]).toBe('January');
    expect(getWeekdayNames('en')[0]).toBe('Mon');

    expect(parseDateInput('31/12/2026', 'id')).toBe('2026-12-31');
    expect(parseDateInput('31/12/2026', 'en')).toBe('2026-12-31');
    expect(parseDateInput('31/02/2026', 'en')).toBeNull();
    expect(parseDateInput('29/02/2024', 'en')).toBe('2024-02-29');

    expect(parseTimeInput('08:30')).toBe('08:30');
    expect(parseTimeInput('8.05')).toBe('08:05');
    expect(parseTimeInput('2:45 pm')).toBe('14:45');
    expect(parseTimeInput('25:00')).toBeNull();

    expect(formatFileSize(1572864, 'id')).toBe('1,5 MB');
    expect(formatFileSize(1572864, 'en')).toBe('1.5 MB');
  });
});

describe('integrasi komponen, portal, dan fallback tanpa Provider', () => {
  it('tetap memakai fallback Indonesia saat dirender tanpa DeskUIProvider', () => {
    render(
      <div>
        <Calendar value="2026-12-15" />
        <List data={[]} />
        <DataView data={[]} />
        <Pagination total={1200} pageSize={20} />
        <SkeletonTable rows={1} columns={2} />
        <SkeletonChart />
        <SkeletonCards count={1} />
        <SkeletonList count={1} />
      </div>,
    );

    expect(screen.getByText('Desember 2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hari ini' })).toBeInTheDocument();
    expect(screen.getByText('Daftar kosong')).toBeInTheDocument();
    expect(screen.getByText('Tidak ada data')).toBeInTheDocument();
    expect(screen.getByText('1–20 dari 1.200')).toBeInTheDocument();
    expect(screen.getByLabelText('Memuat data…')).toBeInTheDocument();
    expect(screen.getByLabelText('Memuat grafik…')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Memuat…')).toHaveLength(2);
  });

  it('menerjemahkan popup portal, dialog, toast, dan tetap menjaga payload data lokal', async () => {
    const user = userEvent.setup();
    const onDate = vi.fn();
    const onTime = vi.fn();
    const onNum = vi.fn();

    function PortalHarness() {
      const dialog = useDialog();
      const message = useMessage();
      return (
        <div>
          <button type="button" onClick={() => dialog.confirm('Delete item?')}>open-confirm</button>
          <button type="button" onClick={() => dialog.confirm('Custom?', { title: 'Custom Title' })}>open-custom</button>
          <button type="button" onClick={() => message('Saved')}>open-toast</button>
          <DatePicker value="2026-12-15" onChange={onDate} />
          <TimePicker value="08:30" onChange={onTime} />
          <ColorPicker defaultValue="#1e88e5" />
          <Combo options={['Alpha']} />
          <MultiCombo options={['One', 'Two']} defaultValue={['One']} />
          <NumberInput defaultValue={1250} onChange={onNum} />
        </div>
      );
    }

    const { container } = render(
      <DeskUIProvider locale="en">
        <PortalHarness />
      </DeskUIProvider>,
    );

    expect(container.firstChild).toHaveAttribute('lang', 'en');

    // NumberInput format & parse en-GB
    const numInput = container.querySelector('.dui-number input');
    expect(numInput).toHaveValue('1,250');
    expect(screen.getByRole('button', { name: 'Increase' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeInTheDocument();
    await user.clear(numInput);
    await user.type(numInput, '2,500.75');
    fireEvent.blur(numInput);
    expect(onNum).toHaveBeenCalledWith(2500.75);

    // DatePicker portal Calendar dalam bahasa Inggris & emit YYYY-MM-DD lokal
    await user.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(screen.getByText('December 2026')).toBeInTheDocument();
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Today' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '20' }));
    expect(onDate).toHaveBeenCalledWith('2026-12-20');

    // TimePicker portal dalam bahasa Inggris & emit HH:mm
    await user.click(screen.getByRole('button', { name: 'Choose time' }));
    expect(screen.getByText('Hour')).toBeInTheDocument();
    expect(screen.getByText('Minute')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Now' })).toBeInTheDocument();
    const timeInput = screen.getByPlaceholderText('hh:mm');
    await user.clear(timeInput);
    await user.type(timeInput, '2:15 pm');
    fireEvent.blur(timeInput);
    expect(onTime).toHaveBeenCalledWith('14:15');

    // ColorPicker, Combo, MultiCombo portal dalam bahasa Inggris
    await user.click(screen.getByRole('button', { name: 'Choose color' }));
    expect(screen.getByRole('button', { name: 'Palette' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom' })).toBeInTheDocument();

    const comboInput = screen.getByRole('combobox');
    await user.click(comboInput);
    await user.type(comboInput, 'zzz');
    expect(await screen.findByText('No results found')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByPlaceholderText('Select…')).toBeInTheDocument();

    // Dialog & Toast memakai kamus Inggris namun menghormati prop teks caller
    await user.click(screen.getByText('open-confirm'));
    let dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Confirmation')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'Yes' })).toBeInTheDocument();
    await user.click(within(dlg).getByRole('button', { name: 'Cancel' }));

    await user.click(screen.getByText('open-custom'));
    dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Custom Title')).toBeInTheDocument();
    await user.click(within(dlg).getByRole('button', { name: 'Close' }));

    await user.click(screen.getByText('open-toast'));
    expect(await screen.findByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('menerjemahkan Grid, Pagination, FileUpload, Avatar, Layout, Ribbon, Sidebar, dan Window serta menghormati prop caller', async () => {
    const user = userEvent.setup();
    const cols = [
      { id: 'name', header: 'Name', filter: 'text' },
      { id: 'cat', header: 'Category', filter: 'select' },
      { id: 'qty', header: 'Qty', type: 'number', filter: 'text', summary: 'sum' },
    ];

    const { container } = render(
      <DeskUIProvider locale="en">
        <Grid columns={cols} data={[]} groupable footerSummary />
        <Grid columns={cols} data={[]} emptyText="Custom empty" />
        <Pagination total={1250} pageSize={20} onPageSizeChange={() => {}} />
        <FileUpload maxSize={1048576} />
        <Avatar name="Ada Lovelace" editable />
        <Splitter>
          <Pane size={120} collapsible><Panel title="Nav" collapsible>nav</Panel></Pane>
          <Pane><Tabs items={[{ id: 't1', text: 'Tab 1', closable: true, content: 'body' }]} /></Pane>
        </Splitter>
        <Ribbon tabs={[{ id: 'h', text: 'Home', groups: [{ text: 'Main', items: [] }] }]} />
        <Sidebar items={[{ id: 'a', text: 'Dashboard', icon: 'home' }]} />
        <Desktop>
          <Window title="Win" onClose={() => {}}>isi</Window>
        </Desktop>
      </DeskUIProvider>,
    );

    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.getByText('Custom empty')).toBeInTheDocument();
    expect(screen.getByText('Drag a column header here to group')).toBeInTheDocument();
    expect(screen.getAllByText('(All)')[0]).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText('Search…')[0]).toBeInTheDocument();
    expect(screen.getByText('1–20 of 1,250')).toBeInTheDocument();
    expect(screen.getByText('20 / page')).toBeInTheDocument();
    expect(screen.getByText('Drag files here')).toBeInTheDocument();
    const avatarTip = container.querySelector('[data-dui-tip="Click to change photo"]');
    expect(avatarTip).toBeInTheDocument();
    expect(avatarTip).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'Toggle panel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close tab' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Collapse ribbon' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minimize' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maximize' })).toBeInTheDocument();

    // FileUpload ukuran melebihi batas dalam bahasa Inggris
    const fileInput = container.querySelector('.dui-upload input[type="file"]');
    const bigFile = new File([new Uint8Array(1572864)], 'big.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });
    expect(screen.getByText('Exceeds 1.0 MB')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove big.pdf' })).toBeInTheDocument();

    // Menu konteks header Grid dalam bahasa Inggris
    fireEvent.contextMenu(screen.getAllByText('Name')[0]);
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText('Sort ascending')).toBeInTheDocument();
    expect(within(menu).getByText('Auto-fit width')).toBeInTheDocument();
    expect(within(menu).getByText('Columns')).toBeInTheDocument();
    await user.keyboard('{Escape}');
  });

  it('memperbarui hasil memo Chart saat locale pada DeskUIProvider berubah', () => {
    const chartData = [{ month: 'Jan', total: 2500000 }];
    const series = [{ value: 'total', text: 'Revenue' }];

    const { rerender, container } = render(
      <DeskUIProvider locale="id">
        <Chart type="donut" data={chartData} category="month" series={series} />
      </DeskUIProvider>,
    );
    expect(container.querySelector('.dui-chart-center')).toHaveTextContent('2,5 jt');

    rerender(
      <DeskUIProvider locale="en">
        <Chart type="donut" data={chartData} category="month" series={series} />
      </DeskUIProvider>,
    );
    expect(container.querySelector('.dui-chart-center')).toHaveTextContent('2.5m');
  });
});
