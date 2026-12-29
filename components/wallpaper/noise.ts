const smooth = (t: number) => t * t * (3 - 2 * t);

const hash2 = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/** Repeatable random number in 0..1 for a pair of integers */
export const random2 = hash2;

/** Value noise in 0..1. With a period it tiles, which the detail textures need. */
export const noise2 = (x: number, y: number, period = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const wrap = (n: number) => (period ? ((n % period) + period) % period : n);
  const x0 = wrap(xi), x1 = wrap(xi + 1), y0 = wrap(yi), y1 = wrap(yi + 1);
  const a = hash2(x0, y0) * (1 - u) + hash2(x1, y0) * u;
  const b = hash2(x0, y1) * (1 - u) + hash2(x1, y1) * u;
  return a * (1 - v) + b * v;
};

/** Several octaves of noise added together, in 0..1 */
export const fbm = (x: number, y: number, octaves: number, period = 0) => {
  let sum = 0, amp = 0.5, total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2(x + i * 17, y + i * 31, period);
    total += amp;
    amp *= 0.5; x *= 2; y *= 2; period *= 2;
  }
  return sum / total;
};
