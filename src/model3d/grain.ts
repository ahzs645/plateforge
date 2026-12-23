/** Small repeating surface textures as normal maps: leather's pebbles, enamel's ripple, board's fibres. */
export type Grain = 'leather' | 'porcelain' | 'board';
export interface GrainTile { size: number; /** Side of the tile, mm. */ mm: number; /** RGBA normals. */ data: Uint8ClampedArray }

const random = (seed: number) => () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };

/** Smooth noise that repeats after `cells` in each direction. */
function noise(size: number, across: number, down: number, seed: number): Float32Array {
  const rng = random(seed), grid = Float32Array.from({ length: across * down }, () => rng()), out = new Float32Array(size * size);
  const s = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * across, v = (y / size) * down, i = Math.floor(u), j = Math.floor(v), a = s(u - i), b = s(v - j);
    const g = (p: number, q: number) => grid[(q % down) * across + (p % across)];
    out[y * size + x] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
  }
  return out;
}

/** Rounded pebbles between creases: the distance between the two nearest of a jittered grid of points. */
function pebbles(size: number, cells: number, seed: number): Float32Array {
  const rng = random(seed), points = Array.from({ length: cells * cells }, () => [rng(), rng()]), out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * cells, v = (y / size) * cells, i = Math.floor(u), j = Math.floor(v);
    let first = 9, second = 9;
    for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++) {
      const [a, b] = points[((q + cells) % cells) * cells + ((p + cells) % cells)], d = Math.hypot(p + a - u, q + b - v);
      if (d < first) { second = first; first = d; } else if (d < second) second = d;
    }
    out[y * size + x] = Math.min(1, (second - first) * 2.2) ** 0.6;
  }
  return out;
}

export function grainTile(kind: Grain, size = 256): GrainTile {
  const height = new Float32Array(size * size), add = (field: Float32Array, by: number) => field.forEach((v, i) => { height[i] += v * by; });
  let mm = 30;
  if (kind === 'leather') { mm = 36; add(pebbles(size, 26, 7), 0.13); add(pebbles(size, 9, 11), 0.1); add(noise(size, 5, 5, 3), 0.3); }
  if (kind === 'porcelain') { mm = 60; add(noise(size, 14, 14, 5), 0.05); add(noise(size, 5, 5, 9), 0.1); }
  if (kind === 'board') { mm = 24; add(noise(size, 18, 96, 5), 0.03); add(noise(size, 90, 90, 9), 0.02); }
  const data = new Uint8ClampedArray(size * size * 4), step = mm / size;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const h = (p: number, q: number) => height[((q + size) % size) * size + ((p + size) % size)];
    // Rows run up the texture, as v does.
    const nx = -(h(x + 1, y) - h(x - 1, y)) / (2 * step), ny = -(h(x, y + 1) - h(x, y - 1)) / (2 * step), l = Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
    data[i] = (nx / l * 0.5 + 0.5) * 255; data[i + 1] = (ny / l * 0.5 + 0.5) * 255; data[i + 2] = (1 / l * 0.5 + 0.5) * 255; data[i + 3] = 255;
  }
  return { size, mm, data };
}
