import React from 'react';
import { createRoot } from 'react-dom/client';
import DocsApp from './app.jsx';
import { pages, loadProps } from 'virtual:docs-registry';

createRoot(document.getElementById('root')).render(<DocsApp pages={pages} loadProps={loadProps} />);
