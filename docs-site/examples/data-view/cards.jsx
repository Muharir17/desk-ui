import React from 'react';
import { DataView } from 'deskui/DataView';
import { Icon } from 'deskui/Icon';

const products = [
  { id: 1, name: 'Keyboard Pro', price: '$89.90', icon: 'box' },
  { id: 2, name: 'Wireless Mouse', price: '$45.00', icon: 'box' },
  { id: 3, name: '27" Monitor', price: '$319.00', icon: 'box' },
  { id: 4, name: 'USB-C Dock', price: '$149.50', icon: 'box' },
  { id: 5, name: 'Webcam HD', price: '$69.00', icon: 'box' },
  { id: 6, name: 'Headset', price: '$119.00', icon: 'box' },
];

export default function ProductCards() {
  return (
    <DataView
      data={products}
      minItemWidth={150}
      aria-label="Products"
      template={(it) => (
        <div style={{ padding: 10 }}>
          <Icon name={it.icon} size={20} />
          <div style={{ margin: '6px 0 2px' }}><b>{it.name}</b></div>
          <small>{it.price}</small>
        </div>
      )}
    />
  );
}
