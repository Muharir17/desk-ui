import React from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';

export function TitleBar({ icon, title, titleId, onClose, onMinimize, onMaximize, maximized, onPointerDown, onDoubleClick }) {
  const { t } = useLocale();
  const min = t('windowMinimize');
  const max = maximized ? t('windowRestore') : t('windowMaximize');
  const close = t('close');
  return (
    <div className="dui-win-title" onPointerDown={onPointerDown} onDoubleClick={onDoubleClick}>
      {icon && <Icon name={icon} className="dui-win-icon" />}
      <div id={titleId} className="dui-win-text">{title}</div>
      <div className="dui-win-btns" onPointerDown={(e) => e.stopPropagation()}>
        {onMinimize && <button type="button" className="dui-win-btn is-min" onClick={onMinimize} aria-label={min} data-dui-tip={min}><Icon name="minimize" size={12} /></button>}
        {onMaximize && <button type="button" className="dui-win-btn is-max" onClick={onMaximize} aria-label={max} data-dui-tip={max}><Icon name={maximized ? 'restore' : 'maximize'} size={12} /></button>}
        {onClose && <button type="button" className="dui-win-btn is-close" onClick={onClose} aria-label={close} data-dui-tip={close}><Icon name="close" size={12} /></button>}
      </div>
    </div>
  );
}
