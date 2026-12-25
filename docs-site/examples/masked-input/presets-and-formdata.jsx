import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { MaskedInput, CurrencyInput } from 'deskui/MaskedInput';
import { Button } from 'deskui/Button';

export default function MaskedPresetsAndFormDataExample() {
  const [payload, setPayload] = useState(null);

  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-xs text-dui-muted">
        All identifiers below are fictitious placeholders. Masks check format and length only.
      </p>

      <Form
        noValidate
        labelWidth={120}
        onSubmit={(event) => {
          setPayload(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Field
          label="NIK"
          required
          hint="16 digits"
          validate={(values) => {
            if (String(values.get('nik') ?? '').length !== 16) {
              return 'Enter all 16 digits of the NIK format.';
            }
          }}
        >
          {(control) => (
            <MaskedInput
              {...control}
              mask="nik"
              name="nik"
              defaultValue="1111222233334444"
            />
          )}
        </Field>

        <Field label="NPWP" hint="15-digit or 16-digit tax format">
          {(control) => (
            <MaskedInput
              {...control}
              mask="npwp"
              name="npwp"
              defaultValue="000000000000000"
            />
          )}
        </Field>

        <Field label="Phone" hint="Accepts 08…, 628…, or +628…">
          {(control) => (
            <MaskedInput
              {...control}
              mask="phone"
              name="phone"
              defaultValue="081200000000"
            />
          )}
        </Field>

        <Field label="Voucher code" hint="Custom mask INV-AA/9999">
          {(control) => (
            <MaskedInput
              {...control}
              mask="INV-AA/9999"
              name="voucher"
              defaultValue="AB0104"
            />
          )}
        </Field>

        <Field label="Requested amount">
          {(control) => (
            <CurrencyInput
              {...control}
              name="amount"
              defaultValue={1250000}
              min={0}
            />
          )}
        </Field>

        <div className="flex gap-2 pt-1">
          <Button type="submit" variant="primary">
            Inspect FormData
          </Button>
          <Button type="reset" onClick={() => setPayload(null)}>
            Reset
          </Button>
        </div>
      </Form>

      {payload && (
        <pre className="m-0 p-2.5 rounded-dui bg-dui-surface-2 border border-dui-border font-mono text-xs overflow-auto">
          {JSON.stringify(payload, null, 2)}
        </pre>
      )}
    </div>
  );
}
