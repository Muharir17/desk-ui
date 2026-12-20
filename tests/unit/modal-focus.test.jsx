import React, { useRef, useState } from 'react';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from '../../src/Dialog.jsx';
import { Popup } from '../../src/Popup.jsx';
import { Desktop, Window } from '../../src/Window.jsx';
import { renderWithUI } from '../setup.js';

function DialogExample() {
  const [open, setOpen] = useState(false);
  const initial = useRef(null);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open settings</button>
      <Dialog open={open} title="Settings" onClose={() => setOpen(false)} initialFocusRef={initial}>
        <input aria-label="Project" ref={initial} />
        <button>Save settings</button>
      </Dialog>
    </>
  );
}

describe('focus in modal surfaces', () => {
  it('honors the initial ref, wraps Tab in both directions, and restores the trigger', async () => {
    const user = userEvent.setup();
    renderWithUI(<DialogExample />);
    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Settings' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('textbox', { name: 'Project' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Save settings' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Tutup' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Save settings' })).toHaveFocus();
    act(() => trigger.focus());
    expect(screen.getByRole('button', { name: 'Save settings' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('keeps focus on the dialog itself when it has no enabled tab stops', async () => {
    const user = userEvent.setup();
    renderWithUI(<Dialog aria-label="Status"><button disabled>Wait</button></Dialog>);
    const dialog = screen.getByRole('dialog', { name: 'Status' });
    expect(dialog).toHaveFocus();
    await user.tab();
    expect(dialog).toHaveFocus();
  });

  it('lets Escape close only the top dialog and returns focus to its launcher', async () => {
    const user = userEvent.setup();
    const closeOuter = vi.fn();
    function Nested() {
      const [inner, setInner] = useState(false);
      return (
        <Dialog title="Outer" onClose={closeOuter}>
          <button onClick={() => setInner(true)}>Open inner</button>
          <Dialog open={inner} title="Inner" onClose={() => setInner(false)}><button>Inside inner</button></Dialog>
        </Dialog>
      );
    }
    renderWithUI(<Nested />);
    const trigger = screen.getByRole('button', { name: 'Open inner' });
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Inner' })).toContainElement(document.activeElement);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Inner' })).not.toBeInTheDocument();
    expect(closeOuter).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it('allows focus in a portaled popup and closes the popup before the dialog', async () => {
    const user = userEvent.setup();
    const closeDialog = vi.fn();
    function WithPopup() {
      const [popup, setPopup] = useState(false);
      return (
        <Dialog title="Editor" onClose={closeDialog}>
          <button onClick={() => setPopup(true)}>Open popup</button>
          {popup && <Popup x={10} y={10} onClose={() => setPopup(false)}><button>Popup action</button></Popup>}
        </Dialog>
      );
    }
    renderWithUI(<WithPopup />);
    await user.click(screen.getByRole('button', { name: 'Open popup' }));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Popup action' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Popup action' })).not.toBeInTheDocument();
    expect(closeDialog).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Open popup' })).toHaveFocus();
  });

  it('makes modal Windows trap focus without changing the default Window behavior', async () => {
    const user = userEvent.setup();
    function Windows() {
      const [open, setOpen] = useState(false);
      return (
        <Desktop>
          <button onClick={() => setOpen(true)}>Open window</button>
          <Window title="Inspector"><button>Inspector action</button></Window>
          {open && <Window modal title="Editor" onClose={() => setOpen(false)}><button>Editor action</button></Window>}
        </Desktop>
      );
    }
    renderWithUI(<Windows />);
    const trigger = screen.getByRole('button', { name: 'Open window' });
    expect(screen.getByRole('dialog', { name: 'Inspector' })).not.toHaveAttribute('aria-modal');
    await user.click(trigger);
    const modal = screen.getByRole('dialog', { name: 'Editor' });
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toContainElement(document.activeElement);
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Editor action' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Editor' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
