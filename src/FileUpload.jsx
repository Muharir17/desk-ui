import React, { useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   FileUpload — area seret & lepas + daftar berkas (seperti SimpleVault).
   Berkas tidak diunggah otomatis; terima lewat onChange(files).
   ========================================================================= */
export const FileUpload = React.forwardRef(function FileUpload({ value, defaultValue = [], onChange, accept, multiple = true, maxSize, className, hint }, forwardedRef) {
  const { t, formatFileSize } = useLocale();
  const [files, setFiles] = useControlled(value, defaultValue, onChange);
  const [over, setOver] = useState(false);
  const input = useRef(null);
  React.useImperativeHandle(forwardedRef, () => input.current, []);
  const add = (list) => {
    const arr = [...list].map((f) => ({
      id: Math.random().toString(36).slice(2),
      file: f,
      name: f.name,
      size: f.size,
      error: maxSize && f.size > maxSize ? t('uploadExceeds', { size: formatFileSize(maxSize) }) : null,
    }));
    setFiles(multiple ? [...files, ...arr] : arr.slice(0, 1));
  };
  return (
    <div className={cx('dui-upload', className)}>
      <div className={cx('dui-upload-drop', over && 'is-over')} role="button" tabIndex={0}
        onClick={() => input.current.click()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <Icon name="upload" size={22} />
        <span><b>{t('uploadDropStrong')}</b> {t('uploadDropRest')}</span>
        {hint && <small>{hint}</small>}
        <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </div>
      {files.length > 0 && (
        <div className="dui-upload-list">
          {files.map((f) => (
            <div key={f.id} className={cx('dui-upload-item', f.error && 'is-error')}>
              <Icon name="file" />
              <span className="dui-upload-name">{f.name}</span>
              <span className="dui-upload-size">{f.error || formatFileSize(f.size)}</span>
              <button type="button" aria-label={t('uploadRemoveFile', { name: f.name })} onClick={() => setFiles(files.filter((x) => x.id !== f.id))}><Icon name="close" size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
