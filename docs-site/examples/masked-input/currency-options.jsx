import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { CurrencyInput } from 'deskui/MaskedInput';

export default function CurrencyOptionsExample() {
  const [budget, setBudget] = useState(1450.75);
  const [variance, setVariance] = useState(-125.5);

  return (
    <Form labelWidth={130}>
      <Field label="Project budget" hint="Clamped to 50–10,000 USD on blur.">
        {(control) => (
          <CurrencyInput
            {...control}
            currency="USD"
            decimals={2}
            min={50}
            max={10000}
            value={budget}
            onChange={setBudget}
          />
        )}
      </Field>

      <Field label="Cost adjustment" hint="Negative values enabled.">
        {(control) => (
          <CurrencyInput
            {...control}
            currency="USD"
            decimals={2}
            allowNegative
            value={variance}
            onChange={setVariance}
          />
        )}
      </Field>

      <div className="text-xs text-dui-muted">
        Numeric values:{' '}
        <code className="font-mono">
          budget={String(budget)}, adjustment={String(variance)}
        </code>
      </div>
    </Form>
  );
}
