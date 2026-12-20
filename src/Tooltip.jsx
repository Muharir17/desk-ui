import React, { useRef, useState } from 'react';
import { Popup } from './Popup.jsx';

/* =========================================================================
   Tooltip — bungkus elemen apa saja.
   ========================================================================= */
export function Tooltip({ text, children, placement = 'bottom', delay = 350 }) {
  const [rect, setRect] = useState(null);
  const t = useRef();
  const show = (e) => { const r = e.currentTarget.getBoundingClientRect(); clearTimeout(t.current); t.current = setTimeout(() => setRect(r), delay); };
  const hide = () => { clearTimeout(t.current); setRect(null); };
  return (
    <span className="dui-tip-anchor" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      {rect && (
        <Popup className="dui-tooltip" x={placement === 'right' ? rect.right + 6 : rect.left}
          y={placement === 'right' ? rect.top : placement === 'top' ? rect.top - 34 : rect.bottom + 6} flipY={rect.top - 6}>
          {text}
        </Popup>
      )}
    </span>
  );
}
