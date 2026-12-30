/**
 * Reusable B.C. plate kit: one data-driven scene builder for every base that is
 * not one of the original 1940–1985 passenger recipes. A recipe lists the shell,
 * artwork, legends, serial die and renewal well; nothing here is drawn per plate.
 * Coordinates use millimetres unless a recipe explicitly marks its dimensions provisional.
 */
import { yearDie } from './year-figures';
import type { Parts } from '../../core/types';
import { node as n, type SvgNode } from '../svg-scene';
import { buildLeatherScene } from './leather-scene';
import { leatherGeometry } from './leather-specimens';
import { buildDieText, closeBlocks, dieRunWidth, dieSupports, type DieBlocks, type DieProfile, type DieRun } from '../dies/engine';
import { dieProfile } from '../dies/profiles';
import { researchVariant, serialResearchContext, withResearchContext } from '../dies/research-dies';
import { artwork } from './art';
import { buildDaySticker, buildDecal, decalBox, type Box, type DecalArt } from './decal';
import { SCREEN_BLUE } from '../dies/flag-slogan';

/** Screened legends set in a typeface (e.g. the flag base's serif slogan) rather than a stamping die. */
export interface KitFontText {
  text: string;
  x: number;
  baseline: number;
  /** Font size, mm, and the width the line is spaced to (letter spacing only; glyphs are never stretched). */
  size: number;
  width?: number;
  font: 'serif' | 'sans';
  weight?: number;
  italic?: boolean;
  color?: string;
  /** Printed small capitals (e.g. "British" → B + small RITISH). */
  smallCaps?: boolean;
  /** Hard drop shadow: a copy of the line in `color`, offset by dx/dy mm, drawn underneath. */
  shadow?: { dx: number; dy: number; color: string };
  role: string;
}
export interface KitText {
  text: string;
  /** Anchor x, baseline y and cap height, mm. */
  x: number;
  baseline: number;
  cap: number;
  maxWidth?: number;
  die: string;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  role: string;
  /** Flat printed outline lettering, outside the serial's optional embossed relief. */
  screened?: boolean;
  /** Extra spacing between characters, in cap-height units (100 = one cap height). */
  spacing?: number;
  /** Adjust the gap for a named adjacent pair without changing either glyph. */
  kerning?: Readonly<Record<string, number>>;
  /** Space the letters out to fill `maxWidth` (legends stamped across the plate); glyphs keep their shape. */
  spread?: boolean;
  /** On a spread line, full stops stay close to the letter before them (B.C., M.C./TRLR.). */
  closeStops?: boolean;
}
export interface KitArt { art: string; x: number; y: number; width: number; height: number; role?: string; /** For currentColor line art. */ color?: string }
export interface KitSerial {
  x: number;
  baseline: number;
  cap: number;
  maxWidth: number;
  die: string;
  /** Class-specific painted faces, keyed by the editable serial die selection. */
  profiles?: Readonly<Record<string, DieProfile>>;
  /** When provided, the empty die option follows the photographed serial block. */
  dieForSerial?: (serial: string) => string;
  /** Stamped punctuation may differ from the editable registration number. */
  displayText?: (serial: string) => string;
  /** Use the corresponding passenger master for a shared manufactured serial alphabet. */
  researchFormats?: Readonly<Record<string, string>>;
  color?: string;
  /** Extra spacing between serial characters, relative to a 100-unit cap height. */
  spacing?: number;
  /** Centre-to-centre room per character, cap-height units, where one plate set the shared die wider or closer. */
  cell?: number;
  /** Die blocks, mm at the full `cap`: characters are centred on blocks of one width, replacing tracking. */
  blocks?: DieBlocks;
  /** Room for a mark or an empty place, in the same units. */
  separatorCell?: number;
  /** Pair spacing for a documented fixed serial wordmark. */
  kerning?: Readonly<Record<string, number>>;
  /** Individually positioned die runs for an exact photographed mixed-die serial.
   * Never extrapolated to other numbers; the original serial remains the stored value. */
  specimenRuns?: Readonly<Record<string, readonly KitText[]>>;
  /** A separately sized letter stamp before the number, as on early trailers.
   * The stored serial keeps its prefix; numeric position/size are independent. */
  prefix?: { x: number; baseline: number; cap: number; maxWidth: number; die: string };
  /** Typeface instead of a die (owner-made plates with house numerals). */
  font?: { family: 'serif' | 'sans'; weight?: number };
  /** Four-digit numbers carry a long leading bar (1933–39 dies). */
  leadingBar?: boolean;
  /** How the stored dash is shown: a dash, a centre dot, a gap, or an artwork (e.g. the flag). */
  separator?: { kind: 'dash' | 'dot' | 'gap' | 'none' } | { kind: 'art'; art: KitArt; gap: number };
}
export interface KitDecal { x: number; y: number; width: number; height: number; rx?: number; strokeWidth?: number; /** Unprinted colour of a blank well over a graphic background. */ background?: string; /** False for a sticker position without a stamped placement frame. */ frame?: boolean }
/** Plain drawn elements: frames, rules, stitching, grommets. */
export type KitShape =
  | { kind: 'rect'; x: number; y: number; width: number; height: number; rx?: number; stroke?: string; fill?: string; strokeWidth?: number; dash?: string }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; stroke?: string; strokeWidth?: number; dash?: string }
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: string; stroke?: string; strokeWidth?: number };
/** A separately made piece fixed over the base (riveted renewal tabs). */
export interface KitPanel {
  x: number; y: number; width: number; height: number; radius?: number;
  background: string; ink: string;
  /** Omit the inset rim on plain printed decals. Other panels keep their rim. */
  rim?: boolean;
  /** Local cut and inset rim geometry for shaped renewal pieces. */
  bodyPath?: string;
  rimPath?: string;
  /** Painted width of the rim along `rimPath`; 1.5 unless given. */
  rimWidth?: number;
  /** Its year and rim are pressed as rounded beads, like the 1953 passenger tab's (see `beadOf` in model3d/pressing.ts). */
  bead?: boolean;
  holes?: readonly {cx: number; cy: number; r: number}[];
  texts?: readonly KitText[]; art?: readonly KitArt[]; shapes?: readonly KitShape[];
  /** Serial repeated in miniature on the tab. */
  serial?: { x: number; baseline: number; cap: number; maxWidth: number; die: string; displayText?: (serial: string) => string };
  rivets?: readonly (readonly [number, number])[];
  role: string;
}

export interface KitRecipe {
  /** Pre-provincial specimen renderer. Its coordinates are image-relative, not measured mm. */
  leatherSpecimen?: string;
  id: string;
  label: string;
  /** Physical size, mm. */
  width: number;
  height: number;
  /** Provisional recipes use drawing units; they do not assert a measured physical size. */
  dimensionEvidence?: 'documented' | 'provisional';
  radius: number;
  background: string;
  /** Default ink for the serial, legends and rim. */
  ink: string;
  rim?: { inset: number; width: number; color?: string; /** Corner radius, where it is rounder than the plate's own corner less the inset. */ radius?: number } | null;
  holes?: 'slots' | 'round' | 'none';
  /** Hole centres as fractions of width/height (default x 0.2/0.8, 9 mm from top and bottom). */
  holeAt?: { x: readonly number[]; y: readonly number[] };
  /** Explicit physical mounting holes for nonrectangular plates. */
  holeGeometry?: readonly ({ cx: number; cy: number; r: number } | { cx: number; cy: number; width: number; height: number; rx: number })[];
  /** Die-cut body outline, shared by the artwork clip and complete-content mask. */
  cutOutline?: { path: string; viewBox: readonly [number, number] };
  /** Artwork beneath the inscriptions (backgrounds, graphics). */
  art?: readonly KitArt[];
  legends: readonly KitText[];
  fontLegends?: readonly KitFontText[];
  /** Text derived from the selected issue year and registration number. */
  legendTokens?: (parts: Parts, year?: string) => Record<string, string>;
  serial: KitSerial;
  /** The lettering is struck into the sheet, not raised: its relief is marked as a groove. Frames stay raised. */
  incised?: boolean;
  /** A plate struck with the dies of another format, e.g. the year's passenger plate: its reviewed lettering is used throughout. */
  researchFormat?: string;
  /** Annuals sharing a format may move the date or change the stamping layout. */
  layoutsByYear?: Readonly<Record<string, Pick<KitRecipe, 'legends' | 'serial'> & Partial<Pick<KitRecipe, 'art' | 'holeGeometry' | 'researchFormat'>>>>;
  /** Renewal wells; several for bases with a separate day sticker. */
  decal?: KitDecal | null;
  extraWells?: readonly KitDecal[];
  /** The field inside the border is pressed up as one panel, `inset` from the plate's left, top, right and bottom, and
   * its wells are notches in the panel's lower edge. Takes the place of the rim and the wells' frames. */
  panel?: { inset: readonly [number, number, number, number]; radius: number };
  /** Applied stickers may sit away from a well or overlap the plate's stamped lettering.
   * Boxes bound the sticker artwork, which keeps its catalogue aspect ratio. */
  placeRenewal?: (parts: Parts, art: DecalArt, separatorCenterX?: number) => { sticker: Box; day?: Box };
  shapes?: readonly KitShape[];
  panels?: readonly KitPanel[];
  /** A removable renewal piece, fitted over the base by default. */
  renewalPanel?: KitPanel;
  /** Stamped relief vs. flat screened/printed characters. */
  embossed: boolean;
  /** Recorded sheet metal, for the 3D model; left out when the record does not say. */
  material?: 'steel' | 'aluminum';
  status?: string;
  artworkAccuracy?: string;
  source: { title: string; url: string };
  note: string;
}


function kitCanvas(recipe: KitRecipe, parts: Parts = {}) {
  const p = recipe.renewalPanel;
  if (p && parts.renewal === 'loose') return {x: 0, y: 0, width: p.width, height: p.height};
  const fitted = p && parts.renewal !== 'base-only';
  const x = fitted ? Math.min(0, p.x) : 0, y = fitted ? Math.min(0, p.y) : 0;
  return {x, y, width: (fitted ? Math.max(recipe.width, p.x + p.width) : recipe.width) - x,
    height: (fitted ? Math.max(recipe.height, p.y + p.height) : recipe.height) - y};
}

export function kitGeometry(recipe: KitRecipe, parts: Parts = {}) {
  if (recipe.leatherSpecimen || recipe.id === 'early-1904') return leatherGeometry(recipe.leatherSpecimen ?? '1143');
  const {width, height} = kitCanvas(recipe, parts);
  return {width, height};
}

function textRun(t: KitText, ink: string): DieRun {
  // A spread line has its own even gaps, not the serial blocks of a die it borrows.
  const profile = t.spread ? { ...dieProfile(t.die), cell: undefined } : dieProfile(t.die);
  let { spacing, kerning } = t;
  if (t.spread && t.maxWidth) {
    // Measured with the lettering the run will be drawn in, so the spread line really fills its width.
    const natural = (dieRunWidth(researchVariant(profile, t.role, t.text), t.text) * t.cap) / 100, stops = t.closeStops ? [...t.text.matchAll(/.(?=\.)/g)].map(([letter]) => `${letter}.`) : [], gaps = [...t.text].length - 1 - stops.length;
    if (gaps > 0 && natural < t.maxWidth) {
      spacing = ((t.maxWidth - natural) / gaps) * (100 / t.cap);
      if (stops.length) kerning = { ...kerning, ...Object.fromEntries(stops.map((pair) => [pair, -spacing!])) };
    }
  }
  return buildDieText({ text: t.text, profile, x: t.x, baseline: t.baseline, capHeight: t.cap, maxWidth: t.maxWidth,
    anchor: t.anchor ?? 'middle', ink: t.color ?? ink, role: t.role, letterSpacing: spacing, kerning });
}

const text = (t: KitText, ink: string): SvgNode => textRun(t, ink).node;

/**
 * The blue the waving flag is drawn in. The slogan and the flag were screened on the sheeting together, in
 * one blue; the serial was embossed and painted afterwards, in its own. Photographs of NPN-030, 484-AAE,
 * 525-LWX, AA0-00A and A17-5AA show the flag in the slogan's blue whatever the serial's is. Where the
 * wording was screened in red (P4-4433), the flag kept its blue.
 */
export const flagInk = (recipe: Pick<KitRecipe, 'legends'>): string => {
  const ink = recipe.legends.find(({ role }) => /^(slogan|class-word|province-left)$/.test(role))?.color;
  if (!ink || !/^#[\da-f]{6}$/i.test(ink)) return SCREEN_BLUE;
  const [red, , blue] = [1, 3, 5].map((at) => parseInt(ink.slice(at, at + 2), 16));
  return blue > red ? ink : SCREEN_BLUE;
};
const artColor = (recipe: KitRecipe, art: KitArt): string | undefined => art.color ?? (art.art === 'bc-spirit-flag' ? flagInk(recipe) : undefined);

/** Serial, split around an artwork separator when the recipe asks for one. */
const FONTS = { serif: 'Georgia, "Times New Roman", serif', sans: '"Barlow Condensed", "Arial Narrow", sans-serif' };

interface SerialLayout { nodes: SvgNode[]; fit: DieRun['fit']; separatorCenterX?: number }

function serialNodes(recipe: KitRecipe, serial: string, ink: string): SerialLayout {
  return withSerialContext(recipe, () => serialNodesInContext(recipe, serial, ink));
}

function withSerialContext<T>(recipe: KitRecipe, build: () => T): T {
  const format = serialResearchContext(recipe.serial.die, recipe.serial.researchFormats?.[recipe.serial.die]);
  return format ? withResearchContext(format, build) : build();
}

function serialNodesInContext(recipe: KitRecipe, serial: string, ink: string): SerialLayout {
  const s = recipe.serial, profile = serialProfile(recipe), color = s.color ?? ink;
  const specimen = s.specimenRuns?.[serial];
  const perCap = 100 / s.cap;
  const blocks: DieBlocks | undefined = s.blocks && { width: s.blocks.width * perCap,
    separators: Object.fromEntries(Object.entries(s.blocks.separators ?? {}).map(([mark, width]) => [mark, width * perCap])) };
  if (specimen) {
    if (specimen.map(run => run.text).join('') !== serial) throw new RangeError('Specimen lettering must preserve the complete photographed serial.');
    const runs = specimen.map(run => textRun(run, color));
    return {nodes: [n('g', {'data-role': 'serial', 'aria-label': serial, 'data-rendering': 'documented-specimen-runs'}, ...runs.map(run => run.node))],
      fit: runs.some(run => run.fit === 'reduced') ? 'reduced' : 'natural'};
  }
  if (s.font) {
    // Typeface serials: sized by cap height (0.72 em) and never stretched.
    return { nodes: [n('text', { x: s.x, y: s.baseline, fill: color, fontFamily: FONTS[s.font.family], fontSize: s.cap / 0.72, fontWeight: s.font.weight ?? 700,
      textAnchor: 'middle', 'data-role': 'serial', 'data-lettering': 'typeface-proxy' }, serial.replace('-', ''))], fit: 'natural' };
  }
  if (s.prefix) {
    const match = /^([A-Z]+)-?(\d+)$/.exec(serial);
    if (match) {
      const prefix = buildDieText({text: match[1], profile: dieProfile(s.prefix.die),
        x: s.prefix.x, baseline: s.prefix.baseline, capHeight: s.prefix.cap,
        maxWidth: s.prefix.maxWidth, ink: color, role: 'serial-prefix'});
      const digits = buildDieText({text: match[2], profile, x: s.x, baseline: s.baseline,
        capHeight: s.cap, maxWidth: s.maxWidth, ink: color, role: 'serial-number', letterSpacing: s.spacing, kerning: s.kerning, blocks});
      return {nodes: [n('g', {'data-role': 'serial', 'aria-label': serial}, prefix.node, digits.node)],
        fit: prefix.fit === 'reduced' || digits.fit === 'reduced' ? 'reduced' : 'natural'};
    }
  }
  if (s.leadingBar && /^\d-\d{3}$/.test(serial)) serial = `‒${serial}`;
  const sep = s.separator ?? { kind: 'dash' };
  if (sep.kind === 'art' && serial.includes('-')) {
    const [left, right] = serial.split('-', 2);
    const run = { profile, baseline: s.baseline, ink: color, letterSpacing: s.spacing, kerning: s.kerning, blocks, anchor: 'start' as const,
      close: closeBlocks(researchVariant(profile, 'serial-left'), [left, right], ((s.maxWidth - sep.art.width - 2 * sep.gap) * 100) / s.cap, s.spacing, s.kerning) };
    const measure = (value: string) => buildDieText({ ...run, text: value, x: 0, capHeight: s.cap, role: 'x' }).width;
    const natural = measure(left) + measure(right) + sep.art.width + 2 * sep.gap;
    const k = Math.min(1, s.maxWidth / natural);
    const cap = s.cap * k, total = natural * k;
    let x = s.x - total / 2;
    const l = buildDieText({ ...run, text: left, x, capHeight: cap, role: 'serial-left' });
    x += l.width + sep.gap * k;
    const separatorCenterX = x + sep.art.width * k / 2;
    const artNode = artwork(sep.art.art, { x, y: sep.art.y + (sep.art.height * (1 - k)) / 2, width: sep.art.width * k, height: sep.art.height * k, color: artColor(recipe, sep.art) ?? color }, 'serial-separator');
    x += sep.art.width * k + sep.gap * k;
    const r = buildDieText({ ...run, text: right, x, capHeight: cap, role: 'serial-right' });
    return { nodes: [n('g', { 'data-role': 'serial', 'aria-label': serial }, l.node, artNode, r.node)], fit: k < 1 ? 'reduced' : 'natural', separatorCenterX };
  }
  const shown = s.displayText ? s.displayText(serial) : sep.kind === 'dot' ? serial.replace('-', '·') : sep.kind === 'gap' ? serial.replace('-', ' ') : sep.kind === 'none' || sep.kind === 'art' ? serial.replace('-', '') : serial;
  const run = buildDieText({ text: shown, profile, x: s.x, baseline: s.baseline, capHeight: s.cap, maxWidth: s.maxWidth, ink: color, role: 'serial', letterSpacing: s.spacing, kerning: s.kerning, blocks });
  return { nodes: [run.node], fit: run.fit };
}

/** Shared manufactured alphabets keep the same glyph when a different number is typed. */
function serialProfile(recipe: KitRecipe) {
  const local = recipe.serial.profiles?.[recipe.serial.die];
  if (local) return local;
  const { cell, separatorCell } = recipe.serial, base = dieProfile(recipe.serial.die);
  const profile = cell || separatorCell ? { ...base, ...(cell ? { cell } : {}), ...(separatorCell ? { separatorCell } : {}) } : base;
  return serialResearchContext(recipe.serial.die, recipe.serial.researchFormats?.[recipe.serial.die])
    ? {...profile, allowResearchReplacement: false} : profile;
}

function shape(sh: KitShape, ink: string): SvgNode {
  const dash: Record<string, string> = 'dash' in sh && sh.dash ? { strokeDasharray: sh.dash } : {};
  if (sh.kind === 'rect') return n('rect', { x: sh.x, y: sh.y, width: sh.width, height: sh.height, rx: sh.rx ?? 0, fill: sh.fill ?? 'none', stroke: sh.stroke ?? (sh.fill ? 'none' : ink), strokeWidth: sh.strokeWidth ?? 1, ...dash });
  if (sh.kind === 'line') return n('path', { d: `M${sh.x1} ${sh.y1} L${sh.x2} ${sh.y2}`, stroke: sh.stroke ?? ink, strokeWidth: sh.strokeWidth ?? 1, ...dash });
  return n('circle', { cx: sh.cx, cy: sh.cy, r: sh.r, fill: sh.fill ?? ink, ...(sh.stroke ? { stroke: sh.stroke, strokeWidth: sh.strokeWidth ?? 1 } : {}) });
}

function panel(p: KitPanel, serial: string, id: string, lift?: string): SvgNode {
  const mask = `${id}-${p.role}-body`;
  const body = (fill: string) => p.bodyPath ? n('path', {d: p.bodyPath, fill})
    : n('rect', {width: p.width, height: p.height, rx: p.radius ?? 3, fill});
  return n('g', { 'data-role': p.role, 'data-piece': !p.role.endsWith('tab') && (p.rim === false || p.role.endsWith('decal')) ? 'sticker' : 'tab', ...(p.bead ? { 'data-relief-profile': 'bead' } : {}), transform: `translate(${p.x} ${p.y})`, ...(lift ? {filter: `url(#${lift})`} : {}) },
    n('defs', {}, n('mask', {id: mask, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: p.width, height: p.height},
      body('white'), ...(p.holes ?? []).map(({cx, cy, r}) => n('circle', {cx, cy, r, fill: 'black', 'data-role': 'tab-hole'})))),
    n('g', {mask: `url(#${mask})`, color: p.ink}, body(p.background),
      ...(p.rim === false ? [] : [p.rimPath ? n('path', {d: p.rimPath, fill: 'none', stroke: p.ink, strokeWidth: p.rimWidth ?? 1.5, 'data-role': 'tab-rim', 'data-relief': 'rim'})
        : n('rect', {x: 2, y: 2, width: p.width - 4, height: p.height - 4, rx: Math.max(1, (p.radius ?? 3) - 1), fill: 'none', stroke: p.ink, strokeWidth: 1, 'data-relief': 'rim'})]),
      ...(p.art ?? []).map((a) => artwork(a.art, {...a, color: a.color ?? p.ink}, a.role ?? 'tab-art')),
      ...(p.shapes ?? []).map((sh) => shape(sh, p.ink)),
      n('g', {'data-relief': 'raised'}, ...(p.texts ?? []).map((t) => text(t, p.ink)),
        ...(p.serial && serial ? [text({...p.serial, text: p.serial.displayText?.(serial) ?? serial.replace('-', ''), role: 'tab-serial'}, p.ink)] : [])),
      ...(p.rivets ?? []).map(([cx, cy]) => n('circle', {cx, cy, r: 2.2, fill: '#8a8a80', stroke: '#3a3a36', strokeWidth: 0.6, 'data-role': 'rivet'}))));
}

export interface KitSceneOptions {
  scope?: string;
  /** Values for {yy}/{yyyy}/{y1}/{y2} tokens in legends (annual palettes; y1/y2 are the year's last two digits). */
  tokens?: Record<string, string>;
  /** Optional overrides from the editor. */
  background?: string;
  ink?: string;
  decal?: DecalArt | null;
  metadata?: Record<string, unknown>;
  title?: string;
}

/** The pressed panel's outline: a rounded rectangle whose lower edge steps up around each well. */
export function panelPath({ inset: [left, top, right, bottom], radius: r }: NonNullable<KitRecipe['panel']>, w: number, h: number, wells: readonly Box[]): string {
  const x1 = w - right, y1 = h - bottom, k = Math.min(4, r);
  const order = [...wells].sort((a, b) => a.x - b.x);
  // Beside each other, wells leave a narrow rib of panel between them.
  const flare = (gap: number | undefined) => gap === undefined ? r : Math.max(0.5, Math.min(r, gap / 2 - 0.5));
  const steps = order.map(({ x, y, width }, i) => {
    const to = x + width, a = flare(i ? x - order[i - 1].x - order[i - 1].width : undefined), b = flare(i < order.length - 1 ? order[i + 1].x - to : undefined);
    return `H${to + b}Q${to} ${y1} ${to} ${y1 - b}V${y + k}Q${to} ${y} ${to - k} ${y}H${x + k}Q${x} ${y} ${x} ${y + k}V${y1 - a}Q${x} ${y1} ${x - a} ${y1}`;
  }).reverse();
  return `M${left + r} ${top}H${x1 - r}Q${x1} ${top} ${x1} ${top + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}${steps.join('')}H${left + r}Q${left} ${y1} ${left} ${y1 - r}V${top + r}Q${left} ${top} ${left + r} ${top}Z`;
}

export function buildKitScene(recipe: KitRecipe, parts: Parts, options: KitSceneOptions = {}): SvgNode {
  if (recipe.leatherSpecimen || recipe.id === 'early-1904') return buildLeatherScene(parts, {
    ...options, specimen: recipe.leatherSpecimen ?? '1143',
  });
  const annual = recipe.layoutsByYear?.[parts.palette ?? ''];
  if (annual) recipe = {...recipe, ...annual};
  const drawn = recipe;
  return drawn.researchFormat ? withResearchContext(drawn.researchFormat, () => drawKitScene(drawn, parts, options)) : drawKitScene(drawn, parts, options);
}

function drawKitScene(recipe: KitRecipe, parts: Parts, options: KitSceneOptions): SvgNode {
  const die = parts.die || recipe.serial.dieForSerial?.(parts.serial ?? '') || recipe.serial.die;
  // Specimen lettering belongs to the plate's own die, so another choice must not be hidden behind it.
  if (die !== recipe.serial.die) recipe = {...recipe, serial: {...recipe.serial, die, specimenRuns: undefined}};
  const w = recipe.width, h = recipe.height;
  const id = (options.scope ?? `kit-${recipe.id}`).replace(/[^a-zA-Z0-9_-]/g, '') || 'kit';
  const canvas = kitCanvas(recipe, parts);
  if (recipe.renewalPanel && parts.renewal === 'loose') {
    const p = recipe.renewalPanel;
    return n('svg', {xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${p.width} ${p.height}`, width: p.width, height: p.height, role: 'img', 'aria-label': `${recipe.label} · loose renewal tab`},
      n('title', {}, `${recipe.label} · loose renewal tab`), n('desc', {}, recipe.note),
      n('metadata', {}, JSON.stringify({jurisdiction: 'CA-BC', source: recipe.source, renewal: 'loose', baseSerial: null})),
      panel({...p, x: 0, y: 0}, '', id));
  }
  const ink = options.ink ?? recipe.ink, bg = options.background ?? recipe.background;
  const serial = parts.serial ?? '';
  const profile = withSerialContext(recipe, () => serialProfile(recipe));
  const printable = serial.replace('-', '');
  const prefixed = recipe.serial.prefix ? /^([A-Z]+)(\d+)$/.exec(printable) : null;
  const supported = prefixed ? dieSupports(dieProfile(recipe.serial.prefix!.die), prefixed[1]) && dieSupports(profile, prefixed[2]) : dieSupports(profile, printable);
  if (serial && !recipe.serial.font && !supported) throw new RangeError(`Serial “${serial}” has characters the ${profile.label} die does not include.`);
  const { nodes: serialNode, fit, separatorCenterX }: SerialLayout = serial ? serialNodes(recipe, serial, ink) : { nodes: [], fit: 'natural' as const };
  const holes = recipe.holes ?? 'slots';
  const hx = recipe.holeAt?.x.map((v) => v * w) ?? [w * 0.2, w * 0.8];
  const hy = recipe.holeAt?.y.map((v) => v * h) ?? [9, h - 9];
  const holeNodes = holes === 'none' ? [] : recipe.holeGeometry ? recipe.holeGeometry.map((hole) => 'r' in hole
    ? n('circle', { cx: hole.cx, cy: hole.cy, r: hole.r, fill: 'black', 'data-role': 'mounting-hole' })
    : n('rect', { x: hole.cx - hole.width / 2, y: hole.cy - hole.height / 2, width: hole.width, height: hole.height, rx: hole.rx, fill: 'black', 'data-role': 'mounting-hole' }))
    : hx.flatMap((x) => hy.map((y) => holes === 'round'
    ? n('circle', { cx: x, cy: y, r: 3.2, fill: 'black' })
    : n('rect', { x: x - 10, y: y - 2.6, width: 20, height: 5.2, rx: 2.6, fill: 'black' })));
  const body = (fill?: string) => recipe.cutOutline
    ? n('path', { d: recipe.cutOutline.path, transform: `scale(${w / recipe.cutOutline.viewBox[0]} ${h / recipe.cutOutline.viewBox[1]})`, ...(fill ? { fill } : {}) })
    : n('rect', { width: w, height: h, rx: recipe.radius, ...(fill ? { fill } : {}) });
  const decal = recipe.decal;
  const appliedDecal = options.decal;
  const placement = appliedDecal && (appliedDecal.placement ?? recipe.placeRenewal?.(parts, appliedDecal, separatorCenterX));
  const decalNodes: SvgNode[] = [];
  if (decal && decal.frame !== false && !recipe.panel) {
    if (decal.background) decalNodes.push(n('rect', { x: decal.x, y: decal.y, width: decal.width, height: decal.height, rx: decal.rx ?? 2, fill: decal.background }));
    decalNodes.push(n('rect', { x: decal.x, y: decal.y, width: decal.width, height: decal.height,
      rx: decal.rx ?? 2, fill: 'none', 'data-relief': 'rim', stroke: recipe.rim?.color ?? ink, strokeWidth: decal.strokeWidth ?? 0.8,
      'data-role': appliedDecal ? 'renewal-well' : 'blank-renewal-box' }));
  }
  const appliedNodes: SvgNode[] = [];
  if (decal && appliedDecal) {
    const box = placement ? decalBox({...appliedDecal, widthMm: undefined}, placement.sticker, 0) : decalBox(appliedDecal, decal);
    appliedNodes.push(buildDecal(appliedDecal, box));
    const dayWell = recipe.extraWells?.[0];
    if (appliedDecal.day && placement?.day) {
      appliedNodes.push(buildDaySticker(appliedDecal.day, placement.day, 0.67));
    } else if (appliedDecal.day && dayWell) {
      appliedNodes.push(buildDaySticker(appliedDecal.day, { x: dayWell.x + 3, y: dayWell.y + 2.5,
        width: dayWell.width - 6, height: dayWell.height - 5 }));
    }
  }
  const wells = (recipe.extraWells ?? []).filter(well => well.frame !== false && !recipe.panel).map((well) => n('rect', { x: well.x, y: well.y, width: well.width, height: well.height, rx: well.rx ?? 2, fill: 'none', stroke: recipe.rim?.color ?? ink, strokeWidth: 0.8, 'data-role': 'renewal-well', 'data-relief': 'rim' }));
  const rim = recipe.panel ? null : recipe.rim === undefined ? { inset: 4, width: 1.5 } : recipe.rim;
  const fonts = FONTS;
  const tokens = {...options.tokens, ...recipe.legendTokens?.(parts, options.tokens?.yyyy)};
  const fill = (value: string) => value.replace(/\{(\w+)\}/g, (m, k: string) => tokens[k] ?? m);
  const fontLegend = (t: KitFontText, x: number, y: number, fillColor: string, role: string) => n('text', { x, y, fill: fillColor, fontFamily: fonts[t.font], fontSize: t.size,
    fontWeight: t.weight ?? 400, ...(t.italic ? { fontStyle: 'italic' } : {}), ...(t.smallCaps ? { fontVariant: 'small-caps' } : {}), textAnchor: 'middle',
    ...(t.width ? { textLength: t.width, lengthAdjust: 'spacing' } : {}), 'data-role': role, 'data-lettering': 'typeface-proxy' }, fill(t.text));
  const fontLegends = (recipe.fontLegends ?? []).flatMap((t) => [
    ...(t.shadow ? [fontLegend(t, t.x + t.shadow.dx, t.baseline + t.shadow.dy, t.shadow.color, `${t.role}-shadow`)] : []),
    fontLegend(t, t.x, t.baseline, t.color ?? ink, t.role)]);
  const struck = (t: KitText): KitText => ({ ...t, text: fill(t.text), die: yearDie(t.text, t.die, Number(tokens.yyyy)) });
  const screenedLegends = recipe.legends.filter(t => t.screened).map(t => text({...t, text: fill(t.text)}, ink));
  const frames = recipe.incised ? (recipe.shapes ?? []).filter((sh) => sh.kind !== 'line') : [];
  const inscriptions = [...(recipe.shapes ?? []).filter((sh) => !recipe.incised || sh.kind === 'line').map((sh) => shape(sh, ink)), ...recipe.legends.filter(t => !t.screened).map((t) => text(struck(t), ink)), ...serialNode];
  const panels = [...(recipe.panels ?? []), ...(recipe.renewalPanel && parts.renewal !== 'base-only' ? [recipe.renewalPanel] : [])]
    .map((p, i) => panel(p, serial, `${id}-panel${i}`, `${id}-lift`));
  const specimenRuns = recipe.serial.specimenRuns?.[serial]?.map(run => ({
    text: run.text, role: run.role, die: run.die, evidence: dieProfile(run.die).evidence.status,
  }));
  const serialEvidence = specimenRuns ? [...new Set(specimenRuns.map(run => run.evidence))].join(', ') : profile.evidence.status;
  const meta = {
    jurisdiction: 'CA-BC', recipe: recipe.id, status: recipe.status ?? 'issued',
    ...(recipe.dimensionEvidence === 'provisional'
      ? {drawingUnits: {width: w, height: h}, dimensionEvidence: 'provisional; physical dimensions not measured'}
      : {physicalMm: {width: w, height: h}}),
    serial, parts, source: recipe.source, construction: recipe.embossed ? 'embossed' : 'flat', ...(recipe.material ? {material: recipe.material} : {}),
    dies: { serial: profile.choice ?? profile.id, evidence: serialEvidence, fit,
      ...(specimenRuns ? {rendering: 'documented-specimen-runs', specimenRuns} : {}),
      ...(prefixed ? {prefix: {die: recipe.serial.prefix!.die, capMm: recipe.serial.prefix!.cap, numericCapMm: recipe.serial.cap}} : {}),
      ...(serialResearchContext(recipe.serial.die, recipe.serial.researchFormats?.[recipe.serial.die])
        ? {sharedPassengerFormat: serialResearchContext(recipe.serial.die, recipe.serial.researchFormats?.[recipe.serial.die])} : {}) },
    renewal: recipe.renewalPanel ? {rendering: parts.renewal === 'base-only' ? 'base only' : 'separately mounted tab',
      physicalMm: {width: recipe.renewalPanel.width, height: recipe.renewalPanel.height}, independentSerial: 'not supplied'}
      : decal ? (options.decal ? { rendering: 'dated decal', year: options.decal.year, month: options.decal.month ?? null, ...(placement?.day && options.decal.day ? {day: options.decal.day} : {}), style: options.decal.style } : { rendering: decal.frame === false ? 'no renewal sticker fitted' : 'empty placement box only' }) : null,
    accuracy: { artwork: recipe.artworkAccuracy ?? 'approximate vector reconstruction', dies: serialEvidence, paint: 'uncalibrated digital approximation', allocations: 'supported subset only' },
    note: recipe.note, ...options.metadata,
  };
  const label = options.title ?? `British Columbia · ${recipe.label} · ${serial}`;
  return n('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `${canvas.x} ${canvas.y} ${canvas.width} ${canvas.height}`, width: canvas.width, height: canvas.height, role: 'img', 'aria-label': label },
    n('title', {}, label), n('desc', {}, recipe.note), n('metadata', {}, JSON.stringify(meta)),
    n('defs', {},
      n('mask', { id: `${id}-holes`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, recipe.cutOutline ? body('white') : n('rect', {width: w, height: h, fill: 'white'}), ...holeNodes),
      n('clipPath', { id: `${id}-shell` }, body()),
      n('filter', { id: `${id}-lift`, x: '-10%', y: '-10%', width: '125%', height: '130%' }, n('feDropShadow', { dx: 0.8, dy: 1.1, stdDeviation: 0.8, floodColor: '#000', floodOpacity: 0.4 })),
      n('filter', { id: `${id}-relief`, x: '-5%', y: '-10%', width: '110%', height: '125%' }, n('feDropShadow', { dx: 0.6, dy: 0.7, stdDeviation: 0.25, floodColor: '#000', floodOpacity: 0.3 }))),
    n('g', { mask: `url(#${id}-holes)` },
      n('rect', { width: w, height: h, rx: recipe.radius, fill: bg, 'data-role': 'base' }),
      // Its line stands in for the step on a flat drawing; the light replaces it.
      ...(recipe.panel ? [n('path', { d: panelPath(recipe.panel, w, h, [...(recipe.decal && recipe.decal.frame !== false ? [recipe.decal] : []), ...(recipe.extraWells ?? []).filter((well) => well.frame !== false)]), fill: bg, stroke: recipe.rim?.color ?? ink, strokeWidth: 0.8, 'data-relief': 'panel' })] : []),
      n('g', { clipPath: `url(#${id}-shell)`, color: ink, 'data-role': 'artwork' }, ...(recipe.art ?? []).map((a) => artwork(a.art, { ...a, color: artColor(recipe, a) }, a.role ?? 'artwork'))),
      ...(rim ? [n('rect', { x: rim.inset, y: rim.inset, width: w - 2 * rim.inset, height: h - 2 * rim.inset, rx: rim.radius ?? Math.max(1, recipe.radius - rim.inset), fill: 'none', stroke: rim.color ?? ink, strokeWidth: rim.width, 'data-relief': 'rim' })] : []),
      ...wells, ...decalNodes, ...(placement ? [] : appliedNodes), ...fontLegends, ...screenedLegends,
      ...(frames.length ? [n('g', { 'data-relief': 'raised' }, ...frames.map((sh) => shape(sh, ink)))] : []),
      n('g', { 'data-relief': recipe.incised ? 'groove' : 'raised', ...(recipe.embossed && parts.finish === 'embossed' ? { filter: `url(#${id}-relief)` } : {}) }, ...inscriptions),
      ...(placement ? appliedNodes : [])),
    ...panels);
}
