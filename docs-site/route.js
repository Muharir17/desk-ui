export function pageHash(slug, section = '') {
  return `#/${encodeURIComponent(slug)}${section ? `/${encodeURIComponent(section)}` : ''}`;
}
