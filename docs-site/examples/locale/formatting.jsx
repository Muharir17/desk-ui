import React from 'react';
import { formatCompactNumber, formatDate, formatFileSize, formatNumber, SUPPORTED_LOCALES } from 'deskui/Provider';

const rows = [
  ['Number', (locale) => formatNumber(1234567.89, locale)],
  ['Compact number', (locale) => formatCompactNumber(1234567, locale)],
  ['Date', (locale) => formatDate('2026-12-25', locale)],
  ['File size', (locale) => formatFileSize(1548200, locale)],
];

export default function Formatting() {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', minWidth: 480, width: '100%' }}>
        <thead>
          <tr><th style={{ textAlign: 'left', padding: 6 }}>Value</th>{SUPPORTED_LOCALES.map((locale) => <th key={locale} style={{ textAlign: 'left', padding: 6 }}>{locale}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([label, format]) => (
            <tr key={label}>
              <th scope="row" style={{ textAlign: 'left', padding: 6 }}>{label}</th>
              {SUPPORTED_LOCALES.map((locale) => <td key={locale} style={{ padding: 6 }}>{format(locale)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
