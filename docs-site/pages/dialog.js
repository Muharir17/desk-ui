export default {
  title: 'Dialogs and message boxes',
  group: 'Layout & windows',
  order: 40,
  summary: 'Centered modal dialogs, direct message boxes, and promise-based alert, confirm, and prompt dialogs.',
  symbols: ['Dialog', 'MessageBox'],
  types: ['DialogProps', 'MessageBoxProps', 'MessageBoxButton', 'DialogOptions'],
  examples: [
    { file: 'custom', title: 'Controlled dialog', description: 'Open a small form dialog, move it by its title bar, and close it with a footer action.', height: 120 },
    { file: 'message-box', title: 'MessageBox with custom values', description: 'Use the public MessageBox component directly for a fixed confirmation workflow.', height: 120 },
    { file: 'promise', title: 'Promise-based dialogs', description: 'The useDialog hook opens alert, confirm, and prompt dialogs and resolves with their result.', height: 150 },
  ],
  keyboard: [
    { keys: 'Escape', action: 'Closes a dialog when `onClose` is supplied. A prompt MessageBox resolves as cancelled.' },
    { keys: 'Tab, Shift+Tab', action: 'Cycle focus inside the active dialog.' },
    { keys: 'Enter', action: 'In a prompt input, accepts the current text with the primary button.' },
  ],
  notes: [
    {
      title: 'Controlled visibility',
      body: 'Dialog renders only while `open` is true and a DeskUIProvider layer exists. The parent controls the state and normally sets it to false from `onClose`. Dialog can be dragged by its title bar but has no resize controls.',
    },
    {
      title: 'Focus and labels',
      body: 'Focus moves into the dialog when it opens and returns to the opener when it closes. Use a plain text `title` or pass `aria-label`; pass `initialFocusRef` when the first focusable control is not the right starting point.',
    },
    {
      title: 'MessageBox results',
      body: 'MessageBox calls `onDone` with the chosen button value. For `type="prompt"` it passes the input text, or `null` when cancelled. Its default button is a localized primary OK button with value `true`.',
    },
    {
      title: 'useDialog',
      body: '`useDialog()` returns `alert`, `confirm`, and `prompt` methods. Their promises resolve with the configured button values: true for the default alert OK, true or false for default confirm buttons, and text or null for the default prompt. In `alert` and `confirm`, custom `buttons` can return any value; `prompt` always resolves with the text or `null`. The full hook API is documented with DeskUIProvider.',
      code: `const dialog = useDialog();

async function handleDiscard() {
  if (await dialog.confirm('Discard changes?')) discard();
}`,
    },
  ],
};
