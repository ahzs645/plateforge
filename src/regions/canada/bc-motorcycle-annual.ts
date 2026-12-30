/**
 * Motorcycle plates before the 1949 MOTORCYCLE plates of bc-vehicles.ts: porcelain (1913–14), lithographed tin
 * (1915–16), the monogram plates of 1918–21 and the long BC-over-year run of 1923–48. Also the 1974 series that was
 * finished on the 1979 base.
 *
 * The tin plates reuse the passenger tin recipe, the small steel plates the BC of the early trailer dies, and the
 * colours come from the passenger year tables. Source: BCpl8s, Motorcycle.
 */
import '../../templates/bc/art-vehicles';
import '../../templates/bc/art-motorcycle';
import '../../templates/dies/early-trailer';
import '../../templates/dies/motorcycle-early';
import '../../templates/dies/porcelain-1914';
import type { PlateEra, PlateFormat } from '../../core/types';
import type { KitRecipe, KitSerial, KitText } from '../../templates/bc/kit';
import { dieProfile } from '../../templates/dies/profiles';
import { fourSlots } from '../../templates/bc/passenger-layouts';
import { bcYear } from './bc-data';
import { annual, corners, late, slots, stacked, tin, type Base, type Hole } from './bc-early';
import { kitFormat, kitRecipe, numericGrammar, type KitPalette, type SerialGrammar } from './bc-kit';
import './bc-vehicles'; // registers the 1979 motorcycle base reused below

const source = { title: 'BCpl8s · Motorcycle', url: 'https://www.bcpl8s.ca/Motorcycle.htm' };
const NOTE = 'Motorcycle reconstruction from BCpl8s photographs. Layout is measured on rectified photographs, colours follow the passenger plates of the year, and dies are constructed or shared with the early trailer plates. Validation checks the documented format, not a real registration.';

function motorcycle(id: string, label: string, b: Base, rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return { id: `motorcycle-${id}`, label: `Motorcycle ${label}`, width: b.w, height: b.h, radius: 5, background: b.bg, ink: b.ink, embossed: true, source, note: NOTE, ...rest };
}
const round = (cx: number, cy: number, r = 2.6): Hole => ({ cx, cy, r });
const pal = (year: number, bg: string, ink: string, words: string): KitPalette => ({ id: String(year), label: `${year} · ${words}`, background: bg, ink, year });

// ── 1913–14 porcelain, 8 × 5 in ─────────────────────────────────────────────
const p1913: Base = { w: 203, h: 127, bg: '#171f66', ink: '#dfe2ea' };
const recipe1913 = motorcycle('1913', '1913', p1913, {
  embossed: false, rim: null, holeGeometry: [...slots([55.5, 147], [11.5], 31, 6), ...corners(p1913, 6.2, 7, 2.4)],
  shapes: [{ kind: 'line', x1: 36.3, y1: 3.5, x2: 36.3, y2: 121.5, strokeWidth: 2 }, { kind: 'line', x1: 167, y1: 3.5, x2: 167, y2: 121.5, strokeWidth: 2.6 },
    ...[64.6, 116].map((y) => ({ kind: 'rect' as const, x: 16.5, y: y - 2.6, width: 5, height: 5.2, fill: p1913.ink, stroke: 'none' }))],
  legends: [{ text: 'B', x: 18.4, baseline: 57, cap: 38, die: 'bc-porcelain-1914', role: 'legend-b' }, { text: 'C', x: 18.4, baseline: 108.5, cap: 37.5, die: 'bc-porcelain-1914', role: 'legend-c' },
    ...stacked('1913', 184.3, 32.5, 27.2, 21, 'bc-motorcycle-1913-date', 'year')],
  serial: { x: 101.5, baseline: 116, cap: 99, maxWidth: 124, die: 'bc-motorcycle-1913', cell: 45.5 },
});

const p1914: Base = { w: 203, h: 127, bg: '#eeebe9', ink: '#18191b' };
const recipe1914 = motorcycle('1914', '1914', p1914, {
  embossed: false, rim: null, holeGeometry: [...slots([44.5, 157.5], [10.8], 33, 7), ...[8.3, 118.7].flatMap((cy) => [8, 100.5, 194.5].map((cx) => round(cx, cy, 2)))],
  shapes: [8.3, 118.7].flatMap((cy) => [8, 100.5, 194.5].map((cx) => ({ kind: 'circle' as const, cx, cy, r: 3.2, fill: 'none', stroke: '#7d5a35', strokeWidth: 1.8 }))),
  legends: [{ text: 'B', x: 23, baseline: 39, cap: 23.5, die: 'bc-porcelain-1914-wide', role: 'legend-b' }, { text: 'C', x: 22.3, baseline: 64.5, cap: 21, die: 'bc-porcelain-1914-wide', role: 'legend-c' },
    { text: '1', x: 24.5, baseline: 90.3, cap: 20, die: 'bc-porcelain-1914-small', role: 'year-0' }, { text: '4', x: 20.3, baseline: 116.8, cap: 19.8, die: 'bc-porcelain-1914-small', role: 'year-1' }],
  serial: { x: 114.5, baseline: 112.8, cap: 94.5, maxWidth: 156, die: 'bc-porcelain-1914-tall', cell: 43 },
});

// ── 1915–16 tin: the passenger design at two thirds of the size ─────────────
/** Arms, B.C. and year at the left as on the passenger tin, moved to where the small plates carry them. */
function smallTin(year: 1915 | 1916, b: Base, edge: string, at: { panel?: [number, number, number, number]; arms: [number, number, number, number]; bc: [number, number, number, number]; year: [number, number, number, number]; holes: Hole[]; serial: Partial<KitSerial> }): KitRecipe {
  const base = tin(year, `${year}`, b, { maker: 'macdonald', edge, serial: { x: 0, baseline: 0, cap: 0, maxWidth: 0 } });
  const box = ([x, y, width, height]: readonly number[]) => ({ x, y, width, height });
  const line = (t: KitText, [x, baseline, cap, maxWidth]: readonly number[]): KitText => ({ ...t, x, baseline, cap, maxWidth });
  return motorcycle(String(year), String(year), b, { ...base, id: `motorcycle-${year}`, label: `Motorcycle ${year}`, source, note: NOTE, radius: 13, holeGeometry: at.holes,
    art: base.art!.map((a) => ({ ...a, ...box(a.art === 'arms-panel' ? at.panel! : at.arms) })),
    legends: [line(base.legends[0], at.bc), line(base.legends[1], at.year)], serial: { ...base.serial, ...at.serial } });
}
/** The MacDonald figures of the passenger tin, printed closer together on the small plate. */
const closeTin = (cell: number): Pick<KitSerial, 'profiles'> => {
  const base = dieProfile('bc-tin-macdonald');
  return { profiles: { 'bc-tin-macdonald': { ...base, params: { ...base.params, tracking: 3 }, cell } } };
};
const recipe1915 = smallTin(1915, { w: 203, h: 130, bg: '#4b7a38', ink: '#ece3a6' }, '#345827', {
  panel: [4.8, 11.5, 48, 51.5], arms: [7.3, 16, 42, 42.5], bc: [31, 86.6, 17.5, 38], year: [29.3, 113.6, 21, 41.5],
  holes: [...slots([30.5, 172.5], [8.4], 17.5, 6.5), round(101.5, 6.8, 2.4), round(102, 123.4, 2.4)],
  serial: { x: 128.4, baseline: 113.2, cap: 98, maxWidth: 146, ...closeTin(35.6) } });
const recipe1916 = smallTin(1916, { w: 203, h: 128, bg: '#dca51e', ink: '#312b1e' }, '#a8780f', {
  arms: [8.5, 25.5, 41, 34], bc: [31.5, 83.3, 17, 36], year: [29.8, 109.6, 20.3, 41],
  holes: [...slots([29.5, 172], [8.2], 21, 6.5), round(100.5, 23, 2.6), round(100.5, 117.3, 2.6)],
  serial: { x: 133.8, baseline: 112.4, cap: 95.3, maxWidth: 134, ...closeTin(36), kerning: { '11': -9 } } });

// ── 1918–21 monogram and 1923–48 BC plates, about 180 × 104 mm ──────────────
const S = { w: 180, h: 104 };
const serialDie: Pick<KitSerial, 'die' | 'cell'> = { die: 'bc-motorcycle-1918', cell: 40.5 };
/**
 * Four figures fill the line; how shorter numbers stood in it changed from year to year. A positive `places` sets
 * the number at the right of that many places and a negative one at the left; 0 centres it.
 */
const placed = (places: number) => (serial: string) => (places < 0 ? serial.padEnd(-places) : serial.padStart(places));
const passenger = (year: number) => ({ background: bcYear(year).background, ink: bcYear(year).ink, words: bcYear(year).colourDescription });

const recipe1918 = motorcycle('1918', '1918–21', { ...S, bg: '#302f2f', ink: '#e2b022' }, {
  radius: 13, rim: { inset: 3.6, width: 2.6 }, holeGeometry: slots([35.5, 151], [11.8], 21.5, 5.4),
  art: [{ art: 'bc-monogram-motorcycle', x: 12.4, y: 17.9, width: 42, height: 50, color: 'currentColor' }],
  legends: [{ text: '{yyyy}', x: 33.3, baseline: 86.6, cap: 12.8, maxWidth: 41, die: 'bc-motorcycle-date-small', role: 'year', spread: true }],
  serial: { x: 116, baseline: 84, cap: 64.5, maxWidth: 106, ...serialDie },
});
const big: KitText[] = [{ ...recipe1918.legends[0], baseline: 93.5, cap: 21, maxWidth: 43, die: 'bc-motorcycle-date' }];
const PLACES_1918: Record<number, number> = { 1918: 0, 1919: -4, 1920: 0, 1921: 0 };
recipe1918.layoutsByYear = Object.fromEntries(Object.entries(PLACES_1918).map(([year, places]) => [year, {
  legends: Number(year) >= 1920 ? big : recipe1918.legends,
  // No. 270 of 1921 is spaced out across the line.
  serial: { ...recipe1918.serial, displayText: placed(places), separatorCell: 40.5, ...(year === '1921' ? { cell: 60.5 } : {}) },
  ...(year === '1919' ? { holeGeometry: [...slots([35.5, 146.5], [13], 21.5, 5.4), round(90.5, 11, 3), round(93.5, 92, 3)] } : {}),
}]));
const PALETTES_1918 = [pal(1918, '#302f2f', '#e2b022', 'yellow on black'), pal(1919, '#2f6f63', '#e6d9b4', 'cream on green'), pal(1920, '#343331', '#efc42c', 'yellow on black'), pal(1921, '#9a1c25', '#dcb9bf', 'pinkish white on red')];

/** 1923–48: where short numbers stood (see `placed`), read from one plate of each year. */
const PLACES: Record<number, number> = {
  1923: 0, 1924: -4, 1925: -4, 1926: 0, 1927: 0, 1928: 0, 1929: 0, 1930: 0, 1931: 4, 1932: 0, 1933: -4, 1934: -4, 1935: 4, 1936: 0, 1937: 0, 1938: -2, 1939: -2, 1940: 0, 1941: 4, 1942: 0, 1943: 0,
  1944: 3, 1945: 4, 1946: 4, 1947: 4, 1948: 4,
};
const YEARS = Object.keys(PLACES).map(Number);
/** Two round holes in 1923, slots at the middle to 1937 (with round ones from 1927), then four round holes. */
function mounting(year: number): Hole[] {
  const middle = slots([90.5], [11.5, 92], 21, 5);
  if (year === 1923) return [round(36, 11.5), round(144.5, 11.5)];
  if (year <= 1925) return middle;
  if (year === 1926) return [round(91.5, 9, 3.4), round(89.5, 94, 3.4)];
  if (year <= 1937) return [...middle, round(36.5, 10), round(145.5, 10)];
  return [round(36.5, 11.5, 4), round(90, 11.5, 4), round(144, 11.5, 4), round(91.5, 92.5, 4)];
}
const recipe1923 = motorcycle('1923', '1923–48', { ...S, bg: '#4c7547', ink: '#f0b923' }, {
  radius: 13, rim: { inset: 3.6, width: 2.4 }, holeGeometry: mounting(1923),
  legends: [{ text: 'BC', x: 35.8, baseline: 58.3, cap: 45.2, maxWidth: 47, die: 'bc-trailer-early-bc', role: 'legend', spread: true },
    { text: '{yyyy}', x: 36, baseline: 90, cap: 21.5, maxWidth: 46, die: 'bc-motorcycle-date', role: 'year', spread: true }],
  serial: { x: 116, baseline: 84.4, cap: 64.5, maxWidth: 104, ...serialDie },
});
recipe1923.layoutsByYear = Object.fromEntries(YEARS.map((year) => [String(year), { legends: recipe1923.legends, holeGeometry: mounting(year),
  serial: { ...recipe1923.serial, displayText: placed(PLACES[year]), separatorCell: 40.5 } }]));
const WORDS: Record<number, string> = { 1923: 'yellow on green', 1924: 'gold on black', 1925: 'white on black', 1926: 'black on white', 1927: 'black on orange', 1928: 'orange on black', 1929: 'black on tan', 1930: 'yellow on maroon',
  1931: 'black on white', 1932: 'white on maroon-brown', 1933: 'maroon on orange', 1934: 'white on blue', 1935: 'dark blue on white', 1936: 'white on green', 1937: 'black on cream', 1938: 'cream on maroon-brown', 1939: 'black on yellow' };
const colours = (year: number): KitPalette => {
  if (year >= 1940) { const { background, ink, words } = passenger(year); return pal(year, background, ink, words); }
  const row = [...annual, ...late].find(([y]) => y === year)?.[1] ?? { bg: '#4c7547', ink: '#f0b923' };
  return pal(year, row.bg, row.ink, WORDS[year]);
};

// ── 1974 series on the 1979 base ────────────────────────────────────────────
const base1979 = kitRecipe('motorcycle-1979');
const LEGEND_1974 = 'bc-motorcycle-1974-legend';
const recipe1974: KitRecipe = { ...base1979, id: 'motorcycle-1974-overrun', label: 'Motorcycle 1974 series, 1979 base', background: '#f2f4ef', ink: '#e8761f', source, note: NOTE, height: 127,
  rim: { inset: 4.2, width: 2.4 }, radius: 8, holeGeometry: fourSlots(203, 70, [9, 113], 20, 5.4),
  legends: [{ text: 'B.C.', x: 28.5, baseline: 33.2, cap: 14.8, maxWidth: 30, die: LEGEND_1974, role: 'province' }, { text: '74', x: 178.2, baseline: 32.9, cap: 14.5, maxWidth: 29, die: LEGEND_1974, role: 'year', spread: true },
    { text: 'MOTORCYCLE', x: 104, baseline: 110, cap: 13.7, maxWidth: 116, die: LEGEND_1974, role: 'class-legend', spread: true }],
  // The N stands a little apart from the evenly placed figures.
  serial: { ...base1979.serial, x: 107.3, baseline: 87, cap: 45.2, maxWidth: 178, die: 'bc-motorcycle-1974-overrun', cell: 53.5, separatorCell: 53.5, kerning: { N6: 11 } },
  decal: { x: 50, y: 4, width: 108, height: 32.5, strokeWidth: 2.2 } };

// ── Formats ─────────────────────────────────────────────────────────────────
interface Spec { id: string; label: string; era: string; period: readonly [number, number]; recipe: KitRecipe; grammar: SerialGrammar; description: string; palettes?: KitPalette[] }
const numbers = (hi: number) => numericGrammar([[1, hi]], false);
const UNKNOWN = 'BCpl8s gives no issue figures; the upper number is set by the plates shown.';
const specs: Spec[] = [
  { id: '1913', label: 'Motorcycle 1913 · porcelain', era: 'motorcycle-early', period: [1913, 1913], recipe: recipe1913, grammar: numbers(999),
    description: `White on blue porcelain, 8 × 5 in: the 1913 passenger design on a small plate, with B.C. and the year stacked outside two rules (14, 648). ${UNKNOWN}` },
  { id: '1914', label: 'Motorcycle 1914 · porcelain', era: 'motorcycle-early', period: [1914, 1914], recipe: recipe1914, grammar: numbers(1999),
    description: `Black on white porcelain with B, C, 1 and 4 stacked at the left, two slots and six eyelets (1207, 313). ${UNKNOWN}` },
  { id: '1915', label: 'Motorcycle 1915 · tin', era: 'motorcycle-early', period: [1915, 1915], recipe: recipe1915, grammar: numbers(1999),
    description: `Lithographed tin: the 1915 passenger design at about two thirds of the size, cream on green with the coat of arms on a cream panel (1330, 313). The size is estimated from the 8 × 5 in porcelain plates. ${UNKNOWN}` },
  { id: '1916', label: 'Motorcycle 1916 · tin', era: 'motorcycle-early', period: [1916, 1916], recipe: recipe1916, grammar: numbers(1999),
    description: `Dark on orange-yellow lithographed tin, the coat of arms printed straight on the ground (1171, whose paint is crazed). The size is estimated from the 8 × 5 in porcelain plates. ${UNKNOWN}` },
  { id: '1918', label: 'Motorcycle 1918–21 · monogram', era: 'motorcycle-early', period: [1918, 1921], recipe: recipe1918, palettes: PALETTES_1918, grammar: numbers(1999),
    description: `Embossed steel with the interlaced BC over the year at the left and tall, thin figures. Motorcycles had a new plate each year while cars were renewed with tabs: yellow on black in 1918 and 1920, cream on green in 1919, pinkish white on red in 1921. Size as for the trailer plates of the 1920s, about 180 × 104 mm. ${UNKNOWN}` },
  { id: '1923', label: 'Motorcycle 1923–48 · BC', era: 'motorcycle-early', period: [1923, 1948], recipe: recipe1923, palettes: YEARS.map(colours), grammar: numericGrammar([[1, 4500]], false),
    description: 'BC over the full year at the left, with tall narrow figures beside it, in the passenger colours of the year. The layout stood for 26 years; only the colours, the mounting holes and where a short number sat changed. Every year is photographed. Issues ran from 1–1,500 in the 1920s to 1–4,500 in 1948; BCpl8s has no figures for 1925, 1927 or 1929–38. Size as for the trailer plates, about 180 × 104 mm.' },
  { id: '1974-overrun', label: 'Motorcycle 1974 series · 1979 base', era: 'motorcycle-decal', period: [1974, 1979], recipe: recipe1974, grammar: { hint: 'N60-001–N64-500 (possibly 4,500 plates)', blocks: [{ pattern: '\\N6[0-3]-999' }, { pattern: '\\N64-[0-4]99' }] },
    description: 'The last of the 1974 series, made after N60-000 on the new 1979 base but still orange and dated 74 (N64-001). The 74 is the series, not the year it was made. BCpl8s puts the over-run at possibly 4,500 plates. The box across the top takes a renewal decal.' },
];

export const BC_MOTORCYCLE_ANNUAL_ERAS: PlateEra[] = [
  { id: 'motorcycle-early', family: 'motorcycle', label: 'Porcelain, tin & BC plates', period: [1913, 1948], summary: 'Small versions of the passenger plates, then BC over the year at the left.' },
];
export const BC_MOTORCYCLE_ANNUAL_FORMATS: PlateFormat[] = specs.map(({ id, ...spec }) => kitFormat({ id: `motorcycle-${id}`, family: 'motorcycle', ...spec }));
