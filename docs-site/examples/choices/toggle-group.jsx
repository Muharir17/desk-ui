import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { ToggleGroup } from 'deskui/ToggleGroup';

export default function ToggleGroupExample() {
  const [view, setView] = useState('grid');
  const [density, setDensity] = useState('compact');
  const [days, setDays] = useState(['Mon', 'Wed', 'Fri']);

  return (
    <Form labelWidth={120}>
      <Field label="View mode">
        <ToggleGroup
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', icon: 'grid', text: 'Grid' },
            { value: 'cards', icon: 'layers', text: 'Cards' },
            { value: 'chart', icon: 'chart', text: 'Chart' },
          ]}
        />
      </Field>
      <Field label="Density">
        <ToggleGroup
          size="sm"
          value={density}
          onChange={setDensity}
          options={[
            { value: 'compact', text: 'Compact' },
            { value: 'comfortable', text: 'Comfortable' },
          ]}
        />
      </Field>
      <Field label="Backup days">
        <ToggleGroup
          multi
          full
          value={days}
          onChange={setDays}
          options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
        />
      </Field>
    </Form>
  );
}
