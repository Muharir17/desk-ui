import React, { useState } from 'react';
import { Form, Field, NumberInput } from 'deskui/Form';

export default function NumberInputExample() {
  const [quantity, setQuantity] = useState(12);
  const [discount, setDiscount] = useState(7.5);
  const unitPrice = 25;
  const subtotal = quantity * unitPrice * (1 - discount / 100);

  return (
    <Form labelWidth={120}>
      <Field label="Quantity" hint="1 to 500 units">
        {(control) => (
          <NumberInput
            id={control.id}
            value={quantity}
            onChange={setQuantity}
            min={1}
            max={500}
            step={1}
          />
        )}
      </Field>
      <Field label="Discount (%)" hint="Step 0.5%, max 50%">
        {(control) => (
          <NumberInput
            id={control.id}
            value={discount}
            onChange={setDiscount}
            min={0}
            max={50}
            step={0.5}
          />
        )}
      </Field>
      <Field label="Unit price">
        {(control) => (
          <NumberInput id={control.id} value={unitPrice} disabled />
        )}
      </Field>
      <div className="text-xs text-dui-muted pt-1">
        Estimated total: <b className="text-dui-text">${subtotal.toFixed(2)}</b>
      </div>
    </Form>
  );
}
