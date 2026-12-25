import React from 'react';
import { Pane, Panel, Splitter } from 'deskui/Layout';

export default function SplitterExample() {
  return (
    <Splitter stateKey="docs-layout-splitter" style={{ height: 285, border: '1px solid var(--dui-border)' }}>
      <Pane key="navigation" size={190} min={140} max={300} collapsible>
        <Panel title="Navigation" icon="folder" padded>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Dashboard</li>
            <li>Inventory</li>
            <li>Purchasing</li>
            <li>Reports</li>
          </ul>
        </Panel>
      </Pane>
      <Pane key="details">
        <Panel title="Part details" icon="box" padded footer="Saved locally in the demonstration state key">
          <p style={{ marginTop: 0 }}><strong>Copper bearing</strong></p>
          <p>Drag the divider to resize the navigation pane. Double-click it to collapse or restore the pane.</p>
        </Panel>
      </Pane>
    </Splitter>
  );
}
