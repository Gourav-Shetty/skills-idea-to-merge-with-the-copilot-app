import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes scheme-less and HTTPS URLs to the same saved value', () => {
  assert.equal(
    normalizeUrl('www.example.com/notes'),
    normalizeUrl('https://www.example.com/notes'),
  );
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of ['', null, '{not json', JSON.stringify(['https://example.com']), '{"url":"https://example.com"}']) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed records and unsupported URL schemes from stored arrays', () => {
  const loaded = loadBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2' },
    { url: 'https://example.com', slug: 'legacy-id' },
    { url: 'ftp://example.com', slug: 'mona-9abc' },
  ]));

  assert.deepEqual(loaded, [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]);
});

test('generates a four-character base62 slug with the Mona prefix', () => {
  assert.equal(generateSlug(() => 0), 'mona-0000');
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});
