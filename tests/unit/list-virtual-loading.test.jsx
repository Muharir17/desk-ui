import React from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { List } from '../../src/List.jsx';

it('observes a virtual list only while its viewport is mounted', () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  const data = [{ id: 1, text: 'One' }, { id: 2, text: 'Two' }];
  const template = (item) => item.text;

  vi.stubGlobal('ResizeObserver', class {
    observe(element) { observe(element); }
    disconnect() { disconnect(); }
  });

  try {
    const view = render(<List data={data} template={template} itemHeight={24} virtualThreshold={1} loading />);
    expect(observe).not.toHaveBeenCalled();

    view.rerender(<List data={data} template={template} itemHeight={24} virtualThreshold={1} />);
    expect(observe).toHaveBeenCalledWith(screen.getByRole('listbox'));

    view.rerender(<List data={data} template={template} itemHeight={24} virtualThreshold={1} loading />);
    expect(disconnect).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
