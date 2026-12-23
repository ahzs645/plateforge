/**
 * How a municipal or bicycle plate is described and built: the `Spec` of one design, the
 * measured layouts turned into kit recipes, and the short forms for each kind of issuer.
 * The designs are in bc-municipal.ts and bc-municipal-more.ts.
 */
import '../../templates/bc/art-municipal';
import '../../templates/bc/art-vancouver-municipal';
import { textOverlay, type OverlayItem } from '../../templates/bc/art-municipal';
import type { PlateFormat, PlateStatus } from '../../core/types';
import type { KitArt, KitPanel, KitRecipe, KitShape, KitText } from '../../templates/bc/kit';
import { dieRunWidth } from '../../templates/dies/engine';
import { dieProfile } from '../../templates/dies/profiles';
import '../../templates/dies/municipal-stamps';
import '../../templates/dies/porcelain-1914';
import { MUNICIPAL_LAYOUTS, type PlateLayout } from './bc-municipal-layouts';
import { MORE_MUNICIPAL_LAYOUTS } from './bc-municipal-more-layouts';
import { kitFormat, numericGrammar, type KitPalette, type SerialGrammar } from './bc-kit';

// ── Sources ─────────────────────────────────────────────────────────────────
export const page = (path: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/${path}` });
export const PROV = page('Municipal-Provincial.html', 'Municipal (provincial issue)');
export const EXEMPT = page('Municipal-Exempt.html', 'Municipal Exempt');
export const CITY = page('Municipal-City-Issues.htm', 'Municipal city issues');
export const VAN = page('Municipal-Vancouver.html', 'City of Vancouver');
export const bike = (town: string, name: string) => page(`Bicycle-${town}.html`, `Bicycle · ${name}`);

export const LEG = 'municipal-legend', SER = 'municipal-serial';
export type Opt = { mw?: number; die?: string; spread?: boolean; anchor?: 'start' | 'middle' | 'end'; color?: string; screened?: boolean };
/** Die legend: text, x (fraction of width), baseline and cap height (fractions of height). */
export type T = readonly [string, number, number, number, Opt?];
/** Arched text: text, cx, cy (fractions), baseline radius and cap (fractions of height), side, die key, degrees of arc the wording spans, and degrees its middle is turned from upright. */
export type Arc = readonly [string, number, number, number, number, 'top' | 'bottom', string, number, turn?: number];

/** One issue of a layout: its colours and the words that differ from the measured plate. */
export interface Issue {
  id: string; label: string; year?: number; bg: string; ink: string;
  /** Measured wording → its replacement, set to the measured box, or to its own left and right edge (percent). */
  swap?: Readonly<Record<string, string | readonly [text: string, left: number, right: number]>>;
}

export interface Spec {
  id: string;
  family: 'municipal' | 'bicycle';
  label: string;
  /** Left out when neither the plate nor the page gives a year. */
  period?: readonly [number, number];
  era: string;
  status?: PlateStatus;
  source: { title: string; url: string };
  w: number; h: number; bg: string; ink: string;
  /** Die-cut outline instead of a rounded rectangle; `oval` is an ellipse (rect with rx = width/2). */
  shell?: 'shield' | 'shield-round' | 'hex' | 'notch' | 'step' | 'taxi' | 'oval';
  radius?: number;
  rim?: number | null; rimWidth?: number;
  /** Widest serial, as a fraction of the width, where holes or rules leave less than the plate. */
  room?: number;
  holes?: 'slots' | 'round' | 'none';
  hx?: readonly number[]; hy?: readonly number[];
  die?: string; sdie?: string; serialColor?: string; rimColor?: string;
  /** Screened words; stamped lettering is measured in bc-municipal-layouts.ts. */
  t?: readonly T[];
  arc?: readonly Arc[];
  shapes?: readonly KitShape[];
  panels?: readonly KitPanel[];
  extraArt?: readonly KitArt[];
  /** Serial of a plate without a measured layout: x, baseline, cap, max width. */
  serial?: readonly [number, number, number, number];
  grammar: SerialGrammar;
  palettes?: readonly KitPalette[];
  /** Other years and half-years of the same layout, the photographed plate first; used instead of `palettes`. */
  issues?: readonly Issue[];
  flat?: boolean;
  /** Lettering struck into the sheet instead of raised. */
  incised?: boolean;
  decal?: KitRecipe['decal']; extraWells?: KitRecipe['extraWells'];
  description: string;
  note?: string;
}

export const NOTE = 'Reconstruction from BCpl8s photographs: layout proportions, colours (read from aged paint) and dies are approximate.';

export const stampId = (key: string) => key.includes('-') && (key.startsWith('bc-') || key.startsWith('municipal-')) ? key : `municipal-stamp-${key}`;

/** Cap height and centre of a measured box, and the spacing that makes unstretched letters fill it. */
export function fitRun(text: string, die: string, left: number, top: number, right: number, bottom: number) {
  const profile = dieProfile(die), cap = bottom - top, gaps = [...text].length - 1;
  const spacing = gaps ? ((right - left) * 100 / cap - dieRunWidth(profile, text)) / gaps : 0;
  return { x: (left + right) / 2, baseline: bottom, cap, spacing };
}

/** Kit legends, turned legends, serial, holes and rules of a measured plate, in millimetres. */
export function measured(layout: PlateLayout, w: number, h: number, swap: NonNullable<Issue['swap']> = {}) {
  const mm = (l: number, t: number, r: number, b: number) => [l * w / 100, t * h / 100, r * w / 100, b * h / 100] as const;
  const legends: KitText[] = [], turned: OverlayItem[] = [];
  layout.lines.forEach(([seen, key, run, ...box], i) => {
    const other = swap[seen], [text, left, right] = typeof other === 'object' ? other : [other ?? seen, box[0], box[2]];
    const die = stampId(key), [l, t, r, b] = mm(left, box[1], right, box[3]), shown = other ? text : box[4] ?? text;
    if (run === 'across') legends.push({ text: shown, die, role: `legend-${i}`, ...fitRun(text, die, l, t, r, b) });
    else if (typeof run === 'number') {
      const cap = run * h / 100, chars = [...text];
      chars.forEach((c, j) => legends.push({ text: c, die, role: `stack-${i}-${j}`, x: (l + r) / 2, cap, baseline: t + cap + j * (b - t - cap) / Math.max(1, chars.length - 1) }));
    } else {
      const { cap, spacing } = fitRun(text, die, t, l, b, r);
      turned.push({ kind: 'rot', text, die, x: (l + r) / 2, y: (t + b) / 2, cap, spacing, dir: run === 'down' ? 1 : -1 });
    }
  });
  const holes: NonNullable<KitRecipe['holeGeometry']> = (layout.holes ?? []).flatMap(([kind, xs, ys, size]) => xs.flatMap((x) => ys.map((y) => {
    const cx = x * w / 100, cy = y * h / 100, across = size * w / 100;
    if (kind === 'round') return { cx, cy, r: across };
    const height = Math.min(4.6, across * 0.26);
    return { cx, cy, width: across, height, rx: height / 2 };
  })));
  const rules = (layout.rules ?? []).map(([x, top, bottom, thickness]): KitShape => ({ kind: 'line', x1: x * w / 100, y1: top * h / 100, x2: x * w / 100, y2: bottom * h / 100, strokeWidth: thickness ? thickness * w / 100 : 1.2 }));
  for (const [x1, x2, y, thickness] of layout.bars ?? []) rules.push({ kind: 'line', x1: x1 * w / 100, y1: y * h / 100, x2: x2 * w / 100, y2: y * h / 100, strokeWidth: thickness * w / 100 });
  const s = layout.serial;
  if (!s) return { legends, turned, holes, rules };
  const die = stampId(s[1]), [l, t, r, b] = mm(s[2], s[3], s[4], s[5]), run = fitRun(s[0], die, l, t, r, b);
  const spacing = s[6] ?? (die.startsWith('municipal-') ? run.spacing : 0);
  return { legends, turned, holes, rules, serial: { die, x: run.x, baseline: run.baseline, cap: run.cap, width: r - l, spacing, ...(s[7] ? { blocks: { width: s[7] * w / 100 } } : {}) } };
}

export function build(s: Spec): PlateFormat {
  const { w, h } = s, key = `${s.family}-${s.id}`, layout = MUNICIPAL_LAYOUTS[key] ?? MORE_MUNICIPAL_LAYOUTS[key], plan = layout && measured(layout, w, h);
  const text = ([value, x, y, cap, o = {}]: T, i: number): KitText => ({ text: value, x: x * w, baseline: y * h, cap: cap * h, die: o.die ?? s.die ?? LEG,
    role: `legend-${i}`, ...(o.mw ? { maxWidth: o.mw * w } : {}), ...(o.spread ? { spread: true } : {}), ...(o.anchor ? { anchor: o.anchor } : {}), ...(o.color ? { color: o.color } : {}), ...(o.screened ? {screened: true} : {}) });
  const arched = (s.arc ?? []).map(([value, cx, cy, r, cap, side, die, span, turn]): OverlayItem => ({ kind: 'arc', text: value, cx: cx * w, cy: cy * h, r: r * h, cap: cap * h, die: stampId(die), side, ...(turn ? { turn } : {}),
    spacing: fitRun(value, stampId(die), 0, 0, span * Math.PI / 180 * r, cap).spacing }));
  const cut = s.shell && s.shell !== 'oval';
  /** Everything under the straight lettering: the cut shell in its paint, the rim, and turned or arched words. */
  const under = (turned: readonly OverlayItem[], bg: string, issue = ''): KitArt[] => {
    const items = [...turned, ...arched];
    return [
      ...(cut ? [{ art: `municipal-shell-${s.shell}`, x: 0, y: 0, width: w, height: h, color: bg, role: 'die-cut-shell' }] : []),
      ...(s.extraArt ?? []).map(a => a.art === 'municipal-vancouver-centennial-base' ? {...a,height:h} : a),
      ...(s.shell === 'hex' ? [{ art: 'municipal-rim-hex', x: 0, y: 0, width: w, height: h, role: 'die-cut-rim' }] : []),
      ...(items.length ? [{ art: textOverlay(`municipal-${s.incised ? 'cut' : 'text'}-${s.id}${issue && `-${issue}`}`, w, h, items), x: 0, y: 0, width: w, height: h, role: 'turned-legends' }] : []),
    ];
  };
  const [sx, sy, scap, smw] = s.serial ?? [0.5, 0.5, 0.2, 0.5], at = plan?.serial;
  // Longer numbers than the photographed one keep its spacing until they reach the plate's lettering width.
  const room = (x: number) => 2 * Math.min(x, w - x) - 0.1 * w;
  const recipe: KitRecipe = {
    id: `${s.family}-${s.id}`, label: s.label, width: w, height: h,
    radius: s.shell === 'oval' ? w / 2 : cut ? 0 : s.radius ?? 5,
    background: cut ? 'none' : s.bg, ink: s.ink,
    rim: s.rim === null || cut ? null : { inset: s.rim ?? 2.5, width: s.rimWidth ?? 1.3, ...(s.rimColor ? {color: s.rimColor} : {}) },
    holes: layout?.holes && !plan?.holes.length ? 'none' : s.holes ?? 'round', holeAt: { x: s.hx ?? [0.06, 0.94], y: s.hy ?? [0.13, 0.87] },
    ...(plan?.holes.length ? { holeGeometry: plan.holes } : {}),
    art: under(plan?.turned ?? [], s.bg), legends: [...(s.t ?? []).map(text), ...(plan?.legends ?? [])],
    fontLegends: [],
    shapes: [...(s.shapes ?? []), ...(plan?.rules ?? [])],
    ...(s.panels ? { panels: s.panels } : {}),
    serial: { ...(at ? { x: at.x, baseline: at.baseline, cap: at.cap, die: at.die, maxWidth: Math.max(at.width + 0.05, s.room ? s.room * w : room(at.x)), ...(at.spacing ? { spacing: at.spacing } : {}), ...(at.blocks ? { blocks: at.blocks } : {}) }
      : { x: sx * w, baseline: sy * h, cap: scap * h, maxWidth: smw * w, die: s.sdie ?? SER }), ...(s.serialColor ? {color: s.serialColor} : {}) },
    decal: s.decal ?? null, ...(s.extraWells ? { extraWells: s.extraWells } : {}),
    embossed: !s.flat, ...(s.incised ? { incised: true } : {}), ...(s.status ? { status: s.status } : {}), source: s.source, note: s.note ?? NOTE,
  };
  // An issue that only changes the paint needs a palette; one that changes the wording, or the paint of a cut shell, its own drawing.
  const issues = s.issues ?? [], layoutsByYear: Record<string, Pick<KitRecipe, 'legends' | 'serial'> & Pick<Partial<KitRecipe>, 'art'>> = {};
  for (const { id, bg, swap } of issues) if (layout && (swap || (cut && bg !== s.bg))) {
    const own = measured(layout, w, h, swap);
    layoutsByYear[id] = { legends: [...(s.t ?? []).map(text), ...own.legends], serial: recipe.serial, art: under(own.turned, bg, id) };
  }
  if (Object.keys(layoutsByYear).length) recipe.layoutsByYear = layoutsByYear;
  const palettes = s.issues ? issues.map(({ id, label, year, bg, ink }): KitPalette => ({ id, label, background: bg, ink, ...(year ? { year } : {}) })) : s.palettes;
  return kitFormat({ id: `${s.family}-${s.id}`, label: s.label, family: s.family, ...(s.period ? { period: s.period } : {}), era: s.era, ...(s.status ? { status: s.status } : {}),
    recipe, grammar: s.grammar, description: s.description,
    ...(palettes ? { palettes: cut ? palettes.map((p) => ({ ...p, background: 'none' })) : palettes } : {}) });
}

/** Plain numbers lo–hi; `zeros` are documented all-zero specimens (valid, never generated). */
export function nums(hi: number, lo = 1, zeros: readonly string[] = []): SerialGrammar {
  const g = numericGrammar([[lo, hi]], false);
  return zeros.length ? { ...g, blocks: zeros.map((z) => ({ pattern: z })), avoid: (v) => zeros.includes(v), hint: `${g.hint} (and the ${zeros.join(', ')} specimen)` } : g;
}
export const pal = (year: number, words: string, background: string, ink: string): KitPalette => ({ id: String(year), label: `${year} · ${words}`, background, ink, year });
export const EST = (w: number, h: number) => `Size not documented; drawn ${w} × ${h} mm, estimated from photo proportions.`;

// ── Issuers ─────────────────────────────────────────────────────────────────
export const CW = 180;
export const cityDesc = (town: string, issuer: string, what: string, h: number) =>
  `Issued by the ${issuer} (not the province) for commercial vehicles${town ? ` operating in ${town}` : ''}. ${what} The gallery page has no text: this reproduces one photographed plate. ${EST(CW, h)}`;
export function city(id: string, town: string, issuer: string, year: number | undefined, aspect: number, words: string, what: string, rest: Omit<Spec, 'id' | 'family' | 'label' | 'period' | 'era' | 'source' | 'w' | 'h' | 'description'>): Spec {
  const h = Math.round(CW / aspect);
  return { id: `city-${id}`, family: 'municipal', label: [town, year, words].filter(Boolean).join(' · '), ...(year ? { period: [year, year] as const } : {}), era: 'municipal-city', source: CITY, w: CW, h,
    description: cityDesc(town, issuer, what, h), ...rest };
}
/** Rim that stops short of the mounting slots: a band across the 180 mm plate from `top` to `bottom`. */
export const band = (h: number, top: number, bottom: number): KitShape => ({ kind: 'rect', x: 2.7, y: h * top, width: 180 - 5.4, height: h * (bottom - top), rx: 4, strokeWidth: 1.3 });
export const half = (lo = 1, hi = 999, zeros: string[] = []) => nums(hi, lo, zeros);
export const VW = 180;
export function van(id: string, label: string, year: number, aspect: number, what: string, rest: Omit<Spec, 'id' | 'family' | 'label' | 'period' | 'era' | 'source' | 'w' | 'h' | 'description'> & { w?: number; period?: Spec['period']; description?: string }): Spec {
  const w = rest.w ?? VW, h = Math.round(w / aspect);
  return { id: `vancouver-${id}`, family: 'municipal', label: `Vancouver · ${label}`, period: [year, year], era: 'municipal-vancouver', source: VAN, w, h,
    description: `Issued by the City of Vancouver (not the province). ${what} The Vancouver gallery has no text: one photographed plate is reproduced. ${EST(w, h)}`, ...rest };
}
/** Year stacked at the left behind a rule, category over number over VANCOUVER. */
export function vanSide(id: string, label: string, year: number, aspect: number, bg: string, ink: string, what: string, extra: Partial<Spec> = {}): Spec {
  return van(id, `${label} · ${year}`, year, aspect, what, {
    bg, ink,
    grammar: nums(9999), ...extra });
}

export function cycle(id: string, town: string, label: string, rest: Omit<Spec, 'id' | 'family' | 'label'>): Spec {
  return { id: `${id}`, family: 'bicycle', label: `${town} · ${label}`, ...rest };
}
export const MFR = 'Maker possibly George Hewitt Co. (unconfirmed on the page).';
export const bikeDesc = (issuer: string, what: string, size: string, extra = '') => `Bicycle licence issued by the ${issuer} (a municipal issue, not provincial). ${what} ${size} ${extra}`.trim();
export const tbd = (w: number, h: number) => `The page leaves the size unresolved (TBD); drawn ${w} × ${h} mm, estimated from photo proportions.`;
export const docSize = (w: number, h: number, material: string) => `${w} × ${h} mm, ${material}.`;
/** The elongated hexagon Nelson, Oak Bay and Victoria all used: one blank, one arrangement, one hole in the middle. */
export function hexagon(id: string, town: string, label: string, rest: Omit<Spec, 'id' | 'family' | 'label' | 'w' | 'h' | 'shell'> & { h?: number }): Spec {
  return cycle(id, town, label, { w: 100, h: 57, shell: 'hex', ...rest });
}
