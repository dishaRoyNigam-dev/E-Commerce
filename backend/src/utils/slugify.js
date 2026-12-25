// "Samsung Galaxy S24" → "samsung-galaxy-s24-abc123"
export const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .concat('-', Math.random().toString(36).slice(2, 8));