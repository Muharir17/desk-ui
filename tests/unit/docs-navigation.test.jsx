import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import { DeskUIProvider } from 'deskui/Provider';

import AccordionBasic from '../../docs-site/examples/accordion/basic.jsx';
import DialogCustom from '../../docs-site/examples/dialog/custom.jsx';
import DialogMessageBox from '../../docs-site/examples/dialog/message-box.jsx';
import DialogPromise from '../../docs-site/examples/dialog/promise.jsx';
import HotkeysBasic from '../../docs-site/examples/hotkeys/basic.jsx';
import IconGallery from '../../docs-site/examples/icon/gallery.jsx';
import LayoutPanel from '../../docs-site/examples/layout/panel.jsx';
import LayoutSplitter from '../../docs-site/examples/layout/splitter.jsx';
import MenuBasic from '../../docs-site/examples/menu/basic.jsx';
import MenuStandalone from '../../docs-site/examples/menu/standalone.jsx';
import PopupBasic from '../../docs-site/examples/popup/basic.jsx';
import RibbonBasic from '../../docs-site/examples/ribbon/basic.jsx';
import SidebarBasic from '../../docs-site/examples/sidebar/basic.jsx';
import TabsBasic from '../../docs-site/examples/tabs/basic.jsx';
import TooltipAttributes from '../../docs-site/examples/tooltip/attributes.jsx';
import TooltipRich from '../../docs-site/examples/tooltip/rich.jsx';
import WindowDesktop from '../../docs-site/examples/window/desktop.jsx';
import WindowModal from '../../docs-site/examples/window/modal.jsx';

expect.extend({ toHaveNoViolations });

const examples = [
  ['accordion/basic', AccordionBasic],
  ['dialog/custom', DialogCustom],
  ['dialog/message-box', DialogMessageBox],
  ['dialog/promise', DialogPromise],
  ['hotkeys/basic', HotkeysBasic],
  ['icon/gallery', IconGallery],
  ['layout/panel', LayoutPanel],
  ['layout/splitter', LayoutSplitter],
  ['menu/basic', MenuBasic],
  ['menu/standalone', MenuStandalone],
  ['popup/basic', PopupBasic],
  ['ribbon/basic', RibbonBasic],
  ['sidebar/basic', SidebarBasic],
  ['tabs/basic', TabsBasic],
  ['tooltip/attributes', TooltipAttributes],
  ['tooltip/rich', TooltipRich],
  ['window/desktop', WindowDesktop],
  ['window/modal', WindowModal],
];

let consoleErrors = [];

beforeEach(() => {
  consoleErrors = [];
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    consoleErrors.push(args.map((value) => String(value)).join(' '));
  });
});

afterEach(() => {
  expect(consoleErrors).toEqual([]);
});

const audit = (container) => axe(container);

describe('documentation examples: navigation, layout, windows, feedback, and utilities', () => {
  it.each(examples)('%s renders in an English provider without console errors or axe violations', async (_name, Example) => {
    const { container } = render(
      <DeskUIProvider locale="en">
        <Example />
      </DeskUIProvider>,
    );
    expect(await audit(container)).toHaveNoViolations();
  });
});
