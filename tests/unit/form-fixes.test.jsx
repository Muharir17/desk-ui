import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { NumberInput, RadioGroup, Combo, Calendar } from '../../src/Form.jsx';
import { CheckboxGroup, ToggleGroup } from '../../src/ToggleGroup.jsx';
import { MultiCombo } from '../../src/MultiCombo.jsx';
import { ColorPicker } from '../../src/ColorPicker.jsx';
import { Slider } from '../../src/Slider.jsx';
import { TimePicker } from '../../src/TimePicker.jsx';

expect.extend({ toHaveNoViolations });

const auditAxe = (container) =>
  axe(container, { rules: { 'color-contrast': { enabled: false } } });

describe('1. Option disabled, MultiCombo icon, and MultiCombo listbox structure', () => {
  it('disables native inputs/buttons and blocks clicks in RadioGroup, CheckboxGroup, and ToggleGroup', async () => {
    const user = userEvent.setup();
    const onRadio = vi.fn();
    const onCheck = vi.fn();
    const onToggleSingle = vi.fn();
    const onToggleMulti = vi.fn();

    const opts = [
      { value: 'a', text: 'Alpha' },
      { value: 'b', text: 'Beta', disabled: true },
      { value: 'c', text: 'Gamma', disabled: true },
    ];

    const { container } = renderWithUI(
      <div>
        <RadioGroup options={opts} defaultValue="a" onChange={onRadio} />
        <CheckboxGroup options={opts} defaultValue={['c']} onChange={onCheck} />
        <ToggleGroup options={opts} defaultValue="a" onChange={onToggleSingle} />
        <ToggleGroup multi options={opts} defaultValue={['c']} onChange={onToggleMulti} />
      </div>,
    );

    const betaRadio = screen.getAllByRole('radio', { name: 'Beta' });
    // First is native input[type=radio], second is ToggleGroup button[role=radio]
    expect(betaRadio[0]).toBeDisabled();
    expect(betaRadio[0].closest('label')).toHaveClass('is-disabled');
    expect(betaRadio[1]).toBeDisabled();

    const betaCheck = screen.getByRole('checkbox', { name: 'Beta' });
    const gammaCheck = screen.getByRole('checkbox', { name: 'Gamma' });
    expect(betaCheck).toBeDisabled();
    expect(gammaCheck).toBeDisabled();
    expect(gammaCheck).toBeChecked();
    expect(betaCheck.closest('label')).toHaveClass('is-disabled');

    const betaMultiBtn = screen.getByRole('button', { name: 'Beta' });
    const gammaMultiBtn = screen.getByRole('button', { name: 'Gamma' });
    expect(betaMultiBtn).toBeDisabled();
    expect(gammaMultiBtn).toBeDisabled();

    await user.click(betaRadio[0]);
    await user.click(betaRadio[1]);
    await user.click(betaCheck);
    await user.click(gammaCheck);
    await user.click(betaMultiBtn);
    await user.click(gammaMultiBtn);

    expect(onRadio).not.toHaveBeenCalled();
    expect(onCheck).not.toHaveBeenCalled();
    expect(onToggleSingle).not.toHaveBeenCalled();
    expect(onToggleMulti).not.toHaveBeenCalled();
    expect(gammaCheck).toBeChecked();

    // Verify disabled styles exist in deskui.css for all option widgets
    const css = readFileSync('src/styles/deskui.css', 'utf8');
    expect(css).toContain('.dui-check.is-disabled');
    expect(css).toContain('.dui-seg button:disabled');
    expect(css).toContain('.dui-listpop-item.is-disabled');
    expect(css).toContain('.dui-chip button:disabled');
    expect(container.querySelectorAll('.is-disabled').length).toBeGreaterThanOrEqual(4);
  });

  it('Combo marks disabled options aria-disabled, blocks click/Enter, and skips disabled at start, middle, end, or all', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const edgeOpts = [
      { value: 'a', text: 'Alpha', disabled: true },
      { value: 'b', text: 'Beta' },
      { value: 'c', text: 'Charlie', disabled: true },
      { value: 'd', text: 'Delta' },
      { value: 'e', text: 'Echo', disabled: true },
    ];

    const { unmount } = renderWithUI(
      <Combo options={edgeOpts} placeholder="Pick item" onChange={onChange} />,
    );
    const input = screen.getByRole('combobox');
    await user.click(input);

    const alphaOpt = screen.getByRole('option', { name: 'Alpha' });
    const betaOpt = screen.getByRole('option', { name: 'Beta' });
    const charlieOpt = screen.getByRole('option', { name: 'Charlie' });
    const deltaOpt = screen.getByRole('option', { name: 'Delta' });
    const echoOpt = screen.getByRole('option', { name: 'Echo' });

    expect(alphaOpt).toHaveAttribute('aria-disabled', 'true');
    expect(alphaOpt).toHaveClass('is-disabled');
    expect(charlieOpt).toHaveAttribute('aria-disabled', 'true');
    expect(echoOpt).toHaveAttribute('aria-disabled', 'true');

    // First option is disabled -> initial highlight starts on Beta
    expect(betaOpt).toHaveClass('is-hi');
    // ArrowUp stays on Beta because Alpha is disabled
    await user.keyboard('{ArrowUp}');
    expect(betaOpt).toHaveClass('is-hi');

    // ArrowDown skips Charlie and lands on Delta
    await user.keyboard('{ArrowDown}');
    expect(deltaOpt).toHaveClass('is-hi');

    // ArrowDown stays on Delta because Echo (last) is disabled
    await user.keyboard('{ArrowDown}');
    expect(deltaOpt).toHaveClass('is-hi');

    // Clicking disabled option does nothing and leaves popup open
    await user.click(alphaOpt);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Enter selects highlighted enabled option (Delta)
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('d');
    unmount();

    // All options disabled: no highlight, Enter and click do nothing
    const onAllDisabled = vi.fn();
    renderWithUI(
      <Combo
        options={[
          { value: 'x', text: 'X-Ray', disabled: true },
          { value: 'y', text: 'Yankee', disabled: true },
        ]}
        onChange={onAllDisabled}
      />,
    );
    const allInput = screen.getByRole('combobox');
    await user.click(allInput);
    expect(document.querySelector('.dui-listpop-item.is-hi')).toBeNull();
    await user.keyboard('{ArrowDown}{ArrowUp}{Enter}');
    expect(onAllDisabled).not.toHaveBeenCalled();
  });

  it('MultiCombo wraps options in an accessible aria-multiselectable listbox with tools outside, renders icons, skips disabled, and locks already-selected disabled options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledMulti({ initial = ['locked'] }) {
      const [val, setVal] = useState(initial);
      return (
        <MultiCombo
          placeholder="Select teams"
          value={val}
          onChange={(next) => {
            setVal(next);
            onChange(next);
          }}
          options={[
            { value: 'offFirst', text: 'Archived', icon: 'folder', disabled: true },
            { value: 'ops', text: 'Operations', icon: 'warehouse' },
            { value: 'locked', text: 'Compliance', icon: 'lock', disabled: true },
            { value: 'it', text: 'Engineering', icon: 'settings' },
            { value: 'offLast', text: 'Frozen', icon: 'box', disabled: true },
          ]}
        />
      );
    }

    const { container, unmount } = renderWithUI(<ControlledMulti />, {
      providerProps: { locale: 'en' },
    });

    // Chip renders icon and disabled remove button for locked option
    const lockedChip = container.querySelector('.dui-chip');
    expect(lockedChip).toHaveTextContent('Compliance');
    expect(lockedChip.querySelector('.dui-icon-lock')).toBeInTheDocument();
    const lockedRemoveBtn = within(lockedChip).getByRole('button', { name: 'Remove' });
    expect(lockedRemoveBtn).toBeDisabled();
    fireEvent.click(lockedRemoveBtn);
    expect(onChange).not.toHaveBeenCalled();

    const input = screen.getByLabelText('Select teams');
    await user.click(input);

    // Listbox structure: accessible name, aria-multiselectable, tools outside listbox
    const listbox = screen.getByRole('listbox', { name: 'List' });
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
    expect(within(listbox).queryByRole('button', { name: 'Select all' })).toBeNull();
    expect(within(listbox).queryByRole('button', { name: 'Clear' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Select all' })).toBeInTheDocument();
    expect(await auditAxe(container)).toHaveNoViolations();

    // Option icons & aria-disabled
    const archivedOpt = within(listbox).getByRole('option', { name: 'Archived' });
    const opsOpt = within(listbox).getByRole('option', { name: 'Operations' });
    const lockedOpt = within(listbox).getByRole('option', { name: 'Compliance' });
    const itOpt = within(listbox).getByRole('option', { name: 'Engineering' });
    const frozenOpt = within(listbox).getByRole('option', { name: 'Frozen' });

    expect(opsOpt.querySelector('.dui-icon-warehouse')).toBeInTheDocument();
    expect(archivedOpt).toHaveAttribute('aria-disabled', 'true');
    expect(lockedOpt).toHaveAttribute('aria-disabled', 'true');
    expect(frozenOpt).toHaveAttribute('aria-disabled', 'true');

    // Keyboard skips disabled first, middle, and last options
    expect(opsOpt).toHaveClass('is-hi');
    await user.keyboard('{ArrowUp}');
    expect(opsOpt).toHaveClass('is-hi');
    await user.keyboard('{ArrowDown}');
    expect(itOpt).toHaveClass('is-hi');
    await user.keyboard('{ArrowDown}');
    expect(itOpt).toHaveClass('is-hi');

    // Clicking disabled options neither selects Archived nor deselects Compliance
    await user.click(archivedOpt);
    await user.click(lockedOpt);
    expect(onChange).not.toHaveBeenCalled();

    // Select all selects enabled options, skips unselected disabled, keeps locked
    await user.click(screen.getByRole('button', { name: 'Select all' }));
    expect(onChange).toHaveBeenLastCalledWith(['ops', 'locked', 'it']);

    // Backspace removes enabled chips while keeping locked selected even when locked is in the middle/end
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith(['ops', 'locked']);
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith(['locked']);
    const callsBeforeExtraBackspace = onChange.mock.calls.length;
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledTimes(callsBeforeExtraBackspace);

    // Add an enabled item and verify Clear preserves locked
    await user.click(opsOpt);
    expect(onChange).toHaveBeenLastCalledWith(['locked', 'ops']);
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenLastCalledWith(['locked']);
    unmount();

    // All options disabled in MultiCombo
    const onAllOff = vi.fn();
    renderWithUI(
      <MultiCombo
        placeholder="Disabled list"
        options={[
          { value: '1', text: 'One', disabled: true },
          { value: '2', text: 'Two', disabled: true },
        ]}
        onChange={onAllOff}
      />,
      { providerProps: { locale: 'en' } },
    );
    await user.click(screen.getByLabelText('Disabled list'));
    expect(document.querySelector('.dui-listpop-item.is-hi')).toBeNull();
    await user.keyboard('{ArrowDown}{Enter}');
    await user.click(screen.getByRole('button', { name: 'Select all' }));
    expect(onAllOff).not.toHaveBeenCalled();
  });
});

describe('2. ColorPicker #rgb parsing, non-hex swatches, external sync, and hue retention', () => {
  it('parses #rgb and #rrggbb, allows non-hex swatches like "red" without crashing, and follows external value updates', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container, rerender } = render(
      <DeskUIProvider locale="en">
        <ColorPicker inline swatches={['#0f0', 'red', '#1e88e5']} value="#f00" onChange={onChange} />
      </DeskUIProvider>,
    );

    // Click non-hex swatch 'red' without crashing
    await user.click(screen.getByRole('button', { name: 'red' }));
    expect(onChange).toHaveBeenLastCalledWith('red');

    // Click 3-digit hex swatch '#0f0' without crashing
    await user.click(screen.getByRole('button', { name: '#0f0' }));
    expect(onChange).toHaveBeenLastCalledWith('#0f0');

    // Switch to Custom mode: initial value '#f00' had hue 0, '#0f0' updated hue to 120
    await user.click(screen.getByRole('button', { name: 'Custom' }));
    expect(screen.getByLabelText('Hue')).toHaveValue('120');

    // External controlled value update to '#00f' (3-digit blue) updates hue to 240
    rerender(
      <DeskUIProvider locale="en">
        <ColorPicker inline swatches={['#0f0', 'red', '#1e88e5']} value="#00f" onChange={onChange} />
      </DeskUIProvider>,
    );
    expect(screen.getByLabelText('Hue')).toHaveValue('240');
    expect(container.querySelector('.dui-sv').style.background).toContain('rgb(0, 0, 255)');

    // ColorPicker panel's own segmented buttons remain ordinary mode buttons
    const paletteBtn = screen.getByRole('button', { name: 'Palette' });
    const customBtn = screen.getByRole('button', { name: 'Custom' });
    expect(customBtn).toHaveClass('is-on');
    expect(paletteBtn).not.toHaveClass('is-on');
  });

  it('preserves hue while dragging SV to saturation 0 or brightness 0', async () => {
    const user = userEvent.setup();
    const emitted = [];

    function ControlledPicker() {
      const [color, setColor] = useState('#0000ff');
      return (
        <ColorPicker
          inline
          value={color}
          onChange={(c) => {
            emitted.push(c);
            setColor(c);
          }}
        />
      );
    }

    const { container } = renderWithUI(<ControlledPicker />, {
      providerProps: { locale: 'en' },
    });
    await user.click(screen.getByRole('button', { name: 'Custom' }));
    const sv = container.querySelector('.dui-sv');
    sv.__mockRect = { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 };

    // Hue starts at 240 (blue)
    expect(screen.getByLabelText('Hue')).toHaveValue('240');

    // Drag to bottom-left (s = 0, v = 0 -> '#000000')
    // jsdom lacks PointerEvent; dispatch MouseEvent with pointer* type so clientX/Y/buttons are preserved.
    sv.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 100, buttons: 1 }));
    expect(emitted.at(-1)).toBe('#000000');
    expect(screen.getByLabelText('Hue')).toHaveValue('240');

    // Drag to top-left (s = 0, v = 1 -> '#ffffff')
    sv.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 0, clientY: 0, buttons: 1 }));
    expect(emitted.at(-1)).toBe('#ffffff');
    expect(screen.getByLabelText('Hue')).toHaveValue('240');

    // Drag to top-right (s = 1, v = 1 -> pure blue '#0000ff', proving hue 240 was retained!)
    sv.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 100, clientY: 0, buttons: 1 }));
    expect(emitted.at(-1)).toBe('#0000ff');
  });
});

describe('3. NumberInput stepping from typed draft and clearing draft', () => {
  it('steps from valid locale draft ("1.234,5" in id) on ArrowUp/ArrowDown and spin buttons, clamps to min/max, and falls back to committed value on invalid draft', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    renderWithUI(
      <NumberInput defaultValue={5} step={1} min={0} max={2000} onChange={onChange} />,
      { providerProps: { locale: 'id' } },
    );
    const input = document.querySelector('.dui-number input');

    // Type "1.234,5" without blurring, then press ArrowUp -> 1235.5 ("1.235,5")
    await user.clear(input);
    await user.type(input, '1.234,5');
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(1235.5);
    expect(input).toHaveValue('1.235,5');

    // Type "1.234,5" without blurring, then click Increase spin button -> 1235.5
    await user.clear(input);
    await user.type(input, '1.234,5');
    await user.click(screen.getByRole('button', { name: 'Tambah' }));
    expect(onChange).toHaveBeenLastCalledWith(1235.5);
    expect(input).toHaveValue('1.235,5');

    // Type invalid draft "abc" without blurring, press ArrowDown -> steps from committed 1235.5 to 1234.5 and clears draft
    await user.clear(input);
    await user.type(input, 'abc');
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(1234.5);
    expect(input).toHaveValue('1.234,5');

    // Min/max clamping when stepping from typed draft
    await user.clear(input);
    await user.type(input, '2.500');
    await user.click(screen.getByRole('button', { name: 'Kurangi' }));
    expect(onChange).toHaveBeenLastCalledWith(2000);
    expect(input).toHaveValue('2.000');
  });
});

describe('4. Slider Home/End preventDefault and min === max finite styles', () => {
  it('calls preventDefault on Home and End keys', () => {
    const onChange = vi.fn();
    renderWithUI(<Slider label="Volume" defaultValue={50} onChange={onChange} />);
    const thumb = screen.getByRole('slider', { name: 'Volume' });

    const homeEvent = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true });
    thumb.dispatchEvent(homeEvent);
    expect(homeEvent.defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(0);

    const endEvent = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true });
    thumb.dispatchEvent(endEvent);
    expect(endEvent.defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  it('produces finite styles and no console errors when min === max', () => {
    const errors = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...a) => errors.push(a.join(' ')));
    try {
      const { container } = renderWithUI(
        <div>
          <Slider label="Fixed single" min={50} max={50} defaultValue={50} ticks />
          <Slider label="Fixed range" range min={10} max={10} defaultValue={[10, 10]} ticks />
        </div>,
      );
      for (const el of container.querySelectorAll('[style]')) {
        const styleText = el.getAttribute('style') || '';
        expect(styleText).not.toContain('NaN');
        expect(styleText).not.toContain('Infinity');
      }
      expect(errors).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });
});

describe('5. ToggleGroup single-mode radio pattern vs multi-mode group', () => {
  it('implements role=radio, aria-checked, roving tabindex, wrapping arrows skipping disabled, Home/End, and Tab entry', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const options = [
      { value: 'a', text: 'Alpha', disabled: true },
      { value: 'b', text: 'Beta' },
      { value: 'c', text: 'Charlie', disabled: true },
      { value: 'd', text: 'Delta' },
      { value: 'e', text: 'Echo' },
      { value: 'f', text: 'Foxtrot', disabled: true },
    ];

    const { container, unmount } = renderWithUI(
      <div>
        <button type="button">Before</button>
        <ToggleGroup options={options} onChange={onChange} />
        <button type="button">After</button>
      </div>,
    );

    const group = screen.getByRole('radiogroup');
    const radios = within(group).getAllByRole('radio');
    expect(radios).toHaveLength(6);

    // No option selected yet & index 0 disabled -> roving tabIndex=0 on first enabled ('Beta', index 1)
    expect(radios.map((r) => r.getAttribute('tabindex'))).toEqual([
      '-1', '0', '-1', '-1', '-1', '-1',
    ]);
    for (const r of radios) expect(r).not.toHaveAttribute('aria-pressed');

    // Tab enters 'Before', second Tab enters 'Beta', third Tab leaves to 'After' (single tab stop)
    await user.tab();
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
    await user.tab();
    expect(radios[1]).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

    // Shift+Tab re-enters 'Beta'
    await user.tab({ shift: true });
    expect(radios[1]).toHaveFocus();

    // ArrowRight skips disabled 'Charlie' -> focuses & selects 'Delta'
    await user.keyboard('{ArrowRight}');
    expect(radios[3]).toHaveFocus();
    expect(radios[3]).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenLastCalledWith('d');
    expect(radios.map((r) => r.getAttribute('tabindex'))).toEqual([
      '-1', '-1', '-1', '0', '-1', '-1',
    ]);

    // ArrowDown -> 'Echo', then ArrowRight wraps past disabled 'Foxtrot' and 'Alpha' to 'Beta'
    await user.keyboard('{ArrowDown}');
    expect(radios[4]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('e');

    await user.keyboard('{ArrowRight}');
    expect(radios[1]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('b');

    // ArrowLeft wraps backwards from 'Beta' to 'Echo' (skipping 'Alpha' and 'Foxtrot')
    await user.keyboard('{ArrowLeft}');
    expect(radios[4]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('e');

    // Home jumps to first enabled ('Beta'); End jumps to last enabled ('Echo')
    await user.keyboard('{Home}');
    expect(radios[1]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('b');

    await user.keyboard('{End}');
    expect(radios[4]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('e');

    // Tabbing out and back in enters the checked option ('Echo')
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(radios[4]).toHaveFocus();

    expect(await auditAxe(container)).toHaveNoViolations();
    unmount();

    // Multi mode keeps role="group" and aria-pressed
    renderWithUI(<ToggleGroup multi options={['Bold', 'Italic']} defaultValue={['Bold']} />);
    expect(screen.getByRole('group')).toBeInTheDocument();
    const bold = screen.getByRole('button', { name: 'Bold' });
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    expect(bold).not.toHaveAttribute('aria-checked');
  });
});

describe('6. TimePicker minuteStep validation and non-divisor bounds', () => {
  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY, null, 'invalid'])(
    'falls back to 5-minute steps when minuteStep is %p',
    async (badStep) => {
      const user = userEvent.setup();
      renderWithUI(<TimePicker minuteStep={badStep} />, {
        providerProps: { locale: 'en' },
      });
      await user.click(screen.getByRole('button', { name: 'Choose time' }));
      const minuteCol = document.querySelectorAll('.dui-time-col')[1];
      const labels = [...minuteCol.querySelectorAll('button')].map((b) => b.textContent);
      expect(labels).toEqual([
        '00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55',
      ]);
    },
  );

  it('produces all stepped minutes < 60 and never >= 60 for steps that do not divide 60', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithUI(<TimePicker minuteStep={7} />, {
      providerProps: { locale: 'en' },
    });
    await user.click(screen.getByRole('button', { name: 'Choose time' }));
    const labels7 = [...document.querySelectorAll('.dui-time-col')[1].querySelectorAll('button')].map(
      (b) => b.textContent,
    );
    expect(labels7).toEqual(['00', '07', '14', '21', '28', '35', '42', '49', '56']);
    expect(labels7.every((m) => Number(m) < 60)).toBe(true);
    unmount();

    renderWithUI(<TimePicker minuteStep={90} />, {
      providerProps: { locale: 'en' },
    });
    await user.click(screen.getByRole('button', { name: 'Choose time' }));
    const labels90 = [...document.querySelectorAll('.dui-time-col')[1].querySelectorAll('button')].map(
      (b) => b.textContent,
    );
    expect(labels90).toEqual(['00']);
  });
});

describe('7. Calendar external value sync and manual month navigation stability', () => {
  it('follows external value changes, keeps navigated month across unrelated re-renders, and selects days normally', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { container, rerender } = render(
      <DeskUIProvider locale="en">
        <Calendar value="2026-01-10" onChange={onChange} />
      </DeskUIProvider>,
    );
    const header = () => container.querySelector('.dui-cal-head span').textContent;
    expect(header()).toBe('January 2026');

    // External value change updates displayed month
    rerender(
      <DeskUIProvider locale="en">
        <Calendar value="2026-08-20" onChange={onChange} />
      </DeskUIProvider>,
    );
    expect(header()).toBe('August 2026');

    // Navigate forward two months without selecting a day
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(header()).toBe('October 2026');

    // Unrelated re-render with the same value must NOT jump back to August 2026
    rerender(
      <DeskUIProvider locale="en">
        <Calendar value="2026-08-20" className="custom-cal" onChange={onChange} />
      </DeskUIProvider>,
    );
    expect(header()).toBe('October 2026');

    // Selecting a day emits its ISO date and keeps the selected month displayed
    const day15 = [...container.querySelectorAll('.dui-cal-day')].find(
      (b) => b.textContent === '15' && !b.classList.contains('is-out'),
    );
    await user.click(day15);
    expect(onChange).toHaveBeenLastCalledWith('2026-10-15');
  });
});
