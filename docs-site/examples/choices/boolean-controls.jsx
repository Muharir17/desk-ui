import React, { useState } from 'react';
import { Form, Field, Checkbox, Switch } from 'deskui/Form';

export default function BooleanControlsExample() {
  const [autoSync, setAutoSync] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <Form labelWidth={120}>
      <Field label="Sync">
        <Switch
          checked={autoSync}
          onChange={setAutoSync}
          label="Sync changes automatically"
        />
      </Field>
      <Field label="Notifications">
        <Checkbox
          checked={digest}
          onChange={setDigest}
          label="Send weekly activity digest"
        />
      </Field>
      <Field label="Audit trail">
        <Checkbox
          defaultChecked
          disabled
          label="Retain immutable audit events (required)"
        />
      </Field>
    </Form>
  );
}
