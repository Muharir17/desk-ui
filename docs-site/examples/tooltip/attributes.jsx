import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { useHotkeys } from 'deskui/Hotkeys';

export default function AttributeTooltipsExample() {
  const [saved, setSaved] = useState(0);
  const save = () => setSaved((value) => value + 1);
  useHotkeys([{ keys: 'F2', handler: save }]);

  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button icon="save" title="Save the current item" hotkey="F2" onClick={save}>Save</Button>
      <button type="button" className="dui-btn" data-dui-tip="Only inventory managers can approve prices" data-dui-tip-place="top">
        Approval locked
      </button>
      <span
        tabIndex={0}
        data-dui-tip-overflow
        style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}
      >
        Very long inventory category name
      </span>
      <output aria-live="polite">Saved {saved} times</output>
    </div>
  );
}
