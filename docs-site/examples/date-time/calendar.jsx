import React, { useState } from 'react';
import { Calendar } from 'deskui/Form';

export default function CalendarExample() {
  const [selected, setSelected] = useState('2026-12-25');

  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="border border-dui-border rounded-dui bg-dui-surface">
        <Calendar value={selected} onChange={setSelected} />
      </div>
      <div className="text-xs text-dui-muted pt-2">
        Selected ISO date:{' '}
        <code className="font-mono text-dui-text">{selected}</code>
      </div>
    </div>
  );
}
