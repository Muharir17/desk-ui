import React from 'react';

// Dimuat bersama indeks saat pencarian pertama kali dipakai.
export function searchResults(pages, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return pages.map((page) => {
    const title = page.title.toLowerCase();
    const symbol = page.symbols.find((name) => name.toLowerCase().includes(needle));
    const prop = page.propNames.find((name) => name.toLowerCase().includes(needle));
    const summary = page.summary.toLowerCase().includes(needle);
    let score = -1;
    let reason = '';
    if (title.includes(needle)) {
      score = title.startsWith(needle) ? 0 : 1;
      reason = 'Title';
    } else if (symbol) {
      score = symbol.toLowerCase().startsWith(needle) ? 2 : 3;
      reason = `Symbol: ${symbol}`;
    } else if (prop) {
      score = prop.toLowerCase().startsWith(needle) ? 4 : 5;
      reason = `Prop: ${prop}`;
    } else if (summary) {
      score = 6;
      reason = 'Summary';
    }
    return { page, score, reason };
  }).filter((result) => result.score >= 0)
    .sort((a, b) => a.score - b.score || a.page.title.localeCompare(b.page.title))
    .slice(0, 8);
}

export function SearchResults({ results, choose, move, dismiss }) {
  if (!results.length) return <p>No results found</p>;
  return (
    <ul>
      {results.map(({ page, reason }) => (
        <li key={page.slug}>
          <button
            type="button"
            className="docs-search-result"
            onClick={() => choose(page)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
              if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
              if (event.key === 'Escape') dismiss();
            }}
          >
            <span>{page.title}</span>
            <small>{page.group} · {reason}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
