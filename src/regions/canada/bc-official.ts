/**
 * B.C. amateur-radio, government/official and ceremonial plates.
 * Class plates that rode on a passenger base (Public Works, doctors, National
 * Defence, the red-bordered National Parks plates) reuse that year's passenger
 * geometry and colours, copied here from bc-early.ts, bc-data.ts, scene.ts and
 * later-scene.ts (cited per table). Sources: the BCpl8s pages on each class.
 */
import '../../templates/dies/porcelain-1914';
import {photographedFace} from '../../templates/dies/bc-family-faces';
import type { PlateEra, PlateFamily, PlateFormat, PlateStatus } from '../../core/types';
import type { KitDecal, KitFontText, KitRecipe, KitSerial, KitText } from '../../templates/bc/kit';
import { kitFormat, NO_SERIAL, numericGrammar, type KitPalette, type SerialGrammar } from './bc-kit';
import '../../templates/bc/art-official';
import '../../templates/dies/commonwealth-times';
import { atWidth, onPitch } from '../../templates/dies/bc-specialty-dies';
import { printed } from '../../templates/bc/printed-legends';
import { flagSlogan } from '../../templates/dies/flag-slogan';
import {NWT_POLAR_BEAR_PATH, NWT_POLAR_BEAR_SLOTS} from '../../templates/shapes/nwt-polar-bear';
import {federalCanadaLayout} from './federal-canada-layout';

const page = (slug: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/${slug}` });
const SRC = {
  ham: page('HamRadio.htm', 'Amateur Radio'), gov: page('Government.html', 'Government'), pw: page('PublicWorks.htm', 'Public Works'),
  md: page('MedicalDoctor.htm', 'Medical Doctor'), foreign: page('ForeignTouring.html', 'Foreign Touring'), nd: page('NationalDefence.html', 'National Defence'),
  parks: page('NationalParks.html', 'National Parks'), apec: page('APEC.htm', 'APEC 1997'), expo: page('Expo-86.htm', 'Expo 86'),
  concours: page('Expo86-Concours.html', 'Expo 86 Concours d’Elegance'), royal: page('Royal.html', 'Royal Visits'), lg: page('LGpl8.htm', 'Lieutenant Governor'),
  victoria: page('Guinness.html', 'Victoria 1913 hired-vehicle plate'),
};
const NOTE = 'Reconstruction from BCpl8s photographs: layout proportions, paint colours and dies are approximate; validation checks the documented serial format, not a real registration.';
const BASE_NOTE = `${NOTE} Base geometry and colours follow the passenger plate of the same year.`;

// ── Shared pieces ─────────────────────────────────────────────────────────────
type Size = { w: number; h: number };
const pal = (year: number, background: string, ink: string, words: string): KitPalette => ({ id: String(year), label: `${year} · ${words}`, background, ink, year });
/** Palettes with only one year still carry it, so {yy} legends always resolve. */
const one = (year: number, background: string, ink: string, words: string) => [pal(year, background, ink, words)];

/** A two-digit year stacked one digit above the other, from the palette's year. */
function stackedYear(x: number, top: number, step: number, cap: number, die: string, role = 'year'): KitText[] {
  return [
    { text: '{y1}', x, baseline: top, cap, die, role: `${role}-tens` },
    { text: '{y2}', x, baseline: top + step, cap, die, role: `${role}-units` },
  ];
}
/** Fixed characters stacked in a column (Victoria 1913, PCMR, Vancouver 100). */
const column = (chars: readonly string[], x: number, from: number, step: number, cap: number, die: string, role: string): KitText[] =>
  chars.map((c, i) => ({ text: c, x, baseline: from + i * step, cap, die, role: `${role}-${i}` }));
/** The dates down both sides of the RCAF plates: square, wide figures as on the 1964–67 passenger plates, with a plain bar for the 1. */
const comoxYear = (x: number, from: number, step: number, role: string) => column([...'1956'], x, from, step, 24.3, 'bc-year-1964', role).map((t) => (t.text === '1' ? { ...t, die: 'bc-legend-1955' } : t));

/** Serial-less plates (arms, crests, event logos) draw no number. */
const NO_NUMBER: KitSerial = { x: 0, baseline: 0, cap: 1, maxWidth: 1, die: 'bc-astro-4' };
const noNumber = NO_SERIAL;

/** Serials from explicit number ranges, each rendered by its own rule. */
function listed(hint: string, ...groups: Array<[number, number, (n: number) => string]>): SerialGrammar {
  let all: Set<string> | undefined;
  const values = () => (all ??= new Set(groups.flatMap(([lo, hi, f]) => Array.from({ length: hi - lo + 1 }, (_, i) => f(lo + i)))));
  return { blocks: [], hint, custom: { generate: (rng) => { const [lo, hi, f] = rng.pick(groups); return f(rng.int(lo, hi)); }, test: (s) => values().has(s) } };
}
const thousands = (n: number) => (n > 999 ? `${Math.floor(n / 1000)}-${String(n % 1000).padStart(3, '0')}` : String(n));

function recipe(id: string, label: string, size: Size, source: { title: string; url: string }, rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return { id, label, width: size.w, height: size.h, radius: 6, background: '#eeeeea', ink: '#1c1c1c', embossed: true, source, note: NOTE, ...rest };
}

// ── Passenger-base layouts (geometry copied from the passenger recipes) ───────
/** 1924–35 annual plate (bc-early.ts annual1924): number, small date at right, BRITISH COLUMBIA below. */
function base1924(id: string, label: string, b: Size, source: typeof SRC.md, die: string, year: string, extra: Partial<KitRecipe> = {}, serial: Partial<KitSerial> = {}): KitRecipe {
  return recipe(id, label, b, source, {
    radius: 5, holes: 'slots', holeAt: { x: [0.195, 0.805], y: [0.06] }, rim: { inset: 3, width: 1.6 }, note: BASE_NOTE,
    legends: [
      { text: year, x: b.w * 0.89, baseline: b.h * 0.5, cap: b.h * (year.startsWith('-') ? 0.17 : 0.22), maxWidth: b.w * 0.14, die, role: 'year' },
      { text: 'BRITISH COLUMBIA', x: b.w * 0.5, baseline: b.h * 0.88, cap: b.h * 0.13, maxWidth: b.w * 0.9, die: 'bc-legend-1924', role: 'province', spread: true },
    ],
    serial: { x: b.w * 0.442, baseline: b.h * 0.665, cap: b.h * 0.55, maxWidth: b.w * 0.725, die, separator: { kind: 'dash' }, ...serial }, ...extra,
  });
}
/** The doctors' block took each year's passenger dies and date stamp (bc-early.ts annual1924): slanted to 1932, straight after. */
function doctor1931(): KitRecipe {
  const b = size1924, layout = (year: number): Pick<KitRecipe, 'legends' | 'serial'> => {
    const slanted = year <= 1932;
    return {
      legends: [
        { text: '{yy}', x: b.w * 0.898, baseline: b.h * 0.53, cap: b.h * 0.262, maxWidth: b.w * 0.14, die: `bc-date-${year}`, role: 'year' },
        { text: 'BRITISH COLUMBIA', x: b.w * 0.5, baseline: b.h * 0.9, cap: b.h * (year === 1931 ? 0.14 : 0.165), maxWidth: b.w * 0.91, die: slanted ? 'bc-legend-1924' : 'bc-legend-1928', role: 'province', spread: true },
      ],
      serial: { x: b.w * 0.434, baseline: b.h * 0.67, cap: b.h * 0.55, maxWidth: b.w * 0.79, die: slanted ? 'bc-tacey-1924' : 'bc-straight-1928', separator: { kind: 'dash' }, researchFormats: { 'bc-tacey-1924': '1931' } },
    };
  };
  return { ...base1924('official-doctor-1931', '1931–35 doctor', b, SRC.md, 'bc-tacey-1924', '{yy}', layout(1931)),
    layoutsByYear: Object.fromEntries([1931, 1932, 1933, 1934, 1935].map((year) => [String(year), layout(year)])) };
}
/** In 1930 the number is stamped lower and narrower to leave room for the dash before the date (19-033). */
const DATE_1930: Partial<KitSerial> = { baseline: 103.7, maxWidth: 225 };
/** 1936–39 (bc-early.ts annual1936): year stacked at the far right. */
function base1936(id: string, label: string, b: Size, source: typeof SRC.md, sep: KitSerial['separator'], extra: Partial<KitRecipe> = {}): KitRecipe {
  return recipe(id, label, b, source, {
    radius: 5, holes: 'slots', holeAt: { x: [0.22, 0.77], y: [0.1, 0.9] }, rim: { inset: 3, width: 1.6 }, note: BASE_NOTE,
    legends: [
      ...stackedYear(b.w * 0.93, b.h * 0.36, b.h * 0.22, b.h * 0.19, 'bc-tacey-1936'),
      { text: 'BRITISH COLUMBIA', x: b.w * 0.505, baseline: b.h * 0.85, cap: b.h * 0.12, maxWidth: b.w * 0.87, die: 'bc-legend-1924', role: 'province', spread: true },
    ],
    serial: { x: b.w * 0.465, baseline: b.h * 0.657, cap: b.h * 0.5, maxWidth: b.w * 0.83, die: 'bc-tacey-1936', separator: sep }, ...extra,
  });
}
/** 1940–51 stacked-year base, kept in step with scene.ts's stacked-year layout (measured from BCpl8s photos): slots
 *  ±80 mm from the middle, heavy edge rim, 71 mm serial, 32 mm stacked year, 20.5 mm legend. */
function base1940(id: string, label: string, source: typeof SRC.md, sep: KitSerial['separator'], w = 290, h = 137, serial: Partial<KitSerial> = {}): KitRecipe {
  return recipe(id, label, { w, h }, source, {
    radius: 9, holes: 'slots', holeAt: { x: [(w / 2 - 80) / w, (w / 2 + 80) / w], y: [12.5 / h, 1 - 12.5 / h] }, rim: { inset: 2.8, width: 3.2 }, note: BASE_NOTE,
    legends: [
      ...stackedYear(w - 15, 51.5, 38.5, 32, 'bc-year-1940').map((t) => ({ ...t, maxWidth: 17 })),
      { text: 'BRITISH COLUMBIA', x: (w - 1) / 2, baseline: 120.5, cap: 20.5, maxWidth: w - 29, die: 'bc-legend-1940', role: 'province', spread: true },
    ],
    serial: { x: (w - 16) / 2, baseline: 90, cap: 71, maxWidth: w - 42, die: 'bc-early-1940', separator: sep, ...serial },
  });
}
/** One-letter classes leave a die block empty between the dot and the number: E·  836 (1948), N·  999 (1949), N·  24 (1952). */
const BLANK_AFTER_DOT = Object.fromEntries([...'0123456789'].map((d) => ['·' + d, 63]));
/** 1955–63 standard base (scene.ts annual-standard): BRITISH COLUMBIA and the date along the bottom. */
function base1955(id: string, label: string, source: typeof SRC.md, w: number, legendDie: string, dot: boolean, sep: KitSerial['separator'], extra: Partial<KitRecipe> = {}): KitRecipe {
  const h = 150;
  return recipe(id, label, { w, h }, source, {
    radius: 9, holes: 'slots', holeAt: { x: [0.21, 0.79], y: [10 / h, 1 - 10 / h] }, rim: { inset: 4, width: 1.6 }, note: BASE_NOTE,
    shapes: dot ? [{ kind: 'circle', cx: w - 60, cy: 119, r: 1.9 }] : [],
    legends: [
      { text: 'BRITISH COLUMBIA', x: (w - 58) / 2, baseline: 127, cap: 16.1, maxWidth: w - 88, die: legendDie, role: 'province', spread: true },
      { text: '{yy}', x: w - 33, baseline: 128, cap: 20.5, maxWidth: 38, die: legendDie, role: 'year' },
    ],
    serial: { x: w / 2, baseline: 98.5, cap: 76, maxWidth: w - 34, die: 'bc-oakalla-1955', separator: sep }, ...extra,
  });
}
const withSerial = (r: KitRecipe, serial: Partial<KitSerial>): KitRecipe => ({ ...r, serial: { ...r.serial, ...serial } });
type DatePos = 'bottom' | 'top' | 'split';
/** 1964–69 BEAUTIFUL annuals (later-scene.ts annual-beautiful); 1965–69 split the province name round the lower slots. */
function beautiful(id: string, label: string, source: typeof SRC.md, w: number, date: DatePos, sep: KitSerial['separator'], province: [number, number] = [w / 2 - 26, w - 88]): KitRecipe {
  const h = 150, L = 'bc-legend-1964';
  const lower: KitText[] = date === 'bottom'
    ? [{ text: 'BRITISH COLUMBIA', x: province[0], baseline: 131.5, cap: 15.5, maxWidth: province[1], die: L, role: 'province', spread: true }]
    : [{ text: 'BRITISH', x: w * 0.275, baseline: 130, cap: 15, maxWidth: w * 0.255, die: L, role: 'province-left', spread: true },
      { text: 'COLUMBIA', x: w * 0.69, baseline: 130, cap: 15, maxWidth: w * 0.35, die: L, role: 'province-right', spread: true }];
  return recipe(id, label, { w, h }, source, {
    radius: 8, holes: 'slots', holeAt: { x: [0.21, 0.79], y: [9 / h, 1 - 9 / h] }, rim: { inset: 4, width: 1.5 }, note: BASE_NOTE,
    legends: [
      { text: 'BEAUTIFUL', x: w / 2, baseline: 27, cap: 15.5, maxWidth: 114, die: L, role: 'slogan', spread: true }, ...lower,
      { text: '{yy}', x: w - 29, baseline: date === 'bottom' ? 132 : 25.5, cap: 17.5, maxWidth: 32, die: L, role: 'year' },
      ...(date === 'split' ? [{ text: '19', x: 26, baseline: 25.5, cap: 17.5, maxWidth: 31, die: L, role: 'century' }] : []),
    ],
    serial: { x: w / 2 + 1, baseline: 109.3, cap: 75.7, maxWidth: w - 35, die: 'bc-oakalla-1955', separator: sep },
  });
}
/** 1970, 1973 and 1979 multi-year bases (later-scene.ts): decal box bottom-centre, top-right, or wide bottom-centre. */
function decalBase(id: string, label: string, source: typeof SRC.md, w: number, kind: '1970' | '1973' | 'acme' | '1979', sep: KitSerial['separator'], colours: { bg: string; ink: string }): KitRecipe {
  const h = 150;
  // The ACME-numbered plates keep the wording of the 1973 base they were made on.
  const legendDie = kind === '1970' ? 'bc-legend-1964' : kind === '1979' ? 'bc-legend-acme' : 'bc-legend-1973';
  const serialDie = kind === '1970' ? 'bc-oakalla-1970' : kind === '1973' ? 'bc-oakalla-1973' : kind === 'acme' ? 'bc-acme-1978' : 'bc-acme-1979';
  // Slogan and province: [centre, baseline, cap, width], read from VE7-AJM, VE7DDM, VE7APF and VE7BDY.
  type Line = readonly [number, number, number, number];
  const L: Record<typeof kind, { slogan: Line; left?: Line; right?: Line; province?: Line; decal: KitDecal; serial: Line }> = {
    '1970': { slogan: [150.5, 28, 15.5, 112], left: [81, 131, 15, 83], right: [237.5, 131, 15, 105], decal: { x: 126.5, y: 116.5, width: 50, height: 28 }, serial: [w / 2, 109.5, 75.5, 274] },
    '1973': { slogan: [150, 28.5, 15.5, 139], province: [152.5, 127.5, 15, 222], decal: { x: w - 51, y: 3.5, width: 47.5, height: 28, rx: 1 }, serial: [w / 2, 110.5, 74.5, 273] },
    acme: { slogan: [154.5, 27, 15, 136], province: [155, 129, 15, 223], decal: { x: w - 50, y: 3.5, width: 46.5, height: 25, rx: 1 }, serial: [w / 2, 111, 76, 274] },
    '1979': { slogan: [154, 22.5, 14.5, 137], left: [44, 124, 14.5, 71], right: [246, 124, 14.5, 91], decal: { x: 86, y: 108, width: 108, height: 37 }, serial: [w / 2, 99, 69, 222] },
  };
  const at = L[kind], line = (text: string, [x, baseline, cap, maxWidth]: Line, role: string): KitText => ({ text, x, baseline, cap, maxWidth, die: legendDie, role, spread: true });
  return recipe(id, label, { w, h }, source, {
    radius: 8, background: colours.bg, ink: colours.ink, holes: 'slots', holeAt: { x: [0.21, 0.79], y: [9 / h, 1 - 9 / h] },
    rim: kind === 'acme' ? { inset: 4, width: 1 } : { inset: 4, width: 1.5 }, decal: at.decal,
    legends: [line('BEAUTIFUL', at.slogan, 'slogan'), ...(at.province ? [line('BRITISH COLUMBIA', at.province, 'province')] : []),
      ...(at.left ? [line('BRITISH', at.left, 'province-left')] : []), ...(at.right ? [line('COLUMBIA', at.right, 'province-right')] : [])],
    serial: { x: at.serial[0], baseline: at.serial[1], cap: at.serial[2], maxWidth: at.serial[3], die: serialDie, ...(kind === '1979' ? { cell: 57 } : {}), separator: sep,
      ...(kind === 'acme' ? {profiles: photographedFace(serialDie, 'ham-radio-1977-acme', source), kerning: {'7A': 7}, spacing: -3, maxWidth: 279} : {}) },
  });
}
/** Flag base (bc-flag.ts flagRecipe): traced slogan, reflective sheeting; class plates carry the flag bottom-left instead of in the serial. */
const SHEETING = '#eef2f5', FLAG_SERIAL = '#1a45a0', FLAG_LEGEND = '#2a55a4';
const SINGLE_WELL: KitDecal = { x: 94.5, y: 115, width: 112.5, height: 29, rx: 2 };
const DAY_WELL: KitDecal = { x: 97.5, y: 116, width: 34.5, height: 29, rx: 2 };
const MONTH_WELL: KitDecal = { x: 136.5, y: 116, width: 70.5, height: 29, rx: 2 };
const cornerFlag = { art: 'bc-spirit-flag', x: 19.5, y: 117, width: 27.5, height: 20, role: 'flag' };
function flagBase(id: string, label: string, source: typeof SRC.md, die: string, wells: 'single' | 'dual' | 'none', rest: Partial<KitRecipe> = {}): KitRecipe {
  return recipe(id, label, { w: 300, h: 150 }, source, {
    radius: 7, background: SHEETING, ink: FLAG_SERIAL, rim: { inset: 4.5, width: 1.2, color: '#c5cfda' }, holes: 'slots', holeAt: { x: [0.21, 0.79], y: [0.113, 0.88] },
    art: [cornerFlag], legends: [flagSlogan(FLAG_LEGEND)],
    serial: { x: 150, baseline: 109.5, cap: 64, maxWidth: 268, die, color: rest.ink ?? FLAG_SERIAL, separator: { kind: 'none' } },
    decal: wells === 'none' ? null : wells === 'dual' ? MONTH_WELL : SINGLE_WELL, extraWells: wells === 'dual' ? [DAY_WELL] : [], ...rest,
  });
}

// ── Passenger colours, copied (not imported) from the passenger sources ─────
// bc-early.ts `annual` / `late` tables (1924–39).
const P1924: Record<number, [string, string, string]> = {
  1927: ['#e67620', '#31302f', 'black on orange'], 1928: ['#2e2a29', '#d47e38', 'orange on black'], 1930: ['#8e2c2a', '#d99206', 'yellow on maroon'],
  1931: ['#ece2cc', '#2b2c2e', 'black on white'], 1932: ['#4a2722', '#dacfac', 'cream on maroon'], 1933: ['#e1ac3c', '#863a2c', 'maroon on yellow'],
  1934: ['#1f498e', '#e4e3d9', 'white on blue'], 1935: ['#e6e8e2', '#1a344f', 'blue on white'],
  1936: ['#1d3523', '#f0e9c7', 'cream on green'], 1937: ['#f5e2ad', '#2f2c28', 'black on cream'], 1938: ['#4d362f', '#f6ebb0', 'cream on brown'], 1939: ['#dec337', '#35322b', 'black on yellow'],
};
// bc-data.ts `rows` (1940–63).
const P1940: Record<number, [string, string, string]> = {
  1940: ['#17232a', '#eee194', 'yellow on black'], 1941: ['#f5f3e9', '#1c2a54', 'dark blue on white'], 1942: ['#1c2d48', '#f0eee2', 'white on dark blue'],
  1943: ['#eee9d6', '#202222', 'black on cream'], 1944: ['#1c2226', '#eee6d4', 'cream on black'], 1945: ['#f4eee6', '#b82c42', 'red on white'],
  1946: ['#bd2d45', '#f7efdf', 'white on red'], 1947: ['#f0efe2', '#287354', 'green on white'], 1948: ['#28502e', '#f1e9c6', 'white on green'],
  1949: ['#e9bd3b', '#202321', 'black on yellow'], 1952: ['#d8d7ce', '#242525', 'black on aluminum'],
  1955: ['#e4b647', '#222221', 'black on yellow'], 1956: ['#202629', '#e5c56c', 'yellow on black'], 1957: ['#edece3', '#203650', 'dark blue on white'],
  1959: ['#481f23', '#73b9aa', 'turquoise on maroon'], 1960: ['#74b5ae', '#693640', 'maroon on turquoise'], 1961: ['#d2a39f', '#492326', 'maroon on pink'],
  1962: ['#54282e', '#dfb2ae', 'pink on maroon'], 1963: ['#327e9e', '#eeeede', 'white on light blue'],
};
// bc-later.ts `annual()` colours (1964–69).
const P1964: Record<number, [string, string, string]> = {
  1964: ['#f2f1e9', '#20538e', 'blue on white'], 1965: ['#245993', '#f1f0e7', 'white on blue'], 1966: ['#f2f1e9', '#20538e', 'blue on white'],
  1967: ['#f2f1e9', '#bb2737', 'red on white'], 1968: ['#f2f1e9', '#20538e', 'blue on white'], 1969: ['#245993', '#f1f0e7', 'white on blue'],
};
const years = (table: Record<number, [string, string, string]>, list: readonly number[]) => list.map((y) => pal(y, ...table[y]));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ── Families and eras ────────────────────────────────────────────────────────
export const BC_OFFICIAL_FAMILIES: PlateFamily[] = [
  { id: 'ham-radio', label: 'Amateur radio', summary: 'Call-sign plates for licensed operators from 1963: VE7 (and VA7 from 1999) plus two or three letters, on the passenger base of the day.' },
  { id: 'official', label: 'Government & official', summary: 'Class prefixes on passenger bases (PW, doctors, government E, National Defence N), the red-bordered National Parks plates, federal CANADA plates, early Victoria and foreign-touring issues, and the Lieutenant Governor’s plates.' },
  { id: 'events', label: 'Events & ceremonial', summary: 'Royal tours and visits, Expo 86 and the 1997 APEC summit.' },
];
export const BC_OFFICIAL_ERAS: PlateEra[] = [
  { id: 'ham-annual-1963', family: 'ham-radio', label: 'Annual steel plates', period: [1963, 1969], summary: 'A new plate each year, following the passenger colours.' },
  { id: 'ham-decal-1970', family: 'ham-radio', label: 'Decal bases', period: [1970, 1986], summary: 'The 1970, 1973 and 1979 bases renewed with passenger decals.' },
  { id: 'ham-flag-1986', family: 'ham-radio', label: 'Flag base', period: [1986, 2026], summary: 'Reflective flag base with the flag moved to the corner.' },
  { id: 'official-early', family: 'official', label: 'Early class plates', period: [1913, 1939], summary: 'Victoria hired vehicles, foreign touring, doctors and the red-bordered Golden plates.' },
  { id: 'official-prefix-1938', family: 'official', label: 'Class prefixes', period: [1938, 1969], summary: 'PW, PN, E and N prefixes on the passenger base of each year.' },
  { id: 'official-federal', family: 'official', label: 'Federal & vice-regal', period: [1970, 2026], summary: 'Federal CANADA plates and the Lieutenant Governor’s arms and crest.' },
  { id: 'events-royal', family: 'events', label: 'Royal tours', period: [1951, 2016], summary: 'Plates made for royal tours and visits.' },
  { id: 'events-expo-1985', family: 'events', label: 'Expo 86', period: [1985, 1986], summary: 'Presentation, promotional and souvenir plates for Expo 86.' },
  { id: 'events-apec-1997', family: 'events', label: 'APEC 1997', period: [1997, 1997], summary: 'Motorcade plates for the Vancouver APEC summit.' },
];

interface Spec {
  id: string; label: string; family: 'ham-radio' | 'official' | 'events'; era: string; /** Left out when neither the plate nor its source gives a date. */ period?: [number, number];
  recipe: KitRecipe; grammar: SerialGrammar; description: string; status?: PlateStatus;
  references?: readonly {title: string; url: string}[];
  palettes?: KitPalette[]; dies?: { id: string; label?: string }[]; decals?: [number, number];
}

// ── Amateur radio ────────────────────────────────────────────────────────────
const VE7 = [{ pattern: 'VE7AA' }, { pattern: 'VE7AAA' }];
const VA7 = [{ pattern: 'V\\A7AA' }, { pattern: 'V\\A7AAA' }];
const call = (blocks: { pattern: string }[], hint: string): SerialGrammar => ({ blocks, hint });
const dashCall = (sep: string) => call([{ pattern: `VE7${sep}AA` }, { pattern: `VE7${sep}AAA` }], `VE7${sep === ' ' ? ' ' : '-'}AA or VE7${sep === ' ' ? ' ' : '-'}AAA`);
const HAM_BASE = 'Ham plates were made at the same time and on the same base as the passenger issue.';

const hamSpecs: Spec[] = [
  { id: 'ham-radio-1963', label: '1963 · first issue', family: 'ham-radio', era: 'ham-annual-1963', period: [1963, 1963],
    recipe: withSerial(base1955('ham-1963', 'Ham radio 1963', SRC.ham, 302, 'bc-legend-1955', false, { kind: 'none' }, { ink: '#e8eef2', background: '#0a76bc' }), { profiles: onPitch('bc-oakalla-1955', 62) }),
    palettes: one(1963, '#0a76bc', '#e8eef2', 'white on blue'), grammar: call(VE7, 'VE7 + two or three letters'),
    description: `First amateur-radio plates: white on blue steel, 302 × 150 mm, Oakalla Prison. The call sign (VE7 + the operator’s two or three letters) fills the plate above BRITISH COLUMBIA and 63. ${HAM_BASE}` },
  { id: 'ham-radio-1964', label: '1964 · BEAUTIFUL', family: 'ham-radio', era: 'ham-annual-1963', period: [1964, 1964],
    recipe: beautiful('ham-1964', 'Ham radio 1964', SRC.ham, 302, 'bottom', { kind: 'none' }, [153, 198]), palettes: one(1964, '#e1e8ea', '#1d7fc2', 'blue on white'),
    grammar: call(VE7, 'VE7 + two or three letters'), description: 'The BEAUTIFUL slogan arrives: blue on white, with BRITISH COLUMBIA and 64 along the bottom. 302 × 150 mm steel.' },
  { id: 'ham-radio-1965', label: '1965–67 · year top right', family: 'ham-radio', era: 'ham-annual-1963', period: [1965, 1967],
    recipe: beautiful('ham-1965', 'Ham radio 1965–67', SRC.ham, 302, 'top', { kind: 'none' }),
    palettes: [pal(1965, '#116dbb', '#e4e9f0', 'white on blue'), pal(1966, '#e1e7ee', '#2880c0', 'blue on white'), pal(1967, '#eaede8', '#e11a17', 'Centennial red on white')],
    grammar: call(VE7, 'VE7 + two or three letters'), description: 'Year moved to the top right and BRITISH / COLUMBIA split round the lower bolt slots. 1967 used the Centennial red-and-white scheme. A 1965 “BE7BIN” error plate is known but not reproduced.' },
  { id: 'ham-radio-1968', label: '1968 · VE7-AA', family: 'ham-radio', era: 'ham-annual-1963', period: [1968, 1968],
    recipe: beautiful('ham-1968', 'Ham radio 1968', SRC.ham, 302, 'split', { kind: 'dot' }), palettes: one(1968, '#f3eee3', '#1c5a9e', 'blue on white'),
    grammar: dashCall('-'), description: '19 and 68 in the top corners; the only annual ham plate of the decade with a dash (a raised dot) after VE7.' },
  { id: 'ham-radio-1969', label: '1969 · VE7 AA', family: 'ham-radio', era: 'ham-annual-1963', period: [1969, 1969],
    recipe: withSerial(beautiful('ham-1969', 'Ham radio 1969', SRC.ham, 302, 'split', { kind: 'none' }), { x: 158, displayText: (s) => s === 'VE7 LL' ? 'VE7LL' : s }), palettes: one(1969, '#0459c9', '#e5edf3', 'white on blue'),
    grammar: dashCall(' '), description: 'White on blue with 19 and 69 in the top corners; a gap replaces the dash and two-letter calls generally sit left of centre (VE7LL, the plate pictured, is a centred exception stamped without the gap, and is drawn that way). The gap is stored as a space.' },
  { id: 'ham-radio-1970', label: '1970–72 base', family: 'ham-radio', era: 'ham-decal-1970', period: [1970, 1972],
    recipe: decalBase('ham-1970', 'Ham radio 1970 base', SRC.ham, 302, '1970', { kind: 'dot' }, { bg: '#fbfefa', ink: '#3050a3' }),
    grammar: dashCall('-'), decals: [1970, 1972],
    description: 'Blue on white steel base renewed with the 1970–72 passenger decals in the small box between BRITISH and COLUMBIA; the last base with a dash after VE7.' },
  { id: 'ham-radio-1973', label: '1973 base · Oakalla', family: 'ham-radio', era: 'ham-decal-1970', period: [1973, 1978],
    recipe: decalBase('ham-1973', 'Ham radio 1973 base', SRC.ham, 302, '1973', { kind: 'none' }, { bg: '#f7f5eb', ink: '#2a5ea1' }),
    grammar: call(VE7, 'VE7 + two or three letters'), decals: [1974, 1978],
    description: 'Oakalla steel base, 302 × 150 mm, with the decal box at the top right (1974–78 passenger decals). No dash in the call sign.' },
  { id: 'ham-radio-1977-acme', label: '1973 base · ACME dies', family: 'ham-radio', era: 'ham-decal-1970', period: [1977, 1978],
    recipe: decalBase('ham-1977-acme', 'Ham radio 1973 base (ACME)', SRC.ham, 302, 'acme', { kind: 'none' }, { bg: '#f9faeb', ink: '#384aa0' }),
    grammar: call(VE7, 'VE7 + two or three letters'), decals: [1977, 1978],
    description: 'Aluminium plates made by ACME Signalisation with the narrower “Quebec” dies; a thin line rim that also outlines the top-right decal box.' },
  { id: 'ham-radio-1979', label: '1979 blue base', family: 'ham-radio', era: 'ham-decal-1970', period: [1979, 1986],
    recipe: decalBase('ham-1979', 'Ham radio 1979 base', SRC.ham, 300, '1979', { kind: 'none' }, { bg: '#175ac1', ink: '#e8ecf4' }),
    grammar: call(VE7, 'VE7 + two or three letters'), decals: [1981, 1986], dies: [{ id: 'bc-acme-1979' }, { id: 'bc-hisigns-1982' }],
    description: 'White on blue aluminium, 300 × 150 mm (ACME Signalisation), with the wide decal box between BRITISH and COLUMBIA for the 1981–86 passenger decals.' },
  { id: 'ham-radio-1986-flag', label: 'Flag base · Astrographic', family: 'ham-radio', era: 'ham-flag-1986', period: [1986, 2002],
    recipe: flagBase('ham-1986', 'Ham radio flag base (Astrographic)', SRC.ham, 'bc-astro-3', 'single', { background: '#e9ecf0', ink: '#2e5089' }),
    grammar: call([...VE7, ...VA7], 'VE7 or VA7 (from 1999) + two or three letters'), decals: [1986, 2002],
    dies: [{ id: 'bc-astro-3' }, { id: 'bc-astro-4' }, { id: 'bc-astro-1' }, { id: 'bc-astro-2' }],
    description: 'Flag-graphic base by Astrographic: the slogan above, the small flag in the bottom-left corner and the passenger decal well at the bottom. Out-of-province call signs (VE1, VE3) and a VEBGM error plate exist but are not in the grammar.' },
  { id: 'ham-radio-2002-flag', label: 'Flag base · Waldale', family: 'ham-radio', era: 'ham-flag-1986', period: [2002, 2014],
    recipe: flagBase('ham-2002', 'Ham radio flag base (Waldale)', SRC.ham, 'bc-astro-3', 'single', { ink: '#2241b5' }),
    grammar: call([...VE7, ...VA7], 'VE7 or VA7 + two or three letters'), decals: [2002, 2014],
    description: 'The same design made by Waldale from 2002, one decal well. The photographed call sign matches the squarer Astrographic non-passenger figures better than Waldale’s own passenger dies, so those are drawn.' },
  { id: 'ham-radio-2014-flag', label: 'Flag base · two wells', family: 'ham-radio', era: 'ham-flag-1986', period: [2014, 2026],
    recipe: flagBase('ham-2014', 'Ham radio flag base (dual wells)', SRC.ham, 'bc-waldale', 'dual', { ink: '#2241b5' }),
    grammar: call([...VE7, ...VA7], 'VE7 or VA7 + two or three letters'), decals: [2014, 2023],
    description: 'Waldale base with the dual decal well (day sticker and month/year decal), in use by October 2014 and possibly sooner.' },
  { id: 'ham-radio-booster', label: 'Pre-1963 call-sign booster', family: 'ham-radio', era: 'ham-annual-1963', period: [1955, 1962], status: 'uncertain',
    recipe: recipe('ham-booster', 'Private call-sign booster', { w: 203, h: 64 }, SRC.ham, {
      radius: 4, background: '#c02c2e', ink: '#ca9a83', holes: 'round', holeAt: { x: [0.15, 0.87], y: [0.14, 0.86] }, rim: { inset: 3, width: 2 },
      legends: [], serial: { x: 100.2, baseline: 48, cap: 33.2, maxWidth: 160, die: 'bc-call-sign-booster', separator: { kind: 'none' } } }),
    grammar: call(VE7, 'VE7 + two or three letters'),
    description: 'Before 1963 some operators ordered their own 8 × 2.5 in boosters for above the passenger plate. The one example shown (VE7ANQ, brass letters on red) is only “thought to be” such a plate; its start year is unknown.' },
];

// ── Government & official ────────────────────────────────────────────────────
const d19 = (n: number) => `19-${String(n).padStart(3, '0')}`;
const parksRanges: Array<[number, number]> = [[31501, 31725], [36976, 37200], [35401, 35850], [30026, 30525], [27801, 28200], [29251, 29625], [29576, 29950]];
const RED_RIM = { inset: 2.5, width: 3.2, color: '#c8282a' };
const size1924: Size = { w: 340, h: 148 };

const COMOX: KitText[] = [{ text: 'RCAF', x: 85, baseline: 39, cap: 22, maxWidth: 78, die: 'bc-legend-1964', role: 'service' },
  { text: 'COMOX', x: 205.5, baseline: 39, cap: 22, maxWidth: 91, die: 'bc-legend-1964', role: 'base' }];
const COMOX_SERIAL: KitSerial = { x: 147.5, baseline: 138, cap: 78, maxWidth: 240, die: 'bc-oakalla-1955', profiles: atWidth('bc-oakalla-1955', 69, 58) };

// Base plates of the armed forces. BCpl8s: "generally issued to military members stationed at the bases", many known only as makers' samples.
const BASE_PLATE = { family: 'official', era: 'official-prefix-1938', status: 'uncertain' } as const;
const UNDATED = `${NOTE} Date unknown; size follows the photograph's proportions, as the plate's real size is not stated.`;
const slotHoles = (xs: number[], ys: number[], width: number, height: number) => ys.flatMap((cy) => xs.map((cx) => ({ cx, cy, width, height, rx: height / 2 })));
const roundHoles = (xs: number[], ys: number[], r: number) => ys.flatMap((cy) => xs.map((cx) => ({ cx, cy, r })));
/** R.C.A.F. over SEA ISLAND, at the places of either Sea Island layout. */
const seaIsland = (x1: number, y1: number, x2: number, y2: number): KitText[] => [
  { text: 'R.C.A.F.', x: x1, baseline: y1, cap: 26.5, maxWidth: 155, die: 'bc-base-wide-legend', role: 'service', spread: true },
  { text: 'SEA ISLAND', x: x2, baseline: y2, cap: 20, maxWidth: 187, die: 'bc-base-legend', role: 'base', spread: true }];

const officialSpecs: Spec[] = [
  { id: 'official-victoria-1913', label: 'Victoria 1913 · hired vehicle', family: 'official', era: 'official-early', period: [1913, 1914],
    recipe: recipe('official-victoria-1913', 'Victoria 1913 hired vehicle', { w: 203, h: 127 }, SRC.victoria, {
      embossed: false, rim: null, radius: 4, background: '#ebeff6', ink: '#1a1a1a', holes: 'slots', holeAt: { x: [0.34, 0.66], y: [0.09] },
      shapes: [
        { kind: 'line', x1: 203 * 0.17, y1: 0, x2: 203 * 0.17, y2: 127, strokeWidth: 1.4 }, { kind: 'line', x1: 203 * 0.83, y1: 0, x2: 203 * 0.83, y2: 127, strokeWidth: 1.4 },
        ...[[0.04, 0.06], [0.96, 0.06], [0.04, 0.94], [0.96, 0.94]].map(([x, y]) => ({ kind: 'circle' as const, cx: 203 * x, cy: 127 * y, r: 2.6, fill: '#3b3222', stroke: '#9a8a60', strokeWidth: 0.8 })),
      ],
      art: [{ art: 'official-victoria-seal', x: 85, y: 1, width: 32, height: 32, color: '#1a1a1a' }],
      legends: [...column(['L', 'I', 'C.', 'V', 'E', 'H.'], 203 * 0.085, 25, 19.2, 14, 'municipal-stamp-box-heavy', 'lic-veh'),
        ...column([...'VICTORIA'], 203 * 0.915, 20, 14.4, 11, 'municipal-stamp-box-heavy', 'victoria')],
      serial: { x: 101, baseline: 121.5, cap: 80, maxWidth: 118, die: 'bc-porcelain-victoria-1913', kerning: { 16: 2, 68: -2 } } }),
    grammar: numericGrammar([[1, 500]], false),
    description: 'City of Victoria licence for hired vehicles: 8 × 5 in white porcelain with 3 in black numerals, LIC. VEH. and VICTORIA stacked either side between rules, and the city seal above the number. 500 received in February 1913, possibly used again in 1914. No. 6 was briefly Guinness’s “oldest licence plate” (2010–11).' },
  { id: 'official-foreign-1924', label: '1924 · foreign touring F', family: 'official', era: 'official-early', period: [1924, 1924],
    recipe: base1924('official-foreign-1924', '1924 foreign touring', { w: 343, h: 149 }, SRC.foreign, 'bc-tacey-1924', '-{yy}', {},
      { x: 343 * 0.39, separator: { kind: 'dot' }, kerning: { '·1': 24, '·2': 24 } }),
    palettes: one(1924, '#ebe6d6', '#1f1a14', 'black on white'), grammar: listed('F-101 … F-200', [101, 200, (n) => `F-${n}`]),
    description: 'Visitors’ plates on the 1924 base: black numerals and F on white, made by J.R. Tacey & Son as F-101 to F-200. From 1925 foreign tourists received permits only.' },
  { id: 'official-doctor-1930', label: '1930 · doctor 19-000', family: 'official', era: 'official-early', period: [1930, 1930],
    recipe: base1924('official-doctor-1930', '1930 doctor', { w: 338, h: 148 }, SRC.md, 'bc-straight-1928', '-{yy}', {}, DATE_1930),
    palettes: years(P1924, [1930]), grammar: listed('19-000 … 19-999', [0, 999, d19]),
    description: 'From 1930 doctors were identified by numbers in the 19-000 block on the regular passenger plate: yellow on maroon with a -30 date.' },
  { id: 'official-doctor-1931', label: '1931–35 · doctor 19-000', family: 'official', era: 'official-early', period: [1931, 1935],
    recipe: doctor1931(),
    palettes: years(P1924, range(1931, 1935)), grammar: listed('19-000 … 19-999', [0, 999, d19]),
    dies: [{ id: 'bc-tacey-1924', label: 'Slanted dies (1931–32)' }, { id: 'bc-straight-1928', label: 'Straight dies (1933–35)' }],
    description: 'The 19-000 doctors’ block on each year’s passenger plate (1934: white on dark blue). The date and province name follow the year. The number starts in the slanted dies of 1931–32, as on the photographed 19-067; choose the straight dies for 1933–35.' },
  { id: 'official-doctor-1936', label: '1936–37 · doctor 19-000', family: 'official', era: 'official-early', period: [1936, 1937],
    recipe: base1936('official-doctor-1936', '1936–37 doctor', { w: 292, h: 142 }, SRC.md, { kind: 'dash' }), palettes: years(P1924, [1936, 1937]),
    grammar: listed('19-000 … 19-999', [0, 999, d19]), description: 'The 19-000 block on the smaller 1936–37 passenger plates with the stacked year; no doctor specimen from these two years is pictured.' },
  { id: 'official-doctor-pn-1938', label: '1938–39 · doctor PN', family: 'official', era: 'official-prefix-1938', period: [1938, 1939],
    recipe: base1936('official-pn-1938', '1938–39 doctor PN', { w: 286, h: 136 }, SRC.md, { kind: 'dot' }), palettes: years(P1924, [1938, 1939]),
    grammar: listed('PN-1 … PN-575 (short numbers sometimes without the dash)', [1, 575, (n) => `PN-${n}`], [1, 575, (n) => `PN${n}`]),
    description: 'From 1938 doctors’ plates took a PN prefix on the passenger base (PN-175 in 1939).' },
  { id: 'official-doctor-pn-1940', label: '1940–43 · doctor PN', family: 'official', era: 'official-prefix-1938', period: [1940, 1943],
    recipe: base1940('official-pn-1940', '1940–43 doctor PN', SRC.md, { kind: 'dot' }), palettes: years(P1940, range(1940, 1943)),
    grammar: listed('PN-1 … PN-575', [1, 575, (n) => `PN-${n}`], [1, 575, (n) => `PN${n}`]),
    description: 'PN1–PN575 (1940), PN1–PN550 (1941–43) on the stacked-year base; discontinued in April 1944 at the doctors’ request after “dope holdups”.' },
  { id: 'official-pw-1938', label: '1938–39 · Public Works PW', family: 'official', era: 'official-prefix-1938', period: [1938, 1939],
    recipe: base1936('official-pw-1938', '1938–39 Public Works', { w: 286, h: 136 }, SRC.pw, { kind: 'dash' }), palettes: years(P1924, [1938, 1939]),
    grammar: listed('PW1 … PW999 (short numbers may carry a dash)', [1, 999, (n) => `PW${n}`], [1, 99, (n) => `PW-${n}`]),
    description: 'Public Works Department vehicles carried a PW prefix on the passenger plate from 1938 (PW389 in 1938).' },
  { id: 'official-pw-1940', label: '1940–48 · Public Works PW', family: 'official', era: 'official-prefix-1938', period: [1940, 1948],
    recipe: base1940('official-pw-1940', '1940–48 Public Works', SRC.pw, { kind: 'dash' }, 290, 137, { kerning: { 'W-': 7, ...Object.fromEntries([...'123456789'].map((d) => ['-' + d, 7])) } }), palettes: years(P1940, range(1940, 1948)),
    grammar: listed('PW1 … PW999 (short numbers may carry a dash)', [1, 999, (n) => `PW${n}`], [1, 99, (n) => `PW-${n}`]),
    description: 'PW1–PW900 (1940–41), –PW850 (1942–43), –PW800 (1944–47), –PW999 (1948); the 1948 plate is thought to be the last. PW-12 (1940) shows the dash.' },
  { id: 'official-government-1948', label: '1948 · government E', family: 'official', era: 'official-prefix-1938', period: [1948, 1948],
    recipe: base1940('official-gov-1948', '1948 provincial government', SRC.gov, {kind: 'dot'}, 287, 137, {maxWidth: 266, kerning: {'E·': 1, ...BLANK_AFTER_DOT}}), palettes: one(1948, '#eaedef', '#953235', 'red on white'),
    grammar: listed('E-1 … E-999', [1, 999, (n) => `E-${n}`]),
    description: 'In 1948 all provincial government vehicles got special red-on-white plates with an E prefix and a raised dot, on the 287 × 137 mm base. Discontinued after one year; issue numbers unknown.' },
  { id: 'official-defence-1941', label: '1941–48 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1941, 1948],
    recipe: base1940('official-nd-1941', '1941–48 National Defence', SRC.nd, { kind: 'dot' }), palettes: years(P1940, range(1941, 1948)),
    grammar: { ...listed('N-1 … N-999, N1-000 … N2-999; also the unexplained ND-99A oddities', [1, 999, (n) => `N-${n}`], [1000, 2999, (n) => `N${thousands(n)}`]),
      blocks: [{ pattern: 'ND-[1-9]9A' }] },
    description: 'Military vehicles got N-prefix plates for a nominal fee from 1941 (single plates during the war). 1942 was recorded as N1–N600, yet N1-916 exists; ND-75A (1941) and ND-76J (1942) are unexplained. Colours follow each year’s passenger plate.' },
  { id: 'official-defence-motorcycle', label: '1942–45 · N motorcycle', family: 'official', era: 'official-prefix-1938', period: [1942, 1945],
    recipe: recipe('official-nd-mc', 'National Defence motorcycle', { w: 203, h: 100 }, SRC.nd, {
      radius: 5, holes: 'round', holeGeometry: [[33, 10], [100, 10], [166, 10], [100, 89]].map(([cx, cy]) => ({ cx, cy, r: 3 })), rim: { inset: 3, width: 1.4 }, note: `${NOTE} Size is estimated from photo proportions.`,
      legends: [
        { text: 'BC', x: 35.5, baseline: 58.5, cap: 46, maxWidth: 49, die: 'bc-early-1940', role: 'province' },
        { text: '{yyyy}', x: 36, baseline: 86.5, cap: 21, maxWidth: 47, die: 'bc-early-1940', role: 'year' },
      ],
      serial: { x: 128, baseline: 81.5, cap: 58, maxWidth: 124, die: 'bc-early-1940', profiles: atWidth('bc-early-1940', 44, 34) } }),
    palettes: [pal(1944, '#1c1c1e', '#e8e1c8', 'cream on black'), pal(1945, '#c9cccb', '#6a1f2a', 'maroon on white')],
    grammar: listed('N 1 … N 999, N1000 …', [1, 999, (n) => `N ${n}`], [1000, 1999, (n) => `N${n}`]),
    description: 'National Defence motorcycle plates: BC over the year at left and the N number beside it. 1942 ran N1–N250; N1087 (1944) and N 438 (1945) are pictured. Size not stated — estimated from photos.' },
  { id: 'official-defence-1949', label: '1949 & 1954 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1949, 1954],
    recipe: base1940('official-nd-1949', '1949–54 National Defence', SRC.nd, { kind: 'dot' }, 287, 137, { maxWidth: 266, kerning: BLANK_AFTER_DOT }),
    palettes: [...years(P1940, [1949]), pal(1954, '#1f1d20', '#c2913e', 'yellow on black')],
    grammar: listed('N-1 … N-999, N1000 …', [1, 999, (n) => `N-${n}`], [1000, 1999, (n) => `N${n}`]),
    description: 'Stacked-year N plates (N-999 in 1949; N-840 and N1371 in 1954, when passengers still renewed the 1952 base but N plates got a new plate). 1950, 1951 and 1953 N plates are not pictured and not offered.' },
  { id: 'official-defence-1952', label: '1952 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1952, 1952],
    recipe: recipe('official-nd-1952', '1952 National Defence (totem base)', { w: 350, h: 140 }, SRC.nd, {
      radius: 9, holes: 'round', holeAt: { x: [0.27, 0.693], y: [13 / 140, 125 / 140] }, rim: { inset: 2.8, width: 3.2 }, note: BASE_NOTE,
      art: [{ art: 'official-totem', x: 269, y: 53, width: 69.4, height: 67.6 }],
      legends: [{ text: 'BRITISH COLUMBIA', x: 137, baseline: 121, cap: 21, maxWidth: 243, die: 'bc-legend-1940', role: 'province', spread: true },
        { text: '{yy}', x: 302.6, baseline: 55, cap: 34, maxWidth: 55, die: 'bc-year-1952', role: 'year', spread: true }],
      // The empty block after the dot, as on the 1948 E and 1949 N plates.
      serial: { x: 112, baseline: 91, cap: 69, maxWidth: 212, die: 'bc-early-1940', separator: { kind: 'dot' }, kerning: BLANK_AFTER_DOT } }),
    palettes: years(P1940, [1952]), grammar: listed('N-1 … N-999', [1, 999, (n) => `N-${n}`]),
    description: 'N-24 on the 1952 aluminium totem base (geometry from the passenger totem base, scene.ts), 52 and the totem emblem at the right.' },
  { id: 'official-defence-1955', label: '1955–63 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1955, 1963],
    recipe: base1955('official-nd-1955', '1955–63 National Defence', SRC.nd, 300, 'bc-legend-1955', true, { kind: 'dot' }),
    palettes: years(P1940, [1955, 1956, 1957, 1959, 1960, 1961, 1962, 1963]),
    grammar: listed('N-1 … N-999 or N1 … N999', [1, 999, (n) => `N-${n}`], [1, 999, (n) => `N${n}`]),
    description: 'N plates on the 300 × 150 mm annual base (N-345 in 1957, N29 in 1961). The small mark before the year is a hole on 1955–57 and a raised dot later; one dot is drawn. Issue ranges are unknown; the 1958 centenary layout is not offered.' },
  { id: 'official-defence-1964', label: '1964 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1964, 1964],
    recipe: beautiful('official-nd-1964', '1964 National Defence', SRC.nd, 300, 'bottom', { kind: 'dot' }), palettes: years(P1964, [1964]),
    grammar: listed('N1 … N2-400', [1, 999, (n) => `N${n}`], [1000, 2400, (n) => `N${thousands(n)}`]), description: 'N58 on the 1964 BEAUTIFUL base; 1964–66 ran N1 to N2-400.' },
  { id: 'official-defence-1965', label: '1965–67 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1965, 1967],
    recipe: beautiful('official-nd-1965', '1965–67 National Defence', SRC.nd, 302, 'top', { kind: 'dot' }), palettes: years(P1964, [1965, 1966, 1967]),
    grammar: listed('N1 … N2-400', [1, 999, (n) => `N${n}`], [1000, 2400, (n) => `N${thousands(n)}`]), description: 'Year top right (N111 on the 1967 Centennial red on white). 1967–69 ran N1 to N2-200.' },
  { id: 'official-defence-1968', label: '1968–69 · National Defence N', family: 'official', era: 'official-prefix-1938', period: [1968, 1969],
    recipe: beautiful('official-nd-1968', '1968–69 National Defence', SRC.nd, 302, 'split', { kind: 'dot' }), palettes: years(P1964, [1968, 1969]),
    grammar: listed('N1 … N2-200', [1, 999, (n) => `N${n}`], [1000, 2200, (n) => `N${thousands(n)}`]), description: '19 and the year in the top corners (N1-325 in 1969); provincial N plates ended in 1969.' },
  { id: 'official-defence-canada', label: '1970– · federal CANADA', family: 'official', era: 'official-federal', period: [1970, 2026],
    recipe: federalCanadaLayout({id:'official-canada',label:'Federal CANADA plate',source:SRC.nd,
      note:`${NOTE} Dimensions are not stated; the standard 300 × 150 mm is assumed. Shared national CANADA shell with the APEC military variants.`}),
    grammar: { blocks: [{ pattern: '99 999' }], hint: '99 999' },
    description: 'From 1970 the federal government used one standard plate for its vehicles across Canada: black number in a raised panel, CANADA between red maple leaves. Replaced the provincial N plates.' },
  { id: 'official-defence-pcmr', label: 'P.C.M.R. · militia rangers', family: 'official', era: 'official-prefix-1938', period: [1942, 1945], status: 'uncertain',
    recipe: recipe('official-pcmr', 'Pacific Coast Militia Rangers', { w: 300, h: 150 }, SRC.nd, {
      embossed: false, radius: 3, background: '#f6efd1', ink: '#23242b', holes: 'none', rim: { inset: 9, width: 2.6 }, note: `${NOTE} Size unknown; smooth reconstruction of the painted Company 71 specimen. Other companies used different designs.`,
      legends: column(['C', 'O', '7', '1'], 267, 42, 30, 24, 'bc-pcmr-71-company', 'company'),
      serial: { x: 132, baseline: 111.5, cap: 76, maxWidth: 232, die: 'bc-pcmr-71', separator: { kind: 'none' }, kerning: {'P.': -7, '.C': 22, 'C.': -7, '.M': 7, 'M.': -5, '.R': 9, 'R.': -5} } }),
    grammar: { blocks: [{ pattern: 'P.C.M.R.' }], hint: 'P.C.M.R.' },
    description: 'Painted plates of the wartime Pacific Coast Militia Rangers; this is company 71 (Penticton). Their legal status is not recorded and designs vary by company.' },
  { id: 'official-defence-esquimalt', label: 'Esquimalt Garrison · D.N.D.', family: 'official', era: 'official-prefix-1938', status: 'uncertain',
    recipe: recipe('official-esquimalt', 'Esquimalt Garrison base plate', { w: 300, h: 165 }, SRC.nd, {
      radius: 6, background: '#ae1f28', ink: '#e8d8b8', holes: 'round', holeAt: { x: [0.07, 0.93], y: [0.12, 0.89] }, rim: { inset: 4, width: 3 }, note: `${NOTE} Size and dates unknown.`,
      shapes: [{ kind: 'rect', x: 89, y: 57.5, width: 123, height: 54, rx: 3, strokeWidth: 1.6 }],
      legends: [{ text: 'ESQ. GARRISON', x: 152, baseline: 50, cap: 29, maxWidth: 232, die: 'bc-legend-1940', role: 'base', kerning: { AR: -14 } },
        { text: 'D.N.D.', x: 153, baseline: 144.5, cap: 24, maxWidth: 164, die: 'bc-legend-1940', role: 'dnd', spread: true }],
      serial: { x: 151.5, baseline: 109.5, cap: 47.5, maxWidth: 119, spacing: 12, die: 'bc-early-1940' } }),
    grammar: { blocks: [{ pattern: '999' }], hint: '999' },
    description: 'Base access plates are understood to have been issued to members stationed at the bases; many known examples are manufacturer samples. Cream on red, number in a raised panel.' },
  { id: 'official-defence-comox', label: 'RCAF Comox base plate', family: 'official', era: 'official-prefix-1938', period: [1956, 1957], status: 'uncertain',
    recipe: recipe('official-comox', 'RCAF Comox base plate', { w: 300, h: 165 }, SRC.nd, {
      radius: 6, background: '#17202e', ink: '#f0efe8', holes: 'round', holeAt: { x: [0.05, 0.95], y: [0.07, 0.93] }, rim: { inset: 4, width: 1.6 }, note: `${NOTE} Size unknown.`,
      legends: [...COMOX, ...comoxYear(23.5, 43, 33, 'year-left'), ...comoxYear(271.8, 44.5, 32.5, 'year-right')],
      layoutsByYear: { undated: { legends: COMOX, serial: { ...COMOX_SERIAL, x: 153, maxWidth: 178 } } },
      serial: COMOX_SERIAL }),
    palettes: [pal(1956, '#17202e', '#f0efe8', 'white on dark blue'), { id: 'undated', label: 'Undated · black on white', background: '#f0efe8', ink: '#151515' }],
    grammar: { blocks: [{ pattern: '999' }, { pattern: '[1-9]999' }], hint: '999 or 9999' },
    description: 'RCAF Comox station plates: No. 532 is white on dark blue with 1956 down both sides; No. 1059 is black on white without a year. Its own drawing, with slots and heavier figures, is “RCAF Comox base plate · no year”; the undated colours here keep older links working. Purpose and dates unconfirmed.' },
  // ── Station plates with no date on them: no period is given, and sizes follow the photographs' proportions. ──
  { id: 'official-defence-comox-undated', label: 'RCAF Comox base plate · no year', ...BASE_PLATE,
    recipe: recipe('official-comox-undated', 'RCAF Comox base plate, no year', { w: 300, h: 165 }, SRC.nd, {
      radius: 6, background: '#f0efe8', ink: '#151515', holeGeometry: slotHoles([24, 276], [14, 152], 24, 8), rim: { inset: 4.6, width: 1.8, radius: 6 }, note: UNDATED,
      legends: [{ text: 'RCAF', x: 85.5, baseline: 42.5, cap: 22.5, maxWidth: 80, die: 'bc-legend-1964', role: 'service', spread: true }, { text: 'COMOX', x: 206.5, baseline: 42.5, cap: 22.5, maxWidth: 91, die: 'bc-legend-1964', role: 'base', spread: true }],
      serial: { x: 149, baseline: 141, cap: 76.5, maxWidth: 240, die: 'bc-base-comox', kerning: { 10: -8 } } }),
    grammar: { blocks: [{ pattern: '999' }, { pattern: '[1-9]999' }], hint: '999 or 9999' },
    description: 'No. 1059: black on white, RCAF COMOX above the number and no year anywhere. The dated Comox plate (532, with 1956 down both sides) is a separate layout.' },
  { id: 'official-defence-jericho-beach', label: 'Jericho Beach · H.Q. B.C. Area', ...BASE_PLATE,
    recipe: recipe('official-jericho-beach', 'Jericho Beach base plate', { w: 300, h: 191 }, SRC.nd, {
      radius: 8, background: '#e3e6ea', ink: '#1a1b1e', holeGeometry: roundHoles([19, 282], [16.5, 173.5], 3.6), rim: { inset: 8, width: 5, radius: 5 }, note: UNDATED,
      legends: [{ text: 'JERICHO BEACH', x: 148, baseline: 55.5, cap: 35.5, maxWidth: 250, die: 'bc-base-tall-legend', role: 'base', spread: true },
        { text: 'H.Q. B.C. AREA', x: 150, baseline: 168, cap: 26, maxWidth: 240, die: 'bc-legend-1955', role: 'command', spread: true }],
      serial: { x: 151.5, baseline: 124.5, cap: 55.5, cell: 76, maxWidth: 160, die: 'bc-base-plate' } }),
    grammar: { blocks: [{ pattern: '999' }], hint: '999' },
    description: 'JERICHO BEACH over the number and H.Q. B.C. AREA below, black on silver-white. Only the 000 sample is pictured. BCpl8s gives no date.' },
  { id: 'official-defence-tofino', label: 'R.C.A.F. Tofino base plate', ...BASE_PLATE,
    recipe: recipe('official-tofino', 'R.C.A.F. Tofino base plate', { w: 300, h: 204 }, SRC.nd, {
      radius: 11, background: '#a11f2c', ink: '#ece1b9', holeGeometry: slotHoles([151], [183.5], 56, 11.5), rim: null, note: UNDATED,
      shapes: [{ kind: 'rect', x: 9, y: 10, width: 279, height: 142.5, rx: 7, strokeWidth: 5 }],
      legends: [{ text: 'R.C.A.F.-TOFINO', x: 149, baseline: 58, cap: 29, maxWidth: 250, die: 'bc-base-tofino-legend', role: 'base', kerning: { '.-': 14, '-T': 14 } }],
      serial: { x: 148, baseline: 140, cap: 70, maxWidth: 200, die: 'bc-base-plate' } }),
    grammar: { blocks: [{ pattern: '999' }], hint: '999' },
    description: 'Cream on red. The border and lettering fill the upper part; a plain flange with one long slot hangs below. Only the 000 sample is pictured, and BCpl8s gives no date.' },
  { id: 'official-defence-sea-island-1957', label: '1957 · R.C.A.F. Sea Island', ...BASE_PLATE, period: [1957, 1957],
    recipe: recipe('official-sea-island-1957', '1957 R.C.A.F. Sea Island base plate', { w: 300, h: 172 }, SRC.nd, {
      radius: 9, background: '#262220', ink: '#e6e9ec', holeGeometry: slotHoles([33, 266], [20, 151.5], 23, 9), rim: { inset: 10, width: 7, radius: 7 }, note: `${NOTE} Size follows the photograph's proportions; the plate's real size is not stated.`,
      legends: [...seaIsland(173.5, 53.5, 175, 82), ...column([...'1957'], 45.5, 50, 31.5, 21, 'bc-base-wide-legend', 'year')],
      serial: { x: 170.5, baseline: 145.5, cap: 55, cell: 72.5, maxWidth: 200, die: 'bc-base-plate', separator: { kind: 'dot' } } }),
    grammar: { blocks: [{ pattern: 'R-999' }], hint: 'R-999, shown with a raised dot' },
    description: 'White on black, dated 1957 down the left side: R.C.A.F. over SEA ISLAND over R·000. Only the sample is pictured.' },
  { id: 'official-defence-sea-island', label: 'R.C.A.F. Sea Island · no year', ...BASE_PLATE,
    recipe: recipe('official-sea-island', 'R.C.A.F. Sea Island base plate, no year', { w: 300, h: 175 }, SRC.nd, {
      radius: 9, background: '#f0ebd4', ink: '#1a2b46', holeGeometry: slotHoles([33, 268.5], [21.5, 153.5], 24, 9), rim: { inset: 11, width: 6.5, radius: 8 }, note: UNDATED,
      legends: seaIsland(151.5, 57.5, 151, 86.5),
      serial: { x: 147.3, baseline: 148.7, cap: 55, cell: 72.5, maxWidth: 200, die: 'bc-base-plate', separator: { kind: 'dot' } } }),
    palettes: [{ id: 'cream', label: 'Navy on cream (R·000)', background: '#f0ebd4', ink: '#1a2b46' },
      { id: 'turquoise', label: 'Black on turquoise (A·000)', background: '#208a9d', ink: '#121417' },
      { id: 'navy', label: 'Cream on navy (O·000)', background: '#1c1e34', ink: '#ecdab6' }],
    grammar: { blocks: [{ pattern: 'R-999' }, { pattern: '\\A-999' }, { pattern: 'O-999' }], hint: 'R-999, A-999 or O-999, shown with a raised dot' },
    description: 'The Sea Island layout without a year. Three samples are pictured, each letter in its own colours: R·000 navy on cream, A·000 black on turquoise and one cream on navy that reads as O·000 or 0·000. What the letters mean is not recorded.' },
  { id: 'official-defence-armstrong', label: 'RCAF Armstrong base plate', ...BASE_PLATE,
    recipe: recipe('official-armstrong', 'RCAF Armstrong base plate', { w: 300, h: 179 }, SRC.nd, {
      radius: 9, background: '#141a2c', ink: '#e7e5c8', holeGeometry: [{ cx: 150.5, cy: 13.5, r: 5.5 }, { cx: 149, cy: 164.5, r: 5.5 }], rim: { inset: 6, width: 5, radius: 8 }, note: UNDATED,
      legends: [{ text: 'RCAF ARMSTRONG', x: 148, baseline: 160.5, cap: 25, maxWidth: 253, die: 'bc-legend-1955', role: 'base', spread: true }],
      serial: { x: 147.5, baseline: 130, cap: 110, maxWidth: 230, die: 'bc-base-armstrong' } }),
    grammar: { blocks: [{ pattern: '999' }], hint: '999' },
    description: 'Cream on dark blue: one very large number over RCAF ARMSTRONG, with a bolt hole top and bottom centre. The plate reads 184 although BCpl8s names its picture 194. No date is given.' },
  { id: 'official-defence-baldy-hughes', label: 'R.C.A.F. Stn. Baldy Hughes', ...BASE_PLATE,
    recipe: recipe('official-baldy-hughes', 'R.C.A.F. Station Baldy Hughes base plate', { w: 300, h: 125 }, SRC.nd, {
      radius: 8, background: '#a51f22', ink: '#ece6da', holeGeometry: slotHoles([33, 266], [14.5, 111.5], 16, 9), rim: { inset: 5.5, width: 5, radius: 7 }, note: UNDATED,
      legends: [{ text: 'R.C.A.F.', x: 151, baseline: 37, cap: 23, maxWidth: 171, die: 'bc-base-station-legend', role: 'service', spread: true },
        { text: 'STN. BALDY HUGHES', x: 149.5, baseline: 63.5, cap: 20.5, maxWidth: 269, die: 'bc-base-legend', role: 'base', spread: true }],
      serial: { x: 151, baseline: 111.5, cap: 40.5, maxWidth: 180, die: 'bc-base-station' } }),
    grammar: { blocks: [{ pattern: '\\A-[1-9]9' }, { pattern: '\\A-[1-9]99' }], hint: 'A-99 or A-999' },
    description: 'A long, low plate in cream on red: R.C.A.F., STN. BALDY HUGHES, then A-109. No date is given.' },
  { id: 'official-defence-kamloops', label: 'R.C.A.F. Stn. Kamloops', ...BASE_PLATE,
    recipe: recipe('official-kamloops', 'R.C.A.F. Station Kamloops base plate', { w: 300, h: 125 }, SRC.nd, {
      radius: 8, background: '#5fa9bd', ink: '#35262d', holeGeometry: slotHoles([33, 268], [12.5, 110.5], 16.5, 10), rim: { inset: 5, width: 2.4, radius: 8 }, note: UNDATED,
      legends: [{ text: 'R.C.A.F.', x: 153, baseline: 32.5, cap: 21.5, maxWidth: 172, die: 'bc-base-station-legend', role: 'service', spread: true },
        { text: 'STN. KAMLOOPS', x: 149, baseline: 60.5, cap: 19.5, maxWidth: 263, die: 'bc-base-legend', role: 'base', spread: true }],
      serial: { x: 152, baseline: 110, cap: 40.5, maxWidth: 180, die: 'bc-base-station' } }),
    grammar: { blocks: [{ pattern: '\\A-[1-9]9' }, { pattern: '\\A-[1-9]99' }], hint: 'A-99 or A-999' },
    description: 'The same long layout as Baldy Hughes in dark brown on blue (A-93), with a thin border. No date is given.' },
  { id: 'official-parks-1927', label: '1927–35 · red-bordered (Golden)', family: 'official', era: 'official-early', period: [1927, 1935],
    recipe: base1924('official-parks-1927', '1927–35 red-bordered', size1924, SRC.parks, 'bc-straight-1928', '{yy}', { rim: RED_RIM }),
    palettes: years(P1924, [1927, 1928, 1931, 1932, 1933, 1934, 1935]), grammar: numericGrammar(parksRanges, true),
    dies: [{ id: 'bc-straight-1928', label: 'Straight dies (1928, 1932–35)' }, { id: 'bc-tacey-1924', label: 'Slanted dies (1927, 1931)' }],
    description: 'Passenger plates from the Golden office with the rim painted red, very likely so residents could enter Banff National Park freely. Blocks: 31,501–31,725 (1927), 36,976–37,200 (1928), 35,401–35,850 (1931), 30,026–30,525 (1932), 27,801–28,200 (1933), 29,251–29,625 (1934), 29,576–29,950 (1935). Choose the slanted dies for 1927 and 1931.' },
  { id: 'official-parks-1930', label: '1930 · red-bordered (Golden)', family: 'official', era: 'official-early', period: [1930, 1930],
    recipe: base1924('official-parks-1930', '1930 red-bordered', { w: 338, h: 148 }, SRC.parks, 'bc-straight-1928', '-{yy}', { rim: RED_RIM }, DATE_1930),
    palettes: years(P1924, [1930]), grammar: numericGrammar([[45751, 46075]], true),
    description: 'The 1930 Golden block 45,751–46,075, yellow on maroon with a -30 date and the red rim. No 1929 block is recorded.' },
  { id: 'official-parks-1936', label: '1936 · red-bordered CF', family: 'official', era: 'official-early', period: [1936, 1936],
    recipe: base1936('official-parks-1936', '1936 red-bordered', { w: 292, h: 142 }, SRC.parks, { kind: 'dot' }, { rim: RED_RIM }),
    palettes: years(P1924, [1936]), grammar: listed('CF-451 … CF-575', [451, 575, (n) => `CF-${n}`]),
    description: 'In 1936 the Golden plates were CF451–CF575 (CF-472 pictured), cream on green with the red rim and stacked year.' },
  { id: 'official-lt-governor-arms', label: 'Lieutenant Governor · coat of arms', family: 'official', era: 'official-federal', period: [1998, 2016],
    recipe: recipe('official-lg-arms', 'Lieutenant Governor coat of arms', { w: 300, h: 150 }, SRC.lg, {
      embossed: false, radius: 6, background: '#080a0d', ink: '#b08a3a', holes: 'round', holeAt: { x: [0.2, 0.8], y: [0.08] }, rim: null, note: `${NOTE} Size assumed 300 × 150 mm. A filled gold relief reconstruction replaces the fine-line tin-plate arms; its contour and metallic relief remain approximate. The late-1990s start is uncertain; source photos show the arms in 2003 and 2016.`,
      art: [{ art: 'official-lg-arms-solid', x: 84, y: 13, width: 132, height: 124 }], legends: [], serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'A solid die-struck British Columbia coat of arms on black. The source describes replacement by the crest in 2008 but also photographs the older arms in 2016, so both designs overlap in the catalogue. The start date is not known (possibly the late 1990s); the 1998 period anchor is approximate.' },
  { id: 'official-lt-governor-crest', label: 'Lieutenant Governor · crest', family: 'official', era: 'official-federal', period: [2008, 2026],
    recipe: recipe('official-lg-crest', 'Lieutenant Governor crest', { w: 300, h: 150 }, SRC.lg, {
      embossed: false, radius: 6, background: '#080a0d', ink: '#c5a34a', holes: 'round', holeAt: { x: [0.2, 0.8], y: [0.88] }, rim: null, note: `${NOTE} Size assumed 300 × 150 mm. The supplied crest vector retains its red, white and blue details with yellow changed to gold, inside a full-height blue plaque with a gold trim. Plaque placement and enamel colours are approximate source readings.`,
      art: [{ art: 'official-lg-crest-supplied', x: 75, y: 0, width: 150, height: 150 }], legends: [], serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'Since 2008: the Lieutenant Governor’s crest (the B.C. shield in a circlet of ten gold maple leaves under the crown, on royal blue) as a plaque on a black blank.' },
];

// ── Events & ceremonial ──────────────────────────────────────────────────────
const EXPO_BLUE = '#3d7fd0';
/** Photo-calibrated wordmark spacing; the shared Medium glyphs retain their native shapes. */
const EXPO_KERNING = {EX: -4, XP: -10.1, PO: -11.7, O8: 6.5, '86': -17.6};
const expoWordmark = (x: number, baseline: number, cap: number, maxWidth: number, color = EXPO_BLUE): KitText =>
  ({text: 'EXPO86', x, baseline, cap, maxWidth, color, die: 'bc-frankfurter-expo', role: 'expo-wordmark', kerning: EXPO_KERNING});
const sans = (text: string, x: number, baseline: number, size: number, color: string, width?: number, weight = 500): KitFontText =>
  ({ text, x, baseline, size, font: 'sans', color, weight, role: 'legend', ...(width ? { width } : {}) });
/** Left-aligned small print, with its photographed line widths in mm. */
const COURTESY: readonly (readonly [string, number])[] = [['Courtesy of Govt of British Columbia', 56], ['Ministry of Transportation and Highways', 62], ['Motor Vehicle Dept.', 27], ['Honourable A.V. Fraser, Minister', 49]];
function expoBooster(id: string, aamva: boolean): KitRecipe {
  const w = 180, h = 112;
  return recipe(id, `Expo 86 motorcycle-base booster${aamva ? ' (AAMVA)' : ''}`, { w, h }, SRC.expo, {
    embossed: false, radius: 6, background: '#e6e7e3', ink: '#1f3a8a', holes: 'slots', holeAt: { x: [0.16, 0.845], y: [0.05, 0.9] }, rim: { inset: 3, width: 1, color: '#c5cfda' },
    note: `${NOTE} Motorcycle-base size is not stated; estimated from photo proportions.`,
    art: [{ ...cornerFlag, x: 10.5, y: 78, width: 25.5, height: 19 },
      printed('flag-slogan-small', { x: 90.3, baseline: 22.3, width: 157, color: '#1f3a8a', role: 'slogan' }), printed('expo-coming', { x: 91, baseline: 76.2, color: '#111111', role: 'expo-slogan' })],
    shapes: [{ kind: 'rect', x: 46, y: 80, width: 91, height: 27, rx: 2, stroke: '#c9ccd2', strokeWidth: 0.8 }],
    fontLegends: [...COURTESY.map(([t, width], i) => sans(t, 60 + width / 2, 92.6 + i * 4.05, 4.2, '#222', width)),
      ...(aamva ? [sans('A.A.M.V.A.', 158, 87.5, 5.5, '#1f3a8a', 29), sans('Edmonton ’85', 158, 92.8, 5.5, '#1f3a8a', 30)] : [])],
    legends: [expoWordmark(92.5, 61.8, 29.2, 155)], serial: NO_NUMBER,
  });
}

/** The Games plates print the corner flag larger and higher than the ordinary flag base. */
const gamesFlag = { ...cornerFlag, x: 10, y: 107, width: 41, height: 28 };

const eventSpecs: Spec[] = [
  { id: 'events-royal-1951', label: '1951 Royal Tour', family: 'events', era: 'events-royal', period: [1951, 1951],
    recipe: recipe('events-royal-1951', '1951 Royal Tour', { w: 305, h: 165 }, SRC.royal, {
      embossed: false, radius: 5, background: '#800217', ink: '#c8b070', holes: 'round', holeAt: { x: [0.2, 0.8], y: [0.08, 0.92] }, rim: null,
      shapes: [{ kind: 'rect', x: 6, y: 6, width: 293, height: 153, rx: 3, stroke: '#c8b070', strokeWidth: 0.8 }],
      note: `${NOTE} The central arms use the exact user-supplied transparent PNG, scaled uniformly; placement remains approximate.`,
      artworkAccuracy: 'exact user-supplied raster image; approximate placement',
      art: [{ art: 'royal-canada-arms-supplied', x: 100, y: 10, width: 105, height: 145 }],
      fontLegends: [], legends: [
        {text: '19', x: 66.8, baseline: 95, cap: 33, die: 'bc-royal-1951', kerning: {'19': 29}, role: 'year-left'},
        {text: '51', x: 240.7, baseline: 95, cap: 33, die: 'bc-royal-1951', kerning: {'51': 33}, role: 'year-right'},
      ], serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'Princess Elizabeth’s 1951 tour plate: the Royal Arms of Canada in colour between a gold 19 and 51 on crimson, 12 × 6.5 in rather than the new 12 × 6 in standard. It was used across Canada, not only in B.C.' },
  { id: 'events-royal-1987', label: '1987 ROYAL 1–20', family: 'events', era: 'events-royal', period: [1987, 1987],
    recipe: flagBase('events-royal-1987', '1987 ROYAL (ham base)', SRC.royal, 'bc-royal-1987', 'single', {
      ink: '#d8342c', serial: {x: 153, baseline: 109.5, cap: 66.5, maxWidth: 268, die: 'bc-royal-1987', color: '#d8342c', separator: {kind: 'none'}},
      fontLegends: [], legends: [{text: 'Beautiful British Columbia', x: 153, baseline: 37, cap: 16.5, spacing: -4,
        die: 'bc-royal-screened-slogan', color: '#174db7', role: 'slogan'}],
      note: `${BASE_NOTE} One coherent lettering construction checked against ROYAL 1 and ROYAL 18; physical die identity and unobserved digit contours remain unconfirmed.`,
    }),
    grammar: { blocks: [{ pattern: 'ROY\\AL[1-9]' }, { pattern: 'ROY\\AL1[0-9]' }, { pattern: 'ROY\\AL20' }], hint: 'ROYAL1 … ROYAL20' },
    description: 'For the 1987 Commonwealth Heads of Government visit, twenty pairs ROYAL 1–ROYAL 20 were made on the Ham Radio blank, with red serials in the colour of the 1986 prorated plates. The decal box stays empty.' },
  { id: 'events-royal-1994', label: '1994 Commonwealth Games visit', family: 'events', era: 'events-royal', period: [1994, 1994],
    recipe: flagBase('events-royal-1994', '1994 Royal Visit (Commonwealth Games)', SRC.royal, 'bc-astro-4', 'none', {
      ink: '#1e4fb0', fontLegends: [],
      // R1 photograph: badge bounds ~151,100–349,298 on the 800×411 crop.
      // Register to the outer plate frame, retaining the supplied badge geometry.
      art: [gamesFlag, { art: 'official-royal-visit-1994', x: 54, y: 35.5, width: 74, height: 74, role: 'visit-badge' }],
      panels: [{ x: 93.5, y: 113.5, width: 110, height: 26.5, radius: 0, rim: false, background: '#1e4fb0', ink: '#ffffff', role: 'games-city-decal',
        texts: [{ text: 'VICTORIA B.C.', x: 55, baseline: 20, cap: 14, maxWidth: 94, die: 'bc-commonwealth-helvetica-compressed', role: 'city', screened: true }] }],
      legends: [{ text: 'XV COMMONWEALTH GAMES', x: 149.5, baseline: 34, cap: 11.5, maxWidth: 230, die: 'bc-commonwealth-times-bolditalic', color: '#3a64b8', role: 'slogan', screened: true }],
      serial: { x: 206, baseline: 105.5, cap: 64.5, maxWidth: 110, die: 'bc-astro-3', color: '#1e4fb0', separator: { kind: 'none' } } }),
    grammar: { blocks: [{ pattern: '[CFPRS][1-5]' }], hint: 'C, F, P, R or S + 1–5' },
    description: 'Plates for the royal party at the XV Commonwealth Games, Victoria: the Ham Radio blank with the Visit Badge (E II R, crown and maple leaf on gold), and VICTORIA B.C. in a blue panel over the decal area. Alphanumeric serials such as R1, C1, S3 (19 sets); 18 pairs were later sold by sealed bid.' },
  { id: 'events-royal-1994-prototype', label: '1994 Commonwealth Games prototype', family: 'events', era: 'events-royal', period: [1994, 1994], status: 'prototype',
    recipe: flagBase('events-royal-1994-proto', '1994 Commonwealth Games prototype', SRC.royal, 'bc-astro-4', 'none', {
      ink: '#1e4fb0', fontLegends: [],
      art: [gamesFlag, { art: 'official-royal-visit-1994', x: 54, y: 37, width: 76, height: 76, role: 'visit-badge' }],
      panels: [{ x: 93.5, y: 113.5, width: 110, height: 26.5, radius: 0, rim: false, background: '#1e4fb0', ink: '#ffffff', role: 'games-city-decal',
        texts: [{ text: 'VICTORIA B.C.', x: 55, baseline: 20, cap: 14, maxWidth: 94, die: 'bc-commonwealth-helvetica-compressed', role: 'city', screened: true }] }],
      legends: [{ text: 'XV COMMONWEALTH GAMES', x: 149.5, baseline: 34, cap: 11.5, maxWidth: 230, die: 'bc-commonwealth-times-bolditalic', color: '#3a64b8', role: 'slogan', screened: true }],
      serial: { x: 211.5, baseline: 104.5, cap: 64.5, maxWidth: 110, die: 'bc-astro-4', color: '#1e4fb0', separator: { kind: 'none' } } }),
    grammar: { blocks: [{ pattern: '94' }, { pattern: '24' }], hint: '94 or 24' },
    description: 'Astrographic prototypes of the Games plate with a plain number and no letter prefix (Nos. 94 and 24).' },
  { id: 'events-royal-crown', label: 'Royal car · gold crown on red', family: 'events', era: 'events-royal', period: [1987, 2016],
    recipe: recipe('events-royal-crown', 'Royal vehicle crown plate', { w: 300, h: 150 }, SRC.royal, {
      embossed: false, radius: 10, background: '#c8282a', ink: '#d4b04a', holes: 'round', holeAt: { x: [0.2, 0.78], y: [0.08] }, rim: null,
      note: `${NOTE} Size unknown (300 × 150 mm assumed); the 2002 and 2009 photos show a crown. The supplied St Edward’s crown vector replaces the simplified crown construction. Placement and metallic finish remain approximate.`,
      art: [{ art: 'official-edward-crown-supplied', x: 96, y: 29, width: 108, height: 96 }], legends: [], serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'The Sovereign’s limousine on visits carried a red plate with a gold emblem instead of a number (seen in 2002 and 2009).' },
  { id: 'events-apec-1997', label: 'APEC 1997 motorcade (ICBC)', family: 'events', era: 'events-apec-1997', period: [1997, 1997],
    recipe: recipe('events-apec-1997', 'APEC 1997 motorcade', { w: 300, h: 150 }, SRC.apec, {
      radius: 7, background: '#ece6e0', ink: '#1f8aa0', holes: 'slots', holeAt: { x: [0.21, 0.79], y: [0.113, 0.88] }, rim: { inset: 4.5, width: 1.2, color: '#c5cfda' },
      note: `${NOTE} Size assumed from the contemporary 300 × 150 mm base; the three logos use supplied vector reconstructions; historical colours and placement remain approximate.`,
      art: [{ art: 'official-asia-pacific', x: 8, y: 9, width: 34, height: 30 }, { art: 'official-pacific-gateway', x: 257, y: 7, width: 30, height: 37 },
        { art: 'official-apec', x: 30, y: 48, width: 132, height: 68 }],
      fontLegends: [],
      legends: [
        {text: 'Vancouver', x: 152, baseline: 21.2, cap: 11.2, spacing: -3, die: 'bc-corrected-apec-caption', color: '#222', role: 'city'},
        {text: 'British Columbia', x: 152, baseline: 38.1, cap: 11.8, spacing: -3, die: 'bc-corrected-apec-caption', color: '#222', role: 'province'},
        {text: 'Canada', x: 94, baseline: 125, cap: 7.2, die: 'bc-apec-screened-legends', color: '#222', role: 'country'},
        {text: 'Nov. 19 - 25 1997', x: 94, baseline: 131, cap: 4.2, die: 'bc-apec-screened-legends', color: '#222', role: 'date'},
      ], serial: { x: 229.5, baseline: 117.5, cap: 66, maxWidth: 130, die: 'bc-apec-motorcade-serial', separator: { kind: 'none' } } }),
    grammar: numericGrammar([[100, 350]], false),
    references: [{title: 'Agriculture and Agri-Food Canada · Agriculture and agri-food moving forward (1997), p. 3', url: 'https://publications.gc.ca/collections/collection_2014/aac-aafc/agrhist/A22-165-1997-eng.pdf#page=3'}],
    description: 'ICBC made 250 pairs for the APEC leaders’ motorcade, thought to run from No. 100 to No. 350: teal embossed number, the APEC globe, the federal “Canada’s Year of Asia Pacific” mark (top left) and B.C.’s “Pacific Gateway” welcome symbol (top right). The Asia Pacific logo is a stylized crane whose wings evoke a Canadian maple leaf, designed by Amy Ho, then a first-year design student at Kwantlen University College in Richmond, B.C. Canada’s Year of Asia Pacific began in January 1997 to strengthen trade and cultural links with Asia. A contemporary Agriculture and Agri-Food Canada publication reported more than $4.4 billion in agri-food exports to the area in 1995–96.' },
  { id: 'events-apec-1997-military', label: 'APEC 1997 · CANADA military', family: 'events', era: 'events-apec-1997', period: [1997, 1997],
    recipe: federalCanadaLayout({id:'events-apec-military',label:'APEC 1997 military CANADA plate',source:SRC.apec,
      apec:true,mapleLeaves:false,holes:'slots',background:'#ebe0d6',ink:'#151515',frameColor:'#2c4a3c',countryColor:'#2c4a3c',
      note:`${NOTE} Size assumed 300 × 150 mm; the APEC sticker is simplified. Shared national CANADA shell; this photographed variant omits maple leaves.`}),
    grammar: { blocks: [{ pattern: '[1-9]99' }], hint: '999 (range unknown)' },
    references:[SRC.apec,{title:'BCpl8s · APEC CANADA 180 without maple leaves',url:'https://www.bcpl8s.ca/images/APEC/Canada-180.jpg'}],
    description: 'Canadian Forces vehicles in the APEC motorcade used the federal CANADA plate with an APEC sticker at left. This variant follows the photographs without maple leaves (180 and 149). It shares the national CANADA shell, header and serial candidate with the federal standard plate; mounts and sticker/number placement are variant settings. No. 134 is available as a separate maple-leaf variant. The number range and exact dies are unconfirmed.' },
  {id:'events-apec-1997-military-maple-leaves',label:'APEC 1997 · CANADA military, red maple leaves',family:'events',era:'events-apec-1997',period:[1997,1997],
    recipe:federalCanadaLayout({id:'events-apec-military-maple-leaves',label:'APEC 1997 military CANADA · red maple leaves',source:SRC.apec,
      apec:true,mapleLeaves:true,holes:'slots',background:'#ebe0d6',ink:'#151515',frameColor:'#2c4a3c',countryColor:'#2c4a3c',
      note:`${NOTE} Shared national CANADA shell, country legend and serial candidate with the federal standard and leafless APEC variants. Red maple leaves follow No. 134; exact sticker, paint and die contours remain approximate.`}),
    grammar:{blocks:[{pattern:'[1-9]99'}],custom:{generate:()=> '134',test:serial=>/^[1-9]\d{2}$/.test(serial)},
      hint:'999 (range unknown; generated example is photographed No. 134)'},
    references:[SRC.apec,{title:'BCpl8s · APEC CANADA 134 with red maple leaves',url:'https://www.bcpl8s.ca/images/APEC/Canada-134.jpg'},
      {title:'APEC military variant comparison',url:'https://projects.ahmadjalil.com/plateforge/apec-military-review/'}],
    description:'Photographed APEC 1997 Canadian military plate No. 134: red maple leaves flank CANADA, an APEC CANADA 1997 sticker sits at left, and a black three-digit number sits at right. BCpl8s explicitly distinguishes its leaves from the leafless 180 and 149 plates. Uses the shared federal CANADA template; the photograph shows individual maple leaves rather than rectangular flags. The serial range and exact historical dies remain unconfirmed.'},
  { id: 'events-expo86-presentation', label: 'EXPO 86 presentation plate', family: 'events', era: 'events-expo-1985', period: [1985, 1986],
    recipe: { ...flagBase('events-expo86', 'EXPO 86 presentation plate', SRC.expo, 'bc-astro-3', 'single', { ink: '#193780', art: [] }),
      serial: { x: 152.5, baseline: 109.7, cap: 65, maxWidth: 276, die: 'bc-astro-3', color: '#193780', separator: { kind: 'art', gap: 9, art: { art: 'bc-spirit-flag', x: 0, y: 62, width: 42, height: 32 } } } },
    grammar: { blocks: [{ pattern: 'EXPO-86' }], hint: 'EXPO-86 (the flag stands in for the dash)' },
    description: 'On 21 March 1985 Premier Bill Bennett presented Rick Hansen with the first set of the new flag-series plates, reading EXPO [flag] 86.' },
  { id: 'events-expo86-booster', label: 'Expo 86 motorcycle-base booster', family: 'events', era: 'events-expo-1985', period: [1985, 1986], status: 'souvenir',
    recipe: expoBooster('events-expo86-booster', false), grammar: noNumber,
    description: 'Promotional booster on the motorcycle flag base: the Expo 86 logo, “What the World is Coming to!” and a courtesy line from the Ministry of Transportation and Highways in the decal area. Who received them is not known.' },
  { id: 'events-expo86-booster-aamva', label: 'Expo 86 booster · AAMVA ’85', family: 'events', era: 'events-expo-1985', period: [1985, 1985], status: 'souvenir',
    recipe: expoBooster('events-expo86-booster-aamva', true), grammar: noNumber,
    description: 'Variant of the Expo 86 booster with “A.A.M.V.A. Edmonton ’85” added at bottom right.' },
  { id: 'events-expo86-prototype', label: 'Expo 86 promotional prototype', family: 'events', era: 'events-expo-1985', period: [1985, 1985], status: 'prototype',
    recipe: recipe('events-expo86-prototype', 'Expo 86 promotional prototype', { w: 300, h: 150 }, SRC.expo, {
      radius: 7, background: '#e6e7e3', ink: '#1a2a5a', holes: 'round', holeAt: { x: [0.25, 0.75], y: [0.07, 0.93] }, rim: { inset: 4.5, width: 1.2, color: '#c5cfda' },
      art: [{ ...cornerFlag, x: 12, y: 112, width: 36, height: 28 }, { ...cornerFlag, x: 252, y: 112, width: 36, height: 28 },
        printed('expo-coming', { x: 149.5, baseline: 109.5, width: 207, color: '#111111', role: 'expo-slogan' })],
      legends: [flagSlogan('#1f3a8a', { x: 150.5, baseline: 32, cap: 16.2 }), expoWordmark(149.5, 95, 53, 264)], serial: { x: 149.5, baseline: 143.5, cap: 26, maxWidth: 124, spacing: 12, die: 'bc-astro-3', separator: { kind: 'none' } } }),
    grammar: { blocks: [{ pattern: '999 999' }], hint: '999 999 (stamped in the decal area)' },
    description: 'Prototype of the promotional plate on the full-size passenger base, with a number stamped in the decal area (201 307); the plate was eventually produced on the motorcycle base.' },
  { id: 'events-expo86-souvenir', label: 'Expo 86 souvenir (Universal Exchange)', family: 'events', era: 'events-expo-1985', period: [1986, 1986], status: 'souvenir',
    recipe: recipe('events-expo86-souvenir', 'Expo 86 souvenir plate', { w: 300, h: 150 }, SRC.expo, {
      embossed: false, radius: 16, background: '#eff1f0', ink: '#2b67aa', holes: 'slots', holeAt: { x: [0.22, 0.78], y: [0.12, 0.88] }, rim: { inset: 5, width: 1.6 },
      art: [],
      legends: [expoWordmark(149.5, 98.3, 52.3, 280, '#2b67aa'),
        { text: 'VANCOUVER', x: 150.5, baseline: 26, cap: 13.5, maxWidth: 109, die: 'bc-legend-1973', role: 'city', spread: true },
        { text: 'BRITISH COLUMBIA', x: 149.5, baseline: 127.3, cap: 13.5, maxWidth: 225, die: 'bc-legend-1973', role: 'province', spread: true }],
      serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'Retail souvenir plate by Universal Exchange with Astrographic (about 10,000 made by February 1986, $6.98). The rounded EXPO86 wordmark uses Frankfurter Std Medium fixed outlines, selected by comparing all six characters with the photograph. Original typeface attribution remains a visual match; the linked official event symbol is a separate design.' },
  { id: 'events-expo86-stencil', label: 'EXPO-86 stencilled booster', family: 'events', era: 'events-expo-1985', period: [1986, 1986], status: 'souvenir',
    recipe: recipe('events-expo86-stencil', 'EXPO-86 stencilled booster', { w: 300, h: 150 }, SRC.expo, {
      embossed: false, radius: 6, background: '#2c5da8', ink: '#ddaf24', holes: 'slots', holeAt: { x: [0.25, 0.75], y: [0.06, 0.94] }, rim: { inset: 3, width: 1 },
      note: `${NOTE} Size estimated.`, legends: [], serial: { x: 150.5, baseline: 118, cap: 88, maxWidth: 256, spacing: -4, die: 'bc-oakalla-1970', separator: { kind: 'dot' } } }),
    grammar: { blocks: [{ pattern: 'EXPO-86' }], hint: 'EXPO-86' },
    description: 'Flat stencilled yellow-on-blue EXPO·86 plate; it is unknown whether it was a motorist’s one-off or an unlicensed booster.' },
  { id: 'events-expo86-concours', label: 'Concours d’Elegance 1986', family: 'events', era: 'events-expo-1985', period: [1986, 1986], status: 'souvenir',
    recipe: recipe('events-expo86-concours', 'Vintage International Concours d’Elegance', { w: 300, h: 150 }, SRC.concours, {
      radius: 7, background: '#ece6e0', ink: '#1f3b8c', holes: 'slots', holeAt: { x: [0.24, 0.76], y: [0.07, 0.93] }, rim: { inset: 4, width: 1, color: '#c5cfda' },
      decal: { x: 95, y: 107, width: 112, height: 34 },
      shapes: [{ kind: 'line', x1: 7, y1: 22.8, x2: 294, y2: 22.8, stroke: '#c83030', strokeWidth: 0.6 }],
      art: [{ art: 'bc-spirit-flag', x: 170.5, y: 62, width: 39.5, height: 28 }, { art: 'official-maple-leaf', x: 249, y: 125, width: 15, height: 15 },
        printed('concours-title', { x: 151, baseline: 20.3, color: '#c83030', role: 'concours-title' }), printed('concours-vintage', { x: 150.6, baseline: 36, color: '#1a1a1a', role: 'concours-event' }),
        printed('concours-vancouver', { x: 42.8, baseline: 124.3, color: '#1a1a1a', role: 'city' }), printed('concours-bc', { x: 42, baseline: 133.8, color: '#1a1a1a', role: 'province' }), printed('concours-canada', { x: 256.5, baseline: 122, color: '#1a1a1a', role: 'country' })],
      legends: [{ text: 'EXPO', x: 86, baseline: 102, cap: 63, maxWidth: 144, die: 'bc-astro-3', role: 'expo' }, { text: '86', x: 251, baseline: 102, cap: 63, maxWidth: 68, die: 'bc-astro-3', role: 'expo-year' }],
      serial: { x: 149.5, baseline: 136.5, cap: 26, maxWidth: 100, die: 'bc-astro-3', spacing: 50, separator: { kind: 'none' } } }),
    grammar: listed('001 … 500 (stall number)', [1, 500, (n) => String(n).padStart(3, '0')]),
    description: 'Plates for the Vintage International antique auto show at BC Place during Expo 86: EXPO [flag] 86 with the car’s stall number (1–500) stamped in the decal box. Late registrants got un-numbered plates; a few higher numbers (1931, 1957 …) were probably special orders.' },
  { id: 'events-expo86-nwt', label: 'Expo 86 · NWT pavilion polar bear', family: 'events', era: 'events-expo-1985', period: [1986, 1986], status: 'uncertain',
    recipe: recipe('events-expo86-nwt', 'NWT pavilion polar-bear plate', { w: 300, h: 150 }, SRC.expo, {
      radius: 0, background: 'none', ink: '#3262bc', holes: 'slots', rim: null,
      cutOutline: {path: NWT_POLAR_BEAR_PATH, viewBox: [600, 300]},
      holeGeometry: NWT_POLAR_BEAR_SLOTS.map(({cx, cy, width, height, rx}) => ({cx: cx / 2, cy: cy / 2, width: width / 2, height: height / 2, rx: rx / 2})),
      note: `${NOTE} Uses the shared NWT reference reconstruction and independent inset border, with transparent cut edges and slotted mounts. Exact Expo-era tooling and overall size remain unverified.`,
      art: [{ art: 'official-polar-bear', x: 0, y: 0, width: 300, height: 150, role: 'bear-shape' }],
      fontLegends: [sans('EXPLORE CANADA’S ARCTIC', 135, 37.8, 20, '#3262bc', 220, 600), sans('NORTHWEST TERRITORIES', 128, 119, 19, '#3262bc', 198, 600)],
      legends: [], serial: { x: 130, baseline: 100, cap: 57, maxWidth: 204, die: 'bc-astro-3', separator: { kind: 'none' },
        // On the EXPO 86 plates the year is struck smaller, and its 6 steps down past the bear's chest.
        specimenRuns: { 'EXPO 86': [{ text: 'EXPO', x: 94, baseline: 101, cap: 58.5, die: 'bc-astro-3', role: 'serial-expo' }, { text: ' ', x: 160, baseline: 101, cap: 58.5, die: 'bc-astro-3', role: 'serial-gap' }, { text: '8', x: 183, baseline: 88.5, cap: 45.5, die: 'bc-astro-3', role: 'serial-year-8' }, { text: '6', x: 215, baseline: 101, cap: 45, die: 'bc-astro-3', role: 'serial-year-6' }] } } }),
    grammar: { blocks: [{ pattern: 'EXPO [1-9]' }, { pattern: 'EXPO 86' }], hint: 'EXPO 9 (pavilion vehicles) or EXPO 86 (samples/souvenirs)' },
    description: 'Northwest Territories plates in the polar-bear shape for its Expo 86 pavilion: single-digit EXPO plates were used on pavilion vehicles; the commoner EXPO 86 plates were samples or souvenirs.' },
  { id: 'events-vancouver-100', label: 'Vancouver 100 souvenir', family: 'events', era: 'events-expo-1985', period: [1986, 1986], status: 'souvenir',
    recipe: recipe('events-vancouver-100', 'Vancouver centennial souvenir', { w: 300, h: 150 }, SRC.expo, {
      embossed: false, radius: 7, background: '#f3f5f2', ink: '#0047BA', holes: 'slots', holeAt: { x: [0.22, 0.79], y: [0.10, 0.90] }, rim: null,
      note: `${NOTE} User-supplied geometric Centennial reconstruction; colours and physical placement are approximate.`,
      art: [{ art: 'official-vancouver-100', x: 72.5, y: 9.5, width: 157, height: 120 }],
      shapes: [{ kind: 'line', x1: 8, y1: 133.5, x2: 292, y2: 133.5, stroke: '#38B114', strokeWidth: 3.4 }, { kind: 'line', x1: 8, y1: 140.7, x2: 292, y2: 140.7, stroke: '#0047BA', strokeWidth: 3.4 }],
      legends: [...column([...'1886'], 53, 50, 19, 14, 'bc-frankfurter-centennial-years', 'from').map((t) => ({ ...t, color: '#38B114' })),
        ...column([...'1986'], 247, 50, 19, 14, 'bc-frankfurter-centennial-years', 'to').map((t) => ({ ...t, color: '#0047BA' }))],
      fontLegends: [], serial: NO_NUMBER }),
    grammar: noNumber,
    description: 'Vancouver Centennial souvenir: supplied outlined VANCOUVER and city of the century wordmarks, joined 100, mountain bands, skyline and water. The supplied artwork is a geometric reconstruction. Green 1886 and blue 1986 columns follow the photographed souvenir; original font attribution remains a visual identification.' },
];

export const BC_OFFICIAL_FORMATS: PlateFormat[] = [...hamSpecs, ...officialSpecs, ...eventSpecs].map((s) => {
  const format=kitFormat({
  id: s.id, label: s.label, family: s.family, era: s.era, ...(s.period ? { period: s.period } : {}), ...(s.status ? { status: s.status } : {}),
  recipe: s.recipe, grammar: s.grammar, description: s.description,
  ...(s.references ? {references: s.references} : {}),
  ...(s.palettes ? { palettes: s.palettes } : {}), ...(s.dies ? { dies: s.dies } : {}), ...(s.decals ? { decals: s.decals } : {}),
  });
  return ['official-canada','events-apec-military','events-apec-military-maple-leaves'].includes(s.recipe.id)
    ? {...format,design:{...format.design,jurisdiction:'CA'}} : format;
});
