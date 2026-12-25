import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { MultiCombo } from 'deskui/MultiCombo';

const DEPARTMENTS = [
  { value: 'fin', text: 'Finance' },
  { value: 'ops', text: 'Operations' },
  { value: 'proc', text: 'Procurement' },
  { value: 'it', text: 'Information Technology' },
  { value: 'qa', text: 'Quality Assurance' },
];

export default function MultiComboExample() {
  const [selected, setSelected] = useState(['ops', 'it']);

  return (
    <Form labelWidth={120}>
      <Field
        label="Departments"
        hint="Type to filter, or press Backspace to remove the last chip."
      >
        <MultiCombo
          options={DEPARTMENTS}
          value={selected}
          onChange={setSelected}
          placeholder="Select departments…"
        />
      </Field>
      <div className="text-xs text-dui-muted">
        Selected codes: <code className="font-mono">{selected.join(', ') || 'none'}</code>
      </div>
    </Form>
  );
}
