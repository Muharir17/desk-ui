export default {
  title: 'Icons',
  group: 'Utilities',
  order: 20,
  summary: 'A small 24×24 line-icon set shared by DeskUI controls, with registration for application icons.',
  symbols: ['Icon', 'registerIcon', 'iconNames'],
  types: ['IconProps'],
  examples: [
    { file: 'gallery', title: 'Icon gallery', description: 'All registered built-in icons plus one application-defined icon.', height: 430 },
  ],
  notes: [
    {
      title: 'Registering an icon',
      body: '`registerIcon(name, path)` adds or replaces an icon. The path is SVG path data in a 24 by 24 coordinate system, drawn with the current text color, a 1.8 pixel stroke, round caps, and round joins. Registration is global, so do it once during application setup.',
      code: `registerIcon('part', 'M4 4h16v16H4z M4 9h16');
<Icon name="part" size={20} />`,
    },
    {
      title: 'Rendering and accessibility',
      body: '`Icon` renders an SVG for a registered name and renders nothing for an unknown name. Icons are hidden from assistive technology by default because neighboring text normally names the control. Pass `title` only when the icon itself needs an accessible name.',
    },
    {
      title: 'Inventory',
      body: '`iconNames()` returns the currently registered names. Because applications can register more icons, the exact result depends on what has already been registered.',
    },
  ],
};
