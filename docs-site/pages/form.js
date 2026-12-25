export default {
  title: 'Form',
  group: 'Forms',
  order: 10,
  summary: 'Structured form layouts, accessible field labels and hints, synchronous submit validation, and external submit buttons.',
  symbols: ['Form', 'Field', 'FieldSet', 'FormRow'],
  types: ['FieldControlProps'],
  examples: [
    {
      file: 'layout',
      title: 'Layout, fieldsets, and rows',
      description: 'Switch between left-aligned and stacked labels, group related fields in a FieldSet, and arrange fields side by side with FormRow.',
    },
    {
      file: 'validation',
      title: 'Synchronous validation on submit',
      description: 'Attach a validate(values) rule to Field and spread the render function control props onto the input to connect its label, hint, and error message.',
    },
    {
      file: 'external-submit',
      title: 'Submit button outside the form',
      description: 'Give Form an id and link external submit or reset buttons with the HTML form attribute, such as inside a panel or dialog footer.',
    },
  ],
  keyboard: [
    {
      keys: 'Enter',
      action: 'Submits the enclosing form from a focused single-line input and runs all mounted Field validators.',
    },
  ],
  notes: [
    {
      title: 'Validation flow and native constraints',
      body: '`Form` calls `event.preventDefault()` on submit, builds `new FormData(form, submitter)`, runs every mounted `Field` `validate` function, and invokes `onSubmit` only when every rule returns nothing. Validation messages update on each submit attempt.\n\nNative HTML constraints such as `required` on an `<input>` run before React receives the submit event. Add `noValidate` to `Form` when `Field` `validate` rules should present all validation feedback. The `Field` `required` prop adds a visual `*` marker to the label; add `aria-required="true"` to the control when using custom rules.',
    },
    {
      title: 'Wiring labels, hints, and server errors',
      body: 'Pass a render function to `Field` (`{(control) => <Input {...control} name="email" />}`) to wire `id`, `aria-invalid`, and `aria-describedby` automatically. Controls without a `name` attribute (such as `DatePicker` or `NumberInput`) are omitted from `FormData`; validate them from controlled React state or pair them with `<input type="hidden" name="..." />`.\n\nPass server feedback through the `Field` `error` prop. When both `validate` and `error` are supplied, an active `validate` message takes priority until the next submit passes.',
    },
  ],
};
