import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import React from 'react';
import * as root from 'deskui';
import { DeskUIProvider } from 'deskui/Provider';
import { Grid } from 'deskui/Grid';
import { Input } from 'deskui/Input';
import { Button } from 'deskui/Button';
import { cx } from 'deskui/utils';
import { gridToCSV } from 'deskui/grid-utils';

assert.equal(root.DeskUIProvider, DeskUIProvider, 'Provider harus satu instance');
assert.equal(root.Grid, Grid, 'Grid harus satu instance');
assert.equal(root.Input, Input, 'Input harus satu instance');
assert.equal(cx('a', false, 'b'), 'a b');
assert.match(gridToCSV([{ id: 'x', header: 'X' }], [{ id: 1, x: 'ok' }]), /ok/);
const html = renderToString(React.createElement(DeskUIProvider, null,
  React.createElement(Button, null, 'Simpan'),
  React.createElement(Input, { 'aria-label': 'Nama' }),
));
assert.match(html, /Simpan/);
assert.match(html, /dui-input/);
console.log('vite consumer smoke: ok');
