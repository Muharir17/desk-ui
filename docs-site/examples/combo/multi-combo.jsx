import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { MultiCombo } from 'deskui/MultiCombo';

const DEPARTMENTS = [
  { value: 'fin', text: 'Finance', icon: 'chart' },
  { value: 'ops', text: 'Operations', icon: 'warehouse' },
  { value: 'proc', text: 'Procurement', icon: 'box' },
  { value: 'it', text: 'Information Technology', icon: 'settings' },
  { value: 'sec', text: 'Compliance (mandatory)', icon: 'lock', disabled: true },
];

export default function MultiComboExample() {
  const [selected, setSelected] = useState(['sec', 'ops', 'it']);

  return (
    <Form labelWidth={120}>
      <Field
        label="Departments"
        hint="Type to filter, or press Backspace to remove the last enabled chip."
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
