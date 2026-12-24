/**
 * Turns the masks of a plate's pieces into solids stacked in the order they were fixed on. No DOM and
 * no three.js. Millimetres; the base's painted face is z = 0 and lettering stands above it.
 */
import { WHAT_IF, type Construction, type Surface } from './construction';
import { reliefField, signedDistance, type Field, type Mask, type Relief } from './field';
import type { PieceKind } from './pieces';
import { beadOf, slopeOf, type PressMethod } from './pressing';
import { buildSheet, type Sheet } from './sheet';

export interface PieceMasks { kind: PieceKind; role: string; outline: Mask; raised?: Mask; /** The part of `raised` pressed as rounded beads. The rim beside them is one too. */ beads?: Mask; rim?: Mask; panel?: Mask; groove?: Mask; studs?: Mask }
export interface Solid {
  kind: PieceKind; role: string; sheet: Sheet;
  /** Height of the piece's own face above the base's, mm. */
  z: number;
  face: Surface; reverse: Surface;
  /** The part of the drawing the piece covers, mm: x, y, width, height. Its texture coordinates run over this box. */
  box: [number, number, number, number];
}
export interface AssembleOptions {
  /** Size of the drawing, mm. */
  width: number; height: number;
  construction: Construction;
  /** What the letter dies pushed the sheet into. The border and any renewal tab were made with other tools. */
  press?: PressMethod;
  /** Grid spacing, mm. */
  step?: number;
  /** One solid block with no hollows or gaps, for a 3D printer. */
  printable?: boolean;
}

/** Fine enough for a small tag, and light enough for a full-size plate. */
export const gridStep = (width: number, height: number): number => Math.min(0.8, Math.max(0.3, Math.max(width, height) / 420));

const SMALL: Record<'sticker' | 'fastener', { thickness: number; face: Surface }> = { sticker: { thickness: 0.15, face: 'paint' }, fastener: { thickness: 0.8, face: 'steel' } };

/** A piece's shape, before it is cut out as a solid: what the 3D plate and the lit drawing both start from. */
export interface Layer {
  piece: PieceMasks;
  /** Signed distance to its edge, and the height of its face above its own plane. */
  outline: Field; relief: Field;
  /** Height of that plane above the base's painted face, mm. */
  z: number;
  thickness: number; round: number; face: Surface; reverse: Surface; back: Construction['back'];
  /** The mask pixels it covers: left, top, right, bottom. */
  extent: [number, number, number, number];
}

/** Distance to a tab's own edge. Its left side was sheared through the border, so that side does not count. */
function tabEdge({ width, height, scale, data }: Mask): Float32Array {
  const whole = new Uint8Array(data);
  for (let row = 0; row < whole.length; row += width) {
    const first = data.subarray(row, row + width).findIndex((v) => v > 127);
    if (first > 0) whole.fill(255, row, row + first);
  }
  const edge = signedDistance({ width, height, scale, data: whole }).data;
  // A tab drawn alone fills its drawing, whose sides are then its edges.
  return edge.map((d, i) => { const x = i % width, y = (i / width) | 0; return Math.max(d, -Math.min(width - x - 0.5, y + 0.5, height - y - 0.5) / scale); });
}

export function layPieces(pieces: readonly PieceMasks[], { construction, press = 'steel', printable = false }: Pick<AssembleOptions, 'construction' | 'press' | 'printable'>): Layer[] {
  const layers: Layer[] = [];
  /** Highest point so far at each mask pixel. */
  let top: Float32Array | null = null;
  for (const piece of pieces) {
    // A renewal tab was pressed metal whatever it was fixed to.
    const c = piece.kind === 'tab' && /leather|porcelain/.test(construction.material) ? WHAT_IF.pressed : construction;
    const { outline: mask } = piece, covered = (i: number) => mask.data[i] > 127;
    const reliefs: Relief[] = [], add = (m: Mask | undefined, rest: Omit<Relief, 'mask'>) => { if (m && rest.depth !== 0) reliefs.push({ mask: m, ...rest }); };
    const plate = piece.kind === 'base' || piece.kind === 'tab';
    if (plate) {
      const { raised, beads } = piece;
      add(raised && beads ? { ...raised, data: raised.data.map((v, i) => Math.max(0, v - beads.data[i])) } : raised, { depth: c.relief, ...slopeOf(c, piece.kind === 'base' ? press : 'steel') });
      add(beads, { depth: c.relief, ...beadOf(c) });
      add(piece.rim, { depth: c.rim, ...(beads ? { ...beadOf(c), edge: tabEdge(mask) } : slopeOf(c, 'steel')) });
      add(piece.groove, { depth: -0.9, shoulder: 0.8, soft: 0.25 });
    }
    if (piece.kind === 'fastener') add(mask, { depth: 1.9, shoulder: 3.6, profile: 'domed' });
    else add(piece.studs, { depth: 1, shoulder: 2, profile: 'domed' });

    const attached = piece.kind === 'letters' ? c.attached : undefined;
    const small = piece.kind === 'sticker' || piece.kind === 'fastener' ? SMALL[piece.kind] : undefined;
    let thickness = attached?.thickness ?? small?.thickness ?? c.thickness, z = 0;
    let x0 = mask.width, y0 = mask.height, x1 = -1, y1 = -1, under = 0;
    for (let i = 0; i < mask.data.length; i++) if (covered(i)) {
      const x = i % mask.width, y = (i / mask.width) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (top && top[i] > under) under = top[i];
    }
    if (x1 < 0) continue; // nothing drawn
    const relief = reliefField(reliefs, mask.width, mask.height, mask.scale);
    if (piece.panel && c.rim) {
      const { data } = reliefField([{ mask: piece.panel, depth: c.rim * 0.4, shoulder: c.shoulder * 0.68, soft: c.shoulder * 0.16 }], mask.width, mask.height, mask.scale);
      for (let i = 0; i < data.length; i++) relief.data[i] += data[i];
    }
    // A tab off a plate hangs clear of it; the sheet it rests on lifts everything else.
    if (top) z = under + thickness;
    if (printable) thickness = top ? z + 0.2 : Math.max(1.6, c.thickness);
    top ??= new Float32Array(mask.data.length);
    for (let i = 0; i < top.length; i++) if (covered(i)) top[i] = Math.max(top[i], z + relief.data[i]);
    const face = attached?.surface ?? small?.face ?? c.face;
    layers.push({ piece, outline: signedDistance(mask), relief, z, thickness, round: attached?.round ?? (small ? 0 : c.round), face, reverse: attached || small ? face : c.reverse, back: plate && !printable ? c.back : 'flat', extent: [x0, y0, x1, y1] });
  }
  return layers;
}

export function assemble(pieces: readonly PieceMasks[], { width, height, construction, press, step = gridStep(width, height), printable }: AssembleOptions): Solid[] {
  return layPieces(pieces, { construction, press, printable }).map(({ piece, outline, relief, z, thickness, round, face, reverse, back, extent: [x0, y0, x1, y1] }) => {
    const { scale } = outline, sheet = buildSheet({ width, height, outline, relief, thickness, step, round, back });
    const pad = 1, box: Solid['box'] = piece.kind === 'base' ? [0, 0, width, height]
      : [Math.max(0, x0 / scale - pad), Math.max(0, y0 / scale - pad), 0, 0];
    if (piece.kind !== 'base') { box[2] = Math.min(width, (x1 + 1) / scale + pad) - box[0]; box[3] = Math.min(height, (y1 + 1) / scale + pad) - box[1]; }
    const { uvs, positions } = sheet;
    for (let v = 0; v < uvs.length / 2; v++) { uvs[v * 2] = (positions[v * 3] - box[0]) / box[2]; uvs[v * 2 + 1] = 1 - (height - positions[v * 3 + 1] - box[1]) / box[3]; }
    return { kind: piece.kind, role: piece.role, sheet, z, face, reverse, box };
  });
}

/** Binary STL of the solids, in millimetres, standing on z = 0. */
export function stl(solids: readonly Pick<Solid, 'sheet' | 'z'>[], name = 'plate'): ArrayBuffer {
  const triangles = solids.reduce((sum, { sheet }) => sum + sheet.indices.length / 3, 0);
  const buffer = new ArrayBuffer(84 + triangles * 50), view = new DataView(buffer);
  [...`${name} (mm)`.slice(0, 79)].forEach((ch, i) => view.setUint8(i, ch.charCodeAt(0) & 127));
  view.setUint32(80, triangles, true);
  let floor = Infinity;
  for (const { sheet: { positions }, z } of solids) for (let i = 2; i < positions.length; i += 3) floor = Math.min(floor, positions[i] + z);
  let at = 84;
  for (const { sheet: { positions: p, indices: q }, z } of solids) for (let n = 0; n < q.length; n += 3) {
    const v = [0, 1, 2].map((k) => { const i = q[n + k] * 3; return [p[i], p[i + 1], p[i + 2] + z - floor]; });
    const [a, b, d] = v, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1;
    for (const value of [nx / l, ny / l, nz / l, ...a, ...b, ...d]) { view.setFloat32(at, value, true); at += 4; }
    at += 2;
  }
  return buffer;
}
