import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { Panel } from 'deskui/Layout';

export default function PanelExample() {
  const [runs, setRuns] = useState(0);
  return (
    <Panel
      title="Quality checks" icon="check" collapsible padded
      tools={<Button size="sm" icon="refresh" onClick={() => setRuns((value) => value + 1)}>Refresh</Button>}
      footer="Checks run inside this example do not leave the browser"
    >
      <p style={{ marginTop: 0 }}>Three dimensional checks are ready.</p>
      <p>Refresh ran <output aria-live="polite">{runs}</output> times. Use the header button or double-click the header to collapse this panel.</p>
    </Panel>
  );
}
