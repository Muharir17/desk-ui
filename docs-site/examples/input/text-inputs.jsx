import React from 'react';
import { Form, Field, Input, TextArea } from 'deskui/Form';

export default function TextInputsExample() {
  return (
    <Form labelWidth={110}>
      <Field label="Search">
        {(control) => (
          <Input
            {...control}
            icon="search"
            placeholder="Filter catalog items…"
          />
        )}
      </Field>
      <Field label="Contact email">
        {(control) => (
          <Input
            {...control}
            type="email"
            icon="mail"
            defaultValue="ops.team@example.test"
          />
        )}
      </Field>
      <Field label="Reference ID">
        {(control) => (
          <Input {...control} defaultValue="DOC-2026-0042" disabled />
        )}
      </Field>
      <Field label="Release notes" hint="Plain text summary shown in the audit log.">
        {(control) => (
          <TextArea
            {...control}
            rows={3}
            defaultValue="Updated warehouse stock thresholds for Q4."
          />
        )}
      </Field>
    </Form>
  );
}
