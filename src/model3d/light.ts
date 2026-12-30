/**
 * The light on a plate seen straight on, from the same shapes its 3D model is cut from: what a drawing
 * needs over its flat colours to show the embossing. Flat metal comes out clear, so the paint keeps its
 * exact colour; only slopes, edges and shadows are lit. No DOM and no three.js.
 */
import type { Layer } from './assemble';
import type { Surface } from './construction';
import { blur } from './field';
import { grainTile, type Grain, type GrainTile } from './grain';

export interface LightImage { width: number; height: number; /** RGBA: black where it darkens, white where it shines. */ data: Uint8ClampedArray }
export interface LightOptions { /** Direction towards the lamp: right, up, out. */ from?: readonly [number, number, number] }

/** Light that reaches every slope; share of the light mirrored by the surface; how tight that highlight is. */
const SHINE: Record<Surface, { gloss: number; tight: number; grain?: Grain }> = {
  paint: { gloss: 0.45, tight: 20 }, porcelain: { gloss: 0.6, tight: 40, grain: 'porcelain' }, leather: { gloss: 0.12, tight: 8, grain: 'leather' }, board: { gloss: 0.03, tight: 6, grain: 'board' }, plastic: { gloss: 0.35, tight: 20 },
  aluminum: { gloss: 0.55, tight: 12 }, steel: { gloss: 0.55, tight: 12 }, tin: { gloss: 0.5, tight: 12 }, brass: { gloss: 0.55, tight: 12 }, nickel: { gloss: 0.7, tight: 16 },
};
const AMBIENT = 0.3;
/** Glossy slopes mirror the room beside the plate, so dark paint shows its edges on every side. */
const ROOM = 0.55;
/** Slopes steeper than this look alike, and a printed edge is never a cliff. */
const STEEPEST = 1.6;

export function lightPlate(layers: readonly Layer[], { from = [-0.42, 0.66, 0.78] }: LightOptions = {}): LightImage {
  const { width, height, scale } = layers[0].outline, n = width * height, data = new Uint8ClampedArray(n * 4);
  const length = Math.hypot(...from), lx = from[0] / length, ly = -from[1] / length, lz = from[2] / length; // y runs down the picture
  // Halfway between the lamp and the eye, where a glossy surface mirrors it.
  const half = Math.hypot(lx, ly, lz + 1), hx = lx / half, hy = ly / half, hz = (lz + 1) / half;
  const top = new Float32Array(n), lit = new Float32Array(n).fill(1), shine = new Float32Array(n), cover = new Float32Array(n);
  const tiles = new Map<Grain, GrainTile>();
  let highest = 0;
  for (const { piece, outline, relief, z, round, face } of layers) {
    const { gloss, tight, grain } = SHINE[face], mask = piece.outline.data, flatShine = gloss * hz ** tight;
    if (grain && !tiles.has(grain)) tiles.set(grain, grainTile(grain));
    const tile = grain && tiles.get(grain)!;
    // The face, rounded off at the cut edge.
    // Letter edges are only as exact as a pixel; smoothed a little, their slopes do not ripple.
    const smooth = blur(relief, 0.18).data, shape = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = Math.min(round, Math.max(0, -outline.data[i])); shape[i] = smooth[i] - (round ? round - Math.sqrt(round * round - (round - t) ** 2) : 0); }
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x, a = mask[i] / 255;
      if (!a) continue;
      let sx = (shape[i + (x < width - 1 ? 1 : 0)] - shape[i - (x ? 1 : 0)]) * scale / 2, sy = (shape[i + (y < height - 1 ? width : 0)] - shape[i - (y ? width : 0)]) * scale / 2;
      if (tile) {
        const k = tile.size / tile.mm / scale, at = ((height - 1 - y) * k % tile.size | 0) * tile.size + (x * k % tile.size | 0), nz = tile.data[at * 4 + 2] / 127.5 - 1;
        sx -= (tile.data[at * 4] / 127.5 - 1) / nz; sy += (tile.data[at * 4 + 1] / 127.5 - 1) / nz;
      }
      const slope = Math.hypot(sx, sy);
      if (slope > STEEPEST) { sx *= STEEPEST / slope; sy *= STEEPEST / slope; }
      const l = Math.sqrt(sx * sx + sy * sy + 1), diffuse = Math.max(0, (-sx * lx - sy * ly + lz) / l) / lz;
      const mirror = gloss * (Math.max(0, (-sx * hx - sy * hy + hz) / l) ** tight + ROOM * (1 - 1 / l)) - flatShine;
      lit[i] += (diffuse - lit[i]) * a; shine[i] += (mirror - shine[i]) * a; cover[i] += (1 - cover[i]) * a;
      if (a > 0.5) { top[i] = z + shape[i]; if (top[i] > highest) highest = top[i]; }
    }
  }
  // Shadows: how far anything towards the lamp stands above the ray to it.
  const across = Math.hypot(lx, ly), rise = lz / across / scale, ux = lx / across, uy = ly / across, reach = Math.ceil(highest / rise), soft = 0.35;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x;
    if (!cover[i]) continue;
    let shadow = 0;
    for (let k = 1; k <= reach; k++) {
      const px = Math.round(x + ux * k), py = Math.round(y + uy * k);
      if (px < 0 || py < 0 || px >= width || py >= height) break;
      const over = top[py * width + px] - top[i] - k * rise;
      if (over > shadow) shadow = over;
    }
    const direct = lit[i] * (1 - Math.min(1, shadow / soft)), light = AMBIENT + (1 - AMBIENT) * direct;
    // Seen through the paint's own colour, so in display brightness; more light than the flat face gets shows as a sheen.
    const tone = light ** (1 / 2.2) - 1, white = Math.max(0, tone) * 0.7 + Math.max(0, shine[i]) * (1 - Math.min(1, shadow / soft)), black = Math.max(0, -tone);
    const net = white - black;
    if (net > 0) data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = 255;
    data[i * 4 + 3] = Math.min(1, Math.abs(net)) * cover[i] * 255;
  }
  return { width, height, data };
}
