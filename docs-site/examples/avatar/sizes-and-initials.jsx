import React from 'react';
import { Avatar } from 'deskui/Avatar';

const SAMPLE_SVG_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<rect width="64" height="64" fill="#1e88e5"/>' +
      '<circle cx="32" cy="24" r="11" fill="#ffffff"/>' +
      '<path d="M14 56c2-11 10-17 18-17s16 6 18 17" fill="#ffffff"/>' +
      '</svg>',
  );

export default function AvatarSizesAndInitialsExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Jane Example" src={SAMPLE_SVG_AVATAR} size={56} />
      <Avatar name="Alex Sample" size={48} />
      <Avatar name="River" size={40} />
      <Avatar size={32} />
    </div>
  );
}
