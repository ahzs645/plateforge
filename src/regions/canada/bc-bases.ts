/**
 * The bases B.C. stamped its vehicle-class plates on. A commercial, farm, trailer, dealer, logging
 * or prorate plate of one period shares the same serial blocks, legend strips and renewal well, so
 * each base is measured once here and the class recipes only name it.
 *
 * Coordinates are 1/300 of the plate width (a 12 × 6 in plate is 300 × 149), read from rectified
 * BCpl8s photographs: several classes per base, medians where the plates disagree by a unit or two.
 */
import '../../templates/dies/bc-class-legends';
import '../../templates/dies/early-trailer';
import '../../templates/dies/motorcycle-early';
import '../../templates/dies/municipal-stamps';
import './bc-flag'; // registers the passenger flag shell reused below
import type {KitDecal, KitRecipe, KitSerial, KitShape, KitText} from '../../templates/bc/kit';
import {dieProfile} from '../../templates/dies/profiles';
import {flagSlogan} from '../../templates/dies/flag-slogan';
import {kitRecipe} from './bc-kit';

/** Plate size and paint. Heights only matter to layouts placed by fractions. */
export interface Base { w: number; h: number; bg: string; ink: string }
type Sized = Pick<Base, 'w'>;
type More = Partial<KitText>;
type Spans = Readonly<Record<string, readonly [number, number]>>;
/** 1/300 of the plate width, in mm. */
export const units = (b: Sized, value: number) => value * b.w / 300;

/** A strip legend filling the photographed span `from`…`to`; letters are spaced out, never stretched. */
export function across(b: Sized, text: string, from: number, to: number, baseline: number, cap: number, die: string, role: string, more: More = {}): KitText {
  return {text, x: units(b, (from + to) / 2), baseline: units(b, baseline), cap: units(b, cap), maxWidth: units(b, to - from), die, role, spread: true, closeStops: true, ...more};
}
/** A single character (stacked B over C, stacked years) centred on x. */
export const letter = (b: Sized, text: string, x: number, baseline: number, cap: number, die: string, role: string): KitText =>
  ({text, x: units(b, x), baseline: units(b, baseline), cap: units(b, cap), die, role});
export const wellAt = (b: Sized, x: number, y: number, width: number, height: number, more: Partial<KitDecal> = {}): KitDecal =>
  ({x: units(b, x), y: units(b, y), width: units(b, width), height: units(b, height), rx: 2, ...more});

export interface SerialPlace {
  x: number; baseline: number; cap: number;
  /** Width of one die block. */
  pitch: number;
  /** Blocks of the dot, dash and space. */
  gaps?: {dot?: number; dash?: number; space?: number};
  /** Widest run the plate takes before the characters are reduced. */
  max?: number;
}
export function serialOn(b: Sized, p: SerialPlace, die: string, more: Partial<KitSerial> = {}): KitSerial {
  const gap = (value: number | undefined) => units(b, value ?? 10);
  return {x: units(b, p.x), baseline: units(b, p.baseline), cap: units(b, p.cap), maxWidth: units(b, p.max ?? 292), die,
    blocks: {width: units(b, p.pitch), separators: {'·': gap(p.gaps?.dot), '-': gap(p.gaps?.dash), ' ': gap(p.gaps?.space)}}, ...more};
}

export const DOT = {kind: 'dot'} as const, GAP = {kind: 'gap'} as const;
type Layout = Pick<KitRecipe, 'legends' | 'serial'>;

// ── Stacked-year bases, 1936–51 ──────────────────────────────────────────────
interface Stacked { place: SerialPlace; province: [from: number, to: number, baseline: number, cap: number]; year: [x: number, upper: number, lower: number, cap: number] }
/** The year stands one figure over the other at the right edge; each length of plate has its own cap height. */
export const STACKED: Readonly<Record<'1936' | 'short' | 'long' | 'dealer', Stacked>> = {
  '1936': {place: {x: 138, baseline: 92.5, cap: 68.5, pitch: 49.5, gaps: {dot: 14}, max: 262}, province: [19, 279, 120.5, 17.5], year: [280, 52.5, 78, 18]},
  short: {place: {x: 141, baseline: 93.5, cap: 74.5, pitch: 50, gaps: {dot: 14}, max: 262}, province: [18, 281, 126, 22], year: [281, 46.3, 92, 27.5]},
  long: {place: {x: 142, baseline: 81, cap: 64, pitch: 43, gaps: {dot: 15}, max: 272}, province: [21, 280, 107, 18], year: [284, 43, 75, 25]},
  dealer: {place: {x: 145.5, baseline: 95.6, cap: 72, pitch: 50, max: 262}, province: [20, 285, 124.6, 20], year: [281, 46, 94, 27]},
};
export function baseStacked(b: Sized, kind: keyof typeof STACKED, die: string, year: readonly [string, string] = ['{y1}', '{y2}'], more: Partial<KitSerial> = {}): Layout {
  const {place, province, year: [x, upper, lower, cap]} = STACKED[kind];
  return {
    legends: [letter(b, year[0], x, upper, cap, die, 'year-decade'), letter(b, year[1], x, lower, cap, die, 'year-unit'),
      across(b, 'BRITISH COLUMBIA', ...province, 'bc-legend-1940', 'province')],
    serial: serialOn(b, place, die, {separator: DOT, ...more}),
  };
}

// ── Oakalla annual bases, 1955–78 ────────────────────────────────────────────
const OAKALLA = {pitch: 44.5, gaps: {dot: 10, dash: 10, space: 10}};
export const OAKALLA_1955: SerialPlace = {x: 151, baseline: 99.5, cap: 76, ...OAKALLA};
export const OAKALLA_1964: SerialPlace = {x: 151, baseline: 109.5, cap: 75.5, ...OAKALLA};

const L55 = 'bc-class-1955', L64 = 'bc-class-1964', L79 = 'bc-class-1979',
  // Lines the photographs show in another year's letters than the rest of their base.
  L40 = 'bc-legend-1940', L73 = 'bc-legend-1973', Y64 = 'bc-class-1964-year';

/** 1955–63: BRITISH COLUMBIA and the year on one line under the serial. */
export function base1955(b: Sized, more: Partial<KitSerial> = {}): Layout {
  return {
    legends: [across(b, 'BRITISH COLUMBIA', 13, 229, 128, 18.7, L55, 'province'), across(b, '{yy}', 252, 286, 131, 22, L55, 'year')],
    serial: serialOn(b, OAKALLA_1955, 'bc-oakalla-1955', {separator: DOT, ...more}),
  };
}
/** 1958: the province above the serial, 1858 CENTENARY 1958 below. */
export function base1958(b: Sized, more: Partial<KitSerial> = {}): Layout {
  return {
    legends: [across(b, 'BRITISH COLUMBIA', 34, 270, 34.6, 18.5, L40, 'province'), across(b, '1858', 11, 52, 137, 16, L55, 'centenary-from'),
      across(b, 'CENTENARY', 79, 228, 137, 17, L55, 'centenary'), across(b, '1958', 249, 291, 137, 16, L55, 'centenary-to')],
    serial: serialOn(b, {...OAKALLA_1955, baseline: 114.5, cap: 74.5}, 'bc-oakalla-1955', {separator: DOT, ...more}),
  };
}

const splitProvince = (b: Sized, boxed = false) => [across(b, 'BRITISH', boxed ? 47 : 44, boxed ? 123 : 118, 128.8, 14.6, L64, 'province-left'), across(b, 'COLUMBIA', boxed ? 184 : 156, boxed ? 286 : 260, 128.8, 14.6, L64, 'province-right')];
const topYear = (b: Sized) => across(b, '{yy}', 256, 288, 27.5, 15.5, Y64, 'year');
// The 1973 and later plates space the 19 out as far as the year; the repairer’s keeps the older setting.
const topCentury = (b: Sized, late: boolean) => late ? across(b, '19', 15, 48, 24.5, 15.5, L64, 'century') : across(b, '19', 17, 40, 27.5, 15.5, L64, 'century');
/** Spans of the words that take the BEAUTIFUL strip’s place on this base. */
const TOP_1964: Spans = {BEAUTIFUL: [96, 207], 'COMM-TLR-': [86, 202], REPAIRER: [99, 201], PRORATE: [92, 208]};

export type Annual = 'low-year' | 'top-year' | 'boxed' | 'split' | 'whole';
/**
 * 1964–78: the top word over the serial. `low-year` (1964) keeps the date beside the province;
 * `boxed` (early 1965) leaves room for a stamped sticker box between BRITISH and COLUMBIA; `top-year` (1965–67) and `split` (1968–75, 19 … yy) part BRITISH from COLUMBIA; `whole` (the 1976
 * dealer, repairer and agreement plates) has the split date over an unbroken province.
 */
export function base1964(b: Sized, die: string, kind: Annual, top = 'BEAUTIFUL', more: Partial<KitSerial> = {}): Layout {
  const [from, to] = kind === 'low-year' ? [91, 211] : TOP_1964[top];
  return {
    legends: [across(b, top, from, to, 27.3, 15, L64, 'top-legend'),
      ...(kind === 'low-year' ? [across(b, 'BRITISH COLUMBIA', 18, 232, 130.8, 15.6, L64, 'province'), across(b, '{yy}', 255, 288, 132.5, 19, Y64, 'year')]
        : [topYear(b), ...(kind === 'top-year' || kind === 'boxed' ? [] : [topCentury(b, die === 'bc-oakalla-1973' && kind === 'split' && top !== 'REPAIRER')]),
          ...(kind === 'whole' ? [across(b, 'BRITISH COLUMBIA', 39, 261, 129.8, 14.4, L73, 'province')] : splitProvince(b, kind === 'boxed'))])],
    serial: serialOn(b, OAKALLA_1964, die, {separator: DOT, ...more}),
  };
}
/** 1976: small year at lower right and an L-shaped rule closing a sticker box in each top corner. */
export function base1976(b: Sized, die: string, top = 'BEAUTIFUL', more: Partial<KitSerial> = {}): Layout & Required<Pick<KitRecipe, 'shapes' | 'decal'>> {
  const u = (value: number) => units(b, value), stroke = 1.6;
  const corner = (outer: number, inner: number): KitShape[] => [
    {kind: 'line', x1: u(outer), y1: u(29), x2: u(inner), y2: u(29), strokeWidth: stroke},
    {kind: 'line', x1: u(inner), y1: u(29), x2: u(inner), y2: u(7), strokeWidth: stroke}];
  const [from, to] = top === 'BEAUTIFUL' ? [84, 213] : [88, 212];
  return {
    shapes: [...corner(11, 53), ...corner(289, 247)],
    legends: [across(b, top, from, to, 29, 14.4, top === 'BEAUTIFUL' ? L73 : L64, 'top-legend'), across(b, 'BRITISH COLUMBIA', 26, 247, 129.5, 14, top === 'BEAUTIFUL' ? L73 : L64, 'province'),
      across(b, '76', 260, 288, 134, 14, Y64, 'base-year')],
    serial: serialOn(b, {...OAKALLA_1964, x: 150.5, baseline: 110.7, cap: 74.5}, die, {separator: DOT, ...more}),
    decal: wellAt(b, 255, 6, 34, 21.5, {rx: 1, frame: false}),
  };
}
/** Manufacturer, Transporter (1964–78) and Floater (1974): B over C at left, class word and year along the bottom. */
export function baseStackedBC(b: Sized, word: string, die: string, x = 163): Layout {
  return {
    legends: [letter(b, 'B', 36, 63.5, 29.5, L64, 'bc-0'), letter(b, 'C', 36, 105, 29.5, L64, 'bc-1'),
      across(b, word, word === 'MANUFACTURER' ? 31 : 26, word === 'MANUFACTURER' ? 229 : 208, 131.5, 17, word === 'MANUFACTURER' ? L55 : L64, 'class-word'), across(b, '{yy}', 254, 286, 133, 18, Y64, 'year')],
    serial: serialOn(b, {...OAKALLA_1964, x, baseline: 106, cap: 73.5, max: 236}, die, {separator: DOT}),
  };
}

// ── Dated plates (logging, prorate): EXP and the date over the serial ────────
/** EXP and the date are separate strips with a fixed gap, whichever maker cut them. */
export const expiry = (b: Sized, die: string, word = 'EXP.') => [across(b, word, 87, 119, 27, 13, die, 'expiry-word'), across(b, '{expiry}', 148, 216, 27, 13, die, 'expiry')];

// ── ACME / Hi-Signs 1979 base ────────────────────────────────────────────────
export const ACME_1979: SerialPlace = {x: 149, baseline: 100, cap: 72, pitch: 40.5, gaps: {dash: 15, dot: 22, space: 15}};
const TOP_1979: Spans = {BEAUTIFUL: [85, 222], DEMONSTRATION: [80, 223], MANUFACTURER: [79, 221], REPAIRMAN: [89, 210],
  TRANSPORTER: [82, 216], 'COMM. TLR.': [92, 202], 'TRLR.FLOATER': [81, 222], 'DEC {yy}': [105, 200]};
/** The renewal well shares its lower edge with the rim. */
export const well1979 = (b: Sized) => wellAt(b, 85, 106.5, 110, 38.5, {strokeWidth: 1.6});
export function base1979(b: Sized, top: string | null, more: Partial<KitSerial> = {}, place: Partial<SerialPlace> = {}): Layout & Required<Pick<KitRecipe, 'decal'>> {
  return {
    legends: [...(top ? [across(b, top, TOP_1979[top][0], TOP_1979[top][1], 22.8, 14.4, top.startsWith('COMM') ? 'municipal-stamp-wide' : top.startsWith('DEC') ? L64 : L79, 'top-legend')] : []),
      across(b, 'BRITISH', 10, 77, 125, 14.6, L79, 'province-left'), across(b, 'COLUMBIA', 203, 290, 125, 14.6, L79, 'province-right')],
    serial: serialOn(b, {...ACME_1979, ...place}, 'bc-acme-1979', {separator: {kind: 'dash'}, ...more}),
    decal: well1979(b),
  };
}

// ── Flag base, 1985– ─────────────────────────────────────────────────────────
export const FLAG_BLUE = '#2563ae';
/** The slogan as the small plates print it: heavier, and wider set for its height. */
export const smallSlogan = (b: Sized, from: number, to: number, baseline: number, color = FLAG_BLUE): KitText =>
  printed(b, 'Beautiful British Columbia', from, to, baseline, 14.4, 'bc-flag-slogan-heavy', 'slogan', color);
export interface FlagPlace extends SerialPlace { flag: {y: number; width: number; height: number; gap: number} }
export const FLAG_SERIAL: FlagPlace = {x: 151, baseline: 108.5, cap: 65.5, pitch: 39.6, max: 294, flag: {y: 62, width: 41, height: 30, gap: 3}};
/** Serial split by the screened flag; `gap` is the space between the flag and the neighbouring die blocks. */
export function flagSerial(b: Sized, die: string, more: Partial<KitSerial> = {}, place: FlagPlace = FLAG_SERIAL): KitSerial {
  const {flag} = place;
  return serialOn(b, place, die, {separator: {kind: 'art', gap: units(b, flag.gap),
    art: {art: 'bc-spirit-flag', x: 0, y: units(b, flag.y), width: units(b, flag.width), height: units(b, flag.height)}}, ...more});
}
/**
 * Astrographic cut class plates with two sets of dies: the squarer non-passenger ones (0000-MB,
 * F6-6373, TR-0826) and the round Classic ones (G1-3660, T0-1942, H3-5176). Each recipe starts from
 * the set its photographed plate shows. Both use the reviewed passenger-flag alphabet whole; a few of
 * its traces come from blurred photographs and stand out as heavier or lighter than their neighbours,
 * so those characters are drawn at the alphabet's own weight.
 */
export const FLAG_ALPHABET: Pick<KitSerial, 'profiles' | 'researchFormats'> = {
  profiles: {'bc-astro-3': {...dieProfile('bc-astro-3'), researchExcept: '4B'}, 'bc-astro-4': {...dieProfile('bc-astro-4'), researchExcept: '24M', filledStroke: 1}},
  researchFormats: {'bc-astro-3': '1985-flag', 'bc-astro-4': '1985-flag', 'bc-waldale': '2001-flag'},
};
export type AstroDie = 'bc-astro-3' | 'bc-astro-4';
/** The round Classic dies. */
export const CLASSIC: {die: AstroDie} = {die: 'bc-astro-4'};
/** Waldale's characters on the small plates are painted heavier than on full-size ones; its traced 4 is heavier again. */
export const WALDALE_SMALL = {...dieProfile('bc-waldale'), researchExcept: '4', filledStroke: 2.5, params: {...dieProfile('bc-waldale').params, stroke: 13}};
export const DIES_FLAG = [{id: 'bc-astro-3', label: 'Astrographic · non-passenger dies'}, {id: 'bc-astro-4', label: 'Astrographic · Classic'}, {id: 'bc-waldale', label: 'Waldale'}];
/** The same choice for plates photographed with the Classic dies. */
export const DIES_FLAG_CLASSIC = [DIES_FLAG[1], DIES_FLAG[0], DIES_FLAG[2]];

/** Flat screened lettering over a photographed span. */
export const printed = (b: Sized, text: string, from: number, to: number, baseline: number, cap: number, die: string, role: string, color: string): KitText =>
  across(b, text, from, to, baseline, cap, die, role, {color, screened: true, closeStops: false});
/** Printed spans of the words that take the slogan’s place. */
const FLAG_WORDS: Spans = {DEMONSTRATION: [52, 236], TRANSPORTER: [74, 229], REPAIRMAN: [86, 216], REPAIRER: [92, 210],
  MANUFACTURER: [59, 243], 'TRAILER FLOATER': [58, 246], APPORTIONED: [66, 233]};
/** British and Columbia either side of the renewal well. */
export const flanks = (b: Sized, color = FLAG_BLUE, baseline = 124.5): KitText[] => [
  printed(b, 'British', 20, 71, baseline, 11.5, 'bc-flag-slogan-bold', 'province-left', color), printed(b, 'Columbia', 212, 287, baseline, 11.5, 'bc-flag-slogan-bold', 'province-right', color)];

export interface FlagOptions {
  /** Separate day and month/year wells (from about 2008–13). */
  dual?: boolean;
  /** Class word printed in place of the slogan, with British / Columbia beside the well. */
  word?: string;
  sloganColor?: string; serialColor?: string;
  die?: AstroDie | 'bc-waldale';
  extra?: Partial<KitRecipe>;
}
/** The passenger flag shell with a class serial: numbers and letters in any split around the flag. */
export function flagBase(id: string, label: string, source: KitRecipe['source'], o: FlagOptions = {}): KitRecipe {
  const shell = kitRecipe(o.dual ? 'flag-2013' : 'flag-1985'), b = {w: shell.width};
  return {
    ...shell, id, label, source, ink: o.serialColor ?? shell.ink, fontLegends: [],
    legends: o.word ? [printed(b, o.word, FLAG_WORDS[o.word][0], FLAG_WORDS[o.word][1], 37.5, 15.2, 'bc-flag-slogan', 'class-word', FLAG_BLUE), ...flanks(b)] : [flagSlogan(o.sloganColor ?? FLAG_BLUE)],
    art: [],
    serial: flagSerial(b, o.die ?? 'bc-astro-3', FLAG_ALPHABET),
    ...(o.dual ? {} : {decal: wellAt(b, 94, 113, 112, 32)}),
    note: 'Flag-base reconstruction: flat screened legends and flag, embossed serial. The slogan and class words are outlined from photographs. Flag artwork, paint and dies are approximate. Validation checks the documented format, not a real registration.',
    ...o.extra,
  };
}

// ── Small bases (203 mm wide: motorcycles, utility trailers, their dealers) ──
// The same units: 1 = 1/300 of the plate width. The 8 × 5 in utility shell is 188 units tall and the
// motorcycle shell 194, and the stamps sit half of that difference lower on the taller one.
const lower = (b: Base) => (b.h * 300 / b.w - 187.7) / 2;
const SMALL_OAKALLA = {gaps: {dot: 12.5, dash: 12.5, space: 13.5}};

/** 1949–72: class word and year on top, B over C at left. */
export function smallBC(b: Base, word: string, die: string, place: Partial<SerialPlace> = {}, more: Partial<KitSerial> = {}): Layout {
  return {
    legends: [across(b, word, word === 'TRAILER' ? 28 : 20, word === 'TRAILER' ? 203 : 221, 60, 27.5, word === 'TRAILER' ? 'municipal-stamp-box' : L55, 'class-legend'), across(b, '{yy}', 229, 277, 61.5, 29, L55, 'year'),
      letter(b, 'B', 33.5, 111, 30, L55, 'bc-0'), letter(b, 'C', 33.5, 160, 30, L55, 'bc-1')],
    serial: serialOn(b, {x: 185, baseline: 155, cap: 67, pitch: 46, max: 226, ...place}, die, more),
  };
}
/** Utility trailers: B.C. UTILITY / TRAILER, with the year stacked at the right (to 1969) or after the top line. */
export function smallUtility(b: Base, stackedYear: boolean, withTrailer = true): Layout {
  return stackedYear ? {
    legends: [across(b, 'B.C.UTILITY', 60, 241, 47.5, 25.5, L55, 'class-legend'), letter(b, '{y1}', 265, 90.6, 30, L55, 'year-decade'), letter(b, '{y2}', 265, 131, 30, L55, 'year-unit'),
      across(b, 'TRAILER', 66, 227, 167.5, 26, L55, 'trailer')],
    serial: serialOn(b, {x: 131, baseline: 128.3, cap: 68, pitch: 46.3, max: 238}, 'bc-oakalla-1955'),
  } : {
    legends: [across(b, 'B.C. UTILITY', 28, 204, 48.5, 23, L64, 'class-legend'), across(b, '{yy}', 230, 272, 48.5, 23, L64, 'year'),
      ...(withTrailer ? [across(b, 'TRAILER', 68, 232, 159, 23, L64, 'trailer')] : [])],
    serial: serialOn(b, {x: 151, baseline: 125, cap: 64.5, pitch: 43.5}, 'bc-oakalla-1970'),
  };
}
const BOTTOM: Spans = {TRAILER: [62, 238], MOTORCYCLE: [68, 244]};
/** 1974–78: B.C. and the year in the top corners, class word below. */
export function small1974(b: Base, word: string, year: string, place: Partial<SerialPlace> = {}, more: Partial<KitSerial> = {}): Layout {
  const d = lower(b);
  return {
    legends: [across(b, 'B.C.', 26, 69, 50 + d, 24, L64, 'bc'), across(b, year, 227, 275, 50 + d, 24, L64, 'year'), across(b, word, BOTTOM[word][0], BOTTOM[word][1], 162 + d, 24, L64, 'class-legend')],
    serial: serialOn(b, {x: 150, baseline: 127.5 + d, cap: 67, pitch: 43.6, ...SMALL_OAKALLA, ...place}, 'bc-oakalla-1973', {separator: DOT, ...more}),
  };
}
const BOTTOM_1979: Spans = {TRAILER: [95, 208], MOTORCYCLE: [65, 235], 'M.C./TRLR.': [67, 234]};
/** 1979: B.C. and a renewal well along the top, class word below. */
export function small1979(b: Base, word: string, more: Partial<KitSerial> = {}): Layout & Required<Pick<KitRecipe, 'decal'>> {
  const d = lower(b);
  return {
    legends: [across(b, 'B.C.', 18, 57, 52 + d, 24, L79, 'bc'), across(b, word, BOTTOM_1979[word][0], BOTTOM_1979[word][1], 165 + d * 1.6, word === 'M.C./TRLR.' ? 20 : 23, word === 'MOTORCYCLE' ? 'bc-motorcycle-1974-legend' : L79, 'class-legend')],
    serial: serialOn(b, {x: 151.5, baseline: 136 + d, cap: 72.5, pitch: 36.4, gaps: {dash: 34, dot: 34}}, 'bc-acme-1979', more),
    decal: wellAt(b, 76, 5, 148, 48, {strokeWidth: 1.4}),
  };
}

const SMALL_FLAG: FlagPlace = {x: 152, baseline: 121.5, cap: 70, pitch: 38.6, max: 294, flag: {y: 71, width: 40, height: 29.3, gap: 2.5}};
/** Waldale's small-plate characters are shorter than Astrographic's. */
export const SMALL_WALDALE = {baseline: 120, cap: 63.5};
export interface SmallFlagOptions {
  wells: 'single' | 'dual' | 'none';
  /** Small serif class letters either side of the well. */
  left?: string; right?: string;
  /** Printed span and baseline of the slogan, where a class differs. */
  slogan?: readonly [from: number, to: number, baseline: number];
  /** Baseline of the class letters beside the well. */
  lettersAt?: number;
  /** Printed word in place of the slogan, with British / Columbia at the sides. */
  word?: string;
  place?: Partial<FlagPlace>;
  die?: AstroDie;
}
/** Small flag plate: slogan, serial split by the flag, wells at bottom centre. */
export function smallFlag(b: Base, o: SmallFlagOptions): Pick<KitRecipe, 'legends' | 'fontLegends' | 'art' | 'serial' | 'decal' | 'extraWells' | 'rim' | 'radius'> {
  const shell = kitRecipe('flag-1985'), d = lower(b), [from, to, baseline] = o.slogan ?? [21, 281, 41 + d];
  const side = (text: string, left: number, right: number, role: string) => printed(b, text, left, right, o.lettersAt ?? 156 + d, 13.2, 'bc-flag-slogan-heavy', role, FLAG_BLUE);
  return {
    radius: 6, rim: {inset: 3, width: 1, color: shell.rim?.color}, fontLegends: [],
    art: [],
    legends: [...(o.word ? [printed(b, o.word, 97, 208, 46.5, 16, 'bc-flag-slogan', 'class-legend', FLAG_BLUE),
      printed(b, 'British', 20, 56, 149, 8, 'bc-flag-slogan-bold', 'province-left', FLAG_BLUE), printed(b, 'Columbia', 237, 288, 149, 8, 'bc-flag-slogan-bold', 'province-right', FLAG_BLUE)] : [smallSlogan(b, from, to, baseline)]),
      ...(o.left ? [side(o.left, 19, o.left === 'MC' ? 52 : 64, 'class-legend-left')] : []), ...(o.right ? [side(o.right, 227, 283, 'class-legend-right')] : [])],
    serial: flagSerial(b, o.die ?? 'bc-astro-3', {...FLAG_ALPHABET, profiles: {...FLAG_ALPHABET.profiles, 'bc-waldale': WALDALE_SMALL}, researchFormats: {'bc-astro-3': '1985-flag', 'bc-astro-4': '1985-flag'}, color: shell.ink}, {...SMALL_FLAG, baseline: SMALL_FLAG.baseline + d / 2, ...o.place}),
    decal: o.wells === 'none' ? null : o.wells === 'single' ? wellAt(b, 79, 133 + d, 148, 45) : wellAt(b, 135, 133 + d, 87, 44),
    extraWells: o.wells === 'dual' ? [wellAt(b, 79, 133 + d, 48, 44)] : [],
  };
}

// ── Motorcycle and trailer dealers ───────────────────────────────────────────
/**
 * Listed under both Motorcycle and Dealer, so each plate is one recipe with two ids. The three
 * photographed shells measure 1.59 : 1, the 8 × 5 in size of the utility-trailer plates.
 */
const MC_DEALER_SIZE = {w: 203, h: 127};
type Dealer = Omit<KitRecipe, 'id' | 'label'>;
const mcDealer = (bg: string, ink: string, rest: Partial<KitRecipe> & Layout): Dealer => ({
  width: MC_DEALER_SIZE.w, height: MC_DEALER_SIZE.h, radius: 6, background: bg, ink, rim: {inset: 3, width: 1.4}, holes: 'slots', holeAt: {x: [0.18, 0.82], y: [0.1, 0.9]}, embossed: true,
  source: {title: 'BCpl8s · Motorcycle Dealer', url: 'https://www.bcpl8s.ca/Dealer-Motorcycle.htm'},
  note: 'Small-format plate, 8 × 5 in as the photographed proportions suggest. Layout is measured from the photographs, colours are read from aged plates and dies are the nearest passenger die of the period. Validation checks the documented serial format, not a real registration.', ...rest,
});
const dealerBase: Base = {...MC_DEALER_SIZE, bg: '', ink: ''};
/** D1144 (1976): MOTORCYCLE runs wider than on the rider’s plate and the serial sits left of centre. */
const mcDealer1976 = (): Layout => {
  const {legends, serial} = small1974(dealerBase, 'MOTORCYCLE', '76', {x: 146.5, baseline: 124.3, cap: 63.5});
  return {serial, legends: [legends[0], across(dealerBase, '76', 232, 271, 50, 24, L64, 'year'), across(dealerBase, 'MOTORCYCLE', 46, 254, 160, 25.5, L64, 'class-legend')]};
};
/** D5-863 (1983) and D5-305 (1984): the D stands on a wider block and the dash is a short bar. */
const mcDealer1979 = () => {
  const base = small1979(dealerBase, 'M.C./TRLR.', {separator: {kind: 'dash'}, kerning: Object.fromEntries([...'0123456789'].map(figure => [`D${figure}`, 7]))});
  return {...base, serial: {...base.serial, x: units(dealerBase, 147), baseline: units(dealerBase, 133.6), cap: units(dealerBase, 68.3)}};
};
export const MC_DEALER: Readonly<Record<'1976' | '1979' | 'flag', Dealer>> = {
  '1976': mcDealer('#dfe5ea', '#c33339', mcDealer1976()),
  '1979': mcDealer('#e4e2e8', '#a8283a', mcDealer1979()),
  flag: mcDealer(kitRecipe('flag-1985').background, kitRecipe('flag-1985').ink, smallFlag(dealerBase, {wells: 'single', left: 'MC', right: 'TRLR',
    slogan: [19.5, 278, 43.5], lettersAt: 151.5, place: {x: 148.7, baseline: 125.6, cap: 69, pitch: 37.3}})),
};
