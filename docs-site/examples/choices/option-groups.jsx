import React, { useState } from 'react';
import { Form, Field, RadioGroup } from 'deskui/Form';
import { CheckboxGroup } from 'deskui/ToggleGroup';

export default function OptionGroupsExample() {
  const [cadence, setCadence] = useState('weekly');
  const [channels, setChannels] = useState(['email', 'inapp']);

  return (
    <Form labelWidth={120}>
      <Field label="Schedule">
        <RadioGroup
          value={cadence}
          onChange={setCadence}
          options={[
            { value: 'daily', text: 'Daily' },
            { value: 'weekly', text: 'Weekly' },
            { value: 'monthly', text: 'Monthly' },
          ]}
        />
      </Field>
      <Field label="Export format">
        <RadioGroup
          inline={false}
          defaultValue="xlsx"
          options={[
            { value: 'csv', text: 'CSV (semicolon-delimited)' },
            { value: 'xlsx', text: 'Excel workbook (.xlsx)' },
          ]}
        />
      </Field>
      <Field label="Channels">
        <CheckboxGroup
          value={channels}
          onChange={setChannels}
          options={[
            { value: 'email', text: 'Email' },
            { value: 'inapp', text: 'In-app inbox' },
            { value: 'webhook', text: 'Webhook' },
          ]}
        />
      </Field>
    </Form>
  );
}
