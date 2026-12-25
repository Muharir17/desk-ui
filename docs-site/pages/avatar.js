export default {
  title: 'Avatar',
  group: 'Feedback',
  order: 40,
  summary: 'User avatar badge showing an image, automatic initials over a deterministic color, or an interactive local photo picker.',
  symbols: ['Avatar'],
  examples: [
    {
      file: 'sizes-and-initials',
      title: 'Photos, initials, and fallback icon',
      description: 'Avatar displays src when provided, otherwise up to two initials from name on a deterministic HSL background, or a user icon when name is empty.',
    },
    {
      file: 'editable',
      title: 'Editable profile photo',
      description: 'Set editable to let users click the avatar, pick a local image file, and receive a Base64 data URL via onChange.',
    },
  ],
  notes: [
    {
      title: 'Accessible labels and tooltips',
      body: '`Avatar` renders a `<label>` with `aria-label` and a DeskUI tooltip (`data-dui-tip`) set to `name`, or to the localized `Click to change photo` prompt when `editable` is `true`. Forwarding a `ref` targets the outer `<label>` element.',
    },
  ],
};
