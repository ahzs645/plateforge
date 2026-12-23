import { describe, expect, it } from 'vitest';
import { BRITISH_COLUMBIA } from '../embed/bc';
import { plateConstruction } from '../embed/model';
import { samplePlate } from '../ui/samples';
import { assemble, stl, type PieceMasks } from './assemble';
import { WHAT_IF } from './construction';
import type { Mask } from './field';
import { grainTile } from './grain';
import { sheetVolume } from './sheet';

const SCALE = 4, W = 80, H = 40;
const box = (x0: number, y0: number, x1: number, y1: number): Mask => {
  const data = new Uint8Array(W * SCALE * H * SCALE);
  for (let y = y0 * SCALE; y < y1 * SCALE; y++) data.fill(255, y * W * SCALE + x0 * SCALE, y * W * SCALE + x1 * SCALE);
  return { width: W * SCALE, height: H * SCALE, scale: SCALE, data };
};
const base: PieceMasks = { kind: 'base', role: 'base', outline: box(0, 0, W, H), raised: box(10, 10, 60, 30) };
const tab: PieceMasks = { kind: 'tab', role: 'renewal-tab', outline: box(50, 0, W, H), raised: box(60, 10, 70, 20) };
const letters: PieceMasks = { kind: 'letters', role: 'letters', outline: box(10, 10, 30, 30) };
const size = { width: W, height: H, step: 0.5 };
const span = (positions: Float32Array, axis: number) => { let lo = Infinity, hi = -Infinity; for (let i = axis; i < positions.length; i += 3) { lo = Math.min(lo, positions[i]); hi = Math.max(hi, positions[i]); } return [lo, hi]; };
const plate = (id: string) => samplePlate(BRITISH_COLUMBIA, BRITISH_COLUMBIA.formats.find((f) => f.id === id)!);

describe('assembled plates', () => {
  it('rests a tab on the lettering under it', () => {
    const [under, over] = assemble([base, tab], { ...size, construction: WHAT_IF.pressed });
    const { relief, thickness } = WHAT_IF.pressed;
    expect(under.z).toBe(0);
    expect(span(under.sheet.positions, 2)[1]).toBeCloseTo(relief, 3);
    // The tab's back clears the highest letter it covers.
    expect(over.z - thickness).toBeCloseTo(relief, 3);
    expect(over.box[0]).toBeCloseTo(49, 0);
  });
  it('fixes separate metal letters to leather, and keeps a tab metal', () => {
    const [hide, metal] = assemble([{ ...base, raised: undefined }, letters], { ...size, construction: WHAT_IF.leather });
    expect([hide.face, metal.face]).toEqual(['leather', 'nickel']);
    expect(metal.z + span(metal.sheet.positions, 2)[0]).toBeCloseTo(0, 3);
    expect(assemble([base, tab], { ...size, construction: WHAT_IF.leather })[1].face).toBe('paint');
  });
  it('joins the pieces and fills the back for printing', () => {
    const [under, over] = assemble([base, tab], { ...size, construction: WHAT_IF.pressed, printable: true });
    const [low] = span(under.sheet.positions, 2);
    expect(under.sheet.positions.filter((_, i) => i % 3 === 2 && under.sheet.normals[i] < -0.99).every((z) => Math.abs(z - low) < 1e-4)).toBe(true);
    expect(over.z + span(over.sheet.positions, 2)[0]).toBeLessThan(0);
    expect(sheetVolume(under.sheet)).toBeGreaterThan(W * H * 1.6);
    const file = new DataView(stl([under, over], 'BC é')), count = file.getUint32(80, true);
    expect(file.byteLength).toBe(84 + count * 50);
    expect(count).toBe((under.sheet.indices.length + over.sheet.indices.length) / 3);
  });
});

describe('plate materials', () => {
  it('follows each design’s record', () => {
    expect(plateConstruction(plate('1904-leather')).material).toBe('leather');
    expect(plateConstruction(plate('1913')).material).toBe('porcelain');
    expect(plateConstruction(plate('1915')).label).toMatch(/tin/);
    expect(plateConstruction(plate('1964')).material).toBe('pressed');
    expect(plateConstruction(plate('bicycle-esquimalt')).face).toBe('tin');
    expect(plateConstruction(plate('municipal-vancouver-express-dray-1912')).face).toBe('brass');
    expect(plateConstruction(plate('municipal-tahsis-1966')).face).toBe('paint'); // only its renewal tab was brass
    expect(plateConstruction(plate('municipal-vancouver-disc-1919')).label).toBe('Pressed aluminum, unpainted');
    expect(plateConstruction(plate('municipal-vancouver-disc-1924'))).toMatchObject({ label: 'Pressed metal, unpainted', face: 'aluminum' });
    expect(plateConstruction(plate('events-expo86-booster')).material).toBe('flat');
    expect(plateConstruction(plate('1952'), undefined, 'aluminum').reverse).toBe('aluminum');
  });
  it('remakes a plate in another material, but not in its own', () => {
    expect(plateConstruction(plate('1964'), 'porcelain')).toBe(WHAT_IF.porcelain);
    expect(plateConstruction(plate('1904-leather'), 'leather').label).toMatch(/nickel/);
  });
  it('names a material and says what is estimated for every B.C. design', () => {
    for (const format of BRITISH_COLUMBIA.formats) {
      const made = plateConstruction(samplePlate(BRITISH_COLUMBIA, format));
      expect(made.label.length, format.id).toBeGreaterThan(5);
      expect(made.note, format.id).toMatch(/not measured/);
    }
  });
  it('gives leather a grain that repeats without a seam', () => {
    const { size: n, data } = grainTile('leather', 64), step = (x0: number, x1: number) => { let sum = 0; for (let y = 0; y < n; y++) sum += Math.abs(data[(y * n + x0) * 4] - data[(y * n + x1) * 4]); return sum / n; };
    expect(step(n - 1, 0)).toBeLessThan(3 * Math.max(4, step(20, 21)));
  });
});
