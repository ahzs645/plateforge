import { describe, expect, it } from 'vitest';
import { assemble, layPieces, type PieceMasks } from './assemble';
import { constructionOf, WHAT_IF } from './construction';
import { buildDies, dieBlocks, levelLine, withoutFrames, type Box } from './dies';
import { reliefField, sample, type Mask } from './field';
import { REGIONS } from '../regions';
import PHOTOGRAPHED from './photographed-pressing.json';
import { beadOf, isPressed, pressingOf, slopeOf } from './pressing';
import { sheetVolume, type Sheet } from './sheet';

const SCALE = 4, W = 120, H = 60;
const rects = (...boxes: Box[]): Mask => {
  const data = new Uint8Array(W * SCALE * H * SCALE);
  for (const [x, y, w, h] of boxes) for (let j = y * SCALE; j < (y + h) * SCALE; j++) data.fill(255, (j * W + x) * SCALE, (j * W + x + w) * SCALE);
  return { width: W * SCALE, height: H * SCALE, scale: SCALE, data };
};
const zAt = ({ positions: p }: Sheet, x: number, y: number) => {
  let best = Infinity, z = 0;
  for (let i = 0; i < p.length; i += 3) { const d = Math.hypot(p[i] - x, p[i + 1] - y); if (d < best - 1e-6 || (d < best + 1e-6 && p[i + 2] > z)) { best = Math.min(best, d); z = p[i + 2]; } }
  return z;
};

describe('how lettering was pressed', () => {
  it('follows the die that struck the number, as the source records it', () => {
    expect(pressingOf('bc-astro-1')).toMatchObject({ method: 'steel', basis: 'recorded' });
    expect(pressingOf('bc-astro-4')).toMatchObject({ method: 'rubber', basis: 'recorded' });
    expect(pressingOf('bc-waldale')).toMatchObject({ method: 'steel', basis: 'result' });
    expect(pressingOf('bc-oakalla-1955')).toMatchObject({ method: 'steel', basis: 'unrecorded' });
    expect(pressingOf(undefined).basis).toBe('unrecorded');
  });
  it('tells ACME’s crisp blocks from its soft ones by their letters', () => {
    const method = (serial: string) => pressingOf('bc-acme-1979', serial).method;
    expect(['AAA-001', 'KKJ999', 'EAX-100', 'FKS-100'].map(method)).toEqual(['steel', 'steel', 'steel', 'steel']);
    expect(['AAL-001', 'KKX-999', 'ALL-001'].map(method)).toEqual(['rubber', 'rubber', 'rubber']);
    expect(pressingOf('bc-acme-1979', '1234-AB').basis).toBe('unrecorded');
  });
  it('takes a clear photograph over a silent source, but not over a written one', () => {
    expect(pressingOf('bc-oakalla-1955', '', '1964')).toMatchObject({ method: 'rubber', basis: 'photograph' });
    expect(pressingOf('bc-oakalla-1955', '', '1960')).toMatchObject({ method: 'steel', basis: 'photograph' });
    expect(pressingOf('bc-oakalla-1955', '', '1961').basis).toBe('unrecorded'); // the photograph does not tell
    expect(pressingOf('bc-oakalla-1970', '', '1964').basis).toBe('unrecorded'); // another die than the photographed one
    expect(pressingOf('bc-astro-4', '', 'trade-dealer-flag').basis).toBe('recorded');
    expect(pressingOf('bc-acme-1979', 'AAL-001', '1979-first')).toMatchObject({ method: 'rubber', basis: 'result' });
  });
  it('names a real design and one of the two methods for every photograph', () => {
    const designs = new Set(REGIONS.flatMap(({ formats }) => formats.map(({ id }) => id)));
    for (const [format, [die, method]] of Object.entries(PHOTOGRAPHED)) {
      expect(designs.has(format), format).toBe(true);
      expect(['steel', 'rubber'], format).toContain(method);
      expect(pressingOf(die).basis, format).not.toBe('recorded');
    }
  });
  it('presses only sheet metal, and knows passenger plates were aluminum from 1973', () => {
    expect([WHAT_IF.pressed, WHAT_IF.porcelain, WHAT_IF.flat, WHAT_IF.leather].map(isPressed)).toEqual([true, false, false, false]);
    expect(isPressed(constructionOf({ id: 'bicycle-williams-lake-1980' }))).toBe(false);
    expect(constructionOf({ id: '1985-flag', passengerSince: 1985 }).label).toMatch(/aluminum/);
    expect(constructionOf({ id: '1970', passengerSince: 1970 }).label).toMatch(/steel/);
  });
  it('gives rubber a wider slope than steel, on the base only', () => {
    const base: PieceMasks = { kind: 'base', role: 'base', outline: rects([0, 0, W, H]), raised: rects([40, 15, 30, 30]) };
    const at = (press: 'steel' | 'rubber', x: number) => zAt(assemble([base], { width: W, height: H, step: 0.5, construction: WHAT_IF.pressed, press })[0].sheet, x, 30);
    expect(at('steel', 55)).toBeCloseTo(at('rubber', 55), 1);
    expect(at('steel', 73)).toBeCloseTo(0, 2);
    expect(at('rubber', 73)).toBeGreaterThan(0.02);
    expect(at('rubber', 69.5)).toBeLessThan(at('steel', 69.5));
  });
  it('presses the 1953 tab’s figures as rounded beads, and nothing not marked as one', () => {
    const outline = rects([0, 0, W, H]), figure = rects([40, 20, 4, 20]), leaf = rects([80, 20, 4, 20]), both = rects([40, 20, 4, 20], [80, 20, 4, 20]);
    const tab: PieceMasks = { kind: 'tab', role: 'renewal-tab', outline, raised: both, rim: rects([0, 1, 118, 4], [114, 1, 4, 58]) };
    const heights = (piece: PieceMasks) => { const [{ relief }] = layPieces([piece], { construction: WHAT_IF.pressed }); return (x: number, y = 30) => sample(relief, x, y); };
    const plain = heights({ ...tab, raised: figure }), marked = heights({ ...tab, beads: figure });
    expect(marked(42)).toBeGreaterThan(marked(40.3) + 0.2); // the paint covers a curved crest
    expect(plain(42) - plain(40.3)).toBeLessThan(marked(42) - marked(40.3));
    expect(marked(46.5)).toBeGreaterThan(0.2); // and the slope reaches further
    expect(plain(46.5)).toBeLessThan(0.05);
    expect(marked(48)).toBeLessThan(0.05);
    const old = heights({ ...tab, raised: leaf });
    for (const x of [78, 80, 82, 85]) expect(marked(x)).toBeCloseTo(old(x), 5); // leaf and totem keep the ordinary slope
    // The border comes back to the sheet's level at the outer edge, though not where it was sheared through on the left.
    expect(marked(119.9, 30)).toBeLessThan(0.25);
    expect(marked(0.2, 6)).toBeCloseTo(marked(60, 6), 1);
    expect(beadOf(WHAT_IF.pressed).shoulder).toBeCloseTo(3.2, 1);
  });
  it('bends the letter as one sheet: the curve starts inside the paint, and a narrow stroke or closed centre bends into its neighbours', () => {
    const pressed = (press: 'steel' | 'rubber') => (...boxes: Box[]) => { const field = reliefField([{ mask: rects(...boxes), depth: 2.3, ...slopeOf(WHAT_IF.pressed, press) }], W * SCALE, H * SCALE, SCALE); return (x: number, y = 30) => sample(field, x, y); };
    const height = pressed('steel'), soft = pressed('rubber'), wide = height([40, 15, 30, 30]);
    expect(wide(55)).toBeCloseTo(2.3, 2);
    expect(wide(69.5)).toBeLessThan(2.25);
    expect(wide(69.5, 16)).toBeLessThan(wide(69.5)); // a corner is lower than the edge beside it
    expect(soft([54, 15, 2, 30])(55)).toBeLessThan(soft([40, 15, 30, 30])(55) - 0.1);
    // A 3 mm gap between two strokes stays lifted off the sheet.
    expect(height([40, 15, 10, 30], [53, 15, 10, 30])(51.5)).toBeGreaterThan(0.5);
  });
});

describe('dies', () => {
  const boxes: Box[] = [[10, 20, 20, 30], [34, 20, 20, 30], [62, 34, 4, 4], [10, 4, 60, 8]];
  it('gives each letter a block that meets its neighbour without overlapping', () => {
    const blocks = dieBlocks(boxes, W, H);
    blocks.forEach(([x, y, w, h], n) => {
      const [a, b, c, d] = boxes[n];
      expect(x <= a && y <= b && x + w >= a + c && y + h >= b + d).toBe(true);
      blocks.slice(n + 1).forEach(([p, q, r, s]) => expect(Math.min(x + w, p + r) - Math.max(x, p) > 0 && Math.min(y + h, q + s) - Math.max(y, q) > 0).toBe(false));
    });
  });
  it('levels the letters of a line, leaving its dash and frames alone', () => {
    const [short, tall, dash] = levelLine([[0, 12, 8, 26], [10, 10, 8, 30], [20, 24, 4, 4]]);
    expect([short[1], short[3]]).toEqual([tall[1], tall[3]]);
    expect(dash).toEqual([20, 24, 4, 4]);
    expect(withoutFrames([[0, 0, W, H], ...boxes])).toEqual(boxes);
  });
  it('raises the letters on one set and sinks them, mirrored, in the other', () => {
    const letter: Box = [20, 20, 16, 24], make = (press: 'steel' | 'rubber') => buildDies({ raised: rects(letter), boxes: [letter], width: W, height: H, press, step: 0.5 });
    const [up, down] = make('steel');
    // The block runs from 16 to 48 mm down the plate; the halves stand 12 mm apart about its middle.
    const middle = H / 2, low = middle - 6 - 16, high = middle + 6 + 16;
    expect(zAt(up.sheet, 28, low)).toBeCloseTo(3, 2);
    expect(zAt(up.sheet, 17.5, low)).toBeCloseTo(0, 2);
    expect(zAt(down.sheet, W - 28, high)).toBeCloseTo(-3, 2);
    for (const { sheet } of [up, down]) expect(sheetVolume(sheet)).toBeGreaterThan(24 * 32 * 14 * 0.8);
    expect(make('rubber').map(({ surface }) => surface)).toEqual(['steel', 'rubber']);
  });
});
