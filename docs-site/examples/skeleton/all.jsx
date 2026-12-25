import React from 'react';
import { Skeleton, SkeletonText, SkeletonTable, SkeletonCards, SkeletonChart, SkeletonList } from 'deskui/Skeleton';

const section = { marginBottom: 24 };
const caption = { margin: '0 0 6px', fontWeight: 600 };

export default function AllSkeletons() {
  return (
    <div>
      <div style={section}>
        <p style={caption}>Skeleton</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Skeleton circle height={36} />
          <Skeleton width="40%" />
          <Skeleton width="25%" />
        </div>
      </div>
      <div style={section}>
        <p style={caption}>SkeletonText</p>
        <SkeletonText lines={3} />
      </div>
      <div style={section}>
        <p style={caption}>SkeletonTable</p>
        <SkeletonTable rows={4} columns={4} />
      </div>
      <div style={section}>
        <p style={caption}>SkeletonCards</p>
        <SkeletonCards count={3} minItemWidth={160} height={90} />
      </div>
      <div style={section}>
        <p style={caption}>SkeletonChart</p>
        <SkeletonChart height={160} />
      </div>
      <div style={section}>
        <p style={caption}>SkeletonList</p>
        <SkeletonList count={3} />
      </div>
    </div>
  );
}
