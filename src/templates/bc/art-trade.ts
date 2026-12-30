/**
 * Artwork for B.C. dealer, industrial and carrier plates: flat bands printed
 * under screened legends, contrasting serial dashes, the "BC Mark", the washed-out flag background
 * of Passenger Carrier plates and the outline and border of the 1934 triangular carrier plate.
 * All approximate vector reconstructions from BCpl8s photographs.
 */
import { node as n } from '../svg-scene';
import { registerArtwork } from './art';
import {passengerCarrierFlag} from './passenger-carrier-flag';

/** A solid band in currentColor (expiry strips, RESTRICTED / OFF ROAD VEHICLE bars). */
registerArtwork('trade-solid', { viewBox: [10, 10], aspect: 'stretch', draw: () => [n('rect', { width: 10, height: 10, fill: 'currentColor' })] });

/** A serial dash in its own colour (1985–2005 Motor Carrier plates), used as an artwork separator. */
export function registerDash(id: string, color: string): void {
  registerArtwork(id, { viewBox: [10, 10], aspect: 'stretch', draw: () => [n('rect', { x: 0, y: 3.2, width: 10, height: 3.6, fill: color })] });
}

/** Supplied provincial flag, with pale print treatment independent of the geometry. */
registerArtwork('trade-flag-wash', {viewBox:[60,36],aspect:'meet',draw:passengerCarrierFlag});

/**
 * The 1934 "P.C. LICENCE" plate: a triangle pointing down, 203 × 183 mm, its corners rounded.
 * `inset` moves every side inwards by that many mm, for the painted border.
 */
export function trianglePath(inset: number): string {
  // The sides fall 29.1° from the vertical; the sharp corners would lie outside the plate.
  const angle = (29.1 * Math.PI) / 180, sin = Math.sin(angle), cos = Math.cos(angle), half = 106.5 - (inset * (1 + sin)) / cos, depth = (half * cos) / sin;
  const radius = Math.max(4, 7.8 - inset * 0.6);
  const at = (x: number, y: number) => `${(101.5 + x).toFixed(2)} ${(inset + y).toFixed(2)}`;
  /** One cubic per rounded corner: `t` from the sharp corner to the tangent points, `k` of it left between control point and corner. */
  const corner = (interior: number) => {
    const t = radius / Math.tan(interior / 2), handle = (4 / 3) * Math.tan((Math.PI - interior) / 4) * radius;
    return { t, k: t - handle };
  };
  const top = corner(Math.PI / 2 - angle), tip = corner(2 * angle);
  return `M${at(-half + top.t, 0)}L${at(half - top.t, 0)}C${at(half - top.k, 0)} ${at(half - top.k * sin, top.k * cos)} ${at(half - top.t * sin, top.t * cos)}`
    + `L${at(tip.t * sin, depth - tip.t * cos)}C${at(tip.k * sin, depth - tip.k * cos)} ${at(-tip.k * sin, depth - tip.k * cos)} ${at(-tip.t * sin, depth - tip.t * cos)}`
    + `L${at(-half + top.t * sin, top.t * cos)}C${at(-half + top.k * sin, top.k * cos)} ${at(-half + top.k, 0)} ${at(-half + top.t, 0)}Z`;
}
registerArtwork('trade-pc-triangle', { viewBox: [203, 183], aspect: 'meet', draw: () => [
  n('path', { d: trianglePath(4.7), fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinejoin: 'round' }),
] });
