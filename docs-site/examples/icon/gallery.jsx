import React, { useState } from 'react';
import { Icon, iconNames, registerIcon } from 'deskui/Icon';

registerIcon('docs-part', 'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10');

export default function IconGalleryExample() {
  const [query, setQuery] = useState('');
  const names = iconNames().filter((name) => name.includes(query.trim().toLowerCase()));

  return (
    <div>
      <label htmlFor="docs-icon-filter" style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Filter icons</label>
      <input id="docs-icon-filter" className="dui-input" value={query}
        onChange={(event) => setQuery(event.target.value)} placeholder="Type part of an icon name"
        style={{ width: 260, marginBottom: 12 }} />
      <div role="region" aria-label="Icons" tabIndex={0} style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 6,
        maxHeight: 330, overflow: 'auto',
      }}>
        {names.map((name) => (
          <div key={name} style={{
            border: '1px solid var(--dui-border)', borderRadius: 4, padding: 8,
            display: 'grid', justifyItems: 'center', gap: 6, minWidth: 0,
          }}>
            <Icon name={name} size={22} />
            <span style={{ fontSize: 11, overflowWrap: 'anywhere' }}>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
