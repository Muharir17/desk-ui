export default {
  title: 'Getting started',
  group: 'Guides',
  order: 10,
  summary: 'Install DeskUI from the repository build, choose the stylesheet that matches your project, and render a first application screen under DeskUIProvider.',
  symbols: [],
  examples: [
    { file: 'first-screen', title: 'A compact inventory screen', description: 'Menu bar, toolbar, grid, and status bar composed inside one bounded application surface.', height: 330 },
    { file: 'provider-setup', title: 'Provider with a message action', description: 'A nested provider demonstrates the application boundary and the message API.', height: 150 },
  ],
  notes: [
    {
      title: 'Install the package',
      body: `DeskUI is not published on npm yet. Build the tarball from this repository with \`npm ci\`, \`npm run build\`, and \`npm pack\`, then install that file from your application. Replace the tarball path in the example with the file produced on your machine.

React and React DOM are peer dependencies. DeskUI is tested with React 18 in a Vite application and React 19 in the Next.js App Router.`,
      code: `# In the DeskUI repository
npm ci
npm run build
npm pack

# In your application
npm install /path/to/deskui-0.3.0.tgz`,
    },
    {
      title: 'Choose one stylesheet entry',
      body: `For a Tailwind CSS v4 project, replace the base Tailwind import with \`deskui/tailwind.css\`. That entry includes Tailwind, the DeskUI component styles, theme tokens, and the theme-specific variants.

For plain CSS, import \`deskui/deskui.css\` once from the application entry or root layout. Do not load both entries in the same application.`,
      code: `/* Tailwind CSS v4 project: src/app.css */
@import "deskui/tailwind.css";

/* Plain CSS project: main.jsx or app/layout.tsx */
import 'deskui/deskui.css';`,
    },
    {
      title: 'Add the provider',
      body: `\`DeskUIProvider\` supplies the active theme, locale, popup layer, context-menu service, promise-based dialogs, and toast messages. Put it around the application surface. The \`className\` and \`style\` props let the provider fill the viewport. With Tailwind you can use \`className="h-dvh"\` instead of the inline style.`,
      code: `import { DeskUIProvider } from 'deskui/Provider';

export default function App() {
  return (
    <DeskUIProvider locale="en" theme="auto" style={{ height: '100dvh' }}>
      {/* application content */}
    </DeskUIProvider>
  );
}`,
    },
    {
      title: 'Compose the first screen',
      body: `Import components from public subpaths such as \`deskui/Menu\`, \`deskui/Button\`, and \`deskui/Grid\`. The first example uses a bounded height because virtualized data components need a measurable container.

The package root also exports the public components, but subpath imports make the intended module clear and help bundlers keep optional features out of the initial application.`,
    },
    {
      title: 'Framework integration',
      body: `In the Next.js App Router, keep state, event handlers, refs, and function-valued options inside a Client Component marked with \`'use client'\`. Import the stylesheet in the root layout. Laravel applications can use the React starter kit or mount a dedicated React root for a DeskUI widget. The integration guide in the repository contains complete booking-grid examples.`,
    },
  ],
};
