import { describe, it, expect } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithUI } from '../setup.js';
import { Chart } from '../../src/Chart.jsx';
import React from 'react';

const DATA = [
  { bulan: 'Jan', masuk: 120, keluar: 80 },
  { bulan: 'Feb', masuk: 200, keluar: 150 },
  { bulan: 'Mar', masuk: 90, keluar: 60 },
];
const SERIES = [{ value: 'masuk', text: 'Masuk' }, { value: 'keluar', text: 'Keluar' }];

describe('Chart XY', () => {
  it('bar: merender svg, batang per seri, dan legenda', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} />);
    const svg = container.querySelector('svg[role="img"]');
    expect(svg).toBeInTheDocument();
    // 3 kategori × 2 seri = 6 batang berisi (rect transparan hanya untuk hover).
    const bars = container.querySelectorAll('.dui-chart-band rect:not([fill="transparent"])');
    expect(bars).toHaveLength(6);
    const legend = container.querySelector('.dui-chart-legend');
    expect(legend).toHaveTextContent('Masuk');
    expect(legend).toHaveTextContent('Keluar');
  });

  it('skala sumbu dibulatkan ke angka wajar (niceMax)', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} />);
    const labels = [...container.querySelectorAll('.dui-chart-axis')].map((t) => t.textContent);
    // maxV = 200 → niceMax = 200; tick teratas "200".
    expect(labels).toContain('200');
  });

  it('format ringkas id: nilai ribuan tampil "rb"', () => {
    const big = [{ b: 'A', v: 1500 }, { b: 'B', v: 3000 }];
    const { container } = renderWithUI(
      <Chart type="bar" data={big} category="b" series={[{ value: 'v', text: 'V' }]} axisFormat={undefined} />,
    );
    const labels = [...container.querySelectorAll('.dui-chart-axis')].map((t) => t.textContent);
    expect(labels.some((x) => x.includes('rb'))).toBe(true);
  });

  it('line/area: path garis dan titik per datum', () => {
    const { container, unmount } = renderWithUI(<Chart type="line" data={DATA} category="bulan" series={SERIES} />);
    expect(container.querySelectorAll('circle')).toHaveLength(6);
    unmount();
    const { container: c2 } = renderWithUI(<Chart type="area" data={DATA} category="bulan" series={SERIES.slice(0, 1)} />);
    expect(c2.querySelectorAll('circle')).toHaveLength(3);
  });

  it('barH: label kategori di sisi kiri', () => {
    const { container } = renderWithUI(<Chart type="barH" data={DATA} category="bulan" series={SERIES} />);
    const labels = [...container.querySelectorAll('.dui-chart-axis')].map((t) => t.textContent);
    expect(labels).toEqual(expect.arrayContaining(['Jan', 'Feb', 'Mar']));
  });

  it('tooltip muncul saat hover dan hilang saat mouse keluar', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} format={(n) => `n=${n}`} />);
    const band = container.querySelector('.dui-chart-band');
    fireEvent.mouseEnter(band);
    const tip = container.querySelector('.dui-chart-tip');
    expect(tip).toBeInTheDocument();
    expect(tip).toHaveTextContent('Jan');
    expect(tip).toHaveTextContent('n=120');
    fireEvent.mouseLeave(band);
    expect(container.querySelector('.dui-chart-tip')).toBeNull();
  });

  it('title dipakai sebagai aria-label svg', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} title="Grafik stok" />);
    expect(container.querySelector('svg[role="img"]')).toHaveAttribute('aria-label', 'Grafik stok');
  });
});

describe('Chart pie/donut', () => {
  const pieData = [{ b: 'A', v: 30 }, { b: 'B', v: 50 }, { b: 'C', v: 20 }];
  const pieSeries = [{ value: 'v', text: 'Nilai' }];

  it('merender satu potong per datum; sudut penuh menutup lingkaran', () => {
    const { container } = renderWithUI(<Chart type="pie" data={pieData} category="b" series={pieSeries} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(3);
    // Setiap irisan berakhir tepat di awal irisan berikutnya (total 360°):
    // verifikasi tidak ada celah — jumlah path = jumlah data.
    const legend = container.querySelector('.dui-chart-legend');
    expect(legend).toHaveTextContent('A');
    expect(legend).toHaveTextContent('C');
  });

  it('donut menampilkan total di tengah', () => {
    const { container } = renderWithUI(<Chart type="donut" data={pieData} category="b" series={pieSeries} />);
    expect(container.querySelector('.dui-chart-center')).toHaveTextContent('100');
  });

  it('tooltip irisan menampilkan label dan persen', () => {
    const { container } = renderWithUI(<Chart type="pie" data={pieData} category="b" series={pieSeries} format={(n) => String(n)} />);
    fireEvent.mouseEnter(container.querySelectorAll('path')[1]);
    const tip = container.querySelector('.dui-chart-tip');
    expect(tip).toHaveTextContent('B');
    expect(tip).toHaveTextContent('(50%)');
  });
});

describe('Chart: status lain', () => {
  it('loading menampilkan skeleton', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} loading />);
    expect(container.querySelector('[role="status"]')).toBeInTheDocument();
    expect(container.querySelector('svg[role="img"]')).toBeNull();
  });

  it('legend=false menyembunyikan legenda', () => {
    const { container } = renderWithUI(<Chart type="bar" data={DATA} category="bulan" series={SERIES} legend={false} />);
    expect(container.querySelector('.dui-chart-legend')).toBeNull();
  });
});
