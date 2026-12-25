import React from 'react';
import { List } from 'deskui/List';
import { Icon } from 'deskui/Icon';

const contacts = [
  { id: 1, name: 'Ana Ruiz', role: 'Designer', icon: 'user' },
  { id: 2, name: 'Ben Osei', role: 'Engineer', icon: 'user' },
  { id: 3, name: 'Cleo Martin', role: 'Product lead', icon: 'user' },
  { id: 4, name: 'Dan Ito', role: 'Engineer', icon: 'user' },
  { id: 5, name: 'Eva Novak', role: 'Support', icon: 'user' },
];

export default function ContactList() {
  return (
    <List
      data={contacts}
      multiselect
      itemHeight={44}
      aria-label="Team members"
      style={{ maxWidth: 320, maxHeight: 280, overflow: 'auto' }}
      template={(it) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name={it.icon} size={16} />
          <span>
            <b>{it.name}</b>
            <br />
            <small>{it.role}</small>
          </span>
        </span>
      )}
    />
  );
}
