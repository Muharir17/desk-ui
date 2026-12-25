import React, { useState } from 'react';
import { Form, Field, Combo } from 'deskui/Form';

const WAREHOUSES = [
  { value: 'north', text: 'North Distribution Hub', icon: 'warehouse' },
  { value: 'central', text: 'Central Cross-Dock', icon: 'box' },
  { value: 'harbor', text: 'Harbor Cold Storage', icon: 'layers' },
];

export default function ComboExample() {
  const [warehouse, setWarehouse] = useState('north');
  const [priority, setPriority] = useState('Standard');

  return (
    <Form labelWidth={120}>
      <Field label="Warehouse" hint="Type to filter options.">
        {(control) => (
          <Combo
            id={control.id}
            options={WAREHOUSES}
            value={warehouse}
            onChange={setWarehouse}
            placeholder="Search warehouses…"
          />
        )}
      </Field>
      <Field label="Priority" hint="Read-only select (editable={false}).">
        {(control) => (
          <Combo
            id={control.id}
            editable={false}
            options={['Low', 'Standard', 'Urgent']}
            value={priority}
            onChange={setPriority}
          />
        )}
      </Field>
      <Field label="Locked region">
        {(control) => (
          <Combo
            id={control.id}
            options={['APAC', 'EMEA']}
            defaultValue="APAC"
            disabled
          />
        )}
      </Field>
    </Form>
  );
}
