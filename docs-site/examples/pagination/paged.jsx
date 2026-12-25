import React, { useState } from 'react';
import { Pagination } from 'deskui/Pagination';
import { List } from 'deskui/List';

const ALL = Array.from({ length: 86 }, (_, i) => ({
  id: i + 1,
  text: `Invoice INV-${String(1024 + i)}`,
}));

export default function PagedList() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const rows = ALL.slice(page * pageSize, (page + 1) * pageSize);
  return (
    <div style={{ maxWidth: 420 }}>
      <List data={rows} itemHeight={30} aria-label="Invoices" style={{ maxHeight: 260, overflow: 'auto' }} />
      <Pagination
        page={page}
        onChange={setPage}
        total={ALL.length}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        pageSizes={[10, 20, 40]}
      />
    </div>
  );
}
