import React, { useState } from 'react';
import { ColorPicker } from 'deskui/ColorPicker';

export default function ColorPickerInlineExample() {
  const [color, setColor] = useState('#2b6fdb');

  return (
    <div className="flex flex-wrap items-start gap-4">
      <ColorPicker inline value={color} onChange={setColor} />
      <div className="flex flex-col gap-1.5">
        <div
          className="w-36 h-24 rounded-dui border border-dui-border grid place-items-center font-mono text-xs"
          style={{
            background: color,
            color: '#ffffff',
            textShadow: '0 1px 2px rgba(0,0,0,0.65)',
          }}
        >
          {color}
        </div>
        <span className="text-xs text-dui-muted">Live swatch preview</span>
      </div>
    </div>
  );
}
