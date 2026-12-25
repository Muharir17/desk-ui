import React, { useState } from 'react';
import { Form, Field, DatePicker } from 'deskui/Form';
import { TimePicker } from 'deskui/TimePicker';

export default function DateTimePickerExample() {
  const [date, setDate] = useState('2026-12-28');
  const [time, setTime] = useState('09:30');

  return (
    <Form labelWidth={120}>
      <Field label="Dispatch date" hint="Accepts DD/MM/YYYY or YYYY-MM-DD.">
        {(control) => (
          <DatePicker id={control.id} value={date} onChange={setDate} />
        )}
      </Field>
      <Field label="Cutoff time" hint="15-minute intervals, or type e.g. 2:45 PM.">
        {(control) => (
          <TimePicker
            id={control.id}
            value={time}
            onChange={setTime}
            minuteStep={15}
          />
        )}
      </Field>
      <div className="text-xs text-dui-muted">
        Scheduled window: <code className="font-mono">{date ?? 'none'}</code> at{' '}
        <code className="font-mono">{time ?? 'none'}</code>
      </div>
    </Form>
  );
}
