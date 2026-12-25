import React from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   Avatar — foto atau inisial; editable untuk unggah gambar.
   ========================================================================= */
export const Avatar = React.forwardRef(function Avatar({ name = '', src, defaultSrc = null, size = 48, editable = false, onChange, className }, forwardedRef) {
  const { t } = useLocale();
  const [img, setImg] = useControlled(src, defaultSrc, onChange);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
  const hue = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
  // Kuning sampai sian jauh lebih terang; digelapkan agar inisial putih tetap >= 4,5:1.
  const lightness = hue > 15 && hue < 210 ? 30 : 46;
  const body = img
    ? <img src={img} alt={name} />
    : <span style={{ fontSize: size * 0.38 }}>{initials || <Icon name="user" size={size * 0.5} />}</span>;
  const tip = editable ? t('avatarChangePhoto') : name;
  return (
    <label ref={forwardedRef} className={cx('dui-avatar', editable && 'is-editable', className)}
      style={{ width: size, height: size, background: img ? null : `hsl(${hue} 55% ${lightness}%)` }}
      aria-label={tip || undefined} {...(tip ? { 'data-dui-tip': tip } : null)}>
      {body}
      {editable && (
        <>
          <input type="file" accept="image/*" onChange={(e) => {
            const f = e.target.files[0];
            if (f) { const r = new FileReader(); r.onload = () => setImg(r.result); r.readAsDataURL(f); }
          }} />
          <span className="dui-avatar-edit"><Icon name="edit" size={14} /></span>
        </>
      )}
    </label>
  );
});

