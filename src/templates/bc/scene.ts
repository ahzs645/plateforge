/** Pure SVG scene builder. React and standalone previews use the SAME primitives.
 * No fonts or source photographs are embedded here. Default inscriptions remain
 * <text>; optional procedural serial lettering is emitted as paths. */
import { isLetteringType, letteringMetadata } from '../../core/lettering';
import { buildLettering, supportsLettering } from '../lettering';
import { node as n, serializeSvgNode as serializeBcNode, type SvgNode } from '../svg-scene';
export { escapeXml, serializeSvgNode as serializeBcNode } from '../svg-scene';
export type { SvgNode } from '../svg-scene';
import type { Parts } from '../../core/types';
import { bcYear, BC_SOURCES, BC_RECONSTRUCTION_NOTE } from '../../regions/canada/bc-data';
import { compactBcSerial, displayBcSerial } from '../../regions/canada/bc';
import { totemEmblemSymbol } from './totem-emblem';
import { bcDieSet, dieLabel } from './dies';
import { dieProfile } from '../dies/profiles';
import { buildDieText, dieRunWidth } from '../dies/engine';
import { between, fourSlots, holeMask, liveText, PASSENGER_FAMILY, pressedRim, slot, stamper, type StampedLine, type Stamper } from './passenger-parts';

export interface BcDesign {
  [key: string]: unknown;
  year: number;
  dashless?: boolean;
  background?: string;
  ink?: string;
  serialFontFamily?: string;
}

/** How a separately issued renewal piece relates to its base: bolted on,
 * not yet fitted (base only), shown loose on its own, fitted to nothing on a
 * late blank base (no 52 or emblem), or misapplied across the
 * top of the plate as many 1951 motorists did. */
export type BcRenewalMount = 'on-plate' | 'base-only' | 'blank-base' | 'loose' | 'top';
export const BC_RENEWAL_YEARS = [1951, 1953, 1954] as const;
const TAB = { width: 90, height: 140 };
const STRIP_HEIGHT = 36;
/** Tab holes, digits and emblem centre about 41.5 mm across, left of the tab's middle: only the right side has a rim
 *  (measured from BCpl8s 1953/54 tab photos). */
const TAB_CX = 41.6;
const TAB_HOLE_YS = [14.5, 126];
/** Strip bolt holes sit this far down the strip, matching the base's lower slots (1951 217·639: strip top 94.4 mm). */
const STRIP_HOLE_Y = 30;
/** 1940–51 bases: slot centres sit 82 mm either side of the middle on both widths, 12.6 mm in from the edges. */
const SLOT_HALF = 82, SLOT_INSET = 12.6;
const slotXs = (w: number) => [w / 2 - SLOT_HALF, w / 2 + SLOT_HALF];

export function bcRenewalMount(year: number, parts: Parts = {}): BcRenewalMount | null {
  if (!(BC_RENEWAL_YEARS as readonly number[]).includes(year)) return null;
  const mount = parts.renewal;
  if (mount === 'base-only' || mount === 'loose') return mount;
  if (mount === 'top' && year === 1951) return mount;
  if (mount === 'blank-base' && year !== 1951) return mount;
  return 'on-plate';
}

export function bcGeometry(design: BcDesign, parts: Parts = {}) {
  const r = bcYear(design.year);
  const raw = compactBcSerial(parts.serial ?? r.sample);
  const long = !!r.longWidthMm && raw !== null && /^\d{6}$/.test(raw);
  const mount = bcRenewalMount(r.year, parts);
  if (mount === 'loose') return r.year === 1951
    ? { width: long ? 318 : 270, height: STRIP_HEIGHT, long }
    : { width: TAB.width, height: TAB.height, long };
  const height = r.heightMm + (mount === 'top' ? STRIP_OVERHANG : 0);
  return { width: long ? r.longWidthMm! : r.widthMm, height, long };
}

/** A strip bolted through the base's upper slots stands proud of the top edge. */
const STRIP_OVERHANG = STRIP_HOLE_Y - SLOT_INSET;

/** Serial-numbering-machine digits (small, seriffed) for the numbers stamped into renewal strips and tabs. */
const STAMP: SvgNode['attrs'] = { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 400 };

/** The strip legend with die lettering, laid out from 1951 217·639: 21 mm caps about 9.5 mm in from each end, and a
 *  slightly smaller 51 (19.3 mm) set about 4 mm higher than the words. Letter gaps are even along the whole run. */
function stripLegendDies(width: number, ink: string): SvgNode {
  const profile = dieProfile('bc-strip-1951');
  const runs = [{ text: 'BRITISH·', cap: 21, lift: 0 }, { text: '51', cap: 19.3, lift: 4 }, { text: '·COLUMBIA', cap: 21, lift: 0 }];
  const natural = runs.map((r) => (dieRunWidth(profile, r.text) * r.cap) / 100);
  const join = (profile.params.tracking * 21) / 100;
  const total = natural.reduce((a, b) => a + b, 0) + (runs.length - 1) * join;
  const gaps = runs.reduce((count, r) => count + [...r.text].length - 1, 0) + runs.length - 1;
  const span = width - 19;
  // Too long for a short strip: shrink uniformly rather than squeeze the letters.
  const k = Math.min(1, span / total);
  const extra = k < 1 ? 0 : (span - total) / gaps;
  let x = (width - total * k - extra * gaps) / 2;
  const nodes = runs.map((r, i) => {
    const cap = r.cap * k;
    const node = buildDieText({ text: r.text, profile, x, baseline: 25.7 - r.lift * k, capHeight: cap, anchor: 'start', ink,
      role: 'renewal-legend-run', letterSpacing: (extra * 100) / cap }).node;
    x += natural[i] * k + ([...r.text].length - 1) * extra + join * k + extra;
    return node;
  });
  return n('g', { 'data-role': 'renewal-legend', 'data-relief': 'raised', 'data-die': profile.id, role: 'img', 'aria-label': 'BRITISH·51·COLUMBIA' }, ...nodes);
}

/** 1951 blue-on-white strip in its own coordinates (0,0 top-left). Photographed strips show a white enamel face with a
 *  plain raised edge (no painted border), a heavy blue legend filling about 60% of the height, round raised dots, and a
 *  small unpainted number stamped under the 51 between the bolts. */
const STRIP = { face: '#e9ebe3', edge: '#b7bbb4', ink: '#3a6ea6', number: '#a2a79f' };
function renewalStrip(width: number, holeXs: number[], parts: Parts, withHoles: boolean): SvgNode[] {
  return [
    n('rect', { width, height: STRIP_HEIGHT, rx: 2.5, fill: STRIP.face, stroke: STRIP.edge, strokeWidth: 0.8, 'data-role': 'strip-face' }),
    // Pressed edge: a light highlight with a soft shadow just inside it.
    n('rect', { x: 1.8, y: 1.8, width: width - 3.6, height: STRIP_HEIGHT - 3.6, rx: 1.8, fill: 'none', stroke: '#ffffff', strokeWidth: 1.1, opacity: 0.85, 'data-relief': 'rim' }),
    n('rect', { x: 2.7, y: 2.7, width: width - 5.4, height: STRIP_HEIGHT - 5.4, rx: 1.4, fill: 'none', stroke: STRIP.edge, strokeWidth: 0.45, opacity: 0.7 }),
    // A separately manufactured strip keeps its lettering when the base serial font changes.
    stripLegendDies(width, STRIP.ink),
    ...(parts.tabSerial ? [liveText({ text: parts.tabSerial, x: width / 2, baseline: 34, cap: 4.3, width: 22, role: 'tab-serial' }, STRIP.number, STAMP)] : []),
    ...(withHoles ? holeXs.map((cx) => n('circle', { cx, cy: STRIP_HOLE_Y, r: 3.2, fill: 'black', 'data-role': 'strip-hole' })) : []),
  ];
}

/** Rectangle with square left corners and rounded right corners. */
const rightRounded = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x}Z`;

/** Open rim: from the left edge along the top, down the rounded right side, back along the bottom. */
const rightRim = (inset: number, w: number, h: number, r: number): string =>
  `M0 ${inset}H${inset + w - r}A${r} ${r} 0 0 1 ${inset + w} ${inset + r}V${inset + h - r}A${r} ${r} 0 0 1 ${inset + w - r} ${inset + h}H0`;

/** 1953/54 side tab in its own coordinates: year at top, emblem, stamped number. */
function renewalTab(year: number, emblem: string, parts: Parts, withHoles: boolean, stamp: Stamper, die: boolean): SvgNode[] {
  // Colours sampled from photographed tabs: navy with cream (1953), near-black with deep gold (1954).
  const tabInk = year === 1953 ? '#eee8da' : '#d6a150';
  const tabBackground = year === 1953 ? '#244f72' : '#1d1e1e';
  const { width: w, height: h } = TAB;
  return [
    // Sheared straight on the left where it meets the base; rounded on the outer edge.
    n('path', { d: rightRounded(0, 0, w, h, 9), fill: tabBackground, 'data-role': 'tab-shell' }),
    // Raised rim runs top, right and bottom only; the sheared left edge has none.
    n('path', { d: rightRim(3.2, w - 6.4, h - 6.4, 7), fill: 'none', stroke: tabInk, strokeWidth: 2.4, strokeLinecap: 'butt', 'data-relief': 'rim' }),
    // 32.5 mm digits as a close pair either side of the top hole (14–70 mm across).
    // Live text can't add letter spacing without stretching the glyphs, so a space opens the pair instead.
    stamp({ text: die ? `5${year % 10}` : `5 ${year % 10}`, x: TAB_CX + 0.5, baseline: 52, cap: 32.5, width: 55.4, role: 'renewal-year', spread: true, die: 'bc-tab-1953' }, tabInk),
    n('use', { href: `#${emblem}`, x: 4.8, y: 46.5, width: 71.4, height: 69.6, color: tabInk, 'data-role': 'tab-emblem', 'data-accuracy': 'approximate' }),
    ...(parts.tabSerial ? [liveText({ text: parts.tabSerial, x: 69, baseline: 129.5, cap: 5.6, width: 28, role: 'tab-serial' }, tabInk, { ...STAMP, opacity: 0.75 })] : []),
    ...(withHoles ? TAB_HOLE_YS.map((cy) => n('circle', { cx: TAB_CX, cy, r: 3, fill: 'black', 'data-role': 'tab-hole' })) : []),
  ];
}

const bolt = (cx: number, cy: number): SvgNode => n('g', { 'data-role': 'fastener', 'data-piece': 'fastener' },
  n('circle', { cx, cy, r: 4.4, fill: '#6b4a33' }),
  n('circle', { cx: cx - 1, cy: cy - 1, r: 2.2, fill: '#8d6a4c' }),
  n('path', { d: `M${cx - 3} ${cy} H${cx + 3}`, stroke: '#3d2a1d', strokeWidth: 1 }));

function renewalMetadata(year: number, long: boolean, mount: BcRenewalMount | null) {
  if (!mount) return null;
  return year === 1951 ? { kind: 'bottom-strip', widthMm: long ? 318 : 270, heightMm: STRIP_HEIGHT, mount,
    lettering: { die: 'bc-strip-1951', evidence: 'photo-averaged', independentOfSerial: true } }
    : { kind: 'side-tab', widthMm: TAB.width, heightMm: TAB.height, mount };
}

/** A renewal piece drawn alone, as it was sold before fitting. */
function buildLooseRenewal(design: BcDesign, parts: Parts, id: string): SvgNode {
  const r = bcYear(design.year);
  const { width: w, height: h, long } = bcGeometry(design, parts);
  const plate = long ? r.longWidthMm! : r.widthMm;
  const strip = r.year === 1951;
  const holeXs = slotXs(plate).map((x) => x - (plate - w) / 2);
  const dies = parts.lettering === 'die' ? bcDieSet(design) : null;
  const piece = strip ? renewalStrip(w, holeXs, parts, true) : renewalTab(r.year, `${id}-totem`, parts, true, stamper(dies?.legend ?? null), !!dies);
  const holes = [...piece].filter((item) => ['strip-hole', 'tab-hole'].includes(String(item.attrs['data-role'])));
  const metadata = {
    jurisdiction: 'CA-BC', vehicleClass: 'passenger', year: r.year, baseYear: r.baseYear, serial: null, parts,
    physicalMm: { width: w, height: h }, renewal: renewalMetadata(r.year, long, 'loose'),
    material: 'metal', source: BC_SOURCES[r.source],
    reconstruction: { colours: 'approximate', typography: strip ? 'photo-averaged renewal-strip outlines; small stamped number uses a proxy' : 'proxy; not original dies', geometry: 'source dimensions; estimated detail positions', emblem: strip ? 'not applicable' : 'approximate' },
  };
  const label1 = strip ? `British Columbia ${r.year} renewal strip` : `British Columbia ${r.year} renewal tab`;
  return n('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img', 'aria-label': label1 },
    n('title', {}, `${label1}${parts.tabSerial ? ` · ${parts.tabSerial}` : ''}`),
    n('desc', {}, `${BC_RECONSTRUCTION_NOTE} Shown unattached; the plate serial is not part of this piece.`),
    n('metadata', {}, JSON.stringify(metadata)),
    n('defs', {},
      holeMask(id, w, h, holes),
      ...(strip ? [] : [totemEmblemSymbol(`${id}-totem`)])),
    n('g', { mask: `url(#${id}-holes)`, 'data-role': strip ? 'renewal-strip' : 'renewal-tab', 'data-year': r.year },
      ...piece.filter((item) => !holes.includes(item))),
  );
}

export function buildBcScene(design: BcDesign, parts: Parts, scope = 'bc-plate'): SvgNode {
  const r = bcYear(design.year);
  const id = scope.replace(/[^a-zA-Z0-9_-]/g, '') || 'bc-plate';
  const mount = bcRenewalMount(r.year, parts);
  if (mount === 'loose') return buildLooseRenewal(design, parts, id);
  const { width: w, height: fullHeight, long } = bcGeometry(design, parts);
  const h = r.heightMm;
  /** Vertical offset of the base when a misapplied strip overhangs its top edge. */
  const oy = fullHeight - h;
  const ink = typeof design.ink === 'string' ? design.ink : r.ink;
  const background = typeof design.background === 'string' ? design.background : r.background;
  const serial = displayBcSerial(parts.serial ?? '', design.dashless === true);
  const vectorType = isLetteringType(parts.lettering) && supportsLettering(serial) ? parts.lettering : null;
  const dies = parts.lettering === 'die' ? bcDieSet(design) : null;
  const stamp = stamper(dies?.legend ?? null);
  /** 1940–51 bases: serial with a raised dot, year stacked at the right (1951 keeps its 1950 base). */
  const stacked = r.layout === 'stacked-year' || r.layout === 'renewal-strip';
  const serialLine = (x: number, baseline: number, cap: number, width: number): SvgNode => vectorType
    ? buildLettering({ text: serial, type: vectorType, centerX: x, baseline, height: cap * 1.086, maxWidth: width, ink, role: 'serial' })
    : (dies && dieLabel(dies.serial, serial.replace('-', dies.separator), x, baseline, cap / 0.7, width, ink, 'serial'))
      || liveText({ text: stacked ? serial.replace('-', '·') : serial, x, baseline, cap, width, role: 'serial' }, ink, serialFont);
  const embossed = parts.finish === 'embossed';
  const totem = r.layout === 'totem-base';
  const standard = r.layout === 'annual-standard';
  const centenary = r.layout === 'centenary';
  const renewed = r.year === 1953 || r.year === 1954;
  const fitted = mount === 'on-plate' || mount === 'top';
  const blank = mount === 'blank-base';
  // 1952 base: a hole on the left and a pair on the right, for different bumper spacings, and two more ready for the
  // next years' tabs (1952 42-289).
  const holes: SvgNode[] = totem
    ? [...[96, 245, 258].flatMap((cx) => [12.4, h - 11.3].map((cy) => n('circle', { cx, cy, r: 3.2, fill: 'black' }))),
      ...TAB_HOLE_YS.map((cy) => n('circle', { cx: w - TAB.width + TAB_CX, cy, r: 3, fill: 'black' }))]
    : stacked ? fourSlots(w, SLOT_HALF, [SLOT_INSET, h - SLOT_INSET], 25)
      // Slots moved 8 mm outward in 1958.
      : fourSlots(w, r.year >= 1958 ? 87.5 : 79.5, centenary ? [11, h - 11.5] : [15.3, h - 15.7], 24.5);
  // 1955–57 bases were also ready for a renewal tab at lower right that was never issued.
  if (r.year >= 1955 && r.year <= 1957) holes.push(n('circle', { cx: 237.7, cy: 119.3, r: 1.9, fill: 'black' }), slot(289.7, 119.6, 3.5, 12));
  const defs = n('defs', {},
    holeMask(id, w, h, holes),
    ...(totem && !blank ? [totemEmblemSymbol(`${id}-totem`)] : []),
    n('filter', { id: `${id}-lift`, x: '-10%', y: '-20%', width: '120%', height: '150%' },
      n('feDropShadow', { dx: 0.8, dy: 1.2, stdDeviation: 0.9, floodColor: '#000000', floodOpacity: 0.4 })),
    n('filter', { id: `${id}-relief`, x: '-5%', y: '-10%', width: '110%', height: '125%' },
      n('feDropShadow', { dx: 0.6, dy: 0.7, stdDeviation: 0.25, floodColor: '#000000', floodOpacity: 0.3 })),
  );
  // 1940–54 plates carry the raised rim right at the edge; from 1955 it is set in a little.
  const rim = stacked || totem ? pressedRim(w, h, 2.8, 3.2, 7, ink) : pressedRim(w, h, 5, 2.8, 7, ink);
  const base: SvgNode[] = [n('rect', { width: w, height: h, rx: 9, fill: background, 'data-role': 'base' }), rim];
  const serialFont: SvgNode['attrs'] = {
    fontFamily: typeof design.serialFontFamily === 'string' ? design.serialFontFamily : PASSENGER_FAMILY,
    fontStyle: standard || centenary ? 'normal' : 'italic',
    fontWeight: standard || centenary ? 700 : 600,
    'data-die-profile': standard || centenary ? 'oakalla-block-proxy' : 'oakalla-rounded-proxy',
  };
  const inscriptions: SvgNode[] = [];
  const province = (left: number, right: number, baseline: number, cap: number) => between('BRITISH COLUMBIA', left, right, baseline, cap, 'province');
  const lines: StampedLine[] = [];
  const yy = String(r.baseYear).slice(2);
  if (totem) {
    // Measured from 1952 42-289: 75 mm serial over 15–260 mm, 19.5 mm legend beneath it, 34 mm 52 paired at 275–330 mm
    // with the leaf's tip rising between the digits.
    inscriptions.push(serialLine(137, 95.5, 75, 246));
    lines.push(province(15, 259, 123.3, 19.5));
    // Late 1953/54 over-run bases left this panel empty, pre-drilled for the tab.
    if (!blank) lines.push({ text: '52', x: w - 47.4, baseline: 55, cap: 34, width: 55, role: 'base-year', spread: true, die: 'bc-year-1952' });
    if (!blank) inscriptions.push(n('use', { href: `#${id}-totem`, x: w - 85.2, y: 50.2, width: 69.4, height: 67.6, color: ink, 'data-role': 'base-emblem', 'data-accuracy': 'approximate' }));
  } else if (centenary) {
    // Measured from 1958 No. 1858.
    inscriptions.push(serialLine(150.5, 117, 76, 268));
    lines.push(province(35.7, 273, 35, 18.5), between('1858', 11.7, 52, 137.5, 15, 'centenary-from'),
      between('CENTENARY', 80.7, 231.7, 139.5, 17.5, 'centenary'), between('1958', 253, 293, 137.5, 15, 'centenary-to'));
  } else if (standard) {
    // Measured from 1955 222·222, 1959 426·335, 1961 444·444 and 1963 No. 425: 75 mm figures standing above a legend
    // that stops well short of the year at lower right. No dot follows COLUMBIA.
    inscriptions.push(serialLine(150, 99, 75, 270));
    lines.push(province(15, 230, 127.7, 19), { text: yy, x: 268, baseline: 130, cap: 22, width: 35, role: 'base-year', ...(typeof design.dateDie === 'string' ? { die: design.dateDie } : {}) });
  } else {
    // Measured from 1940 99·830, 1949 71·064 / 121·464 and 1950 230·229: a 71 mm serial spanning about 13 mm to
    // w − 29 mm; 31 mm year digits stacked 16.5 mm from the right edge, level with the serial's top and baseline;
    // and a 21 mm legend with ordinary letter spacing whose word gap widens to fill the plate.
    inscriptions.push(serialLine((w - 16) / 2, 89.2, 71, w - 42));
    lines.push(long ? province(23, w - 23, 119.5, 21) : province(17.5, w - 15.5, 119.5, 21));
    const year = (digit: string, baseline: number, role: string): StampedLine => ({ text: digit, x: w - 16.5, baseline, cap: 31, width: 17, role, die: 'bc-year-1940' });
    lines.push(year(yy[0], 48.5, 'base-year-tens'), year(yy[1], 87.7, 'base-year-ones'));
  }
  inscriptions.push(...lines.map((line) => stamp(line, ink)));
  // Renewal pieces were separately issued; they sit above the base rather than
  // replacing its artwork, so the retained base date and emblem stay underneath.
  const overlays: SvgNode[] = [];
  if (fitted && r.layout === 'renewal-strip') {
    const stripWidth = long ? 318 : 270;
    const x = (w - stripWidth) / 2;
    const slotY = mount === 'top' ? SLOT_INSET : h - SLOT_INSET;
    const holeXs = slotXs(w);
    overlays.push(n('g', { 'data-role': 'renewal-strip', 'data-piece': 'tab', 'data-year': 1951, 'data-mount': mount, transform: `translate(${x} ${slotY - STRIP_HOLE_Y})`, filter: `url(#${id}-lift)` },
      ...renewalStrip(stripWidth, holeXs.map((cx) => cx - x), parts, false)));
    overlays.push(...holeXs.map((cx) => bolt(cx, slotY)));
  }
  if (fitted && renewed) {
    overlays.push(n('g', { 'data-role': 'renewal-tab', 'data-piece': 'tab', 'data-year': r.year, 'data-mount': mount, transform: `translate(${w - TAB.width} 0)`, filter: `url(#${id}-lift)` },
      ...renewalTab(r.year, `${id}-totem`, parts, false, stamp, !!dies)));
    overlays.push(...TAB_HOLE_YS.map((cy) => bolt(w - TAB.width + TAB_CX, cy)));
  }
  const metadata = {
    jurisdiction: 'CA-BC', vehicleClass: 'passenger', year: r.year, baseYear: r.baseYear,
    variant: design.dashless ? 'no-dash' : 'standard', serial, parts,
    physicalMm: { width: w, height: h }, renewal: renewalMetadata(r.year, long, mount),
    material: totem || (r.year === 1951 && Number(compactBcSerial(parts.serial ?? '')) > 230000) ? 'aluminum' : r.year >= 1955 ? 'steel' : 'metal',
    colourDescription: r.colourDescription, source: BC_SOURCES[r.source],
    lettering: dies ? { mode: 'source-die', serial: dies.serial, legend: dies.legend, evidence: dieProfile(dies.serial).evidence.status, requested: 'die', fallback: false }
      : { ...letteringMetadata(vectorType ?? 'default'), requested: parts.lettering ?? 'default', fallback: isLetteringType(parts.lettering) && !vectorType },
    reconstruction: { colours: 'approximate', typography: dies ? `die reconstruction (${dieProfile(dies.serial).evidence.status})` : vectorType ? 'procedural category; not original dies' : 'proxy; not original dies', geometry: 'source dimensions; estimated detail positions', emblem: totem ? 'approximate' : 'not applicable' },
  };
  const plate = [
    n('g', { mask: `url(#${id}-holes)` }, ...base,
      n('g', { ...(embossed ? { filter: `url(#${id}-relief)` } : {}), 'data-role': 'inscriptions', 'data-relief': 'raised' }, ...inscriptions)),
    ...overlays,
  ];
  return n('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${w} ${fullHeight}`, width: w, height: fullHeight, role: 'img', 'aria-label': `British Columbia ${r.year}: ${serial}` },
    n('title', {}, `British Columbia passenger plate · ${r.year} · ${serial}`),
    n('desc', {}, `${BC_RECONSTRUCTION_NOTE} ${r.note}`),
    n('metadata', {}, JSON.stringify(metadata)), defs,
    ...(oy ? [n('g', { transform: `translate(0 ${oy})` }, ...plate)] : plate),
  );
}

export function renderBcSvg(design: BcDesign, parts: Parts, scope?: string): string {
  return serializeBcNode(buildBcScene(design, parts, scope));
}
