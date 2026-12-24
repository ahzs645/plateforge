/**
 * A closed, printable solid from an outline and a height field: front, back and edge.
 *
 * The outline is followed with marching squares, so die-cut shapes, rounded corners and bolt slots are
 * real openings. Flat areas are merged into larger blocks that keep every vertex on their border, so
 * the surface has no cracks. Coordinates: x right, y up, z towards the viewer, millimetres, with the
 * drawing's top left corner at (0, 0).
 */
import { sample, type Field } from './field';

export interface SheetOptions {
  /** Size of the drawing, mm. */
  width: number;
  height: number;
  /** Signed distance to the outline, mm, negative inside. */
  outline: Field;
  /** Relief of the front face, mm. */
  relief: Field;
  thickness: number;
  /** Grid spacing, mm. */
  step: number;
  /** 'pressed' sheets show the relief from behind too; 'flat' backs are solid. */
  back: 'pressed' | 'flat';
  /** Radius that rounds the front and back edges, mm. */
  round?: number;
}

export interface Sheet {
  positions: Float32Array; normals: Float32Array; uvs: Float32Array;
  /** Triangles, front first, then back, then edge. */
  indices: Uint32Array;
  /** Index ranges of the three surfaces. */
  groups: { front: [number, number]; back: [number, number]; edge: [number, number] };
}

const BLOCK = 8;

class List {
  data = new Float32Array(1 << 16); length = 0;
  push(a: number, b: number, c: number) {
    if (this.length + 3 > this.data.length) { const next = new Float32Array(this.data.length * 2); next.set(this.data); this.data = next; }
    this.data[this.length++] = a; this.data[this.length++] = b; this.data[this.length++] = c;
  }
  done() { return this.data.slice(0, this.length); }
}

export function buildSheet(o: SheetOptions): Sheet {
  const { width: W, height: H, outline, relief, thickness: T, step } = o;
  const round = Math.min(o.round ?? 0, T / 2), hollow = o.back === 'pressed';
  // One cell of margin on every side lets the outline close at the edge of the drawing.
  const nx = Math.ceil(W / step) + 3, ny = Math.ceil(H / step) + 3;
  const gx = (i: number) => (i - 1) * step, gy = (j: number) => (j - 1) * step;
  const outside = (x: number, y: number) => {
    // Past the drawing the outline is at least as far away as the drawing's own edge.
    const beyond = Math.max(-x, x - W, -y, y - H);
    return beyond > 0 ? Math.max(beyond, sample(outline, x, y)) : Math.max(sample(outline, x, y), beyond);
  };
  const edgeDrop = (d: number) => (round <= 0 || d <= -round ? 0 : round - Math.sqrt(Math.max(0, round * round - (Math.min(0, d) + round) ** 2)));
  const zAt = (x: number, y: number) => sample(relief, Math.min(W, Math.max(0, x)), Math.min(H, Math.max(0, y)));
  const front = (x: number, y: number) => zAt(x, y) - edgeDrop(outside(x, y));
  const behind = (x: number, y: number) => (hollow ? zAt(x, y) : 0) - T + edgeDrop(outside(x, y));

  const dist = new Float32Array(nx * ny), high = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = gx(i), y = gy(j);
    // A node exactly on the outline would make a zero-length edge.
    const d = outside(x, y);
    dist[k] = Math.abs(d) < 1e-4 ? 1e-4 : d;
    high[k] = zAt(x, y);
  }

  const pos = new List(), nor = new List(), uv: number[] = [];
  const points: [number, number][] = [];
  const nodeAt = new Int32Array(nx * ny).fill(-1), crossX = new Int32Array(nx * ny).fill(-1), crossY = new Int32Array(nx * ny).fill(-1);
  const point = (x: number, y: number) => points.push([x, y]) - 1;
  const node = (i: number, j: number) => { const k = j * nx + i; return nodeAt[k] < 0 ? (nodeAt[k] = point(gx(i), gy(j))) : nodeAt[k]; };
  /** Where the outline crosses the grid edge from a node to the next one right (or down). */
  const cross = (i: number, j: number, down: boolean) => {
    const table = down ? crossY : crossX, k = j * nx + i;
    if (table[k] < 0) {
      const a = dist[k], b = dist[down ? k + nx : k + 1], t = Math.min(0.98, Math.max(0.02, a / (a - b)));
      table[k] = down ? point(gx(i), gy(j) + t * step) : point(gx(i) + t * step, gy(j));
    }
    return table[k];
  };

  const face: number[] = [], rim: [number, number][] = [];
  const cell = (i: number, j: number) => {
    const k = j * nx + i, tl = dist[k] < 0, tr = dist[k + 1] < 0, br = dist[k + nx + 1] < 0, bl = dist[k + nx] < 0;
    if (!tl && !tr && !br && !bl) return;
    if (tl && tr && br && bl) {
      const a = node(i, j), b = node(i + 1, j), c = node(i + 1, j + 1), d = node(i, j + 1);
      // Split along the diagonal that follows the slope, so a letter's shoulder is not notched.
      if (Math.abs(high[k] - high[k + nx + 1]) <= Math.abs(high[k + 1] - high[k + nx])) face.push(a, c, b, a, d, c); else face.push(a, d, b, b, d, c);
      return;
    }
    // Walk the cell clockwise on the drawing (y down), collecting corners inside and crossings.
    const ring: { at: number; kind: 'in' | 'enter' | 'leave' }[] = [];
    const corners: [boolean, () => number, () => number][] = [
      [tl, () => node(i, j), () => cross(i, j, false)], [tr, () => node(i + 1, j), () => cross(i + 1, j, true)],
      [br, () => node(i + 1, j + 1), () => cross(i, j + 1, false)], [bl, () => node(i, j + 1), () => cross(i, j, true)],
    ];
    corners.forEach(([inside, at, edge], n) => {
      if (inside) ring.push({ at: at(), kind: 'in' });
      const next = corners[(n + 1) % 4][0];
      if (inside !== next) ring.push({ at: edge(), kind: inside ? 'leave' : 'enter' });
    });
    // Two opposite corners inside: treat them as separate pieces, which never joins two parts by a point.
    const pieces: (typeof ring)[] = [];
    if (tl === br && tr === bl && tl !== tr) {
      const start = ring.findIndex((p) => p.kind === 'enter');
      const turned = [...ring.slice(start), ...ring.slice(0, start)];
      let piece: typeof ring = [];
      for (const p of turned) { piece.push(p); if (p.kind === 'leave') { pieces.push(piece); piece = []; } }
    } else pieces.push(ring);
    for (const piece of pieces) {
      for (let n = 1; n < piece.length - 1; n++) face.push(piece[0].at, piece[n + 1].at, piece[n].at);
      const leave = piece.find((p) => p.kind === 'leave')!, enter = piece.find((p) => p.kind === 'enter')!;
      rim.push([leave.at, enter.at]);
    }
  };
  for (let j = 0; j < ny - 1; j += BLOCK) for (let i = 0; i < nx - 1; i += BLOCK) {
    const w = Math.min(BLOCK, nx - 1 - i), h = Math.min(BLOCK, ny - 1 - j);
    let flat = w === BLOCK && h === BLOCK;
    const level = high[j * nx + i];
    // One node beyond its border too: a slope starting there would tilt the border's shading across the block.
    for (let y = Math.max(0, j - 1); flat && y <= Math.min(ny - 1, j + h + 1); y++) for (let x = Math.max(0, i - 1); x <= Math.min(nx - 1, i + w + 1); x++) {
      const k = y * nx + x;
      if (dist[k] >= -round - 1e-3 || Math.abs(high[k] - level) > 1e-4) { flat = false; break; }
    }
    if (!flat) { for (let y = j; y < j + h; y++) for (let x = i; x < i + w; x++) cell(x, y); continue; }
    const middle = point(gx(i + w / 2), gy(j + h / 2)), border: number[] = [];
    for (let x = i; x < i + w; x++) border.push(node(x, j));
    for (let y = j; y < j + h; y++) border.push(node(i + w, y));
    for (let x = i + w; x > i; x--) border.push(node(x, j + h));
    for (let y = j + h; y > j; y--) border.push(node(i, y));
    border.forEach((p, n) => face.push(middle, border[(n + 1) % border.length], p));
  }

  const count = points.length, e = step * 0.5;
  const slope = (f: (x: number, y: number) => number, x: number, y: number): [number, number] => [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e)];
  for (const [side, f] of [[1, front], [-1, behind]] as const) for (const [x, y] of points) {
    pos.push(x, H - y, f(x, y));
    // The rounded edge steepens towards vertical; past the outline there is no surface to measure.
    const d = outside(x, y);
    let sx: number, sy: number;
    if (round > 0 && d > -round) {
      const [ox, oy] = slope(outside, x, y), l = Math.hypot(ox, oy) || 1, a = Math.min(0.97, Math.max(0, (d + round) / round)), g = (a / Math.sqrt(1 - a * a)) / l;
      const [rx, ry] = slope(zAt, x, y), own = side === 1 || hollow ? 1 : 0;
      sx = rx * own - side * ox * g; sy = ry * own - side * oy * g;
    } else [sx, sy] = side === 1 || hollow ? slope(zAt, x, y) : [0, 0];
    const l = Math.hypot(sx, sy, 1) * side;
    nor.push(-sx / l, sy / l, 1 / l);
    uv.push(x / W, 1 - y / H);
  }

  const indices: number[] = [];
  for (const v of face) indices.push(v);
  const backStart = indices.length;
  for (let n = 0; n < face.length; n += 3) indices.push(face[n] + count, face[n + 2] + count, face[n + 1] + count);
  const edgeStart = indices.length;
  let next = count * 2;
  for (const [a, b] of rim) {
    const quad: number[] = [];
    for (const p of [a, b]) {
      const [x, y] = points[p], [ox, oy] = slope(outside, x, y), l = Math.hypot(ox, oy) || 1;
      for (const f of [front, behind]) { pos.push(x, H - y, f(x, y)); nor.push(ox / l, -oy / l, 0); uv.push(x / W, 1 - y / H); quad.push(next++); }
    }
    indices.push(quad[0], quad[2], quad[1], quad[2], quad[3], quad[1]);
  }
  return { positions: pos.done(), normals: nor.done(), uvs: new Float32Array(uv), indices: new Uint32Array(indices),
    groups: { front: [0, backStart], back: [backStart, edgeStart - backStart], edge: [edgeStart, indices.length - edgeStart] } };
}

/** Signed volume, mm³: positive when every face points outward. */
export function sheetVolume({ positions: p, indices: q }: Pick<Sheet, 'positions' | 'indices'>): number {
  let v = 0;
  for (let n = 0; n < q.length; n += 3) {
    const a = q[n] * 3, b = q[n + 1] * 3, c = q[n + 2] * 3;
    v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return v / 6;
}
