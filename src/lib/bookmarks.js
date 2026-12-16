const STORAGE_SLUG = /^mona-[A-Za-z0-9]{4}$/;
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;

  const input = value.trim();
  const hasWebScheme = /^https?:/i.test(input);
  const hasUnsupportedScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(input) && !hasWebScheme;
  if (hasUnsupportedScheme) return null;
  const candidate = hasWebScheme ? input : `https://${input}`;

  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  let value;
  try {
    value = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];

    const url = normalizeUrl(item.url);
    if (!url || typeof item.slug !== 'string' || !STORAGE_SLUG.test(item.slug)) return [];

    return [{ url, slug: item.slug }];
  });
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}

export function generateSlug(random = Math.random) {
  let suffix = '';
  for (let index = 0; index < 4; index += 1) {
    suffix += BASE62[Math.floor(random() * BASE62.length)];
  }
  return `mona-${suffix}`;
}
