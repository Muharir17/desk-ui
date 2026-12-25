import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { ColorPicker } from 'deskui/ColorPicker';

const BRAND_SWATCHES = [
  '#1e88e5', '#00897b', '#43a047', '#fdd835', '#fb8c00', '#e53935', '#8e24aa',
  '#0d47a1', '#004d40', '#1b5e20', '#f57f17', '#e65100', '#b71c1c', '#4a148c',
];

export default function ColorPickerDropdownExample() {
  const [primary, setPrimary] = useState('#1e88e5');
  const [badge, setBadge] = useState('#00897b');

  return (
    <Form labelWidth={120}>
      <Field label="Accent color">
        <ColorPicker value={primary} onChange={setPrimary} />
      </Field>
      <Field label="Status badge" hint="Custom 14-color brand palette.">
        <ColorPicker
          value={badge}
          onChange={setBadge}
          swatches={BRAND_SWATCHES}
        />
      </Field>
    </Form>
  );
}
