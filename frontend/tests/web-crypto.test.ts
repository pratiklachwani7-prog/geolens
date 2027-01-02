import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { newId, sha256 } from '../src/domain/webCrypto';

test('the fingerprint equals standard SHA-256 at every padding length', () => {
  for (let n = 0; n <= 200; n++) {
    const text = 'x7'.repeat(n).slice(0, n);
    expect(sha256(text)).toBe(createHash('sha256').update(text).digest('hex'));
  }
  const long = 'Chennai → दिल्ली 🚆 '.repeat(4000);
  expect(sha256(long)).toBe(createHash('sha256').update(long).digest('hex'));
});

test('new identifiers are version 4 UUIDs and do not repeat', () => {
  const ids = Array.from({ length: 5000 }, newId);
  expect(new Set(ids).size).toBe(5000);
  for (const id of ids)
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
});
