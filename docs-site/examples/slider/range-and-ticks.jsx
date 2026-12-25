import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { Slider } from 'deskui/Slider';

export default function SliderRangeAndTicksExample() {
  const [band, setBand] = useState([20, 75]);

  return (
    <Form labelWidth={130}>
      <Field label={`Target band (${band[0]}–${band[1]}%)`}>
        <Slider
          range
          ticks
          step={5}
          label="Target capacity band"
          value={band}
          onChange={setBand}
          format={(v) => `${v}%`}
        />
      </Field>
      <Field label="Latency SLA">
        <Slider
          min={0}
          max={500}
          step={25}
          defaultValue={150}
          ticks={[0, 100, 250, 500]}
          label="Latency SLA in milliseconds"
          format={(v) => `${v} ms`}
        />
      </Field>
    </Form>
  );
}
