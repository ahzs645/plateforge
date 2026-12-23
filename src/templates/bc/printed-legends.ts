/**
 * Screened wording outlined whole, so a printed line looks the same on every
 * machine instead of depending on an installed serif. Units are 1/20 mm.
 *
 * Most lines are traced from one photograph (the average of five for the
 * small-plate slogan); the BC Parks lines are EB Garamond outlines
 * (SIL Open Font License 1.1), spaced to the photographed widths because the
 * photographs are too small to trace. Each entry names its source. The g of
 * Concours d’Elegance crosses a printed rule, which is bridged. No font
 * software is used, and none of the historical typefaces has been identified.
 */
import { registerArtwork } from './art';
import type { KitArt } from './kit';
import { node } from '../svg-scene';
import lines from './printed-legends.json';

export type PrintedLegend = keyof typeof lines;
for (const [id, line] of Object.entries(lines)) {
  registerArtwork(`printed-${id}`, { viewBox: [line.width, line.height],
    draw: () => [node('path', { d: line.path, fill: 'currentColor', fillRule: 'evenodd', 'aria-label': line.text })] });
}

/** A printed line centred on `x` with its capitals standing on `baseline`; `width` scales it uniformly. */
export function printed(id: PrintedLegend, at: { x: number; baseline: number; width?: number; color: string; role: string }): KitArt {
  const line = lines[id], width = at.width ?? line.width / 20, scale = width / line.width;
  return { art: `printed-${id}`, x: at.x - width / 2, y: at.baseline - line.baseline * scale, width, height: line.height * scale, color: at.color, role: at.role };
}
/** The same line over a hard drop shadow. */
export const printedWithShadow = (id: PrintedLegend, at: Parameters<typeof printed>[1], shadow: { dx: number; dy: number; color: string }): KitArt[] => [
  printed(id, { ...at, x: at.x + shadow.dx, baseline: at.baseline + shadow.dy, color: shadow.color, role: `${at.role}-shadow` }), printed(id, at)];
