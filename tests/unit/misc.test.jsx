import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { Button, Toolbar, ToolButton, ToolMenuButton, ToolSeparator, ToolSpacer, ToolLabel, StatusBar, StatusItem, Progress } from '../../src/Button.jsx';
import { Skeleton, SkeletonText, SkeletonTable, SkeletonCards, SkeletonChart, SkeletonList } from '../../src/Skeleton.jsx';
import { Table } from '../../src/Table.jsx';
import { Icon, registerIcon, iconNames } from '../../src/Icon.jsx';
import * as DeskUI from '../../src/index.js';
import React from 'react';

describe('Button & Toolbar', () => {
  it('variant memetakan kelas dan onClick jalan', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container } = renderWithUI(<Button variant="primary" onClick={onClick}>Simpan</Button>);
    const btn = screen.getByRole('button', { name: 'Simpan' });
    expect(btn).toHaveClass('dui-btn', 'dui-btn-primary');
    await user.click(btn);
    expect(onClick).toHaveBeenCalled();
    void container;
  });

  it('ukuran, block, dan ikon', () => {
    renderWithUI(<Button size="sm" block icon="save">S</Button>);
    const btn = screen.getByRole('button', { name: 'S' });
    expect(btn).toHaveClass('dui-btn-sm', 'is-block');
    expect(btn.querySelector('svg.dui-icon-save')).toBeInTheDocument();
  });

  it('type submit diteruskan', () => {
    renderWithUI(<Button type="submit">Kirim</Button>);
    expect(screen.getByRole('button', { name: 'Kirim' })).toHaveAttribute('type', 'submit');
  });

  it('ButtonGroup/Toolbar/ToolSeparator/ToolLabel merender struktur', () => {
    const { container } = renderWithUI(
      <Toolbar>
        <ToolButton text="Tebal" active onClick={() => {}} />
        <ToolSeparator />
        <ToolLabel>Tipografi</ToolLabel>
        <ToolSpacer />
      </Toolbar>,
    );
    expect(container.querySelector('[role="toolbar"]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tebal' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[role="separator"]')).toBeInTheDocument();
    expect(screen.getByText('Tipografi')).toBeInTheDocument();
  });

  it('ToolMenuButton membuka menu dan memilih item', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithUI(<ToolMenuButton text="Berkas" items={[{ id: 'x', text: 'Item X' }]} onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: 'Berkas' }));
    await user.click(await screen.findByText('Item X'));
    expect(onSelect).toHaveBeenCalledWith('x', expect.objectContaining({ id: 'x' }));
  });
});

describe('StatusBar & Progress', () => {
  it('StatusBar merender item dengan ikon dan grow', () => {
    const { container } = renderWithUI(
      <StatusBar>
        <StatusItem icon="info">Siap</StatusItem>
        <StatusItem grow>Baris 12</StatusItem>
      </StatusBar>,
    );
    expect(container.querySelector('.dui-statusbar')).toHaveTextContent('Siap');
    expect(container.querySelector('.is-grow')).toHaveTextContent('Baris 12');
  });

  it('Progress menjepit nilai dan menampilkan label persen', () => {
    renderWithUI(<Progress value={150} max={100} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '150');
    expect(bar).toHaveTextContent('100%');
  });

  it('Progress label kustom atau disembunyikan', () => {
    const { unmount } = renderWithUI(<Progress value={30} label="3 dari 10" />);
    expect(screen.getByRole('progressbar')).toHaveTextContent('3 dari 10');
    unmount();
    renderWithUI(<Progress value={30} label={false} />);
    expect(screen.getByRole('progressbar')).not.toHaveTextContent('%');
  });
});

describe('Skeleton', () => {
  it('Skeleton dasar: ukuran, lingkaran, tanpa animasi', () => {
    const { container } = renderWithUI(<Skeleton width={80} height={20} circle animated={false} />);
    const el = container.querySelector('.dui-skel');
    expect(el).toHaveStyle({ width: '20px', height: '20px' });
    expect(el).not.toHaveClass('is-anim');
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });

  it('varian skeleton punya role status', () => {
    const { container } = renderWithUI(
      <>
        <SkeletonTable />
        <SkeletonCards />
        <SkeletonChart />
        <SkeletonList />
      </>,
    );
    expect(container.querySelectorAll('[role="status"]').length).toBe(4);
  });

  it('SkeletonText merender jumlah baris sesuai prop', () => {
    const { container } = renderWithUI(<SkeletonText lines={5} />);
    expect(container.querySelectorAll('.dui-skel')).toHaveLength(5);
  });
});

describe('Table', () => {
  const cols = [
    { id: 'nama', header: 'Nama' },
    { id: 'n', header: 'Nilai', align: 'right', format: (v) => v.toFixed(2) },
  ];
  const data = [{ id: 1, nama: 'A', n: 1.5 }, { id: 2, nama: 'B', n: 2 }];

  it('merender thead, tbody, format sel, dan footer', () => {
    const { container } = renderWithUI(<Table columns={cols} data={data} footer={{ n: '3,50' }} caption="Tabel uji" />);
    expect(container.querySelector('caption')).toHaveTextContent('Tabel uji');
    const tds = container.querySelectorAll('tbody td');
    expect(tds[1]).toHaveTextContent('1.50');
    expect(tds[2]).toHaveTextContent('B');
    expect(container.querySelector('tfoot td:last-child')).toHaveTextContent('3,50');
  });

  it('kelas striped/hover/bordered/compact', () => {
    const { container } = renderWithUI(<Table columns={cols} data={data} bordered compact striped={false} />);
    const t = container.querySelector('.dui-table');
    expect(t).not.toHaveClass('is-striped');
    expect(t).toHaveClass('is-hover', 'is-bordered', 'is-compact');
  });
});

describe('Icon', () => {
  it('merender svg untuk nama terdaftar dan null untuk yang tidak', () => {
    const { container } = renderWithUI(<><Icon name="save" /><Icon name="tidak-ada-ikon" /></>);
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });

  it('registerIcon menambah ikon baru ke iconNames', () => {
    registerIcon('uji-kustom', 'M0 0h10v10H0z');
    expect(iconNames()).toContain('uji-kustom');
    const { container } = renderWithUI(<Icon name="uji-kustom" />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('title menjadikan svg terbaca (tidak aria-hidden)', () => {
    const { container } = renderWithUI(<Icon name="info" title="Informasi" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toHaveAttribute('aria-hidden');
    expect(svg.querySelector('title')).toHaveTextContent('Informasi');
  });
});

describe('ekspor publik src/index.js', () => {
  it('mengekspor seluruh simbol yang didokumentasikan', () => {
    const expected = [
      'DeskUIProvider', 'useDeskUI', 'useContextMenu', 'useDialog', 'useMessage', 'THEMES',
      'Icon', 'registerIcon', 'iconNames', 'Popup', 'MenuBar', 'MenuList',
      'Button', 'ButtonGroup', 'Toolbar', 'ToolButton', 'ToolMenuButton', 'ToolSeparator',
      'ToolSpacer', 'ToolLabel', 'StatusBar', 'StatusItem', 'Progress',
      'Splitter', 'Pane', 'Panel', 'Tabs', 'Desktop', 'Window', 'TitleBar',
      'Dialog', 'MessageBox', 'Grid', 'gridToCSV', 'aggregate', 'Ribbon', 'Sidebar',
      'Accordion', 'List', 'DataView', 'Pagination', 'Tooltip', 'Chart',
      'Skeleton', 'SkeletonText', 'SkeletonTable', 'SkeletonCards', 'SkeletonChart', 'SkeletonList',
      'Slider', 'TimePicker', 'ColorPicker', 'MultiCombo', 'CheckboxGroup', 'ToggleGroup',
      'Avatar', 'FileUpload', 'Tree', 'Table',
      'Form', 'Field', 'FieldSet', 'FormRow', 'Input', 'TextArea', 'NumberInput',
      'Checkbox', 'Switch', 'RadioGroup', 'Combo', 'Calendar', 'DatePicker', 'MONTHS', 'DAYS', 'cx',
    ];
    expected.forEach((name) => expect(DeskUI[name], `ekspor hilang: ${name}`).toBeDefined());
    // matchFilter tidak boleh diekspor — tetap internal.
    expect('matchFilter' in DeskUI).toBe(false);
  });
});
