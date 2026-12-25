import React, { useRef, useState } from 'react';
import { Button } from 'deskui/Button';
import { Tabs } from 'deskui/Layout';

function notes(id) {
  return (
    <label style={{ display: 'grid', gap: 6, maxWidth: 420 }}>
      Notes for {id}
      <textarea className="dui-input" rows={4} defaultValue="Count partial boxes before closing." />
    </label>
  );
}

const firstItems = [
  { id: 'overview', text: 'Overview', icon: 'home', content: <p>Open document tabs keep their mounted state after the first visit.</p> },
  { id: 'order-1024', text: 'Order 1024', icon: 'file', closable: true, content: notes('Order 1024') },
];

export default function TabsExample() {
  const next = useRef(1025);
  const [items, setItems] = useState(firstItems);
  const [active, setActive] = useState('overview');

  const add = () => {
    const number = next.current++;
    const id = `order-${number}`;
    setItems((current) => [...current, {
      id, text: `Order ${number}`, icon: 'file', closable: true, content: notes(`Order ${number}`),
    }]);
    setActive(id);
  };
  const close = (id) => {
    const index = items.findIndex((item) => item.id === id);
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    if (active === id) setActive((remaining[index] || remaining[index - 1] || remaining[0]).id);
  };

  return (
    <Tabs items={items} active={active} onChange={setActive} onClose={close}
      extra={<Button size="sm" icon="plus" onClick={add}>New tab</Button>}
      style={{ height: 225 }} />
  );
}
