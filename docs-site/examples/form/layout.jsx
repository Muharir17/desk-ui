import React, { useState } from 'react';
import { Form, Field, FieldSet, FormRow, Input, Combo } from 'deskui/Form';
import { ToggleGroup } from 'deskui/ToggleGroup';

export default function FormLayoutExample() {
  const [labelPosition, setLabelPosition] = useState('left');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-xs text-dui-muted">Label position:</span>
        <ToggleGroup
          size="sm"
          value={labelPosition}
          onChange={setLabelPosition}
          options={[
            { value: 'left', text: 'Left' },
            { value: 'top', text: 'Top' },
          ]}
        />
      </div>

      <Form labelPosition={labelPosition} labelWidth={100}>
        <FieldSet legend="Contact details">
          <FormRow>
            <Field label="Full name" required>
              {(control) => <Input {...control} defaultValue="Jane Example" />}
            </Field>
            <Field label="Role">
              {(control) => (
                <Combo
                  {...control}
                  options={['Analyst', 'Coordinator', 'Reviewer']}
                  defaultValue="Coordinator"
                />
              )}
            </Field>
          </FormRow>
          <Field label="Work email" hint="Used for system notifications only.">
            {(control) => (
              <Input
                {...control}
                type="email"
                icon="mail"
                defaultValue="jane.example@example.test"
              />
            )}
          </Field>
        </FieldSet>
      </Form>
    </div>
  );
}
