/**
 * Places die glyphs as stroked centreline paths. Characters keep their own
 * advances and are scaled uniformly: a run that does not fit is reduced as a
 * whole (and flagged), never stretched or squeezed per glyph.
 */
import { node as n, type SvgNode } from '../svg-scene';
import { skeletonGlyph, type SkeletonGlyph, type SkeletonParams } from './skeleton';
import { researchVariant } from './research-dies';
import { anchorNote, isMark, placementOf, spreadRun } from './placements';

export interface DieEvidence {
  /** `specimen-matched`: proportions and diagnostic shapes read from BCpl8s die comparisons.
   *  `photo-averaged`: glyph outlines traced from the average of many labelled photo samples.
   *  `legend-approximation`: small legends matched by eye from plate photos.
   *  `category`: a construction category only. */
  status: 'specimen-matched' | 'photo-averaged' | 'legend-approximation' | 'category' | 'research-candidate';
  specimens: readonly { title: string; url: string }[];
  notes: string;
}

export interface DieProfile {
  id: string;
  /** The listed choice this profile draws, when it keeps a shared alphabet's id to use that alphabet's reviewed lettering. */
  choice?: string;
  label: string;
  maker?: string;
  params: SkeletonParams;
  /** Same-ink stroke on filled print outlines, in cap units; advances stay unchanged. */
  filledStroke?: number;
  /** Hand-drawn replacements for individual glyphs. */
  overrides?: Readonly<Record<string, SkeletonGlyph>>;
  /** Research-only profiles may reject unobserved characters instead of inventing a fallback. */
  allowConstructedFallback?: boolean;
  /** Research-merged dies: stroke for constructed letters, so they match the traced ones beside them. */
  constructedStroke?: number;
  /** Keep a dedicated source reconstruction when research candidates use incompatible geometry. */
  allowResearchReplacement?: boolean;
  /** Characters whose research trace is flawed for this use; they stay with the production die, drawn at the traced weight. */
  researchExcept?: string;
  /** Forward slant in degrees (early italic dies). */
  slant?: number;
  /** Width of the die block a serial character sits in, cap-height units, centre to centre. The characters
   *  of one press were cut on equal blocks, so a 1 takes the same room as an 8. A crowded run closes the
   *  blocks up, as far as the ordinary tracking, before the characters are made any smaller. Explicit letter
   *  spacing takes the place of the blocks. */
  cell?: number;
  /** Room taken by a dash or dot between serial groups, when it is more than its own width plus tracking. */
  separatorCell?: number;
  /** Characters measured for this use of the die, which research lettering must not replace. */
  ownChars?: string;
  /** Research-merged dies: characters drawn from research outlines rather than the production die. */
  researchChars?: ReadonlySet<string>;
  /** Exact winning registry unit for each research character. Never inferred from the family name. */
  researchSourceUnits?: Readonly<Record<string, string>>;
  /** Research-merged dies: slant for production fallback glyphs only (research outlines carry their own). */
  fallbackSlant?: number;
  evidence: DieEvidence;
}

// Identity matters: research comparisons can use different revisions of one named die.
const cache = new WeakMap<DieProfile, Map<string, SkeletonGlyph | null>>();
export function dieGlyph(profile: DieProfile, char: string): SkeletonGlyph | null {
  let glyphs = cache.get(profile);
  if (!glyphs) { glyphs = new Map(); cache.set(profile, glyphs); }
  if (!glyphs.has(char)) glyphs.set(char, profile.overrides?.[char]
    ?? (profile.allowConstructedFallback === false ? null : constructed(profile, char)));
  return glyphs.get(char)!;
}
function constructed(profile: DieProfile, char: string): SkeletonGlyph | null {
  const stroke = profile.constructedStroke;
  if (!stroke) return skeletonGlyph(char, profile.params);
  const glyph = skeletonGlyph(char, { ...profile.params, stroke });
  return glyph && { stroke, ...glyph };
}
export const dieSupports = (profile: DieProfile, text: string): boolean => [...text].every((c) => dieGlyph(profile, c) !== null);

const SEPARATORS = new Set(['-', '‒', '·', '.', ' ']);
/**
 * Where each glyph of a run starts, and how wide the run is, in cap-height units. `close` runs from 1 (full
 * die blocks) to 0 (glyphs at their own advances). A run is measured between the edges a full-width character
 * would have at each end, so a leading 1 stays centred in its block instead of pulling the whole run over.
 */
function layoutRun(profile: DieProfile, text: string, spacing: number, close = 1, kerning?: Readonly<Record<string, number>>, blocks?: DieBlocks): { width: number; offsets: number[] } {
  const chars = [...text];
  const glyphs = chars.map((c) => { const glyph = dieGlyph(profile, c); if (!glyph) throw new RangeError(`Die ${profile.id} does not support ${c}`); return glyph; });
  if (blocks) {
    // Measured blocks run edge to edge, the end characters' included.
    let at = 0;
    const offsets = glyphs.map((g, i) => {
      const block = blocks.separators?.[chars[i]] ?? (/[A-Z0-9]/.test(chars[i]) ? blocks.width : g.advance), start = at + (block - g.advance) / 2;
      at += block + (i < glyphs.length - 1 ? kerning?.[chars[i] + chars[i + 1]] ?? 0 : 0);
      return start;
    });
    return { width: at, offsets };
  }
  const room = glyphs.map((g, i) => {
    const block = SEPARATORS.has(chars[i]) ? profile.separatorCell : profile.cell;
    return Math.max(g.advance + spacing, (block ?? 0) * close);
  });
  const spare = (i: number) => (SEPARATORS.has(chars[i]) ? 0 : Math.max(0, room[i] - spacing - Math.max(profile.params.width, glyphs[i].advance)) / 2);
  const last = glyphs.length - 1;
  let cursor = glyphs.length ? -spare(0) : 0;
  const offsets = glyphs.map((g, i) => {
    const at = cursor + (room[i] - spacing - g.advance) / 2;
    cursor += room[i] + (i < last ? kerning?.[chars[i] + chars[i + 1]] ?? 0 : 0);
    return at;
  });
  return { width: glyphs.length ? cursor - spacing - spare(last) : 0, offsets };
}

/** Natural run width in cap-height units (100). */
export const dieRunWidth = (profile: DieProfile, text: string): number => layoutRun(profile, text, profile.params.tracking).width;

/** How far runs sharing one width must close their die blocks up to fit it: 1 not at all, 0 fully. */
export function closeBlocks(profile: DieProfile, texts: readonly string[], room: number, letterSpacing = 0, kerning?: Readonly<Record<string, number>>): number {
  const width = (close: number) => texts.reduce((sum, text) => sum + layoutRun(profile, text, profile.params.tracking + letterSpacing, close, kerning).width, 0);
  // A recipe that gives its own spacing was fitted to a plate character by character, not block by block.
  if (letterSpacing) return 0;
  if (!profile.cell || width(1) <= room) return 1;
  let [low, high] = [0, 1];
  for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; if (width(mid) > room) high = mid; else low = mid; }
  return low;
}

/**
 * Dies mounted on blocks of one width: every letter and digit is centred on its own block, whatever
 * its painted width, so a 1 takes as much room as an 8. Widths are in cap-height units.
 */
export interface DieBlocks {
  width: number;
  /** Block of a dot, dash or space; other marks keep their own advance. */
  separators?: Readonly<Record<string, number>>;
}

export interface DieTextProps {
  text: string;
  profile: DieProfile;
  /** Anchor point in plate units. */
  x: number;
  baseline: number;
  capHeight: number;
  /** Maximum rendered width; the whole run is reduced uniformly when exceeded. */
  maxWidth?: number;
  anchor?: 'start' | 'middle' | 'end';
  ink: string;
  role: string;
  /** Extra space between glyphs, in cap-height units, e.g. for spaced legends. */
  letterSpacing?: number;
  /** Pair placement adjustments in cap-height units; glyph outlines and advances stay unchanged. */
  kerning?: Readonly<Record<string, number>>;
  /** Width of the printed face against the drawn one, the same for every character and gap of the run. */
  proportion?: number;
  /** Fixed result of `closeBlocks`, for runs drawn in pieces; by default a run closes up to fit `maxWidth`. */
  close?: number;
  /** Set the run on measured blocks, in place of the die's own `cell`, its tracking and `letterSpacing`. */
  blocks?: DieBlocks;
}

export interface DieRun { node: SvgNode; width: number; height: number; fit: 'natural' | 'reduced' }

export function buildDieText(props: DieTextProps): DieRun {
  // Inside a plate render, the role picks the matching research lettering for this format.
  const p = { ...props, profile: researchVariant(props.profile, props.role, props.text) };
  if (!dieSupports(p.profile, p.text)) throw new RangeError(`Die ${p.profile.id} has no glyph for part of “${p.text}”.`);
  const spacing = p.profile.params.tracking + (p.letterSpacing ?? 0);
  const glyphs = [...p.text].map((c) => ({ char: c, glyph: dieGlyph(p.profile, c)! }));
  const face = p.proportion ?? 1;
  const close = p.blocks ? 1 : p.close ?? closeBlocks(p.profile, [p.text], p.maxWidth === undefined ? Infinity : (p.maxWidth * 100) / p.capHeight / face, p.letterSpacing, p.kerning);
  const { width: natural, offsets: laid } = layoutRun(p.profile, p.text, spacing, close, p.kerning, p.blocks);
  let scale = p.capHeight / 100;
  const fit = p.maxWidth !== undefined && natural * face * scale > p.maxWidth + 1e-6 ? 'reduced' : 'natural';
  if (fit === 'reduced') scale = p.maxWidth! / (natural * face);
  const width = natural * face * scale, height = 100 * scale;
  const placed = placementOf(p.role, p.text, [p.x, p.baseline, p.capHeight]);
  const offsets = placed ? spreadRun(glyphs.map((g) => g.char), glyphs.map((g) => g.glyph.advance), laid, natural, placed) : laid;
  const wide = placed?.wide ?? 1;
  const left = p.anchor === 'start' ? p.x : p.anchor === 'end' ? p.x - width : p.x - width / 2;
  const children = glyphs.map(({ char, glyph }, i) => {
    const skew = p.profile.fallbackSlant && !p.profile.researchChars?.has(char) ? ` skewX(${-p.profile.fallbackSlant})` : '';
    const item = n('g', { transform: `translate(${round(offsets[i] + glyph.advance * (1 - wide) / 2)} ${placed?.mark && isMark(char) ? placed.mark : 0})${wide === 1 ? '' : ` scale(${round(wide)} 1)`}${skew}`, 'data-character': char,
      ...(p.profile.researchChars?.has(char) ? { 'data-source': 'research', 'data-provenance': 'research-candidate', ...(p.profile.researchSourceUnits?.[char] ? { 'data-research-unit': p.profile.researchSourceUnits[char] } : {}) } : { 'data-provenance': p.profile.overrides?.[char] ? 'profile-override' : 'constructed' }), ...(glyph.stroke ? { strokeWidth: glyph.stroke } : {}),
      ...(glyph.cap ? { strokeLinecap: glyph.cap } : {}),
      // Traced outlines are filled shapes, not centrelines.
      ...(glyph.fill ? { fill: p.ink, stroke: p.profile.filledStroke ? p.ink : 'none', fillRule: 'evenodd',
        ...(p.profile.filledStroke ? {strokeWidth:p.profile.filledStroke} : {}) } : {}) },
      ...glyph.paths.map((d) => n('path', { d })));
    return item;
  });
  const slant = p.profile.slant ? ` skewX(${-p.profile.slant})` : '';
  // Reduced runs keep the baseline; the cap height shrinks with the width.
  const tall = placed?.height ?? 1, x = left + (placed?.x ?? 0) + (width - width * tall) / 2, y = p.baseline + (placed?.y ?? 0) - height * tall;
  const node = n('g', { 'data-role': p.role, 'data-die': p.profile.choice ?? p.profile.id, 'data-fit': fit, ...anchorNote(p.x, p.baseline, p.capHeight), ...(p.profile.filledStroke ? {'data-filled-stroke':p.profile.filledStroke,'data-ink-padding':round(p.profile.filledStroke*scale/2,5)} : {}), role: 'img', 'aria-label': p.text },
    n('title', {}, p.text),
    n('g', { transform: `translate(${round(x)} ${round(y)}) scale(${face === 1 ? '' : `${round(scale * tall * face, 5)} `}${round(scale * tall, 5)})${slant}`,
      fill: 'none', stroke: p.ink, strokeWidth: p.profile.params.stroke, strokeLinecap: 'square', strokeLinejoin: 'round' }, ...children));
  return { node, width, height, fit };
}

const round = (v: number, digits = 3) => Math.round(v * 10 ** digits) / 10 ** digits;
