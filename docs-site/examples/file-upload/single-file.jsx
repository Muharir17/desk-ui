import React, { useState } from 'react';
import { Form, Field } from 'deskui/Form';
import { FileUpload } from 'deskui/FileUpload';

export default function FileUploadSingleExample() {
  const [files, setFiles] = useState([]);

  return (
    <Form labelPosition="top">
      <Field label="CSV import file">
        <FileUpload
          multiple={false}
          accept=".csv,text/csv"
          maxSize={1024 * 1024}
          value={files}
          onChange={setFiles}
          hint="Single .csv file, max 1 MB"
        />
      </Field>
    </Form>
  );
}
