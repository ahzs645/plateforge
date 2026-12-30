/**
 * The line-drawn dogwood printed between SAM and 000 on an undated B.C. prototype, traced whole from the
 * blue version of the plate (BCpl8s, images/Prototype/BlueDogwood(XL).jpg). The raised M and 0 cover the
 * tips of two petals, so the outline stops at their edges as it does on the plate. Units are 1/20 mm.
 */
import { node } from '../svg-scene';
import { registerArtwork } from './art';
import dogwood from './sam-dogwood.json';

registerArtwork('sam-dogwood', { viewBox: dogwood.viewBox as [number, number], draw: () => [node('path', { d: dogwood.path, fill: 'currentColor', fillRule: 'evenodd' })] });
