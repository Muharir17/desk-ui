import React, { useState } from 'react';
import { Form, Field, Input } from 'deskui/Form';
import { Button } from 'deskui/Button';
import { Panel } from 'deskui/Layout';

export default function ExternalSubmitExample() {
  const [status, setStatus] = useState('Ready');

  return (
    <Panel
      title="Workspace profile"
      icon="settings"
      padded
      footer={
        <>
          <span className="text-xs text-dui-muted mr-auto self-center">
            {status}
          </span>
          <Button type="reset" form="workspace-profile-form">
            Reset
          </Button>
          <Button type="submit" form="workspace-profile-form" variant="primary">
            Apply
          </Button>
        </>
      }
    >
      <Form
        id="workspace-profile-form"
        noValidate
        labelWidth={110}
        onReset={() => setStatus('Reset to defaults')}
        onSubmit={(event) => {
          const data = new FormData(event.currentTarget);
          setStatus(`Applied: ${data.get('workspace')}`);
        }}
      >
        <Field
          label="Workspace"
          required
          validate={(values) => {
            if (!String(values.get('workspace') ?? '').trim()) {
              return 'Enter a workspace name.';
            }
          }}
        >
          {(control) => (
            <Input
              {...control}
              name="workspace"
              aria-required="true"
              defaultValue="Northwind Sandbox"
            />
          )}
        </Field>
        <Field label="Owner">
          {(control) => (
            <Input {...control} name="owner" defaultValue="River Test" />
          )}
        </Field>
      </Form>
    </Panel>
  );
}
