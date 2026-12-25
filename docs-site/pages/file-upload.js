export default {
  title: 'FileUpload',
  group: 'Forms',
  order: 90,
  summary: 'Client-side drag-and-drop and click-to-browse file picker with removable file rows, localized sizes, and per-file size limits.',
  symbols: ['FileUpload'],
  types: ['UploadedFile'],
  examples: [
    {
      file: 'basic',
      title: 'Drop zone with file list and maxSize',
      description: 'FileUpload collects selected File objects in memory without performing network requests. Files exceeding maxSize display a localized error so users can remove them.',
    },
    {
      file: 'single-file',
      title: 'Single-file replacement',
      description: 'Set multiple={false} when a field accepts only one file and choosing another should replace the previous entry.',
    },
  ],
  keyboard: [
    {
      keys: 'Enter / Space',
      action: 'Opens the system file chooser when the drop zone is focused.',
    },
  ],
  notes: [
    {
      title: 'Uploading selected files',
      body: '`FileUpload` never uploads files automatically. Read the `UploadedFile[]` array from `onChange`, filter out entries that have an `error` string, and append each `entry.file` to a `FormData` request when submitting to your server. Forwarding a `ref` points to the hidden `<input type="file">` element.',
    },
  ],
};
