/**
 * B.C. vehicle-class plates: commercial trucks, farm tractors and trucks,
 * trailers (commercial, utility, floater) and motorcycles (incl. dealer),
 * 1921–2025. Facts, layouts and colours come from the BCpl8s class chapters;
 * colours are read from single aged photographs and are approximate.
 *
 * From 1985 most classes use the ordinary flag plate with no class word, so
 * those formats differ only in serial format. The plate layouts themselves are
 * shared with the other classes and live in bc-bases.ts.
 */
import { oakallaSmall, waldaleSmall } from '../../templates/dies/bc-specialty-dies';
import '../../templates/bc/art-vehicles';
import type { PlateEra, PlateFamily, PlateFormat, PlateStatus } from '../../core/types';
import {photographedFace} from '../../templates/dies/bc-family-faces';
import type { KitDecal, KitRecipe, KitSerial, KitText } from '../../templates/bc/kit';
import { CLASSIC, type AstroDie, DIES_FLAG, DIES_FLAG_CLASSIC, DOT, GAP, MC_DEALER, OAKALLA_1964, across, base1955, base1958, base1964, base1976, base1979, baseStacked, flagBase, letter, serialOn,
  small1974, small1979, smallBC, smallFlag, smallUtility, units, wellAt, SMALL_FLAG_HOLES, SMALL_WALDALE, type SerialPlace, type SmallFlagOptions } from './bc-bases';
import { dieProfile } from '../../templates/dies/profiles';
import { kitFormat, kitRecipe, numericGrammar, type KitPalette, type SerialGrammar } from './bc-kit';
import type { BcDecal } from './bc-decals';

const page = (file: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/${file}` });
const SRC = {
  c1924: page('CommercialTruck1924.html', 'Commercial Truck 1924'),
  c1936: page('CommercialTruck1936-1948.html', 'Commercial Truck 1936–1948'),
  c1949: page('CommercialTruck1949-1951.html', 'Commercial Truck 1949–1951'),
  c1952: page('CommercialTruck1952-1954.html', 'Commercial Truck 1952–1954'),
  c1955: page('CommercialTruck1955-1956.html', 'Commercial Truck 1955–1956'),
  c1957: page('CommercialTruck1957-1963.html', 'Commercial Truck 1957–1963'),
  c1964: page('CommercialTruck1964-1971.html', 'Commercial Truck 1964–1971'),
  c1972: page('CommercialTruck1972-1975.html', 'Commercial Truck 1972–1975'),
  c1976: page('CommercialTruck1976-1978.html', 'Commercial Truck 1976–1978'),
  c1979: page('CommercialTruck1979-1986.html', 'Commercial Truck 1979–1986'),
  c1985: page('CommercialTruck1985-2009.html', 'Commercial Truck 1985–2009'),
  c2008: page('CommercialTruck2008-2025.html', 'Commercial Truck 2008–2025'),
  farm: page('Farm.html', 'Farm Tractor'),
  farmTruck: page('Farm-Truck.html', 'Farm Truck'),
  trailer: page('Trailer.htm', 'Trailer'),
  utility: page('Trailer-Utility.htm', 'Utility Trailer'),
  floater: page('Trailer-Floater.htm', 'Trailer Floater'),
  mc: page('Motorcycle.htm', 'Motorcycle'),
  mcDealer: page('Dealer-Motorcycle.htm', 'Motorcycle Dealer'),
};
type Source = typeof SRC[keyof typeof SRC];

const NOTE = 'Vehicle-class reconstruction from BCpl8s photographs: layout proportions are measured from photos, colours are read from aged plates, and dies are the nearest passenger die of the period. Validation checks the documented serial format, not a real registration.';
const SMALL_NOTE = 'Small-format plate. Size is estimated (see description); layout proportions are measured from photos.';

// ── shared construction helpers ─────────────────────────────────────────────
interface Look { w: number; h: number; bg: string; ink: string }
const pal = (year: number, bg: string, ink: string, words: string, extra = ''): KitPalette =>
  ({ id: String(year), label: `${year} · ${words}${extra}`, background: bg, ink, year });

/** A die legend placed by fractions of the plate (x, baseline, cap height; maxWidth as a fraction of width). */
function T(b: Look, text: string, x: number, y: number, cap: number, die: string, role: string, mw?: number, more: Partial<KitText> = {}): KitText {
  return { text, x: b.w * x, baseline: b.h * y, cap: b.h * cap, die, role, ...(mw ? { maxWidth: b.w * mw } : {}), ...more };
}
function SER(b: Look, x: number, y: number, cap: number, mw: number, die: string, more: Partial<KitSerial> = {}): KitSerial {
  return { x: b.w * x, baseline: b.h * y, cap: b.h * cap, maxWidth: b.w * mw, die, ...more };
}
const box = (b: Look, x0: number, y0: number, x1: number, y1: number): KitDecal => ({ x: b.w * x0, y: b.h * y0, width: b.w * (x1 - x0), height: b.h * (y1 - y0), rx: 2 });

function recipe(id: string, label: string, b: Look, source: Source, rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return { id, label, width: b.w, height: b.h, radius: 6, background: b.bg, ink: b.ink, embossed: true, source, note: NOTE,
    holes: 'slots', rim: { inset: 3.5, width: 1.6 }, ...rest };
}
const lookOf = (w: number, h: number, p: KitPalette): Look => ({ w, h, bg: p.background, ink: p.ink });

interface Spec {
  id: string; label: string; family: string; era: string; period: [number, number]; recipe: KitRecipe; grammar: SerialGrammar;
  description: string; palettes?: KitPalette[]; dies?: { id: string; label?: string }[]; decals?: [number, number]; status?: PlateStatus;
  decalChoices?: readonly BcDecal[];
  references?: { title: string; url: string }[];
}
const g = (hint: string, blocks: string[], sets?: Record<string, string>, avoid?: (s: string) => boolean): SerialGrammar =>
  ({ hint, blocks: blocks.map((pattern) => ({ pattern })), ...(sets ? { sets } : {}), ...(avoid ? { avoid } : {}) });

// ── annual layouts, 1924–1973 ───────────────────────────────────────────────
/** The 1924 T stands upright beside the slanted figures (T-1723, T-3689, T-7143); the outline leans back by the die's own slant. */
const TACEY = dieProfile('bc-tacey-1924');
const UPRIGHT_T = { 'bc-tacey-1924': { ...TACEY, overrides: { ...TACEY.overrides, T: { advance: 72, fill: true, paths: ['M0 0H72L73.2 14H46L53.5 100H35L27.5 14H1.2Z'] } } } };
/** 1924: serial with a small -24 date at right, BRITISH COLUMBIA along the bottom. The T stands on a wider block than the figures. */
function layout1924(id: string, label: string, b: Look, source: Source): KitRecipe {
  return recipe(id, label, b, source, {
    holeAt: { x: [0.195, 0.805], y: [0.06] }, rim: { inset: 3, width: 1.6 },
    legends: [across(b, '-24', 244, 288, 61.5, 23.3, 'bc-tacey-1924', 'year'),
      across(b, 'BRITISH COLUMBIA', 17, 286, 114.6, 16.7, 'bc-legend-1924', 'province')],
    serial: serialOn(b, { x: 134, baseline: 88, cap: 70, pitch: 42, max: 232 }, 'bc-tacey-1924',
      { profiles: UPRIGHT_T, kerning: Object.fromEntries([...'0123456789'].map((figure) => [`T${figure}`, 11])) }),
  });
}
/** Letter-block plates (CA —57) carry one long dash instead of the dot. */
const LONG_DASH = Object.fromEntries(['bc-tacey-1936', 'bc-early-1940'].map((id) => {
  const profile = dieProfile(id);
  return [id, { ...profile, overrides: { ...profile.overrides, '—': { advance: 89, paths: ['M26 53 H80'], stroke: 15 } } }];
}));
/** 1936–1951: serial with the year stacked at the far right, BRITISH COLUMBIA below (C7-609, C28-129). */
const layoutStacked = (id: string, label: string, b: Look, source: Source, kind: '1936' | 'short' | 'long', die: string, more: Partial<KitSerial> = {}): KitRecipe =>
  recipe(id, label, b, source, { holeAt: { x: [0.21, 0.77], y: [0.06, 0.94] }, ...baseStacked(b, kind, die, undefined, more) });
/** 1960 CF: the annual base with the two prefix letters stacked at left; the stored serial keeps them (CF1-571). */
function commercial1960CF(b: Look): KitRecipe {
  const { legends, serial } = base1955(b, { displayText: (text) => text.replace(/^CF/, '').replace('-', '·'), researchFormats: { 'bc-oakalla-1955': 'commercial-1955' } });
  return recipe('commercial-1960-cf', 'Commercial truck 1960, CF', b, SRC.c1957, {
    legends: [...legends, letter(b, 'C', 33.5, 52.5, 29.5, 'bc-class-1955', 'prefix-0'), letter(b, 'F', 33.5, 93.5, 29.5, 'bc-class-1955', 'prefix-1')],
    serial: { ...serial, x: units(b, 169), baseline: units(b, 96.5), maxWidth: units(b, 200) },
  });
}
/** 1952 totem base: 52 top right over the totem (maple leaf dropped), serial left, BRITISH COLUMBIA below (C29-419). */
function layoutTotem(id: string, label: string, b: Look, source: Source, date: boolean, extra: Partial<KitRecipe> = {}): KitRecipe {
  return recipe(id, label, b, source, {
    rim: { inset: 4.5, width: 2.6 },
    // C29·419 exposes four paired fixing positions, a large serial and a 20 mm legend.
    holes: 'round', holeAt: { x: [0.28, 0.69, 0.725, 0.902], y: [0.105, 0.89] },
    art: [{ art: 'vehicles-totem', x: 280, y: 56, width: 43, height: 56, role: 'totem' }],
    legends: [...(date ? [{text: '{yy}', x: 304, baseline: 49, cap: 32, maxWidth: 46, die: 'bc-commercial-1952-year', role: 'year'}] : []),
      {text: 'BRITISH COLUMBIA', x: 147, baseline: 119.5, cap: 20, maxWidth: 270.5, die: 'bc-commercial-1952-legend', role: 'province', spread: true}],
    serial: serialOn(b, {x: 130.5, baseline: 81.5, cap: 64.5, pitch: 38.7, gaps: {dot: 10}, max: 242}, 'bc-commercial-1952-serial', {separator: DOT}),
    ...extra,
  });
}
const on = (id: string, label: string, b: Look, source: Source, layout: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>, extra: Partial<KitRecipe> = {}) =>
  recipe(id, label, b, source, { ...layout, ...extra });
const ACME = [{ id: 'bc-acme-1979', label: 'ACME (1979 base)' }, { id: 'bc-hisigns-1982', label: 'Hi-Signs (from 1982)' }];

// ── flag base (1985–) ───────────────────────────────────────────────────────
const FLAG_NOTE = 'Same flag base as passenger plates (no class legend); only the serial format identifies the class. The slogan is outlined from a photograph; flag artwork and paint are approximate.';
const flagClass = (id: string, label: string, source: Source, dual: boolean, extra: Partial<KitRecipe> = {}, die?: AstroDie): KitRecipe =>
  flagBase(id, label, source, { dual, die, extra: { note: FLAG_NOTE, ...extra } });
const WALDALE = [{ id: 'bc-waldale', label: 'Waldale' }];

/**
 * Small flag plates (motorcycle, utility trailer, motorcycle dealer). Utility
 * trailers are documented as 5 × 8 in; motorcycle sizes are not stated, so the
 * same 203 mm width is used with the ~1.55:1 photo aspect.
 */
const SMALL = { w: 203, h: 131 }, UTIL = { w: 203, h: 127 };
const bare = (size: { w: number; h: number }): Look => ({ ...size, bg: '', ink: '' });
const mcBase = bare(SMALL), utilBase = bare(UTIL);
/** A small flag plate, painted like the passenger flag shell. */
function smallFlagPlate(id: string, label: string, source: Source, size: { w: number; h: number }, o: SmallFlagOptions, extra: Partial<KitRecipe> = {}): KitRecipe {
  const layout = smallFlag(bare(size), o);
  return recipe(id, label, { ...size, bg: kitRecipe('flag-1985').background, ink: layout.serial.color! }, source, {
    ...layout, holeAt: SMALL_FLAG_HOLES,
    note: `${SMALL_NOTE} The slogan and serif letters are outlined from full-size flag plates; the flag artwork is approximate.`, ...extra });
}

// ── commercial trucks ───────────────────────────────────────────────────────
const C1936: KitPalette[] = [
  pal(1936, '#42574f', '#c2b8a0', 'cream on green'), pal(1937, '#ccbd8c', '#383836', 'black on cream'),
  pal(1938, '#56393b', '#cfb393', 'cream on maroon'), pal(1939, '#d2ae47', '#2f251f', 'black on yellow'),
  pal(1940, '#2e2a2e', '#d0b65f', 'yellow on black'), pal(1941, '#edeeeb', '#0f2650', 'dark blue on white'),
  pal(1942, '#372a2b', '#ac8d77', 'cream on dark brown'), pal(1943, '#be976b', '#241b1a', 'black on tan'),
  pal(1944, '#171617', '#c7b48c', 'cream on black'), pal(1945, '#e4dcd4', '#a72b2d', 'red on white'),
  pal(1946, '#973437', '#d2bfb0', 'white on red'), pal(1947, '#d6c6b0', '#305937', 'green on white'),
  pal(1948, '#17451f', '#c8c5b8', 'white on dark green'),
];
const C1949: KitPalette[] = [pal(1949, '#d0a62e', '#2e2a22', 'black on yellow'), pal(1950, '#2a2b26', '#c8a544', 'yellow on black'), pal(1951, '#dcd6d0', '#0f3f6b', 'blue on white')];
const C1952: KitPalette[] = [pal(1952, '#e1e0d9', '#1f2127', 'black on aluminium'), pal(1954, '#141414', '#c2a551', 'yellow on black (steel re-issue)')];
const C1955: KitPalette[] = [
  pal(1955, '#d6a543', '#241f1a', 'black on yellow'), pal(1956, '#212529', '#c6934c', 'gold on black'), pal(1957, '#deddd9', '#092058', 'dark blue on white'),
  pal(1959, '#511a20', '#34e4e1', 'turquoise on maroon'), pal(1960, '#23cfc6', '#190708', 'black on turquoise'), pal(1961, '#e8d2db', '#5b2c34', 'maroon on pink'),
  pal(1962, '#613147', '#f0ddef', 'pink on maroon'), pal(1963, '#2a82be', '#e1deda', 'white on blue'),
];
const C1958 = pal(1958, '#edcf72', '#525c30', 'green on yellow');
const C1964 = pal(1964, '#dcddda', '#216ba1', 'blue on white');
const C1965: KitPalette[] = [pal(1965, '#1d679b', '#d6e2ec', 'white on blue'), pal(1966, '#d6d8d6', '#2f6b94', 'blue on white'), pal(1967, '#e6e0e2', '#d40d0e', 'red on white')];
const C1968: KitPalette[] = [pal(1968, '#e1e0dc', '#2068b6', 'blue on white'), pal(1969, '#135ea5', '#dce8f2', 'white on blue'), pal(1970, '#deded8', '#3a6795', 'blue on white'), pal(1971, '#135ba4', '#dce3e5', 'white on blue')];
const C1972 = pal(1972, '#e3e5e6', '#cc3c33', 'red on white'), C1973 = pal(1973, '#dcdddd', '#24232e', 'black on white');
const ORANGE = { bg: '#e6e8e8', ink: '#cf501f' }, GREEN = { bg: '#e8eeee', ink: '#309077' };

const C_EARLY = '1936–39 slanted dies';
const cStd = { w: 302, h: 150 };
/** Six figures typed solid but stamped as two groups of three. */
const grouped = (serial: string) => serial.replace(/(?<=\d)(\d{3})$/, ' $1');
/** 1976 farm plates leave a narrow gap after the class letter (F 00·080, A 00·314). */
const afterPrefix: Partial<KitSerial> = { displayText: (serial) => serial.replace('-', '·').replace(/^[A-Z]/, '$& ') };
/** C serials up to 9-999; letter blocks used for C10-000 and up in 1936–48 (CA-57, CB-621). */
const C_LETTERS = 'ABCDEFGHJKLMNP';

const commercial: Spec[] = [
  { id: 'commercial-1924', label: 'Commercial 1924 · T', family: 'commercial', era: 'commercial-annual', period: [1924, 1924],
    recipe: layout1924('commercial-1924', 'Commercial truck 1924', { w: 343, h: 149, bg: '#2b3031', ink: '#dba212' }, SRC.c1924),
    grammar: g('T1 to T8500', ['T[1-9]', 'T[1-9]9', 'T[1-9]99', 'T[1-7]999', 'T8[0-4]99', 'T8500']), description: 'The short-lived T for Trucks, used only in 1924 (T-1 to T-7500, over-run to T-8500). Same base as the 1924 passenger plate (343 × 149 mm reused; no truck size is stated): yellow on black (the colours reported for 1924), a -24 date and BRITISH COLUMBIA below. The T is stamped as part of the serial.' },
  { id: 'commercial-1936', label: 'Commercial 1936–48 · C', family: 'commercial', era: 'commercial-annual', period: [1936, 1948],
    recipe: layoutStacked('commercial-1936', 'Commercial truck 1936–48', lookOf(290, 137, C1936[0]), SRC.c1936, '1936', 'bc-tacey-1936', {
      profiles: LONG_DASH, displayText: (serial) => serial.replace(/^(C[A-Z])-/, '$1—').replace('-', '·') }),
    palettes: C1936, dies: [{ id: 'bc-tacey-1936', label: C_EARLY }, { id: 'bc-early-1940', label: '1940–48 rounded dies' }],
    grammar: g('C-999, C9-999, then letter blocks CA-999 … CP-999 beyond 9,999', ['C-[1-9]99', 'C-[1-9]9', 'C[1-9]-999', 'C{c}-[1-9]99', 'C{c}-[1-9]9'], { c: C_LETTERS }),
    description: 'A new colour pair every year (13 palettes, read from one photo each), the C prefix before a dot-separated number and the two-figure year stacked at right. Beyond 9,999 extra letters extended the prefix (1936: C-1 to CP-800). No size is stated; the 1940 passenger size (290 × 137 mm) is used. Letter-block plates carry one long dash (CA —57). Not drawn: the long leading bar on 1941 three-figure plates, and the 1942–43 C-999-A suffix run.' },
  { id: 'commercial-1949', label: 'Commercial 1949–51 · short', family: 'commercial', era: 'commercial-annual', period: [1949, 1951],
    recipe: layoutStacked('commercial-1949', 'Commercial truck 1949–51 short base', lookOf(287, 137, C1949[0]), SRC.c1949, 'short', 'bc-early-1940'),
    palettes: C1949, grammar: g('C9-999 (short base, up to C9-999)', ['C[1-9]-999', 'C-[1-9]99']),
    description: 'Only the C prefix remained. Numbers to C9-999 went on the documented 287 × 137 mm short base, with the year stacked at right. Annual colours 1949–51 from photos.' },
  { id: 'commercial-1949-long', label: 'Commercial 1949–51 · long', family: 'commercial', era: 'commercial-annual', period: [1949, 1951],
    recipe: layoutStacked('commercial-1949-long', 'Commercial truck 1949–51 long base', lookOf(335, 137, C1949[0]), SRC.c1949, 'long', 'bc-early-1940'),
    palettes: C1949, grammar: g('C10-000 to C65-000 (long base)', ['C[1-5]9-999', 'C6[0-4]-999']),
    description: 'Numbers C10-000 and over went on the documented 335 × 137 mm long base (1949: to C55,250; 1951: to C65,000).' },
  { id: 'commercial-1952', label: 'Commercial 1952 · totem', family: 'commercial', era: 'commercial-annual', period: [1952, 1954],
    recipe: layoutTotem('commercial-1952', 'Commercial truck 1952 totem base', lookOf(335, 137, C1952[0]), SRC.c1952, true),
    palettes: C1952, grammar: g('C1 to C90-000 (C99-999)', ['C[1-8]9-999', 'C[1-9]-999']),
    description: 'Aluminium 335 × 137 mm base with the 52 date and the thunderbird totem at right; the maple leaf of the passenger base was dropped to make room for the number. In 1954 the series was re-made in steel, yellow on black with a 54 date (second palette). Totem artwork reuses the passenger totem geometry.' },
  { id: 'commercial-1953-tab', label: 'Commercial 1953 · tab', family: 'commercial', era: 'commercial-annual', period: [1953, 1953],
    recipe: layoutTotem('commercial-1953-tab', 'Commercial truck 1952 base with 1953 tab', lookOf(335, 137, C1952[0]), SRC.c1952, true, {
      // The renewal is a separate piece over the intact 1952 base, not a replacement date panel.
      legends: [{text: '52', x: 304, baseline: 49, cap: 32, maxWidth: 46, die: 'bc-commercial-1952-year', role: 'year'},
        {text: 'BRITISH COLUMBIA', x: 147, baseline: 119.5, cap: 20, maxWidth: 270.5, die: 'bc-commercial-1952-legend', role: 'province', spread: true}],
      renewalPanel: {
        x: 272, y: -1.5, width: 63, height: 140, radius: 10, background: '#244f72', ink: '#eee8da', role: 'renewal-tab',
        // Sheared left edge and lower-left notch allow the base's final A to remain visible.
        bodyPath: 'M0 0 H53 Q63 0 63 10 V130 Q63 140 53 140 H0 V127 H12 Q17 127 15 121 L0 98 Z',
        // Measured on four tabs: a 4.1 mm painted rim, and a smaller, closer 53 than the passenger tab's.
        rimPath: 'M0 3.1 H48.6 A9.5 9.5 0 0 1 58.1 12.6 V126.2 A9.5 9.5 0 0 1 48.6 135.7 H0', rimWidth: 4.1, bead: true,
        holes: [{cx: 29, cy: 14.5, r: 3}, {cx: 29, cy: 127, r: 3}],
        texts: [{text: '53', x: 27.5, baseline: 50.4, cap: 32.1, maxWidth: 42.8, die: 'bc-commercial-tab-1953', role: 'tab-year', spread: true}],
        art: [{art: 'vehicles-totem', x: 5, y: 58, width: 46, height: 61, color: '#eee8da', role: 'tab-totem'}],
      },
      note: `${NOTE} Renewed 1952 commercial base with a separate notched white-on-blue 1953 tab. Tab size is estimated as 63 × 140 mm from several photographs; exact dimensions, paint and mounting are unconfirmed. The commercial tab has the thunderbird without the passenger maple leaf. Its independent stamped number is omitted rather than replaced with the plate serial.`,
    }),
    grammar: g('C1 to CA3-000 (renewals and 1953 new issues)', ['C[1-9]9-999', 'C[1-9]-999', 'C\\A[0-2]-999']),
    description: 'A separate white-on-blue aluminium tab stamped 53 is mounted over the intact 1952 commercial base. The commercial tab is narrower than the passenger one, with the thunderbird, no maple leaf, and a lower-left notch that exposes the final A of COLUMBIA. Tab numbers ran 400,001–485,000; the independent stamped number is not inferred from the plate serial. The 63 × 140 mm tab size is a photographic estimate. New 1953 registrations also received tabs, on bases with a blank date panel; this view represents renewal of an existing 1952 plate.' },
  { id: 'commercial-1955', label: 'Commercial 1955–63', family: 'commercial', era: 'commercial-annual', period: [1955, 1963],
    recipe: on('commercial-1955', 'Commercial truck 1955–63', lookOf(cStd.w, cStd.h, C1955[0]), SRC.c1957, base1955(cStd)),
    palettes: C1955, grammar: g('C9-999, C99-999, CA9-999 / CE / CH / CJ', ['C[1-9]-999', 'C[1-9]9-999', 'C[AEHJ][1-9]-999']),
    description: 'Documented 302 × 150 mm (12 × 6 in) base, a new colour pair each year and the year after BRITISH COLUMBIA along the bottom. 1955 plates show a gap after the C (C 6-407); it is not drawn. The stacked CF prefix of 1960 is a separate format, and 1958 had its own centenary layout.' },
  { id: 'commercial-1960-cf', label: 'Commercial 1960 · stacked CF', family: 'commercial', era: 'commercial-annual', period: [1960, 1960],
    recipe: commercial1960CF(lookOf(302, 150, pal(1960, '#5fd6c9', '#3f1019', ''))),
    palettes: [pal(1960, '#5fd6c9', '#3f1019', 'maroon on turquoise')], dies: [{ id: 'bc-oakalla-1955', label: 'Oakalla (1955–69)' }],
    grammar: g('CF1 to CF3-999 (CF6 to CF3-881 photographed)', ['CF[1-9]', 'CF[1-9]9', 'CF[1-9]99', 'CF[1-3]-999']),
    description: 'A single-year plate with C stacked over F before the number (CF312, CF1·571), on the ordinary 1960 commercial base. BCpl8s suggests the prefix went to out-of-province hauliers, ahead of the Prorate plates of 1962; that is not confirmed. The shade is brighter than on the plain C plates in the photographs, which may be fading.',
    references: [{ title: 'CF1-571 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Commercial/1960/1960-CF1571(XL).jpg' }, { title: 'CF312 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Commercial/1960/1960-CF312(XL).jpg' }] },
  { id: 'commercial-1958', label: 'Commercial 1958 · centenary', family: 'commercial', era: 'commercial-annual', period: [1958, 1958],
    recipe: on('commercial-1958', 'Commercial truck 1958 centenary', lookOf(cStd.w, cStd.h, C1958), SRC.c1957, base1958(cStd)),
    grammar: g('C9-999, C99-999', ['C[1-9]-999', 'C[1-9]9-999']),
    description: 'The centenary layout: BRITISH COLUMBIA above the number and 1858 CENTENARY 1958 below, green on yellow (C5-174).' },
  { id: 'commercial-1964', label: 'Commercial 1964 · BEAUTIFUL', family: 'commercial', era: 'commercial-annual', period: [1964, 1964],
    recipe: on('commercial-1964', 'Commercial truck 1964', lookOf(cStd.w, cStd.h, C1964), SRC.c1964, base1964(cStd, 'bc-oakalla-1955', 'low-year')),
    palettes: [C1964], grammar: g('C1 to CJ6-775', ['C[1-9]9-999', 'C[1-9]-999', 'C[EJ][1-9]-999']),
    description: 'The BEAUTIFUL slogan arrives, with BRITISH COLUMBIA 64 along the bottom; blue on white. 1964 was the last year of two-letter prefixes (to CJ6-775).' },
  { id: 'commercial-1965', label: 'Commercial 1965–67', family: 'commercial', era: 'commercial-annual', period: [1965, 1967],
    recipe: on('commercial-1965', 'Commercial truck 1965–67', lookOf(cStd.w, cStd.h, C1965[0]), SRC.c1964, base1964(cStd, 'bc-oakalla-1955', 'top-year')),
    palettes: C1965, grammar: g('C999, C9-999, C99-999; J99-999 after the C series ran out', ['C[1-9]99', 'C[1-9]-999', 'C[1-9]9-999', 'J[1-9]-999', 'J[1-9]9-999']),
    description: 'BEAUTIFUL with the year at top right, BRITISH and COLUMBIA split along the bottom. From 1965 the single prefix J followed the exhausted C series. Three-figure numbers have no dot (C166).' },
  { id: 'commercial-1965-decal', label: 'Commercial 1965 · decal box', family: 'commercial', era: 'commercial-annual', period: [1965, 1965],
    recipe: on('commercial-1965-decal', 'Commercial truck 1965 with sticker box', lookOf(cStd.w, cStd.h, C1965[0]), SRC.c1964, base1964(cStd, 'bc-oakalla-1955', 'boxed'), {
      shapes: [{ kind: 'rect', x: units(cStd, 131), y: units(cStd, 111), width: units(cStd, 45), height: units(cStd, 29), strokeWidth: 1.3 }] }),
    palettes: [C1965[0]], grammar: g('C9-999 (small early bloc)', ['C[1-9]-999']),
    description: 'A small bloc of plates issued early in the 1965 series with a sticker decal box in the bottom centre between BRITISH and COLUMBIA (C4-286). The box size is read from one photo; the different date type is not reproduced.' },
  { id: 'commercial-1968', label: 'Commercial 1968–71', family: 'commercial', era: 'commercial-annual', period: [1968, 1971],
    recipe: on('commercial-1968', 'Commercial truck 1968–71', lookOf(cStd.w, cStd.h, C1968[0]), SRC.c1964, base1964(cStd, 'bc-oakalla-1955', 'split')),
    palettes: C1968, dies: [{ id: 'bc-oakalla-1955', label: 'Oakalla 1955–69 dies' }, { id: 'bc-oakalla-1970', label: 'Oakalla 1970–72 dies' }],
    grammar: g('C9-999, C99-999, J99-999', ['C[1-9]-999', 'C[1-9]9-999', 'J[1-9]9-999']),
    description: '19 at top left, BEAUTIFUL, the year at top right; BRITISH and COLUMBIA split below. Annual colours alternate blue on white and white on blue. 1971 ran from C1 to CK37-000; the CK run is not modelled.' },
  { id: 'commercial-1972', label: 'Commercial 1972 · numeric', family: 'commercial', era: 'commercial-annual', period: [1972, 1972],
    recipe: on('commercial-1972', 'Commercial truck 1972', lookOf(cStd.w, cStd.h, C1972), SRC.c1972, base1964(cStd, 'bc-oakalla-1970', 'split')),
    palettes: [C1972], grammar: numericGrammar([[730001, 979000]], true),
    description: 'For the first time commercial trucks used the all-numeric block once reserved for passenger cars: 730-001 to 979-000, red on white, on the 1968 layout.' },
  { id: 'commercial-1973', label: 'Commercial 1973 base', family: 'commercial', era: 'commercial-decal', period: [1973, 1975],
    recipe: on('commercial-1973', 'Commercial truck 1973 base', lookOf(cStd.w, cStd.h, C1973), SRC.c1972, base1964(cStd, 'bc-oakalla-1973', 'split')),
    palettes: [C1973], grammar: numericGrammar([[500001, 764000], [30000, 39999]], true),
    description: 'Black on white 1973 base, renewed by decal in 1974 and 1975 (placed between BRITISH and COLUMBIA; there is no embossed box, so none is drawn). Serials 500-001 to 764-000, and a final over-run block 30-000 to 39-999 in 1975.' },
  { id: 'commercial-1973-no-dash', label: 'Commercial 1973 · 900,000 block', family: 'commercial', era: 'commercial-decal', period: [1975, 1975],
    recipe: on('commercial-1973-no-dash', 'Commercial truck 1973 base, 900,000 block', lookOf(cStd.w, cStd.h, C1973), SRC.c1972, base1964(cStd, 'bc-oakalla-1973', 'split', 'BEAUTIFUL', { displayText: grouped })),
    palettes: [C1973], grammar: numericGrammar([[900001, 999999]], false),
    description: 'On the 900,000 block “the dash between the third and fourth character has disappeared” (906 711). Block limits beyond 900,000 are not documented.' },
  { id: 'commercial-1976', label: 'Commercial 1976 · 99·99·AA', family: 'commercial', era: 'commercial-decal', period: [1976, 1978],
    recipe: on('commercial-1976', 'Commercial truck 1976 base', { ...cStd, ...ORANGE }, SRC.c1976, base1976(cStd, 'bc-oakalla-1973')), decals: [1976, 1978],
    grammar: g('99·99·AA, suffixes AA to DN (BB and BC not made)', ['99·99·\\A{s}', '99·99·B{s}', '99·99·C{s}', '99·99·D[A-HJ-N]'], { s: 'ABCDEFGHJKLMNPRSTVWXY' }, (s) => /·B[BC]$/.test(s)),
    description: 'Orange on white with the letters moved to the end and raised dots between the pairs (56·53·CA). BEAUTIFUL at top, BRITISH COLUMBIA and a small 76 below, and L-shaped rules forming renewal boxes in both top corners; the decal went top right. The series started at 00·01·CA and never passed DN. Size assumed 12 × 6 in. The serial is typed with the dots (the kit converts only one dash).' },
  { id: 'commercial-1979', label: 'Commercial 1979 · 99-99-AA', family: 'commercial', era: 'commercial-decal', period: [1979, 1986],
    recipe: on('commercial-1979', 'Commercial truck 1979 base', { ...cStd, ...GREEN }, SRC.c1979, base1979(cStd, 'BEAUTIFUL', {
      displayText: value => value === '15-17-FB' ? value.replaceAll('-', '·') : value }, { baseline: 97, cap: 66, gaps: { dash: 21, dot: 21 } })), dies: ACME, decals: [1980, 1985],
    palettes: [{ id: 'painted', label: 'Painted white base', background: GREEN.bg, ink: GREEN.ink }, { id: 'reflective', label: 'Reflectorized base (early 1980s)', background: '#c4cacb', ink: '#2a8a70' }],
    grammar: g('99-99-AA, suffixes FA to LY', ['99-99-[FGHJKL]{s}'], { s: 'ABCDEFGHJKLMNPRSTVWXY' }),
    description: 'Green on white, the passenger 1979 layout with BEAUTIFUL on top and a bottom-centre decal box. Suffixes ran from F to L. Some plates were on an experimental reflectorized base (FA-5380). Photos show both raised dots and dashes between the pairs. The photographed 15·17·FB uses dots.' },
  { id: 'commercial-flag', label: 'Commercial flag · 9999-AA', family: 'commercial', era: 'commercial-flag', period: [1985, 2009],
    recipe: flagClass('commercial-flag', 'Commercial truck flag base · 9999-AA', SRC.c1985, false, {}, 'bc-astro-4'), dies: DIES_FLAG_CLASSIC, decals: [1985, 2012],
    grammar: g('9999-AA (I, O, Q, U, Z excluded)', ['9999-{s}{s}'], { s: 'ABCDEFGHJKLMNPRSTVWXY' }, (s) => /-(M[ADP]|L[V-Y])$/.test(s)),
    description: 'The ordinary flag plate with no class word; commercial trucks are identified by the numbers-first 9999-AA serial, continuing from the 1979 base at 0000-MB (1985) and cycling back to AA in 1994. MA, MD and MP were skipped; LV–LY were set aside for the Veteran base (not drawn). Astrographic made the plates until about GD, then Waldale.' },
  { id: 'commercial-flag-2008', label: 'Commercial flag 2008 · AA-9999', family: 'commercial', era: 'commercial-flag', period: [2008, 2013],
    recipe: flagClass('commercial-flag-2008', 'Commercial truck flag base · AA-9999, one well', SRC.c2008, false), dies: WALDALE, decals: [2008, 2013],
    grammar: g('AM-9999 … EY-9999 (single-well run)', ['\\A[MNPRSTVWXY]-9999', '[BCDE]{s}-9999'], { s: 'ABCDEFGHJKLMNPRSTVWXY' }),
    description: 'From 2008 the serial became letters first (AA-0000 to AK were thought reserved for the Olympic base). Plates from about AL-8433 on have a single decal well; it is still there on AS-1081, BD-7943, DW-6270 and ER-8123 (2013), so the run lasted well past the AR that BCpl8s names. FD-8619 (2015) has separate day and month wells (see the two-well format). Where the change fell between ER and FD is unknown.' },
  { id: 'commercial-flag-2008-dual', label: 'Commercial flag · AA-9999, two wells', family: 'commercial', era: 'commercial-flag', period: [2008, 2025],
    recipe: flagClass('commercial-flag-2008-dual', 'Commercial truck flag base · AA-9999, two wells', SRC.c2008, true), dies: WALDALE, decals: [2008, 2023],
    grammar: g('AL-0000 to AL-7324, FA-9999 … VY-9999', ['\\AL-[0-6]999', '[FGHJ-NPRSTV]{s}-9999'], { s: 'ABCDEFGHJKLMNPRSTVWXY' }),
    description: 'Letters-first commercial serials with separate day and month/year wells: the first AL plates (to about AL-7324, such as AL-1132) and the later ones, photographed from FD-8619 on and reaching VA–VY in 2022.' },
];

// ── farm tractors (F) and farm trucks (A, G) ───────────────────────────────
/** Farm plates followed the annual colours of the year; only years marked "photographed" are checked against a farm plate. */
const assumed = (p: KitPalette, seen: readonly number[]): KitPalette => ({ ...p, label: `${p.label}${seen.includes(p.year!) ? ' (photographed)' : ' (commercial colours)'}` });
const F1955 = C1955.map((p) => (p.year === 1959 ? pal(1959, '#4a2020', '#9fe8e0', 'aqua on maroon') : p)).map((p) => assumed(p, [1959]));
const F1968 = [...C1968, C1972, C1973].map((p) => assumed(p, [1972, 1973]));
const A1955 = [pal(1961, '#e6b3bd', '#4a2028', 'maroon on pink'), ...C1955.filter((p) => p.year! >= 1962)].map((p) => assumed(p, [1961]));
const FARM_ORANGE = { bg: '#ecebe8', ink: '#d86a30' }, FARM_GREEN = { bg: '#eeeef0', ink: '#2a8a5a' };
/** 1974 base: 19 BEAUTIFUL 74 on top, decal between BRITISH and COLUMBIA (no embossed box). */
const layout1974 = (id: string, label: string, source: Source, ink: string) =>
  on(id, label, { ...cStd, bg: FARM_ORANGE.bg, ink }, source, base1964(cStd, 'bc-oakalla-1973', 'split'));
const P1974 = (ink: string) => [pal(1974, FARM_ORANGE.bg, ink, 'orange on white')];

const b1948 = { w: 287 };
const farm: Spec[] = [
  { id: 'farm-tractor-1948', label: 'Farm tractor 1948 · F', family: 'farm', era: 'farm-annual', period: [1948, 1948],
    recipe: layoutStacked('farm-tractor-1948', 'Farm tractor 1948', lookOf(287, 137, pal(1948, '#1f5a3a', '#e0e0d8', '')), SRC.farm, 'short', 'bc-early-1940', {
      // Figures are set to the right-hand end; a missing first figure leaves its block empty (F·  160).
      displayText: (serial) => serial.replace('-', '·').replace(/·(?=\d{3}$)/, /^F-/.test(serial) ? '· ' : '·'),
      blocks: { width: units(b1948, 49), separators: { '·': units(b1948, 20), ' ': units(b1948, 49) } } }),
    palettes: [pal(1948, '#1f5a3a', '#e0e0d8', 'white on green')], grammar: g('F-999, F9-999', ['F-[1-9]99', 'F-[1-9]9', 'F[1-9]-999']),
    description: 'The first F plates for farm tractors (1948), on the passenger layout of the year with the year stacked at right and no FARM legend (F-160). Size assumed from the 1947–48 passenger base (287 × 137 mm).' },
  { id: 'farm-tractor-1955', label: 'Farm tractor 1955–63', family: 'farm', era: 'farm-annual', period: [1955, 1963],
    recipe: on('farm-tractor-1955', 'Farm tractor 1955–63', lookOf(cStd.w, cStd.h, F1955[0]), SRC.farm, base1955(cStd)),
    palettes: F1955, grammar: g('F999, F9-999, F99-999', ['F[1-9]99', 'F[1-9]-999', 'F[1-9]9-999']),
    description: 'F plates on the 1955–63 layout. Farm plates took the annual colours of other types that year; only 1959 (aqua on maroon, F641) is photographed, the other palettes use the commercial colours of the year.' },
  { id: 'farm-tractor-1968', label: 'Farm tractor 1968–73', family: 'farm', era: 'farm-annual', period: [1968, 1973],
    recipe: on('farm-tractor-1968', 'Farm tractor 1968–73', lookOf(cStd.w, cStd.h, F1968[4]), SRC.farm, base1964(cStd, 'bc-oakalla-1970', 'split')),
    palettes: [F1968[4], F1968[5], ...F1968.slice(0, 4)], grammar: g('F9-999, F99-999', ['F[1-9]-999', 'F[1-9]9-999']),
    description: 'F plates on the 19 BEAUTIFUL yy layout; 1972 red on white (F10-495) and 1973 black on white (F10-480) are photographed, 1968–71 use the commercial colours of the year. F was used solely for tractors from 1961.' },
  { id: 'farm-tractor-1974', label: 'Farm tractor 1974 base', family: 'farm', era: 'farm-decal', period: [1974, 1978],
    recipe: layout1974('farm-tractor-1974', 'Farm tractor 1974 base', SRC.farm, FARM_ORANGE.ink), palettes: P1974(FARM_ORANGE.ink),
    grammar: g('F99-999', ['F[1-9]9-999']),
    description: 'Orange on white 19 BEAUTIFUL 74 base (F10-261), renewed by decal between BRITISH and COLUMBIA; there is no embossed box, so none is drawn.' },
  { id: 'farm-tractor-1976', label: 'Farm tractor 1976 base', family: 'farm', era: 'farm-decal', period: [1976, 1978],
    recipe: on('farm-tractor-1976', 'Farm tractor 1976 base', { ...cStd, ...FARM_ORANGE }, SRC.farm, base1976(cStd, 'bc-oakalla-1973', 'BEAUTIFUL', afterPrefix)), decals: [1976, 1978],
    grammar: g('F99-999 (a new-old-stock block F00-080 to F00-091 is known)', ['F[0-5]9-999']),
    description: 'The 1976 layout with corner renewal boxes, BEAUTIFUL on top and 76 bottom right (F00-080). Size assumed 12 × 6 in.' },
  { id: 'farm-tractor-1979', label: 'Farm tractor 1979 base', family: 'farm', era: 'farm-decal', period: [1979, 1986],
    recipe: on('farm-tractor-1979', 'Farm tractor 1979 base', { ...cStd, ...FARM_GREEN }, SRC.farm, base1979(cStd, 'BEAUTIFUL')), dies: ACME, decals: [1980, 1985],
    grammar: g('F60-000 to F65-999', ['F6[0-5]-999']),
    description: 'Green on white 1979 base (F60-925). 6,000 plates were made but few were issued; the exact start number is not documented.' },
  { id: 'farm-tractor-flag', label: 'Farm tractor flag · F9-9999', family: 'farm', era: 'farm-flag', period: [1985, 2012],
    recipe: flagClass('farm-tractor-flag', 'Farm tractor flag base · one well', SRC.farm, false), dies: DIES_FLAG, decals: [1985, 2012],
    grammar: g('F6-6000 onward (F9-9999 format)', ['F6-[6-9]999', 'F[7-9]-9999']),
    description: 'The ordinary flag plate with no FARM legend; the serial continues from the 1979 base at F66-000, shown as F6[flag]6000 (F6-6373). Single decal well.' },
  { id: 'farm-tractor-flag-dual', label: 'Farm tractor flag · two wells', family: 'farm', era: 'farm-flag', period: [2013, 2025],
    recipe: flagClass('farm-tractor-flag-dual', 'Farm tractor flag base · two wells', SRC.farm, true), dies: WALDALE, decals: [2013, 2023],
    grammar: g('F7-0000 onward', ['F[7-9]-9999']),
    description: 'Later farm tractor plates with separate day and month/year wells (F7-1450, 2020); plates beyond F7-0999 use Waldale dies. When the wells changed on this series is not documented.' },
  { id: 'farm-truck-1961', label: 'Farm truck 1961–63 · A', family: 'farm', era: 'farm-annual', period: [1961, 1963],
    recipe: on('farm-truck-1961', 'Farm truck 1961–63', lookOf(cStd.w, cStd.h, A1955[0]), SRC.farmTruck, base1955(cStd)),
    palettes: A1955, grammar: g('A9-999, A99-999', ['\\A[1-9]-999', '\\A[1-9]9-999']),
    description: 'In 1961 farm trucks got their own A prefix, on the annual 1955–63 layout (A7-933, maroon on pink). 1962–63 use the commercial colours of the year.' },
  { id: 'farm-truck-1974', label: 'Farm truck 1974 base', family: 'farm', era: 'farm-decal', period: [1974, 1978],
    recipe: layout1974('farm-truck-1974', 'Farm truck 1974 base', SRC.farmTruck, '#e06a35'), palettes: P1974('#e06a35'),
    grammar: g('A99-999', ['\\A[1-9]9-999']),
    description: 'Orange on white 19 BEAUTIFUL 74 base (A67-086), renewed by decal between BRITISH and COLUMBIA; no embossed box.' },
  { id: 'farm-truck-1976', label: 'Farm truck 1976 base', family: 'farm', era: 'farm-decal', period: [1976, 1978],
    recipe: on('farm-truck-1976', 'Farm truck 1976 base', { ...cStd, bg: FARM_ORANGE.bg, ink: '#e06a35' }, SRC.farmTruck, base1976(cStd, 'bc-oakalla-1973', 'BEAUTIFUL', afterPrefix)), decals: [1976, 1978],
    grammar: g('A00-000 to A14-999', ['\\A0[0-9]-999', '\\A1[0-4]-999']),
    description: 'The 1976 corner-box layout (A00-314, with a 77 decal top right). The 1979 series began where this one ended, at A15-000. Size assumed 12 × 6 in.' },
  { id: 'farm-truck-1979', label: 'Farm truck 1979 base', family: 'farm', era: 'farm-decal', period: [1979, 1986],
    recipe: on('farm-truck-1979', 'Farm truck 1979 base', { ...cStd, bg: FARM_GREEN.bg, ink: '#2a9a5a' }, SRC.farmTruck, base1979(cStd, 'BEAUTIFUL')), dies: ACME, decals: [1980, 1985],
    grammar: g('A15-000 to A74-999', ['\\A1[5-9]-999', '\\A[2-6]9-999', '\\A7[0-4]-999']),
    description: 'Green on white 1979 base (A25-411); the serial ran from A15-000 to A74-999.' },
  { id: 'farm-truck-flag', label: 'Farm truck flag · A9-9999 / G9-9999', family: 'farm', era: 'farm-flag', period: [1985, 2012],
    recipe: flagClass('farm-truck-flag', 'Farm truck flag base · one well', SRC.farmTruck, false, {}, 'bc-astro-4'), dies: DIES_FLAG_CLASSIC, decals: [1985, 2012],
    grammar: g('A9-9999 (A75-000 on, then from A00-000), then G0-0000 onward', ['\\A9-9999', 'G9-9999']),
    description: 'The ordinary flag plate with no FARM legend. The A series continued from A75-000 (A8-4688), restarted at A00-000, and about 1999 gave way to G0-0000 (G1-3660). Astrographic dies to about G1-9000, then Waldale.' },
  { id: 'farm-truck-flag-dual', label: 'Farm truck flag · two wells', family: 'farm', era: 'farm-flag', period: [2013, 2025],
    recipe: flagClass('farm-truck-flag-dual', 'Farm truck flag base · two wells', SRC.farmTruck, true), dies: WALDALE, decals: [2013, 2023],
    grammar: g('G9-9999', ['G9-9999']),
    description: 'Later G plates with separate day and month/year wells (G5-9619, 2017). Where on the G series the wells changed is not documented.' },
  { id: 'farm-truck-2025', label: 'Farm truck 2025 · 99-999A', family: 'farm', era: 'farm-flag', period: [2025, 2025],
    recipe: flagClass('farm-truck-2025', 'Farm truck flag base · 2025 format', SRC.farmTruck, false, { decal: null, extraWells: [] }), dies: WALDALE,
    grammar: g('00-001A onward (shown 00[flag]452A)', ['0[0-9]-999\\A']),
    description: 'ICBC announced that G9-9999 would be followed by 00001A; the flag sits after the second figure (00-452A). Only one framed photo is known, so the absence of decal wells (as on 2025 passenger plates) is assumed.' },
];

// ── trailers ────────────────────────────────────────────────────────────────
const T1949: KitPalette[] = [pal(1949, '#d8a840', '#302820', 'black on yellow'), pal(1952, '#c8c8c8', '#202020', 'black on aluminium'),
  pal(1960, '#30c8c0', '#301818', 'maroon on turquoise'), pal(1971, '#1a70c8', '#e8f0f8', 'white on blue')];
// Every annual colour below has a photographed utility-trailer specimen. These
// are approximate aged-paint readings, not passenger-year colour assumptions.
const U1955: KitPalette[] = [
  pal(1955, '#e8b040', '#303030', 'black on yellow'),
  pal(1956, '#24262b', '#e8bd35', 'yellow on black'),
  pal(1957, '#ebece5', '#20374b', 'dark blue on white'),
  pal(1958, '#d5bd66', '#315d3d', 'green on gold'),
  pal(1959, '#40242c', '#6ccaca', 'turquoise on maroon'),
  pal(1960, '#64d6d0', '#48242e', 'maroon on turquoise'),
  pal(1961, '#dcb7b3', '#422c30', 'maroon on pink'),
  pal(1962, '#512c36', '#e7bebd', 'pink on maroon'),
  pal(1963, '#2680bf', '#eeeae0', 'white on blue'),
  pal(1964, '#ebeee8', '#2674a7', 'blue on white'),
  pal(1965, '#2a80c8', '#f0f4f8', 'white on blue'),
  pal(1966, '#ecede8', '#215e91', 'blue on white'),
  pal(1967, '#edeee7', '#ad302c', 'red on white'),
  pal(1968, '#e9eae3', '#245d8b', 'blue on white'),
  pal(1969, '#215c9a', '#eaece3', 'white on blue'),
];
const U1970: KitPalette[] = [
  pal(1970, '#eeeeee', '#2a60b0', 'blue on white'),
  pal(1971, '#2463a5', '#e8ece5', 'white on blue'),
  pal(1972, '#eeeee5', '#b6352d', 'red on white'),
  pal(1973, '#e8eae4', '#222426', 'black on white'),
];
const utilityPhoto = (file: string, title: string) => ({title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/images/Trailer/Utility%20Trailer/${file}`});
const UTILITY_ANNUAL_REFERENCES = [
  '1955-33672', '1956-22375', '1957-40845', '1958-45689', '1959-31771',
  '1960-29686', '1961-23550', '1962-55386', '1963-35732', '1964-70601',
  '1965-74299', '1966-77906', '1967-78928', '1968-90003', '1969-86408',
].map(name => utilityPhoto(`${name}.jpg`, `Utility trailer ${name} · Ron Garay Collection`));
/** Inspected M/C TRAILER renewals, not the same-year passenger decal palette. */
const UTILITY_1974_DECALS: readonly BcDecal[] = [
  {year: 1975, variant: 'utility', style: 'annual', background: '#126332', ink: '#d9b328', serialInk: '#171717', digits: 7,
    colours: 'green / yellow · M/C TRAILER · portrait', image: utilityPhoto('1974-230354(XL).jpg', '').url,
    specimen: {system: 'utility-annual', aspect: .85, crop: [840, 70, 1125, 405], month: null, control: '3206035',
      reviewNote: 'Portrait green/yellow label: BRITISH / COLUMBIA, full-width yellow control strip, M/C TRAILER, full 1975 below. Bounds are a viewing crop; dimensions, clean edges and print outlines remain approximate.',
      photoInspected: true, reviewedOn: '2026-11-28', sourceSha256: '4fa10cf4adae1f475a5ead0d3a928d016ee4ec1dc4ce80801ecb5c260d429bdd', sourcePixels: [2000, 1321], barcodeDecoded: false,
      thumbnail: utilityPhoto('1974-230354.jpg', '').url}},
  {year: 1976, variant: 'utility', style: 'annual', background: '#242a29', ink: '#dfdfc6', serialInk: '#171717', digits: 6,
    colours: 'dark / cream · M/C-TRAILER', image: utilityPhoto('1976-434954(XL).jpg', '').url,
    specimen: {system: 'utility-annual', aspect: 1.55, crop: [645, 135, 885, 292], month: null, control: '334871',
      reviewNote: 'BRITISH / COLUMBIA upper left, pale dogwood upper right, 76 M/C-TRAILER across the middle, six-digit control on pale panel. This source is worn and retains an older decal beneath it.',
      photoInspected: true, reviewedOn: '2026-11-28', sourceSha256: '27004c01d958e7910e96c0b1c10f751b443b80ac7628490c09eecc9d10075663', sourcePixels: [1500, 1002], barcodeDecoded: false,
      thumbnail: utilityPhoto('1976-434954.jpg', '').url}},
  {year: 1977, variant: 'utility', style: 'annual', background: '#9f2939', ink: '#e9e3d6', serialInk: '#171717', digits: 7,
    colours: 'red / cream · M/C-TRAILER', image: utilityPhoto('1977-C01800(XL).jpg', '').url,
    specimen: {system: 'utility-annual', aspect: 1.58, crop: [645, 75, 895, 255], month: null, control: '4055437',
      reviewNote: 'Stacked BC upper left, 77 centrally, dogwood upper right, M/C-TRAILER above the pale seven-digit control panel. Colour and font candidates remain approximate.',
      photoInspected: true, reviewedOn: '2026-11-28', sourceSha256: '1efe48b37110ca519b072675eb2d84fa9db5694998c8d271ac096224f27334a6', sourcePixels: [1500, 990], barcodeDecoded: false,
      thumbnail: utilityPhoto('1977-C01800.jpg', '').url}},
  {year: 1978, variant: 'utility', style: 'annual', background: '#315c3c', ink: '#d6b137', serialInk: '#25271e', digits: 7,
    colours: 'green / yellow · MC / TRLR side columns', image: utilityPhoto('1978-499485(XL).jpg', '').url,
    specimen: {system: 'utility-annual', aspect: 1.9, crop: [355, 93, 641, 269], month: null, control: '3205043',
      reviewNote: 'Green upper field, yellow 78 and stacked BC, MC at left and TRLR at right; yellow full-width control strip below. A second specimen, 262683/control 3297253, confirms this layout.',
      photoInspected: true, reviewedOn: '2026-11-28', sourceSha256: '191211c394f03eccc335b11ae719c694579ca62e83b184e4f8529eff87bd29ca', sourcePixels: [1500, 971], barcodeDecoded: false,
      thumbnail: utilityPhoto('1978-499485.jpg', '').url}},
];
const TR_GREEN = { bg: '#f0f4f0', ink: '#2a9a60' };
const S_NOZ = 'ABCDEFGHJKLMNPRSTVWXY';
const trailerSmall = (w: number, h: number, p: KitPalette): Look => lookOf(w, h, p);

const trailer1949 = (b: Look) => recipe('trailer-1949', 'Trailer 1949–71', b, SRC.trailer, {
  holeAt: { x: [0.2, 0.8], y: [0.075, 0.925] }, ...smallBC(b, 'TRAILER', 'bc-oakalla-1955') });
const utility1955 = (id: string, b: Look, stacked: boolean) => recipe(id, stacked ? 'Utility trailer 1955–69' : 'Utility trailer 1970–73', b, SRC.utility, {
  holeAt: { x: [0.2, 0.8], y: [0.075, 0.925] }, ...smallUtility(b, stacked) });
/** A photographed one-off error; do not infer a full unrecorded over-run range. */
const utility1968Error = utility1955('trailer-utility-1968-error', trailerSmall(UTIL.w, UTIL.h, U1955[13]), false);
utility1968Error.label = '1968 utility trailer error · 101105';
utility1968Error.legends = utility1968Error.legends.filter(t => t.role !== 'trailer');
utility1968Error.serial = {...utility1968Error.serial, die: 'bc-utility-1968-error-narrow', specimenRuns: {
  '101105': [...'101105'].map((text, index) => ({text, x: [30, 59, 88, 118, 148, 178][index], baseline: 83.4, cap: 43.7,
    die: index === 3 ? 'bc-utility-1968-error-wide-one' : 'bc-utility-1968-error-narrow', role: `serial-occurrence-${index}`})),
}};
utility1968Error.note = 'Source-specific 1968 over-run/error specimen 101105: six figures, top-right 68 and no TRAILER legend. The first and third characters use a narrow shouldered 1; the fourth uses a wider horizontal-head 1. These independently reconstructed occurrences remain research candidates from a small photograph, not recovered dies or a general mixed-die rule. The extra allotment and precise manufacturing sequence are inferred by BCpl8s, not an official complete serial range.';

/** UYM is the separate Olympic utility type, never an ordinary U-series output. */
const utilityUGrammar = (): SerialGrammar => g('UAA-00A onward (UYM belongs to the Olympic utility type)',
  ['U{first}{s}-99{s}', 'UY{second}-99{s}'],
  {s: S_NOZ, first: S_NOZ.replace('Y', ''), second: S_NOZ.replace('M', '')});
const SMALL_1974_HOLES = { holeAt: { x: [0.165, 0.835], y: [0.09, 0.91] } };
const floaterLook: Look = { ...cStd, bg: '#f4f4f4', ink: '#202020' };
/** Early small trailer stamps: BC/date and T/TR are independent of the number. */
function earlyTrailer(id: string, label: string, w: number, h: number, prefix: boolean): KitRecipe {
  const b = {w, h, bg: prefix ? '#265b43' : '#dfaa24', ink: prefix ? '#e4e0d2' : '#202019'};
  return recipe(id, label, b, SRC.trailer, {
    holeGeometry: [
      {cx: w * 0.5, cy: h * 0.115, width: 20, height: 5.2, rx: 2.6},
      {cx: w * 0.5, cy: h * 0.925, width: 20, height: 5.2, rx: 2.6},
      ...(prefix ? [{cx: w * 0.17, cy: h * 0.075, r: 2.1}, {cx: w * 0.825, cy: h * 0.075, r: 2.1}]
        : [{cx: w * 0.935, cy: h * 0.11, r: 1.8}]),
    ],
    // Measured on the longer 1931 and 1936 plates and on 1925 BC323; the short 1927 plate keeps its fractions.
    legends: w > 180 ? [across(b, 'BC', 19, 82, 86.5, 67.5, 'bc-trailer-early-bc', 'bc'), across(b, '{yyyy}', 22, 82, 133, 32, 'bc-trailer-early-date', 'year')]
      : prefix ? [T(b, 'BC', 0.154, 0.558, 0.405, 'bc-trailer-early-bc', 'bc', 0.247), T(b, '{yyyy}', 0.166, 0.865, 0.185, 'bc-trailer-early-date', 'year', 0.258)]
        : [across(b, 'BC', 20, 96, 97, 75, 'bc-trailer-early-bc', 'bc'), across(b, '{yyyy}', 20, 96, 148, 33, 'bc-trailer-early-date', 'year')],
    serial: w > 180 ? serialOn(b, { x: 204.5, baseline: 124, cap: h * 0.636 * 300 / w, pitch: 36.4, max: 150 }, 'bc-trailer-early-serial',
      { prefix: { x: w * 0.377, baseline: h * 0.706, cap: h * 0.388, maxWidth: w * 0.23, die: 'bc-trailer-early-prefix' } }) : SER(b, prefix ? 0.711 : 0.555, 0.819, 0.636, prefix ? 0.49 : 0.56, 'bc-trailer-early-serial',
      prefix ? {prefix: {x: w * 0.377, baseline: h * 0.706, cap: h * 0.388, maxWidth: w * 0.23, die: 'bc-trailer-early-prefix'}} : {}),
    note: 'Source-led upright early trailer construction with separate BC/date and smaller T/TR stamps. Shared visible forms do not establish identical physical dies. Smooth contours, dimensions and aged paint colours remain approximate.',
  });
}
const floater1983 = base1979(cStd, 'TRLR.FLOATER', { die: 'bc-hisigns-1982' }, { x: 145, gaps: { dash: 29 } });
floater1983.legends = [across(cStd, '83', 11, 38, 25, 14.4, 'bc-class-1979', 'base-year'), ...floater1983.legends];
const trailers: Spec[] = [
  { id: 'trailer-1921', label: 'Trailer 1921–22 · monogram', family: 'trailer', era: 'trailer-early', period: [1921, 1922],
    recipe: recipe('trailer-1921', 'Trailer 1921–22', { w: 180, h: 104, bg: '#e0b52c', ink: '#3a3a20' }, SRC.trailer, {
      holeAt: { x: [0.25, 0.8], y: [0.07] },
      art: [{ art: 'bc-monogram', x: 180 * 0.03, y: 104 * 0.1, width: 180 * 0.24, height: 104 * 0.5, color: '#3a3a20' }],
      legends: [T({ w: 180, h: 104, bg: '', ink: '' }, '1921', 0.15, 0.93, 0.17, 'bc-block-1918', 'year', 0.24)],
      serial: SER({ w: 180, h: 104, bg: '', ink: '' }, 0.64, 0.86, 0.66, 0.62, 'bc-block-1918') }),
    palettes: [pal(1921, '#e0b52c', '#3a3a20', 'green on yellow')], grammar: numericGrammar([[1, 1000]], false),
    description: 'Motorcycle-style trailer plates without a prefix: the interlaced BC monogram above the year at left (1921: green on yellow, a reverse of the passenger colours). No size is stated; the documented 1927 size (180 × 104 mm, approximate) is used. The interlaced monogram is retained only for 1921–22; from 1923 use the separate upright-BC preset. This reconstruction is fixed at the photographed 1921 year.' },
  { id: 'trailer-1923', label: 'Trailer 1923–26 · BC', family: 'trailer', era: 'trailer-early', period: [1923, 1926],
    recipe: earlyTrailer('trailer-1923', 'Trailer 1923–26', 180, 104, false),
    palettes: [pal(1925, '#dfaa24', '#202019', 'black on yellow'), pal(1923, '#d6ae28', '#264326', 'green on yellow'), pal(1924, '#e0dccb', '#292820', 'dark on light'), pal(1926, '#252d30', '#d7c39a', 'light on dark')],
    grammar: numericGrammar([[1, 1000]], false),
    description: 'From 1923 the interlaced monogram was replaced by upright BC above the four-digit date at left. The same narrow rounded BC reconstruction is used on later prefixed trailers; its physical tooling identity is unconfirmed. 1925 BC323 provides the principal reference. Colours and the 180 × 104 mm size remain approximate.' },
  { id: 'trailer-1927', label: 'Trailer 1927–30 · small T', family: 'trailer', era: 'trailer-early', period: [1927, 1930],
    recipe: earlyTrailer('trailer-1927', 'Trailer 1927–30', 180, 104, true),
    palettes: [pal(1927, '#c36937', '#2b2823', 'dark on orange (rusted reference)'), pal(1928, '#282824', '#d8b243', 'yellow on dark')],
    grammar: g('T999, T9999', ['T[1-9]', 'T[1-9]9', 'T[1-9]99', 'T[1-9]999']),
    description: 'From 1927 a smaller T stamp precedes full-height figures. BC and the date remain separate at left. 1927 T439 and 1928 T118 support the upright small-format construction; this is not an automatic assignment to the slanted passenger alphabet. 180 × 104 mm is approximate and documented. Unlisted years are not inferred from colour or photograph dates.' },
  { id: 'trailer-1931', label: 'Trailer 1931–35 · longer small-T plate', family: 'trailer', era: 'trailer-early', period: [1931, 1935],
    recipe: earlyTrailer('trailer-1931', 'Trailer 1931–35', 205, 104, true),
    palettes: [pal(1931, '#edece5', '#242725', 'black on white'), pal(1935, '#b37642', '#27261e', 'dark on orange (aged reference)')],
    grammar: g('T999, T9999', ['T[1-9]', 'T[1-9]9', 'T[1-9]99', 'T[1-9]999']),
    description: '1931 T1159, 1933 T164 and 1935 T263 show a longer approximately 2:1 body than the documented 1927 180 × 104 mm plate. This separate reconstruction estimates 205 × 104 mm from that photographed aspect; the first longer issue year and physical tooling identity are unconfirmed. Upright BC/date and the smaller T are independent of full-height numerals.' },
  { id: 'trailer-1936', label: 'Trailer 1936–48 · small T/TR', family: 'trailer', era: 'trailer-early', period: [1936, 1948],
    recipe: earlyTrailer('trailer-1936', 'Trailer 1936–48', 205, 104, true),
    palettes: [pal(1936, '#265b43', '#e4e0d2', 'white on green'), pal(1937, '#e5e0c9', '#22251c', 'black on light'), pal(1939, '#c3a341', '#2d291c', 'black on yellow'), pal(1940, '#29251f', '#ccb158', 'yellow on black'), pal(1948, '#174d36', '#e5e5d2', 'white on green')],
    grammar: g('T999, T9999; TR999 in 1948', ['T[1-9]', 'T[1-9]9', 'T[1-9]99', 'T[1-9]999', 'TR[1-9]99']),
    description: 'Longer 205 × 104 mm trailer base with the same upright BC construction at left and a separately sized T before the figures. Both T and R are smaller on the documented 1948 TR510. 1936 T1941, 1937 T2458, 1939 T242, 1940 T772 and 1948 TR510 were cross-checked; exact common physical tooling is unconfirmed. TR was a small 1948 run; validation checks format, not the issue year.' },
  { id: 'trailer-1949', label: 'Trailer 1949–71 · TRAILER', family: 'trailer', era: 'trailer-annual', period: [1949, 1971],
    recipe: trailer1949(trailerSmall(205, 130, T1949[0])), palettes: T1949, grammar: numericGrammar([[1, 99999]], false),
    description: 'The full word TRAILER across the top with the year, and B over C at left; numbers without prefix. 205 × 130 mm (approximate, documented). Aluminium in 1952. Commercial trailers kept this plate to 1971; palettes are the photographed years (1949, 1952, 1960, 1971).' },
  { id: 'trailer-comm-1972', label: 'Commercial trailer 1972 · COMM-TLR-', family: 'trailer', era: 'trailer-decal', period: [1972, 1972],
    recipe: on('trailer-comm-1972', 'Commercial trailer 1972', { ...cStd, bg: '#f4f8f4', ink: '#d83030' }, SRC.trailer, base1964(cStd, 'bc-oakalla-1970', 'top-year', 'COMM-TLR-')),
    palettes: [pal(1972, '#f4f8f4', '#d83030', 'red on white')], grammar: g('999-999', ['[1-9]99-999']),
    description: 'Commercial trailers moved to the standard 12 × 6 in plate in 1972, red on white like the other types that year, with COMM-TLR- and 72 across the top (the page text says COMM-TRL-, but the plates read COMM-TLR-).' },
  { id: 'trailer-comm-1973', label: 'Commercial trailer 1973 base', family: 'trailer', era: 'trailer-decal', period: [1973, 1975],
    recipe: on('trailer-comm-1973', 'Commercial trailer 1973 base', { ...cStd, bg: '#ecece8', ink: '#202020' }, SRC.trailer, base1964(cStd, 'bc-oakalla-1973', 'top-year', 'COMM-TLR-', { displayText: grouped })),
    palettes: [pal(1973, '#ecece8', '#202020', 'black on white')], grammar: numericGrammar([[1000, 999999]], false),
    description: 'Black on white 1973 base with COMM-TLR- 73 (183486, no separator), renewed by decal: lower left in 1974 and lower centre in 1975. No embossed decal box, so none is drawn.' },
  { id: 'trailer-comm-1976', label: 'Commercial trailer 1976 · 999·99A', family: 'trailer', era: 'trailer-decal', period: [1976, 1978],
    recipe: on('trailer-comm-1976', 'Commercial trailer 1976 base', { ...cStd, bg: '#f0f0f0', ink: '#e06a30' }, SRC.trailer, base1976(cStd, 'bc-oakalla-1973', 'COMM-TLR-')), decals: [1976, 1978],
    grammar: g('999-99A (single-letter suffix, first used in 1976)', ['999-99{s}'], { s: S_NOZ }),
    description: 'Orange on white 1976 layout with COMM-TLR- on top and renewal boxes in both top corners (013-99V; the upper right box was used from 1978). Size assumed 12 × 6 in.' },
  { id: 'trailer-comm-1979', label: 'Commercial trailer 1979 · COMM. TLR.', family: 'trailer', era: 'trailer-decal', period: [1979, 1986],
    recipe: on('trailer-comm-1979', 'Commercial trailer 1979 base', { ...cStd, ...TR_GREEN }, SRC.trailer, base1979(cStd, 'COMM. TLR.', {}, { x: 151.3, pitch: 42, gaps: { dash: 23 } })), dies: ACME, decals: [1980, 1985],
    grammar: g('999-99A from the W suffix', ['999-99[WXY]']),
    description: 'Green on white 1979 base reading COMM. TLR. on top, with the standard bottom-centre decal box; the series restarted at the W suffix (290-76W).' },
  { id: 'trailer-comm-flag', label: 'Commercial trailer flag · 9999-9A', family: 'trailer', era: 'trailer-flag', period: [1985, 2012],
    recipe: flagClass('trailer-comm-flag', 'Commercial trailer flag base · one well', SRC.trailer, false, {}, 'bc-astro-4'), dies: DIES_FLAG_CLASSIC, decals: [1985, 2012],
    grammar: g('9999-9A (Z excluded; U went to the Olympic base)', ['9999-9{s}'], { s: S_NOZ }),
    description: 'The ordinary flag plate: “the first time since 1949 that the plate did not display the word Trailer”. Serial 9999[flag]9A (6400-7Y). From about 2004 commercial trailers carried a non-expiring decal (not drawn as a format).' },
  { id: 'trailer-comm-flag-dual', label: 'Commercial trailer flag · two wells', family: 'trailer', era: 'trailer-flag', period: [2013, 2025],
    recipe: flagClass('trailer-comm-flag-dual', 'Commercial trailer flag base · two wells', SRC.trailer, true), dies: WALDALE, decals: [2013, 2023],
    grammar: g('9999-9A', ['9999-9{s}'], { s: S_NOZ }),
    description: 'Later commercial trailer plates with separate day and month/year wells (0071-5J, 2018, carrying the NON-EXP decal).' },
  { id: 'trailer-utility-1955', label: 'Utility trailer 1955–69', family: 'trailer', era: 'trailer-annual', period: [1955, 1969],
    recipe: utility1955('trailer-utility-1955', trailerSmall(UTIL.w, UTIL.h, U1955[0]), true), palettes: U1955, grammar: numericGrammar([[1, 99999]], false),
    references: UTILITY_ANNUAL_REFERENCES,
    description: 'Five-digit B.C. UTILITY / TRAILER plates with the date stacked at right. All fifteen 1955–69 year/colour choices have photographed utility-trailer references, including the 1969 Type I. The 1968 error and 1969 six-digit Type II have separate presets. This shared layout retains approximate tooling and fixing geometry; early round-hole and later slot details are not certified by a palette change. Nominal 5 × 8 in; validation checks the supported format, not a year-specific allocation.' },
  { id: 'trailer-utility-1968-error', label: 'Utility trailer 1968 · error specimen 101105', family: 'trailer', era: 'trailer-annual', period: [1968, 1968],
    recipe: utility1968Error, palettes: [U1955[13]],
    grammar: {blocks: [], hint: '101105 (the photographed error specimen)', custom: {generate: () => '101105', test: serial => serial === '101105'}},
    references: [utilityPhoto('1968-101105(mid).jpg', '1968 utility trailer 101105 · missing TRAILER legend and mixed numeral dies')],
    description: 'The photographed 1968 over-run/error plate 101105 has six digits, 68 at top right and no TRAILER legend. The first and third characters have narrow shouldered 1s; the fourth has a wider horizontal-head 1. These source-specific occurrences are separate research reconstructions. No complete error-plate range, original tooling identity or precise manufacture sequence is asserted.' },
  { id: 'trailer-utility-1969-six-digit', label: 'Utility trailer 1969 · six-digit Type II', family: 'trailer', era: 'trailer-annual', period: [1969, 1969],
    recipe: {...utility1955('trailer-utility-1969-six-digit', trailerSmall(UTIL.w, UTIL.h, U1955[14]), false), label: '1969 utility trailer · six-digit Type II'},
    palettes: [U1955[14]], grammar: numericGrammar([[100000, 151000]], false),
    references: [utilityPhoto('1969-109413(mid).jpg', '1969 utility trailer 109413 · six-digit Type II · Ron Garay Collection'), utilityPhoto('1969-85505(mid).jpg', '1969 utility trailer 85505 · stacked-date Type I · Ron Garay Collection')],
    description: 'The six-digit 1969 Type II (109413) moves 69 to the top right, alongside B.C. UTILITY; TRAILER remains below. It overlaps the five-digit stacked-date Type I. The source page mentions both 1969 and 1970 for the layout transition, so this observed 1969 form is retained explicitly. The listed 1969 allotment ends at 151000; no precise serial boundary between tooling batches is asserted.' },
  { id: 'trailer-utility-1970', label: 'Utility trailer 1970–73', family: 'trailer', era: 'trailer-annual', period: [1970, 1973],
    recipe: utility1955('trailer-utility-1970', trailerSmall(UTIL.w, UTIL.h, U1970[0]), false),
    palettes: U1970, grammar: numericGrammar([[25001, 240000], [300001, 467000]], false),
    references: ['1970-99896', '1971-224402', '1972-446888', '1973-412510'].map(name => utilityPhoto(`${name}.jpg`, `Utility trailer ${name} · Ron Garay Collection`)),
    description: 'Top-right two-digit year, B.C. UTILITY above and TRAILER below. Photographed palettes cover 1970 blue/white, 1971 white/blue, 1972 red/white and 1973 black/white. Both five- and six-digit numbers are supported. Published blocks are 25001–159000 (1970), 100001–240000 (1971), 300001–460000 (1972) and 300001–467000 (1973); validation uses their union, not an actual registration or a guarantee for the selected year. The same arrangement is already photographed in 1969 Type II. Nominal 5 × 8 in.' },
  { id: 'trailer-utility-1974', label: 'Utility trailer 1974 base', family: 'trailer', era: 'trailer-decal', period: [1974, 1978],
    recipe: on('trailer-utility-1974', 'Utility trailer 1974 base', { ...UTIL, bg: '#f2f2f2', ink: '#e8742a' }, SRC.utility, small1974(utilBase, 'TRAILER', '74'),
      {...SMALL_1974_HOLES, decal: {...box({...UTIL, bg: '', ink: ''}, 0.415, 0.035, 0.585, 0.3), frame: false}}), decalChoices: UTILITY_1974_DECALS,
    grammar: { ...numericGrammar([[40001, 80000], [100000, 999999]], false), blocks: [{ pattern: '[BC]99-999' }], hint: '40001–80000, six-digit numbers, later B99-999 and C99-999' },
    references: [utilityPhoto('1974-230354(XL).jpg', '1974 utility base 230354 · 1975 renewal at top centre'), utilityPhoto('1978-62872.jpg', '1974 utility base 62872 · 1978 renewal · Tom Lindner Collection'), utilityPhoto('1976-434954(XL).jpg', '1974 utility base 434954 · six-digit 1976 renewal control'), utilityPhoto('1977-C01800(XL).jpg', '1974 utility base C01-800 · 1977 renewal · Ron Garay Collection'), utilityPhoto('1978-499485(XL).jpg', '1974 utility base 499485 · green/yellow 1978 renewal · Ron Garay Collection')],
    description: 'UTILITY was dropped: orange-on-white B.C. / 74 / TRAILER base. Includes six-digit plates, the published 1976 five-digit block 40001–80000 (62872 photographed with a 1978 decal), and B/C letter runs. Photographed 1975–78 M/C TRAILER renewals occupy the top centre without an embossed box; the stamped base year remains 74. These renewals have their own colours, layout and control-digit counts, distinct from the passenger choices. Source filename and renewal year do not establish the plate manufacture date. Nominal 5 × 8 in.' },
  { id: 'trailer-utility-1979', label: 'Utility trailer 1979 base', family: 'trailer', era: 'trailer-decal', period: [1979, 1986],
    recipe: on('trailer-utility-1979', 'Utility trailer 1979 base', { ...UTIL, bg: '#f4f4f4', ink: '#2a9a60' }, SRC.utility, small1979(utilBase, 'TRAILER'), SMALL_1974_HOLES), dies: ACME, decals: [1980, 1986],
    grammar: g('999-999; later E00-000–E25-999', ['[1-9]99-999', 'E[01]9-999', 'E2[0-5]-999']),
    references: [utilityPhoto('1985-E01846.jpg', 'E01-846 utility trailer · 1985 renewal · Pierre Delacote Collection'), utilityPhoto('1986-E00950.jpg', 'E00-950 utility trailer · 1986 renewal · Ron Garay Collection'), utilityPhoto('1986-E23584.jpg', 'E23-584 utility trailer · 1986 renewal · Ron Garay Collection')],
    description: 'Green-on-white B.C. / TRAILER base, with the upper decal box and numeric 566-474-type serials. The later E-prefix overflow is supported through E25-999, including E00-950, E01-846 and E23-584. Choose the later Hi-Signs die for those E-series references. BCpl8s lists E00-000–E10-999 in 1983 and leaves the later E11-000–E25-999 allotment undated. Nominal 5 × 8 in.' },
  { id: 'trailer-utility-flag', label: 'Utility trailer flag · 999-999', family: 'trailer', era: 'trailer-flag', period: [1985, 2000],
    recipe: smallFlagPlate('trailer-utility-flag', 'Utility trailer flag base', SRC.utility, UTIL, { wells: 'single', ...CLASSIC }), dies: DIES_FLAG_CLASSIC, decals: [1985, 2000],
    grammar: g('999-999', ['999-999']),
    description: 'Small (5 × 8 in) flag plate with the slogan and the flag between two groups of three figures (354-650), one bottom-centre decal well.' },
  { id: 'trailer-utility-flag-2000-astro', label: 'Utility trailer U-series · Astrographic, one well', family: 'trailer', era: 'trailer-flag', period: [2000, 2004],
    recipe: smallFlagPlate('trailer-utility-flag-2000-astro', 'Utility U-series · Astrographic, single well', SRC.utility, UTIL, { wells: 'single', ...CLASSIC }),
    dies: [{id: 'bc-astro-4', label: 'Astrographic · Classic'}], decals: [2000, 2023], grammar: utilityUGrammar(),
    references: [utilityPhoto('2001-UAN14H.jpg', 'UAN-14H · Astrographic · single bottom well'), utilityPhoto('2004-UCR21H.jpg', 'UCR-21H · Astrographic · single bottom well')],
    description: 'The source groups the first lettered utility series under Astrographics, 2000–04. UAN-14H and UCR-21H show a single bottom-centre month/year well; their day stickers sit near the flag, not in a second embossed well. The reused Astrographic alphabet is an approximate family reconstruction, not proof of identical small-plate tooling. Source-caption spans overlap Waldale 2002–16, and renewal dates do not date manufacture. UYM is reserved here for the separate Olympic utility preset.' },
  { id: 'trailer-utility-flag-waldale-single', label: 'Utility trailer U-series · Waldale, one well', family: 'trailer', era: 'trailer-flag', period: [2002, 2016],
    recipe: smallFlagPlate('trailer-utility-flag-waldale-single', 'Utility U-series · Waldale, single well', SRC.utility, UTIL, { wells: 'single', place: SMALL_WALDALE }),
    dies: WALDALE, decals: [2002, 2023], grammar: utilityUGrammar(),
    references: [utilityPhoto('2004-UCK18L.jpg', 'UCK-18L · Waldale · single bottom well'), utilityPhoto('2004-UDX26Y.jpg', 'UDX-26Y · Waldale · single bottom well')],
    description: 'UCK-18L and UDX-26Y have Waldale lettering but retain one bottom-centre renewal well, with the day sticker near the flag. This distinct shell must not be replaced by the later dual-well form. The 2002–16 span is the source chapter’s overlapping Waldale caption, not a measured manufacturing interval for single-well plates; the changeover serial/date remains unconfirmed. UYM is the separately implemented Olympic utility type.' },
  { id: 'trailer-utility-flag-2000', label: 'Utility trailer U-series · Waldale, two wells', family: 'trailer', era: 'trailer-flag', period: [2002, 2016],
    recipe: smallFlagPlate('trailer-utility-flag-2000', 'Utility U-series · Waldale, dual wells', SRC.utility, UTIL, { wells: 'dual', place: SMALL_WALDALE }), dies: WALDALE, decals: [2002, 2023],
    grammar: utilityUGrammar(),
    references: [utilityPhoto('2006-UES03W.jpg', 'UES-03W · Waldale · separate day and month/year wells'), utilityPhoto('2015-UWT90D.jpg', 'UWT-90D · Waldale · dual renewal wells'), {title: 'PlateForge · Olympic utility trailer (UYM)', url: 'https://projects.ahmadjalil.com/plateforge/#/ca-bc/olympic-utility'}],
    description: 'The later Waldale U-series shell has separate bottom day and month/year wells (UES-03W, UWT-90D). The legacy format ID is retained; its date span now follows the source’s 2002–16 Waldale caption. Single-well Waldale and Astrographic versions have their own presets because a decal year cannot establish the shell changeover. UYM is implemented separately as Olympic · utility trailer (olympic-utility).' },
  { id: 'trailer-utility-2016', label: 'Utility trailer 2015– · TRAILER, WAA-00A', family: 'trailer', era: 'trailer-flag', period: [2015, 2026],
    recipe: smallFlagPlate('trailer-utility-2016', 'Utility trailer flag base · TRAILER', SRC.utility, UTIL, { wells: 'dual', word: 'TRAILER', place: SMALL_WALDALE }),
    dies: WALDALE, decals: [2015, 2023], grammar: g('WAA-00A onward', ['W{s}{s}-99{s}'], { s: S_NOZ }),
    references: [utilityPhoto('2016-WAC07B.jpg', 'WAC-07B · TRAILER heading and two wells; 2016 renewal'), utilityPhoto('2018-WDL87A.jpg', 'WDL-87A · TRAILER heading and two wells')],
    description: 'The source dates the WAA-00A / TRAILER redesign to 2015. It replaces Beautiful British Columbia with TRAILER above and small British / Columbia beside the dual wells. WAC-07B carries a 2016 renewal; that decal does not move the base introduction to 2016. The legacy trailer-utility-2016 ID remains compatible. Nominal 5 × 8 in; current period extends through this review year.' },
  { id: 'trailer-floater-1974', label: 'Trailer floater 1974 base', family: 'trailer', era: 'trailer-decal', period: [1974, 1978],
    recipe: on('trailer-floater-1974', 'Trailer floater 1974 base', floaterLook, SRC.floater, {
      legends: [across(floaterLook, 'TRAILER', 88, 208, 30, 16.5, 'bc-class-1964', 'class-legend'), letter(floaterLook, 'B', 27, 67, 29, 'bc-class-1964', 'bc-0'), letter(floaterLook, 'C', 27, 109, 29, 'bc-class-1964', 'bc-1'),
        across(floaterLook, 'FLOATER', 85, 216, 137, 17, 'bc-class-1964', 'floater'), across(floaterLook, '74', 257, 290, 137, 17, 'bc-class-1964', 'base-year')],
      serial: serialOn(floaterLook, { ...OAKALLA_1964, x: 175, baseline: 113, cap: 75, pitch: 46.5, max: 240 }, 'bc-oakalla-1973', { displayText: grouped }) }),
    grammar: numericGrammar([[50001, 55000]], false),
    description: 'TRAILER over the number, FLOATER and 74 below, B over C at left; black on white (50451). 1975 issue: 50-001 to 55-000. Size assumed 12 × 6 in from the photo proportions.' },
  { id: 'trailer-floater-1979', label: 'Trailer floater 1979 base', family: 'trailer', era: 'trailer-decal', period: [1979, 1982],
    recipe: on('trailer-floater-1979', 'Trailer floater 1979 base', { ...cStd, bg: '#f0f0f0', ink: '#d03040' }, SRC.floater,
      // Five figures set wide enough to fill the plate.
      base1979(cStd, 'TRLR.FLOATER', { separator: DOT }, { x: 148, baseline: 103, cap: 74, pitch: 48.5, gaps: { dot: 21 } })), dies: ACME, decals: [1980, 1982],
    grammar: numericGrammar([[55001, 99999]], true),
    description: 'Red on white 1979 layout with TRLR.FLOATER on top (66-358). The number range is not documented.' },
  { id: 'trailer-floater-1983', label: 'Trailer floater 1983 base', family: 'trailer', era: 'trailer-decal', period: [1983, 1986],
    recipe: on('trailer-floater-1983', 'Trailer floater 1983 base', { ...cStd, bg: '#f4f4f4', ink: '#202020' }, SRC.floater, floater1983), decals: [1983, 1985],
    grammar: numericGrammar([[55001, 99999]], true),
    description: 'Black on white with 83 at top left and TRLR.FLOATER (76-039). This base is inferred from a single photo; the number range is not documented.' },
  { id: 'trailer-floater-flag', label: 'Trailer floater flag · TF-9999', family: 'trailer', era: 'trailer-flag', period: [1985, 2025],
    recipe: flagBase('trailer-floater-flag', 'Trailer floater flag base', SRC.floater, { ...CLASSIC, word: 'TRAILER FLOATER' }), dies: DIES_FLAG_CLASSIC, decals: [1985, 2012],
    grammar: g('TF-0000 to TF-9999 (1985), then TG, TH and LF', ['T[FGH]-9999', 'LF-9999']),
    description: 'One of the few flag plates with a class word: TRAILER FLOATER in serif capitals replaces the slogan, with British and Columbia flanking the decal well (TF-1011, LF-0964).' },
];

// ── motorcycles and motorcycle dealers ─────────────────────────────────────
const M1949: KitPalette[] = [pal(1949, '#dba20f', '#3a2c14', 'black on yellow'), pal(1958, '#c4a256', '#2f5a37', 'green on gold'),
  pal(1965, '#0f5a98', '#e0e8f0', 'white on blue'), pal(1971, '#1060b0', '#e8eef4', 'white on blue')];
const mcSmall = (p: KitPalette): Look => lookOf(SMALL.w, SMALL.h, p);
const motorcycle1949 = (id: string, label: string, b: Look, source: Source, layout: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe =>
  recipe(id, label, b, source, { holeAt: { x: [0.2, 0.8], y: [0.075, 0.925] }, ...layout });
/** 1949 numerals keep their photographed faces; later years take the ordinary Oakalla die. */
const mc1949Faces = smallBC(mcBase, 'MOTORCYCLE', 'bc-oakalla-1955', { x: 191, baseline: 157, cap: 68, pitch: 47 }, { profiles: photographedFace('bc-oakalla-1955', 'motorcycle-1949', SRC.mc) });
/** 1973: B.C.-73 over a solid number, MOTORCYCLE below. */
function motorcycle1973(id: string, label: string, b: Look, source: Source, more: Partial<KitSerial> = {}, place: Partial<SerialPlace> = {}): KitRecipe {
  return recipe(id, label, b, source, {
    holeAt: { x: [0.2, 0.8], y: [0.075, 0.925] },
    legends: [across(b, 'B.C.-73', 80, 228, 52, 24.5, 'bc-class-1964', 'bc-year'), across(b, 'MOTORCYCLE', 48, 254, 168.5, 26.5, 'bc-class-1964', 'class-legend')],
    serial: serialOn(b, { x: 152, baseline: 130.5, cap: 67, pitch: 44.5, gaps: { space: 18 }, ...place }, 'bc-oakalla-1973', more),
  });
}
const MC_ORANGE = { bg: '#e9eaf2', ink: '#be582c' }, MC_BLUE = { bg: '#034696', ink: '#e0e8f4' };

const motorcycles: Spec[] = [
  { id: 'motorcycle-1949', label: 'Motorcycle 1949–72', family: 'motorcycle', era: 'motorcycle-annual', period: [1949, 1972],
    recipe: motorcycle1949('motorcycle-1949', 'Motorcycle 1949–72', mcSmall(M1949[0]), SRC.mc, { ...smallBC(mcBase, 'MOTORCYCLE', 'bc-oakalla-1955'), layoutsByYear: { '1949': mc1949Faces } }), palettes: M1949, grammar: numericGrammar([[1, 9999]], false),
    description: 'MOTORCYCLE and the year across the top, B over C at left, and a number without prefix (1949–51: 1 to 5-000). Annual colours; palettes are the photographed years. The page gives no size (“XX mm × XX mm”): 203 mm wide at the ~1.55:1 photo aspect is assumed.' },
  { id: 'motorcycle-1973', label: 'Motorcycle 1973', family: 'motorcycle', era: 'motorcycle-annual', period: [1973, 1973],
    recipe: motorcycle1973('motorcycle-1973', 'Motorcycle 1973', { ...SMALL, bg: '#eef1f4', ink: '#303747' }, SRC.mc, { profiles: oakallaSmall() }), grammar: numericGrammar([[100001, 140000]], false),
    description: 'B.C.-73 over a six-figure number (100-001 to 140-000, shown without a separator: 127000) and MOTORCYCLE below; black on white. Size estimated as for 1949–72.' },
  { id: 'motorcycle-1974', label: 'Motorcycle 1974 base', family: 'motorcycle', era: 'motorcycle-decal', period: [1974, 1978],
    recipe: on('motorcycle-1974', 'Motorcycle 1974 base', { ...SMALL, ...MC_ORANGE }, SRC.mc, small1974(mcBase, 'MOTORCYCLE', '74', { x: 154 }, { profiles: oakallaSmall() }), SMALL_1974_HOLES),
    grammar: { ...numericGrammar([[100001, 147300]], false), blocks: [{ pattern: 'N[0-5]9-999' }], hint: '100001–147300 (1974), then N00-001 to N60-000 (1976–78)' },
    description: 'Orange on white: B.C. and 74 at top, MOTORCYCLE below. Six-figure numbers without separator in 1974–75, then an N prefix with a raised dot from 1976 (N28-405). Decals went top centre, with no box. Size estimated.' },
  { id: 'motorcycle-1974-prototype', label: 'Motorcycle 1974 · blue prototype', family: 'motorcycle', era: 'motorcycle-decal', period: [1976, 1976], status: 'prototype',
    recipe: on('motorcycle-1974-prototype', 'Motorcycle 1974 base, blue prototype', { ...SMALL, bg: '#e4e6ea', ink: '#1f3f8f' }, SRC.mc,
      small1974(mcBase, 'MOTORCYCLE', '74', { x: 153, baseline: 125, cap: 66, pitch: 41.6 }, { separator: GAP, profiles: oakallaSmall() }), SMALL_1974_HOLES),
    grammar: g('N30 000 (the known prototype)', ['N30-000']),
    description: 'A known prototype, N30 000 in blue on white, thought to show a possible colour combination for the 1974 base; never issued.' },
  { id: 'motorcycle-1979', label: 'Motorcycle 1979 base', family: 'motorcycle', era: 'motorcycle-decal', period: [1978, 1986],
    recipe: on('motorcycle-1979', 'Motorcycle 1979 base', { ...SMALL, ...MC_BLUE }, SRC.mc, small1979(mcBase, 'MOTORCYCLE'), { ...SMALL_1974_HOLES, rim: { inset: 3, width: 1.4 } }), dies: ACME, decals: [1980, 1985],
    palettes: [{ id: '1979', label: '1979 · white on blue', background: MC_BLUE.bg, ink: MC_BLUE.ink }, { id: '1978-overrun', label: '1978 over-run · orange on white (1974 colours)', background: MC_ORANGE.bg, ink: MC_ORANGE.ink }],
    grammar: g('M99-999, L, K, J prefixes; N6x-xxx 1978 over-run', ['[MLKJ]99-999', 'N6[0-9]-999']),
    description: 'White on blue: B.C. at top left, a decal box across the top and MOTORCYCLE below (M29-909, J13-985). The 1978 over-run was issued on this new layout but in the 1974 colours (second palette). Size estimated.' },
  { id: 'motorcycle-flag', label: 'Motorcycle flag · A9-9999, M.C.', family: 'motorcycle', era: 'motorcycle-flag', period: [1985, 2011],
    recipe: smallFlagPlate('motorcycle-flag', 'Motorcycle flag base', SRC.mc, SMALL, { wells: 'single', left: 'M.C.', ...CLASSIC }), dies: DIES_FLAG_CLASSIC, decals: [1985, 2011],
    grammar: g('A9-9999: J, H, N, C, M, E (Astrographic), then K, L, S (Waldale)', ['[JHNCMEKLS]9-9999']),
    description: 'Small flag plate with the slogan, M.C. at bottom left and a letter-figure-flag-four figures serial (H3-5176). Waldale took over in the E series. Veteran (V0–V1) and Olympic (V2 on) bases are not drawn. Size estimated (203 mm at the photo aspect).' },
  { id: 'motorcycle-2011', label: 'Motorcycle 2011 · BC Mark', family: 'motorcycle', era: 'motorcycle-flag', period: [2011, 2025],
    recipe: smallFlagPlate('motorcycle-2011', 'Motorcycle 2011 base', SRC.mc, SMALL, { wells: 'dual', left: 'M.C.' }, {
      serial: serialOn(mcBase, { x: 151, baseline: 131.7, cap: 79, pitch: 46.4 }, 'bc-waldale', { color: kitRecipe('flag-1985').ink, profiles: waldaleSmall() }),
      // S61545 wears the sun and mountains alone, above the slot.
      art: [{ art: 'bc-logo', x: units(mcBase, 244.5), y: units(mcBase, 137), width: units(mcBase, 41), height: units(mcBase, 27.5), role: 'bc-mark' }],
      decal: wellAt(mcBase, 135, 140, 102, 44), extraWells: [wellAt(mcBase, 67, 140, 62, 44)] }),
    dies: WALDALE, decals: [2011, 2023],
    grammar: g('S59000–S99999 (2011); 0000A1–9999A9 (2023)', ['S[5-9]9999', '9999\\A[1-9]']),
    description: 'In 2011 the characters grew by 3/8, the flag was dropped and the BC Mark moved to the bottom right corner, with two decal wells (S61545). From 2023 serials read 9999A9 (0050A5). The BC Mark is a simplified drawing.' },
  { id: 'motorcycle-dealer-1968', label: 'Motorcycle dealer 1964–72', family: 'motorcycle', era: 'motorcycle-annual', period: [1964, 1972],
    recipe: motorcycle1949('motorcycle-dealer-1968', 'Motorcycle dealer 1964–72', mcSmall(pal(1968, '#e8ecef', '#2a64b0', '')), SRC.mcDealer, smallBC(mcBase, 'MOTORCYCLE', 'bc-oakalla-1955', { x: 171, baseline: 145, pitch: 44 })),
    palettes: [pal(1968, '#e8ecef', '#2a64b0', 'blue on white')], grammar: g('D1 to D999 (1964: D1–D200)', ['D[1-9]', 'D[1-9]9', 'D[1-9]99']),
    description: 'Dealer plates on the motorcycle base with a D prefix (D138, 1968). Only 1968 is photographed. Size estimated as for motorcycles.' },
  { id: 'motorcycle-dealer-1973', label: 'Motorcycle dealer 1973', family: 'motorcycle', era: 'motorcycle-annual', period: [1973, 1973],
    recipe: motorcycle1973('motorcycle-dealer-1973', 'Motorcycle dealer 1973', { ...SMALL, bg: '#eef0f0', ink: '#202020' }, SRC.mcDealer, { profiles: oakallaSmall(), displayText: serial => serial.replace('D', 'D '), researchFormats: { 'bc-oakalla-1973': 'motorcycle-1973' } },
      { x: 149.6, cap: 65, pitch: 43.2 }),
    grammar: g('D999', ['D[1-9]', 'D[1-9]9', 'D[1-9]99']),
    description: 'The 1973 motorcycle layout with a D serial (D278). Size estimated.' },
  { id: 'motorcycle-dealer-1976', label: 'Motorcycle dealer 1976', family: 'motorcycle', era: 'motorcycle-decal', period: [1976, 1976],
    recipe: { ...MC_DEALER['1976'], id: 'motorcycle-dealer-1976', label: 'Motorcycle dealer 1976' },
    grammar: g('D999, D9999', ['D[1-9]99', 'D[1-9]999']),
    description: 'Red on white, B.C. and 76 at top, MOTORCYCLE below (D1144). The orange 1974 plate (D27) has this layout; the 1975, 1977 and 1978 ones carry “B.C.-yy” on one line instead and are not drawn. Size 8 × 5 in, from the photographed proportions.' },
  { id: 'motorcycle-dealer-1979', label: 'Motorcycle dealer 1979 · M.C./TRLR.', family: 'motorcycle', era: 'motorcycle-decal', period: [1979, 1986],
    recipe: { ...MC_DEALER['1979'], id: 'motorcycle-dealer-1979', label: 'Motorcycle dealer 1979' }, dies: ACME, decals: [1980, 1985],
    grammar: g('D9-999', ['D[1-9]-999']),
    description: 'Red on white 1979 base for motorcycle (and trailer) dealers: B.C. at top left, a top decal box, and M.C./TRLR. along the bottom (D5-305). Size 8 × 5 in, from the photographed proportions.' },
  { id: 'motorcycle-dealer-flag', label: 'Motorcycle dealer flag · DM-9999', family: 'motorcycle', era: 'motorcycle-flag', period: [1985, 2025],
    recipe: { ...MC_DEALER.flag, id: 'motorcycle-dealer-flag', label: 'Motorcycle dealer flag base' }, dies: DIES_FLAG_CLASSIC, decals: [1985, 2012],
    grammar: g('DM-0000 onward (1985: DM-0000 to DM-2119)', ['DM-[0-3]999']),
    description: 'Small flag plate with MC at bottom left and TRLR at bottom right (DM0325; later plates read M.C.). Size 8 × 5 in, from the photographed proportions.' },
];

// ── families, eras, formats ─────────────────────────────────────────────────
export const BC_VEHICLE_FAMILIES: PlateFamily[] = [
  { id: 'commercial', label: 'Commercial truck', summary: 'Commercial truck plates: T in 1924, C from 1936, numeric and suffix series in the 1970s, then the ordinary flag plate with truck serial formats from 1985.' },
  { id: 'farm', label: 'Farm tractor & farm truck', summary: 'F plates for farm tractors from 1948 and A (later G) plates for farm trucks from 1961; no FARM legend on any base.' },
  { id: 'trailer', label: 'Trailers', summary: 'Trailer, commercial trailer (COMM-TLR-), utility trailer and trailer floater plates, 1921 onward.' },
  { id: 'motorcycle', label: 'Motorcycle', summary: 'Small-format motorcycle plates and motorcycle dealer plates, 1913 onward.' },
];
export const BC_VEHICLE_ERAS: PlateEra[] = [
  { id: 'commercial-annual', family: 'commercial', label: 'Annual plates', period: [1924, 1972], summary: 'A new plate each year, following the annual colours.' },
  { id: 'commercial-decal', family: 'commercial', label: 'Decal bases', period: [1973, 1986], summary: '1973, 1976 and 1979 bases renewed with decals.' },
  { id: 'commercial-flag', family: 'commercial', label: 'Flag base', period: [1985, 2025], summary: 'The ordinary flag plate; 9999-AA, then AA-9999 from 2008.' },
  { id: 'farm-annual', family: 'farm', label: 'Annual plates', period: [1948, 1973], summary: 'F (tractor) and A (truck) prefixes on the annual layouts.' },
  { id: 'farm-decal', family: 'farm', label: 'Decal bases', period: [1974, 1986], summary: 'Orange 1974 and 1976 bases, green 1979 base.' },
  { id: 'farm-flag', family: 'farm', label: 'Flag base', period: [1985, 2025], summary: 'Flag plates with F9-9999, A9-9999, G9-9999 and 99-999A serials.' },
  { id: 'trailer-early', family: 'trailer', label: 'Early trailer plates', period: [1921, 1948], summary: 'Small plates with BC and the year at left; T prefix from 1927.' },
  { id: 'trailer-annual', family: 'trailer', label: 'TRAILER annuals', period: [1949, 1973], summary: 'TRAILER and B.C. UTILITY annual plates.' },
  { id: 'trailer-decal', family: 'trailer', label: 'Decal bases', period: [1972, 1986], summary: 'COMM-TLR-, utility and floater bases of the 1970s and 1979.' },
  { id: 'trailer-flag', family: 'trailer', label: 'Flag base', period: [1985, 2025], summary: 'Flag plates: commercial 9999-9A, small utility plates, TRAILER FLOATER.' },
  { id: 'motorcycle-annual', family: 'motorcycle', label: 'Annual plates', period: [1949, 1973], summary: 'MOTORCYCLE annuals with B over C at left, and the 1973 B.C.-73 plate.' },
  { id: 'motorcycle-decal', family: 'motorcycle', label: 'Decal bases', period: [1974, 1986], summary: 'Orange 1974 and blue 1979 bases.' },
  { id: 'motorcycle-flag', family: 'motorcycle', label: 'Flag base', period: [1985, 2025], summary: 'Small flag plates with M.C.; BC Mark redesign in 2011.' },
];

export const BC_VEHICLE_FORMATS: PlateFormat[] = [...commercial, ...farm, ...trailers, ...motorcycles].map((s) => kitFormat({
  id: s.id, label: s.label, family: s.family, era: s.era, period: s.period, recipe: s.recipe, grammar: s.grammar, description: s.description,
  ...(s.palettes ? { palettes: s.palettes } : {}), ...(s.dies ? { dies: s.dies } : {}), ...(s.decals ? { decals: s.decals } : {}), ...(s.status ? { status: s.status } : {}),
  ...(s.decalChoices ? {decalChoices: s.decalChoices} : {}),
  ...(s.references ? {references: s.references} : {}),
}));
