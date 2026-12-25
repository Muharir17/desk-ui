import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { Slider } from 'deskui/Slider';

export default function SliderBasicExample() {
  const [zoom, setZoom] = useState(100);

  return (
    <Form labelWidth={120}>
      <Field label={`Zoom (${zoom}%)`}>
        <Slider
          label="Zoom percentage"
          min={50}
          max={200}
          step={10}
          value={zoom}
          onChange={setZoom}
          format={(v) => `${v}%`}
        />
      </Field>
      <Field label="Locked threshold">
        <Slider label="Locked threshold" defaultValue={65} disabled />
      </Field>
    </Form>
  );
}
