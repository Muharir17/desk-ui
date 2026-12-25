import React, { useState } from 'react';
import { Button, Progress, StatusBar, StatusItem } from 'deskui/Button';

export default function StatusProgress() {
  const [value, setValue] = useState(35);
  const update = (step) => setValue((current) => Math.max(0, Math.min(100, current + step)));

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Progress value={value} label={`Processing ${value}%`} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button size="sm" onClick={() => update(-10)}>Decrease</Button>
        <Button size="sm" variant="primary" onClick={() => update(10)}>Increase</Button>
      </div>
      <StatusBar>
        <StatusItem icon="refresh">Synchronized</StatusItem>
        <StatusItem grow>{value}% complete</StatusItem>
        <StatusItem>Local copy</StatusItem>
      </StatusBar>
    </div>
  );
}
