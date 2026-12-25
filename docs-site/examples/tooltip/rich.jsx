import React from 'react';
import { Button } from 'deskui/Button';
import { Tooltip } from 'deskui/Tooltip';

export default function RichTooltipExample() {
  return (
    <Tooltip
      placement="left"
      text={(
        <span>
          <strong>Publishing is saved automatically.</strong><br />
          Review the price list before sharing it.
        </span>
      )}
    >
      <Button variant="primary" icon="upload">Publish catalog</Button>
    </Tooltip>
  );
}
