/**
 * The totem of a 1952–54 base or renewal tab, taken off its plate: the drawing cropped to the emblem, at its own
 * size and in its own ink. It is marked as pressed artwork, so the 3D model, the dies and the exports follow.
 */
import { node as n, type SvgNode } from '../svg-scene';
import { artwork } from './art';

const ART = { 'official-totem': [960, 925], 'vehicles-totem': [560, 728] } as const;
type TotemArt = keyof typeof ART;
/** Room round the emblem, mm. */
const PAD = 1.5;

export interface Totem { art: TotemArt; /** Its width on the plate, mm. */ width: number; ink: string; /** The colour it was drawn on. */ ground: string }

const inner = (node: SvgNode): SvgNode[] => node.children.filter((child): child is SvgNode => typeof child !== 'string');

/** The uppermost totem of a plate's scene: a renewal tab's lies over the base's. */
export function findTotem(scene: SvgNode): Totem | null {
  let found: Totem | null = null;
  const walk = (node: SvgNode, ink: string, ground: { colour: string }) => {
    const { attrs } = node, colour = typeof attrs.color === 'string' ? attrs.color : ink;
    if (/^(defs|metadata|title|desc)$/.test(node.tag)) return;
    // A tab's own sheet comes before what is printed on it.
    if (/^(base|tab-shell)$/.test(String(attrs['data-role'])) && typeof attrs.fill === 'string') ground.colour = attrs.fill;
    if (node.tag === 'use' && /^(base|tab)-emblem$/.test(String(attrs['data-role']))) found = { art: 'official-totem', width: Math.min(Number(attrs.width), Number(attrs.height) * 960 / 925), ink: colour, ground: ground.colour };
    const art = String(attrs['data-art'] ?? '') as TotemArt;
    if (Object.hasOwn(ART, art)) { found = { art, width: ART[art][0] * Number(/scale\(([\d.]+)/.exec(String(attrs.transform))?.[1]), ink: colour, ground: ground.colour }; return; }
    inner(node).forEach((child) => walk(child, colour, ground));
  };
  walk(scene, String(scene.attrs.color ?? '#242525'), { colour: '#ffffff' });
  return found;
}

/** `scene` reduced to its totem, or as it was when it has none. */
export function totemOnly(scene: SvgNode): SvgNode {
  const totem = findTotem(scene);
  if (!totem) return scene;
  const [w, h] = ART[totem.art], scale = totem.width / w, width = +(totem.width + 2 * PAD).toFixed(2), height = +(h * scale + 2 * PAD).toFixed(2);
  const metadata = inner(scene).filter(({ tag }) => tag === 'metadata');
  return n('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${width} ${height}`, width, height, role: 'img', 'aria-label': 'British Columbia totem emblem', 'data-accuracy': 'approximate' },
    n('title', {}, 'British Columbia totem emblem'), ...metadata,
    artwork(totem.art, { x: PAD, y: PAD, width: totem.width, height: h * scale, color: totem.ink }, 'totem'));
}
