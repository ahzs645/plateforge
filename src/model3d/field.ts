/**
 * Height fields for plates: distances from painted shapes, and the pressed, enamelled or padded profile
 * they give. Plain arrays, no DOM and no three.js, so the arithmetic can be tested in Node.
 *
 * A mask is one byte of coverage per pixel (an SVG rendered without colour). Everything is in
 * millimetres except mask indices.
 */
export interface Mask { width: number; height: number; /** Pixels per millimetre. */ scale: number; data: Uint8Array | Uint8ClampedArray }
export interface Field { width: number; height: number; scale: number; data: Float32Array }

const FAR = 1e10;

/** One-dimensional squared distance transform (Felzenszwalb and Huttenlocher). */
function edt1d(grid: Float64Array, offset: number, stride: number, length: number, f: Float64Array, v: Uint32Array, z: Float64Array): void {
  v[0] = 0; z[0] = -FAR; z[1] = FAR; f[0] = grid[offset];
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = FAR;
  }
  for (let q = 0, k = 0; q < length; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k], d = q - r;
    grid[offset + q * stride] = f[r] + d * d;
  }
}

/**
 * Signed distance to the edge of a mask, in mm: negative inside, positive outside. Partly covered
 * pixels place the edge between pixel centres, so a curve stays smooth at this resolution.
 */
export function signedDistance(mask: Mask): Field {
  const { width, height, scale, data } = mask, n = width * height;
  const outer = new Float64Array(n), inner = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = data[i] / 255;
    if (a <= 0) { outer[i] = FAR; continue; }
    if (a >= 1) { inner[i] = FAR; continue; }
    const d = 0.5 - a;
    outer[i] = d > 0 ? d * d : 0; inner[i] = d < 0 ? d * d : 0;
  }
  const size = Math.max(width, height), f = new Float64Array(size), v = new Uint32Array(size), z = new Float64Array(size + 1);
  for (const grid of [outer, inner]) {
    for (let x = 0; x < width; x++) edt1d(grid, x, width, height, f, v, z);
    for (let y = 0; y < height; y++) edt1d(grid, y * width, 1, width, f, v, z);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / scale;
  return { width, height, scale, data: out };
}

/** Value at a point in mm, between pixel centres; outside the picture the nearest edge pixel. */
export function sample(field: Field, x: number, y: number): number {
  const { width, height, scale, data } = field;
  const px = Math.min(width - 1, Math.max(0, x * scale - 0.5)), py = Math.min(height - 1, Math.max(0, y * scale - 0.5));
  const x0 = Math.min(width - 2, Math.floor(px)), y0 = Math.min(height - 2, Math.floor(py)), fx = px - x0, fy = py - y0, i = y0 * width + x0;
  return (data[i] * (1 - fx) + data[i + 1] * fx) * (1 - fy) + (data[i + width] * (1 - fx) + data[i + width + 1] * fx) * fy;
}

export interface Relief {
  mask: Mask;
  /** Height of the finished face above the sheet, mm; negative for a groove. */
  depth: number;
  /** Width of the slope, mm. */
  shoulder: number;
  /** How far inside the painted edge the slope begins, mm; a fifth of its width unless given. The paint roller also covers the start of the bend. */
  inset?: number;
  /**
   * Rounds the top: how far in from the painted edge it levels off, mm. The paint then covers only the crest,
   * and the slope outside it carries on at the same angle.
   */
  crown?: number;
  /** For a border: distance to the sheet's edge, mm negative inside. The outer slope comes back to the sheet's level there. */
  edge?: Float32Array;
  /** 'pressed' slopes down outside the shape; 'domed' rises from its edge towards its middle. */
  profile?: 'pressed' | 'domed';
  /** How gently the sheet bends, mm (standard deviation). It rounds the whole letter, so edges, corners, narrow strokes and closed centres curve into each other. */
  soft?: number;
}

/** Three passes of a running average, close to a Gaussian of this standard deviation in mm. */
export function blur({ width, height, scale, data }: Field, radius: number): Field {
  const n = Math.max(1, Math.round((Math.sqrt(4 * (radius * scale) ** 2 + 1) - 1) / 2));
  let from = data;
  for (let pass = 0; pass < 3; pass++) for (const [stride, length, lines, next] of [[1, width, height, width], [width, height, width, 1]]) {
    const to = new Float32Array(from.length);
    for (let line = 0; line < lines; line++) {
      const at = (i: number) => from[line * next + Math.min(length - 1, Math.max(0, i)) * stride];
      let sum = 0;
      for (let i = -n; i <= n; i++) sum += at(i);
      for (let i = 0; i < length; i++) { to[line * next + i * stride] = sum / (2 * n + 1); sum += at(i + n + 1) - at(i - n); }
    }
    from = to;
  }
  return { width, height, scale, data: from };
}

/** Combined relief: the highest shape wins, and grooves cut below. Shapes that bend alike are one sheet, and bend together. */
export function reliefField(reliefs: readonly Relief[], width: number, height: number, scale: number): Field {
  const data = new Float32Array(width * height), sheets = new Map<string, { layer: Float32Array; soft?: number; sunk: boolean }>();
  for (const { mask, depth, shoulder, inset = shoulder * 0.2, profile = 'pressed', soft, crown = 0, edge } of reliefs) {
    if (mask.width !== width || mask.height !== height) throw new RangeError('Relief masks must share one raster size');
    const d = signedDistance(mask).data, sunk = depth < 0, key = `${soft ?? 0}/${sunk}`;
    if (!sheets.has(key)) sheets.set(key, { layer: new Float32Array(data.length), soft, sunk });
    const { layer } = sheets.get(key)!, flank = 1 / (1 + crown / (2 * shoulder));
    for (let i = 0; i < data.length; i++) {
      const t = profile === 'domed' ? -d[i] / shoulder : 1 - (d[i] + inset) / shoulder;
      if (t <= 0) continue;
      let share = profile === 'domed' ? Math.sqrt(1 - (1 - Math.min(1, t)) ** 2) : Math.min(1, t);
      if (crown) {
        const from = d[i] + inset; // the painted edge, or where the slope begins
        share = from >= 0 ? flank * t : 1 - (1 - flank) * (1 - Math.min(1, -from / crown)) ** 2;
        if (edge && from > 0) share = Math.min(share, flank * Math.max(0, -edge[i]) / (Math.max(0, -edge[i]) + from));
      }
      const h = depth * share;
      layer[i] = sunk ? Math.min(layer[i], h) : Math.max(layer[i], h);
    }
  }
  for (const { layer, soft, sunk } of sheets.values()) {
    const bent = soft ? blur({ width, height, scale, data: layer }, soft).data : layer;
    for (let i = 0; i < data.length; i++) data[i] = sunk ? Math.min(data[i], bent[i]) : Math.max(data[i], bent[i]);
  }
  return { width, height, scale, data };
}
