import React, { useState } from 'react';
import { FileUpload } from 'deskui/FileUpload';

const INITIAL_FILES = [
  {
    id: 'seed-1',
    file:
      typeof File === 'function'
        ? new File(['Sample specification'], 'packing-manifest.pdf', {
            type: 'application/pdf',
          })
        : null,
    name: 'packing-manifest.pdf',
    size: 18432,
    error: null,
  },
];

export default function FileUploadBasicExample() {
  const [files, setFiles] = useState(INITIAL_FILES);

  return (
    <div className="flex flex-col gap-2">
      <FileUpload
        value={files}
        onChange={setFiles}
        accept=".pdf,.png,.jpg"
        maxSize={2 * 1024 * 1024}
        hint="PDF, PNG, or JPG up to 2 MB each"
      />
      <div className="text-xs text-dui-muted">
        Ready to attach: {files.filter((f) => !f.error).length} valid file(s)
      </div>
    </div>
  );
}
