import React from 'react';
import { Accordion } from 'deskui/Accordion';

const shared = [
  { id: 'details', title: 'Part details', icon: 'box', open: true, content: <p>Weight, dimensions, and preferred warehouse.</p> },
  { id: 'stock', title: 'Stock levels', icon: 'layers', content: <p>Quantity on hand, reserved stock, and reorder point.</p> },
  { id: 'vendors', title: 'Vendors', icon: 'user', content: <p>Approved vendors and purchasing lead times.</p> },
];

export default function AccordionExample() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
      <section>
        <h3 style={{ marginTop: 0 }}>One open cell</h3>
        <Accordion items={shared} />
      </section>
      <section>
        <h3 style={{ marginTop: 0 }}>Multiple open cells</h3>
        <Accordion items={shared} multi />
      </section>
    </div>
  );
}
