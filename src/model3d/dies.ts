/**
 * The dies that would strike a plate's lettering, built from the plate's own drawing: a block for each
 * letter of the number and one for each line of wording or emblem, and what the sheet was pushed into (a
 * matching hollow set, or a sheet of rubber). Block sizes and depths are estimates; no die survives to measure.
 *
 * Millimetres, in the plate's own coordinates, with the backing laid open above the letter dies.
 */
import { reliefField, type Field, type Mask } from './field';
import type { PressMethod } from './pressing';
import { buildSheet, type Sheet } from './sheet';

/** x, y, width, height in the drawing, mm. */
export type Box = [number, number, number, number];
export interface DieSolid { role: 'letter-dies' | 'matching-dies' | 'rubber'; surface: 'steel' | 'rubber'; sheet: Sheet; z: number;
  /** Where the letters are on it, for its colour. */
  letters?: Mask }

const PAD = 4, SEAM = 0.25, GAP = 12;
export const DIE = { block: 14, height: 3, slope: 1.2, clearance: 1.5, rubber: 8 };

/** The letters of one press were cut on blocks of one height, so a line of them is given the tallest one's. */
export function levelLine(boxes: readonly Box[]): Box[] {
  return boxes.map(([x, y, w, h]) => {
    const line = boxes.filter(([, b, , d]) => Math.min(y + h, b + d) - Math.max(y, b) > 0.6 * Math.max(h, d));
    const top = Math.min(y, ...line.map((one) => one[1])), bottom = Math.max(y + h, ...line.map((one) => one[1] + one[3]));
    return [x, top, w, bottom - top];
  });
}

/** Grows each letter's box into a block, up to its neighbours' blocks, which it never overlaps. */
export function dieBlocks(boxes: readonly Box[], width: number, height: number): Box[] {
  const grown = boxes.map(([x, y, w, h]) => [Math.max(0, x - PAD), Math.max(0, y - PAD), Math.min(width, x + w + PAD), Math.min(height, y + h + PAD)]);
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
    const overlap = [0, 1].map((k) => Math.min(grown[a][k + 2], grown[b][k + 2]) - Math.max(grown[a][k], grown[b][k]));
    if (overlap[0] <= -2 * SEAM || overlap[1] <= -2 * SEAM) continue;
    // Part them where the letters themselves are furthest apart.
    const apart = [0, 1].map((k) => Math.max(boxes[b][k] - boxes[a][k] - boxes[a][k + 2], boxes[a][k] - boxes[b][k] - boxes[b][k + 2]));
    const k = apart[0] >= apart[1] ? 0 : 1, [first, second] = boxes[a][k] + boxes[a][k + 2] / 2 <= boxes[b][k] + boxes[b][k + 2] / 2 ? [a, b] : [b, a];
    const middle = (boxes[first][k] + boxes[first][k + 2] + boxes[second][k]) / 2;
    grown[first][k + 2] = Math.min(grown[first][k + 2], middle - SEAM); grown[second][k] = Math.max(grown[second][k], middle + SEAM);
  }
  return grown.map(([x0, y0, x1, y1]) => [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)]);
}

/** A frame drawn around other lettering was made like the border, not on a letter's block. */
export const withoutFrames = (boxes: readonly Box[]): Box[] => boxes.filter(([x, y, w, h], n) =>
  boxes.filter(([a, b, c, d], other) => other !== n && a + c / 2 > x && a + c / 2 < x + w && b + d / 2 > y && b + d / 2 < y + h).length < 2);

/** Distance to the nearest block's edge, negative inside: exact, so the blocks keep square corners. */
function blockField(blocks: readonly Box[], { width, height, scale }: Pick<Field, 'width' | 'height' | 'scale'>): Field {
  const data = new Float32Array(width * height);
  for (let j = 0, n = 0; j < height; j++) for (let i = 0; i < width; i++, n++) {
    const px = (i + 0.5) / scale, py = (j + 0.5) / scale;
    let near = Infinity;
    for (const [x, y, w, h] of blocks) near = Math.min(near, Math.max(x - px, px - x - w, y - py, py - y - h));
    data[n] = near;
  }
  return { width, height, scale, data };
}

const mirror = ({ width, height, scale, data }: Mask): Mask => {
  const out = new Uint8Array(data.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) out[y * width + x] = data[y * width + width - 1 - x];
  return { width, height, scale, data: out };
};

const move = (sheet: Sheet, dy: number): Sheet => { for (let i = 1; i < sheet.positions.length; i += 3) sheet.positions[i] += dy; return sheet; };

/** @param raised everything the plate's lettering dies struck. @param boxes each letter, or each whole line or emblem cut as one die. */
export function buildDies({ raised, boxes, width, height, press, step }: { raised: Mask; boxes: readonly Box[]; width: number; height: number; press: PressMethod; step: number }): DieSolid[] {
  const blocks = dieBlocks(withoutFrames(boxes), width, height), size = { width: raised.width, height: raised.height, scale: raised.scale };
  const field = (mask: Mask, depth: number, shoulder: number) => reliefField([{ mask, depth, shoulder }], size.width, size.height, size.scale);
  const block = { width, height, step, thickness: DIE.block, back: 'flat' as const, round: 0.4 };
  const up = buildSheet({ ...block, outline: blockField(blocks, size), relief: field(raised, DIE.height, DIE.slope) });
  // Each half stands clear of a gap across the middle, however little of the plate it covers.
  const top = Math.min(...blocks.map(([, y]) => y)), bottom = Math.max(...blocks.map(([, y, , h]) => y + h));
  const down = top - (height + GAP) / 2, lift = bottom - (height - GAP) / 2;
  const solids: DieSolid[] = [{ role: 'letter-dies', surface: 'steel', sheet: move(up, down), z: 0, letters: raised }];
  if (press === 'steel') {
    // Turned over sideways to face the reader, so it reads backwards.
    const outline = blockField(blocks.map(([x, y, w, h]): Box => [width - x - w, y, w, h]), size);
    const letters = mirror(raised);
    solids.push({ role: 'matching-dies', surface: 'steel', z: 0, letters, sheet: move(buildSheet({ ...block, outline, relief: field(letters, -DIE.height, DIE.clearance) }), lift) });
  } else {
    const outline = blockField([[0, top, width, bottom - top]], size), relief = { ...size, data: new Float32Array(size.width * size.height) };
    solids.push({ role: 'rubber', surface: 'rubber', z: 0, sheet: move(buildSheet({ ...block, thickness: DIE.rubber, round: 1.2, outline, relief }), lift) });
  }
  return solids;
}
