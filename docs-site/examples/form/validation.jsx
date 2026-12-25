import React, { useState } from 'react';
import { Form, Field, Input } from 'deskui/Form';
import { Button } from 'deskui/Button';

export default function FormValidationExample() {
  const [saved, setSaved] = useState(null);

  return (
    <Form
      noValidate
      labelWidth={120}
      onSubmit={(event) => {
        const data = new FormData(event.currentTarget);
        setSaved(`${data.get('guest')} (${data.get('email')})`);
      }}
    >
      <Field
        label="Guest name"
        required
        hint="Enter the primary guest on the reservation."
        validate={(values) => {
          if (!String(values.get('guest') ?? '').trim()) {
            return 'Enter the guest name.';
          }
        }}
      >
        {(control) => (
          <Input
            {...control}
            name="guest"
            aria-required="true"
            placeholder="Alex Sample"
          />
        )}
      </Field>

      <Field
        label="Email"
        required
        validate={(values) => {
          const email = String(values.get('email') ?? '').trim();
          if (!email) return 'Enter a contact email.';
          if (!email.includes('@')) return 'Enter a valid email address.';
        }}
      >
        {(control) => (
          <Input
            {...control}
            name="email"
            type="email"
            aria-required="true"
            placeholder="alex.sample@example.test"
          />
        )}
      </Field>

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" variant="primary" icon="save">
          Save booking
        </Button>
        {saved && (
          <span className="text-xs text-dui-muted">Saved: {saved}</span>
        )}
      </div>
    </Form>
  );
}
