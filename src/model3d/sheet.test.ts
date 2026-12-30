import { describe, expect, it } from 'vitest';
import { reliefField, sample, signedDistance, type Mask } from './field';
import { buildSheet, sheetVolume, type Sheet } from './sheet';

const SCALE = 4;
/** Coverage of a shape given as "how far inside", in mm, at 4 pixels per mm. */
function mask(width: number, height: number, inside: (x: number, y: number) => number): Mask {
  const w = width * SCALE, h = height * SCALE, data = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = Math.round(255 * Math.min(1, Math.max(0, inside((x + 0.5) / SCALE, (y + 0.5) / SCALE) * SCALE + 0.5)));
  return { width: w, height: h, scale: SCALE, data };
}
const disc = (cx: number, cy: number, r: number) => (x: number, y: number) => r - Math.hypot(x - cx, y - cy);
/** Every edge of a closed solid is shared by exactly two triangles, once in each direction. */
function openEdges({ positions: p, indices: q }: Sheet): number {
  const at = (v: number) => `${p[v * 3].toFixed(4)},${p[v * 3 + 1].toFixed(4)},${p[v * 3 + 2].toFixed(4)}`;
  const edges = new Map<string, number>();
  for (let n = 0; n < q.length; n += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
    const u = at(q[n + a]), v = at(q[n + b]);
    if (u === v) continue;
    const key = u < v ? `${u}|${v}` : `${v}|${u}`;
    edges.set(key, (edges.get(key) ?? 0) + (u < v ? 1 : -1));
  }
  return [...edges.values()].filter((n) => n !== 0).length;
}
const none = (m: Mask) => reliefField([], m.width, m.height, m.scale);

describe('plate height fields', () => {
  it('measures distance to an antialiased edge to a small part of a pixel', () => {
    const d = signedDistance(mask(40, 40, disc(20, 20, 12)));
    expect(sample(d, 20, 20)).toBeCloseTo(-12, 0);
    expect(Math.abs(sample(d, 32, 20))).toBeLessThan(0.15); // a pixel is 0.25 mm
    expect(Math.abs(sample(d, 36, 20) - 4)).toBeLessThan(0.15);
  });
  it('raises the painted shape fully and slopes away outside it', () => {
    const m = mask(40, 20, disc(20, 10, 5)), r = reliefField([{ mask: m, depth: 1.4, shoulder: 1.5 }], m.width, m.height, SCALE);
    expect(sample(r, 20, 10)).toBeCloseTo(1.4, 3);
    expect(sample(r, 24.5, 10)).toBeGreaterThan(1.35);
    expect(sample(r, 25.8, 10)).toBeGreaterThan(0.1);
    expect(sample(r, 25.8, 10)).toBeLessThan(1.1);
    expect(sample(r, 27, 10)).toBe(0);
  });
});

describe('plate solids', () => {
  it('closes a plain sheet with the right volume', () => {
    const m = mask(60, 30, () => 1), s = buildSheet({ width: 60, height: 30, outline: signedDistance(m), relief: none(m), thickness: 2, step: 0.5, back: 'flat' });
    expect(openEdges(s)).toBe(0);
    expect(sheetVolume(s)).toBeCloseTo(60 * 30 * 2, -1);
  });
  it('cuts bolt holes and rounded corners as real openings', () => {
    const hole = disc(15, 15, 3), body = (x: number, y: number) => Math.min(x, 60 - x, y, 30 - y, -hole(x, y));
    const m = mask(60, 30, body), s = buildSheet({ width: 60, height: 30, outline: signedDistance(m), relief: none(m), thickness: 2, step: 0.5, back: 'flat' });
    expect(openEdges(s)).toBe(0);
    expect(sheetVolume(s) / ((1800 - Math.PI * 9) * 2)).toBeCloseTo(1, 1);
  });
  it('keeps a pressed sheet at one thickness, and fills it when the back is flat', () => {
    const m = mask(60, 30, () => 1), letter = mask(60, 30, disc(30, 15, 8)), outline = signedDistance(m);
    const relief = reliefField([{ mask: letter, depth: 1.5, shoulder: 1.5 }], m.width, m.height, SCALE);
    const common = { width: 60, height: 30, outline, relief, thickness: 1, step: 0.5 };
    const pressed = buildSheet({ ...common, back: 'pressed' }), solid = buildSheet({ ...common, back: 'flat' });
    expect(openEdges(pressed)).toBe(0);
    expect(openEdges(solid)).toBe(0);
    expect(sheetVolume(pressed)).toBeCloseTo(1800, -2);
    expect(sheetVolume(solid)).toBeGreaterThan(1800 + Math.PI * 64 * 1.4);
  });
  it('stays closed with rounded edges and separate pieces', () => {
    const body = (x: number, y: number) => Math.max(disc(12, 15, 9)(x, y), disc(44, 15, 11)(x, y));
    const m = mask(60, 30, body), s = buildSheet({ width: 60, height: 30, outline: signedDistance(m), relief: none(m), thickness: 4, step: 0.5, back: 'flat', round: 1.5 });
    expect(openEdges(s)).toBe(0);
    expect(sheetVolume(s)).toBeGreaterThan(0);
  });
  it('faces outward on both sides', () => {
    const m = mask(20, 20, () => 1), s = buildSheet({ width: 20, height: 20, outline: signedDistance(m), relief: none(m), thickness: 2, step: 1, back: 'flat' });
    const [start] = s.groups.back, v = s.indices[start];
    expect(s.normals[s.indices[0] * 3 + 2]).toBeGreaterThan(0.9);
    expect(s.normals[v * 3 + 2]).toBeLessThan(-0.9);
  });
});
