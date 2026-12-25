import { describe, expect, it } from 'vitest';
import { docsTypeFiles, extractDocsTypes } from '../../tools/build/docs-props.mjs';

const { symbols } = extractDocsTypes(docsTypeFiles(process.cwd()), ['Slider', 'Grid', 'aggregate', 'gridToXLSX', 'gridToPDF']);
const prop = (symbol, name) => symbols[symbol].props.find((row) => row.name === name);

describe('ekstraksi tipe untuk dokumentasi', () => {
  it('menggabungkan semua anggota union props', () => {
    expect(prop('Slider', 'range').type).toBe('false | true');
    expect(prop('Slider', 'value').type).toBe('number | [number, number]');
    expect(prop('Slider', 'onChange').type).toBe('((value: number) => void) | ((value: [number, number]) => void)');
    expect(prop('Grid', 'data')).toMatchObject({ required: false });
    expect(prop('Grid', 'data').type).not.toContain('never');
    expect(prop('Grid', 'columns')).toMatchObject({ required: true });
    for (const name of ['onRequest', 'loadMode', 'pageSize', 'requestKey']) expect(prop('Grid', name)).toBeDefined();
  });

  it('tidak menganggap parameter fungsi biasa sebagai props', () => {
    expect(symbols.aggregate).toMatchObject({ kind: 'function', props: [] });
  });

  it('membaca deklarasi penulis berkas', () => {
    for (const name of ['gridToXLSX', 'gridToPDF']) {
      expect(symbols[name].missing).toBeUndefined();
      expect(symbols[name].signatures[0]).toContain('Promise<Blob>');
    }
  });
});
