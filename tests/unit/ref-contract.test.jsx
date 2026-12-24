import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  Avatar, Calendar, Checkbox, CheckboxGroup, ColorPicker, Combo, CurrencyInput, DatePicker,
  DeskUIProvider, FileUpload, Form, Input, MaskedInput, MultiCombo, NumberInput, RadioGroup,
  Slider, Switch, TextArea, TimePicker, ToggleGroup, ToolButton, ToolMenuButton,
} from '../../src/index.js';

const cases = [
  ['Avatar', Avatar, {}, 'label'],
  ['Calendar', Calendar, {}, 'div.dui-cal'],
  ['Checkbox', Checkbox, {}, 'input[type="checkbox"]'],
  ['CheckboxGroup', CheckboxGroup, { options: ['A'] }, 'div[role="group"]'],
  ['ColorPicker', ColorPicker, {}, 'input'],
  ['ColorPicker inline', ColorPicker, { inline: true }, 'input'],
  ['Combo', Combo, { options: ['A'] }, 'input[role="combobox"]'],
  ['CurrencyInput', CurrencyInput, {}, 'input'],
  ['DatePicker', DatePicker, {}, 'input'],
  ['FileUpload', FileUpload, {}, 'input[type="file"]'],
  ['Form', Form, {}, 'form'],
  ['Input', Input, { icon: 'search' }, 'input'],
  ['MaskedInput', MaskedInput, { mask: 'nik' }, 'input'],
  ['MultiCombo', MultiCombo, { options: ['A'] }, 'input'],
  ['NumberInput', NumberInput, {}, 'input'],
  ['RadioGroup', RadioGroup, { options: ['A'] }, 'div[role="radiogroup"]'],
  ['Slider', Slider, { range: true }, 'div[role="slider"]'],
  ['Switch', Switch, {}, 'input[role="switch"]'],
  ['TextArea', TextArea, {}, 'textarea'],
  ['TimePicker', TimePicker, {}, 'input'],
  ['ToggleGroup', ToggleGroup, { options: ['A'] }, 'div[role="radiogroup"]'],
  ['ToolButton', ToolButton, {}, 'button'],
  ['ToolMenuButton', ToolMenuButton, { items: [] }, 'button'],
];

describe('public control refs', () => {
  it.each(cases)('%s exposes its documented DOM element', (_, Control, props, selector) => {
    const ref = createRef();
    const view = render(<DeskUIProvider><Control {...props} ref={ref} /></DeskUIProvider>);

    expect(ref.current).toBe(view.container.querySelector(selector));
    expect(ref.current).not.toBeNull();
    view.unmount();
    expect(ref.current).toBeNull();
  });

  it('allows focusing a Combo and opening its menu through the same provider', () => {
    const ref = createRef();
    render(<DeskUIProvider><Combo ref={ref} options={['A']} /></DeskUIProvider>);

    ref.current.focus();
    expect(document.activeElement).toBe(ref.current);
    fireEvent.keyDown(ref.current, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'A' })).toBeTruthy();
  });

  it('uses separate radio names and honors a caller-supplied name', () => {
    render(
      <>
        <RadioGroup options={['A']} />
        <RadioGroup options={['B']} />
        <RadioGroup name="explicit" options={['C']} />
      </>,
    );
    const first = screen.getByRole('radio', { name: 'A' });
    const second = screen.getByRole('radio', { name: 'B' });
    const explicit = screen.getByRole('radio', { name: 'C' });

    expect(first.name).toBeTruthy();
    expect(second.name).not.toBe(first.name);
    expect(explicit.name).toBe('explicit');
  });
});
