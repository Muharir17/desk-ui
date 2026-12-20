import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { Popup } from './Popup.jsx';
import { cx, clamp, useControlled, pad2 } from './utils.js';

/* =========================================================================
   FileUpload — area seret & lepas + daftar berkas (seperti SimpleVault).
   Berkas tidak diunggah otomatis; terima lewat onChange(files).
   ========================================================================= */
const fsize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : b >= 1024 ? Math.round(b / 1024) + ' KB' : b + ' B');

export function FileUpload({ value, defaultValue = [], onChange, accept, multiple = true, maxSize, className, hint }) {
  const [files, setFiles] = useControlled(value, defaultValue, onChange);
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const add = (list) => {
    const arr = [...list].map((f) => ({ id: Math.random().toString(36).slice(2), file: f, name: f.name, size: f.size, error: maxSize && f.size > maxSize ? 'Melebihi ' + fsize(maxSize) : null }));
    setFiles(multiple ? [...files, ...arr] : arr.slice(0, 1));
  };
  return (
    <div className={cx('dui-upload', className)}>
      <div className={cx('dui-upload-drop', over && 'is-over')} role="button" tabIndex={0}
        onClick={() => input.current.click()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <Icon name="upload" size={22} />
        <span><b>Seret berkas ke sini</b> atau klik untuk memilih</span>
        {hint && <small>{hint}</small>}
        <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </div>
      {files.length > 0 && (
        <div className="dui-upload-list">
          {files.map((f) => (
            <div key={f.id} className={cx('dui-upload-item', f.error && 'is-error')}>
              <Icon name="file" />
              <span className="dui-upload-name">{f.name}</span>
              <span className="dui-upload-size">{f.error || fsize(f.size)}</span>
              <button type="button" aria-label={'Hapus ' + f.name} onClick={() => setFiles(files.filter((x) => x.id !== f.id))}><Icon name="close" size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
