/** Paints the pieces' drawings into canvases: colours for the texture, coverage for the relief. Browser only. */
import type { Mask } from './field';
import type { PieceMasks } from './assemble';
import type { PlateDrawings } from './pieces';

export interface PlateRasters { width: number; height: number; pieces: (PieceMasks & { colour: HTMLCanvasElement; bare: boolean })[] }

async function paint(svg: string, width: number, height: number, read = false): Promise<[HTMLCanvasElement, CanvasRenderingContext2D]> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: read })!;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);
    return [canvas, context];
  } finally { URL.revokeObjectURL(url); }
}

/** Spreads the colours outward beneath themselves, so an edge or a hole's wall shows paint, not black. */
function bleed(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): void {
  const copy = document.createElement('canvas');
  copy.width = canvas.width; copy.height = canvas.height;
  const other = copy.getContext('2d')!;
  context.globalCompositeOperation = 'destination-over';
  for (const by of [1.5, 3, 6, 12, 24]) {
    other.clearRect(0, 0, copy.width, copy.height); other.drawImage(canvas, 0, 0);
    for (let n = 0; n < 8; n++) context.drawImage(copy, Math.cos(n * Math.PI / 4) * by, Math.sin(n * Math.PI / 4) * by);
  }
  context.globalCompositeOperation = 'source-over';
}

/** The colour that covers most of a picture. */
export function mainColour(canvas: HTMLCanvasElement): string {
  const small = document.createElement('canvas');
  small.width = small.height = 64;
  const context = small.getContext('2d')!;
  context.imageSmoothingEnabled = false; // average nothing: a mixed colour is on no plate
  context.drawImage(canvas, 0, 0, 64, 64);
  const { data } = context.getImageData(0, 0, 64, 64), counts = new Map<string, number>();
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 250) {
    const key = `#${[0, 1, 2].map((k) => data[i + k].toString(16).padStart(2, '0')).join('')}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#888888';
}

/** The shapes of each piece without its colours, `longest` pixels along the plate's longer side. */
export async function rasterizeShapes({ width, height, pieces }: PlateDrawings, longest = 1400): Promise<PieceMasks[]> {
  const scale = Math.min(12, longest / Math.max(width, height)), w = Math.round(width * scale), h = Math.round(height * scale);
  const mask = async (svg: string | undefined): Promise<Mask | undefined> => {
    if (!svg) return undefined;
    const [, context] = await paint(svg, w, h, true), { data } = context.getImageData(0, 0, w, h), out = new Uint8Array(w * h);
    for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3];
    return { width: w, height: h, scale, data: out };
  };
  return Promise.all(pieces.map(async ({ kind, role, ...piece }) => {
    const [outline, raised, beads, rim, panel, groove, studs] = await Promise.all([piece.outline, piece.raised, piece.beads, piece.rim, piece.panel, piece.groove, piece.studs].map(mask));
    return { kind, role, outline: outline!, raised, beads, rim, panel, groove, studs };
  }));
}

export async function rasterizePlate(drawings: PlateDrawings, { ground = '#30251d', texture = 2400 } = {}): Promise<PlateRasters> {
  const { width, height, pieces } = drawings, k = Math.min(24, texture / Math.max(width, height)), shapes = rasterizeShapes(drawings);
  const colours = await Promise.all(pieces.map(async (piece) => {
    const [colour, context] = await paint(piece.colour, Math.round(width * k), Math.round(height * k));
    if (piece.bare) { context.globalCompositeOperation = 'destination-over'; context.fillStyle = ground; context.fillRect(0, 0, colour.width, colour.height); } else bleed(colour, context);
    return { colour, bare: !!piece.bare };
  }));
  return { width, height, pieces: (await shapes).map((piece, n) => ({ ...piece, ...colours[n] })) };
}
