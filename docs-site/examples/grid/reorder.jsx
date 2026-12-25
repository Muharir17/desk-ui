import React from 'react';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'ticket', header: 'Ticket', width: 90 },
  { id: 'title', header: 'Title', width: 190 },
  { id: 'assignee', header: 'Assignee', width: 130 },
  { id: 'priority', header: 'Priority', width: 100 },
  { id: 'status', header: 'Status', width: 110 },
  { id: 'points', header: 'Points', type: 'number', width: 90 },
  { id: 'due', header: 'Due', width: 100 },
];

const tickets = [
  { id: 1, ticket: 'T-41', title: 'Slow report export', assignee: 'Ana', priority: 'High', status: 'Open', points: 5, due: 'Jan 05' },
  { id: 2, ticket: 'T-42', title: 'Grid column overflow', assignee: 'Ben', priority: 'Medium', status: 'Doing', points: 3, due: 'Jan 08' },
  { id: 3, ticket: 'T-43', title: 'Tree focus ring', assignee: 'Cleo', priority: 'Low', status: 'Open', points: 2, due: 'Jan 12' },
  { id: 4, ticket: 'T-44', title: 'PDF page numbers', assignee: 'Ana', priority: 'Medium', status: 'Review', points: 3, due: 'Jan 09' },
  { id: 5, ticket: 'T-45', title: 'Filter parse error', assignee: 'Dan', priority: 'High', status: 'Doing', points: 8, due: 'Jan 06' },
];

export default function ReorderGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 280 }}>
      <Grid columns={columns} data={tickets} reorderable leftSplit={1} rightSplit={1} stateKey="docs-grid-tickets" />
    </div>
  );
}
