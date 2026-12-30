/**
 * “BC Parks” on the parks plates, in BC Parks' own lettering: the letters are the paths of the logo
 * the site serves, unchanged (bc-parks-wordmark.json names the file and its SHA-256; PofBC, which
 * shows the logo, tests that the two still match). The plate prints the same letters apart from the
 * logo's setting: a little further apart, and heavier. `SHIFT` and `WEIGHT` are that difference, fitted
 * to ICBC's three published plate images, where each letter falls within 0.1 mm of the original.
 */
import { node as n } from '../svg-scene';
import { registerArtwork } from './art';
import type { KitArt } from './kit';
import wordmark from './bc-parks-wordmark.json';

export const BC_PARKS_LETTERS = wordmark.letters;
/** How far each letter moves right of its place in the logo, in the logo's units. */
const SHIFT = [0, 3.18, 10.2, 13.85, 17.11, 19.06, 22.36];
/** Outline that brings the logo's letters to the plate's weight, in the logo's units. */
const WEIGHT = 0.9;
/** Ink of the plate's setting in the logo's coordinates. */
const BOX = { x: 202.9, y: 104.8, width: 211.1, height: 41.9 }, BASELINE = 146 - BOX.y;
export const PLATE_LOGO = { /** Ink from 217.7 to 281 mm, on a 128.5 mm baseline (ICBC). */ centre: 249.3, baseline: 128.5, width: 63.3 };

registerArtwork('bc-parks-wordmark', { viewBox: [BOX.width, BOX.height], accuracy: 'supplied-vector', draw: () => [
  n('g', { transform: `translate(${-BOX.x} ${-BOX.y})`, fill: 'currentColor', stroke: 'currentColor', strokeWidth: WEIGHT, strokeLinejoin: 'round', role: 'img', 'aria-label': 'BC Parks' },
    ...wordmark.letters.map(({ char, d }, i) => n('path', { d, transform: `translate(${SHIFT[i]} 0)`, 'data-char': char }))),
] });

/** The wordmark as printed on a 300 × 150 mm parks plate. */
export function parksWordmark(color: string, { centre, baseline, width } = PLATE_LOGO): KitArt {
  const scale = width / BOX.width;
  return { art: 'bc-parks-wordmark', x: centre - width / 2, y: baseline - BASELINE * scale, width, height: BOX.height * scale, color, role: 'legend-right' };
}
