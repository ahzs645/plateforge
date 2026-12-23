/** The interlaced BC of the 1918–21 motorcycle plates: taller and narrower than the passenger one, so drawn on its own, in mm. */
import { node as n } from '../svg-scene';
import { registerArtwork } from './art';

const STROKES = [
  // B: stem, head and foot, then the waist running down to the stem and the lower bowl.
  'M23.6 19.4 V66.4 H38 Q45.6 65.6 46.4 56.6', 'M23.6 19.4 H39.6 Q45.4 19.8 45.4 26 V29.6', 'M45.4 29.6 Q44.6 36 37.5 40.2 L23.6 46.6', 'M40.4 39.2 Q46.6 44 46.8 54',
  // C
  'M52.6 33 Q47 29.6 43 29.5 H26.5 Q14.2 31.4 14.2 43 Q14.2 53 25.5 55.8 Q36 58 45.5 57.2 Q50 56.4 52.6 53.8'];
registerArtwork('bc-monogram-motorcycle', { viewBox: [42, 50], draw: () => [n('g', { transform: 'translate(-12.4 -17.9)', fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }, ...STROKES.map((d) => n('path', { d })))] });
