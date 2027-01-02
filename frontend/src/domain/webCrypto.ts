/**
 * Browsers leave out crypto.randomUUID and crypto.subtle on plain http, which is
 * how a phone on the same network opens a local copy. These work on any origin.
 */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // standard variant
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}

const PRIMES: number[] = [];
for (let n = 2; PRIMES.length < 64; n++)
  if (PRIMES.every((p) => n % p !== 0)) PRIMES.push(n);
/** First 32 bits after the decimal point, as FIPS 180-4 defines its constants. */
const fraction = (x: number) => ((x - Math.floor(x)) * 2 ** 32) | 0;
const START = PRIMES.slice(0, 8).map((p) => fraction(Math.sqrt(p)));
const ROUND = PRIMES.map((p) => fraction(Math.cbrt(p)));

/** SHA-256 as hex. Used only to tell two schedules apart, never for secrets. */
export function sha256(text: string): string {
  const input = new TextEncoder().encode(text);
  const data = new Uint8Array(((input.length + 72) >> 6) << 6);
  data.set(input);
  data[input.length] = 0x80;
  const view = new DataView(data.buffer);
  view.setUint32(data.length - 8, Math.floor(input.length / 2 ** 29));
  view.setUint32(data.length - 4, input.length << 3);
  const turn = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  const hash = [...START];
  const w = new Int32Array(64);
  for (let at = 0; at < data.length; at += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        w[i] = view.getInt32(at + i * 4);
        continue;
      }
      const a = w[i - 15],
        b = w[i - 2];
      w[i] =
        w[i - 16] +
        (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) +
        w[i - 7] +
        (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10));
    }
    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i++) {
      const t1 =
        (h +
          (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) +
          ((e & f) ^ (~e & g)) +
          ROUND[i] +
          w[i]) |
        0;
      const t2 =
        ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) +
          ((a & b) ^ (a & c) ^ (b & c))) |
        0;
      [h, g, f, e, d, c, b, a] = [
        g,
        f,
        e,
        (d + t1) | 0,
        c,
        b,
        a,
        (t1 + t2) | 0,
      ];
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => (hash[i] = (hash[i] + v) | 0));
  }
  return hash.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
