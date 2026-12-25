import React, { useState } from 'react';
import { Avatar } from 'deskui/Avatar';
import { Button } from 'deskui/Button';

export default function AvatarEditableExample() {
  const [photo, setPhoto] = useState(null);

  return (
    <div className="flex items-center gap-4">
      <Avatar
        name="Jane Example"
        size={56}
        editable
        src={photo}
        onChange={setPhoto}
      />
      <div className="flex flex-col gap-1.5">
        <div className="font-semibold">Jane Example</div>
        <div className="text-xs text-dui-muted">
          Click the avatar to choose a local image file.
        </div>
        {photo && (
          <div>
            <Button size="sm" onClick={() => setPhoto(null)}>
              Remove photo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
