/**
 * British Columbia passenger plates before 1940: owner-made leather plates,
 * porcelain (1913–14), lithographed tin (1915–17), embossed steel with renewal
 * tabs (1918–23), then annual steel plates with BRITISH COLUMBIA (1924–39).
 * Sizes, colours, number ranges and layout fractions come from the BCpl8s
 * chapters 1904–1912 … 1936–1939; colours are read from aged photographs.
 */
import type { PlateFormat } from '../../core/types';
import type { KitPanel, KitRecipe, KitText } from '../../templates/bc/kit';
import { kitFormat, numericGrammar, type SerialGrammar } from './bc-kit';
import { bcLeatherFormats } from './bc-leather';

const chapter = (period: string) => ({ title: `BCpl8s · Passenger ${period.replace('-', '–')}`, url: `https://www.bcpl8s.ca/Passenger-${period}.html` });
const NOTE = 'Early-plate reconstruction from BCpl8s photographs: layout proportions and colours are approximate, and the numerals are die reconstructions read from gallery photos. Validation checks the documented number range, not a real registration.';

export interface Base { w: number; h: number; bg: string; ink: string }
export const stacked = (chars: string, x: number, from: number, step: number, cap: number, die: string, role: string): KitText[] =>
  [...chars].map((c, i) => ({ text: c, x, baseline: from + i * step, cap, die, role: `${role}-${i}` }));

export type Hole = NonNullable<KitRecipe['holeGeometry']>[number];
const slot = (cx: number, cy: number, width: number, height: number): Hole => ({ cx, cy, width, height, rx: Math.min(width, height) / 2 });
export const slots = (xs: number[], ys: number[], width: number, height: number): Hole[] => ys.flatMap((y) => xs.map((x) => slot(x, y, width, height)));
/** Small round holes near the corners, `dx`/`dy` in from the edges. */
export const corners = (b: Base, dx: number, dy: number, r = 2.2, rows: Array<'top' | 'bottom'> = ['top', 'bottom']): Hole[] =>
  rows.flatMap((row) => [dx, b.w - dx].map((cx) => ({ cx, cy: row === 'top' ? dy : b.h - dy, r })));

function recipe(id: string, label: string, b: Base, period: string, rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return { id, label, width: b.w, height: b.h, radius: 5, background: b.bg, ink: b.ink, embossed: true, source: chapter(period), note: NOTE,
    holes: 'slots', holeAt: { x: [0.2, 0.8], y: [0.06] }, rim: { inset: 2.5, width: 1.6 }, ...rest };
}

// ── 1904–1912: owner-made leather plates with nickel house numerals ─────────
const leather: Base = { w: 330, h: 140, bg: '#2d2c2a', ink: '#bbb8ad' };
const leatherRecipe = recipe('early-1904', '1904–12 owner-made leather', leather, '1904-1912', {
  embossed: false, rim: null, holes: 'none',
  shapes: [
    { kind: 'rect', x: 7, y: 7, width: leather.w - 14, height: leather.h - 14, rx: 8, stroke: '#57534c', strokeWidth: 1.2, dash: '3 2.5' },
    { kind: 'rect', x: 40, y: -4, width: 22, height: 14, rx: 3, fill: '#4a3a2c' },
    { kind: 'rect', x: leather.w - 62, y: -4, width: 22, height: 14, rx: 3, fill: '#4a3a2c' },
  ],
  legends: [
    { text: 'B', x: leather.w * 0.09, baseline: leather.h * 0.5, cap: leather.h * 0.28, die: 'bc-block-1918', role: 'legend-b' },
    { text: 'C', x: leather.w * 0.16, baseline: leather.h * 0.8, cap: leather.h * 0.28, die: 'bc-block-1918', role: 'legend-c' },
  ],
  serial: { x: leather.w * 0.6, baseline: leather.h * 0.82, cap: leather.h * 0.6, maxWidth: leather.w * 0.7, die: 'bc-block-1918', font: { family: 'serif', weight: 700 } },
});

// ── 1913–1914 porcelain ─────────────────────────────────────────────────────
const p1913: Base = { w: 305, h: 167, bg: '#130a72', ink: '#d9e2e5' };
const porcelain1913 = recipe('early-1913', '1913 porcelain', p1913, '1913-1914', {
  embossed: false, rim: null, holeGeometry: [...slots([68, 239], [12], 33, 7.5), ...corners(p1913, 8, 9)],
  shapes: [
    { kind: 'line', x1: 49, y1: 12, x2: 49, y2: 159, strokeWidth: 2.4 },
    { kind: 'line', x1: 264, y1: 9, x2: 264, y2: 157, strokeWidth: 3.4 },
    ...[79, 150].map((y) => ({ kind: 'rect' as const, x: 24, y, width: 7, height: 7, fill: p1913.ink, stroke: 'none' })),
  ],
  legends: [
    { text: 'B', x: 27, baseline: 74.5, cap: 57, die: 'bc-porcelain-1914', role: 'legend-b' },
    { text: 'C', x: 27, baseline: 145, cap: 55, die: 'bc-porcelain-1914', role: 'legend-c' },
    ...stacked('1913', 285, 38, 37.7, 29.5, 'bc-porcelain-1913', 'year'),
  ],
  serial: { x: 158.5, baseline: 144.3, cap: 127.5, maxWidth: 206, cell: 36, die: 'bc-porcelain-1913' },
});
export const p1914: Base = { w: 305, h: 167, bg: '#f0eeea', ink: '#1d1c1b' };
export const porcelain1914 = recipe('early-1914', '1914 porcelain', p1914, '1913-1914', {
  embossed: false, rim: null, holeGeometry: [...slots([67.5, 237.5], [10.5], 34, 7), ...corners(p1914, 8.5, 9)],
  art: [{ art: 'bc-monogram-1914', x: 5, y: 28, width: 54.5, height: 82, color: p1914.ink }],
  legends: [{ text: '1914', x: 31.8, baseline: 142, cap: 24.5, maxWidth: 49.5, die: 'bc-porcelain-1914', role: 'year', spread: true }],
  serial: { x: 176, baseline: 152.5, cap: 132, maxWidth: 222, die: 'bc-porcelain-1914' },
});

// ── 1915–1917 lithographed tin with the coat of arms ────────────────────────
// Two makers (BCpl8s, Passenger 1915–1917): MacDonald Manufacturing of Toronto printed 1915 and 1916 up to
// No. 9,000 with very condensed numerals and a wire rim with crimped edging; J.R. Tacey & Sons of Vancouver made
// the late-1916 over-run (9,001–9,342) and 1917 with wider, heavier numerals. Tacey's 1917 coat of arms came in
// three qualities, and its first plates copied MacDonald's wire rim before a plainer edge took over.
type TinMaker = 'macdonald' | 'tacey';
type ArmsType = 'fine' | 'crude' | 'bold';
interface TinOptions { maker: TinMaker; serial: Pick<KitRecipe['serial'], 'x' | 'baseline' | 'cap' | 'maxWidth' | 'cell'>; arms?: ArmsType; edge: string; id?: string; label?: string }
const ARMS_ART: Record<ArmsType, string> = { fine: 'bc-arms', crude: 'bc-arms-crude', bold: 'bc-arms-bold' };
/** Arms, B.C. and year down the left side, mm: [x, y, width, height] of the arms, then [centre, baseline, cap, width] of each line. */
interface TinMark { arms: [number, number, number, number]; bc: [number, number, number, number]; year: [number, number, number, number]; slotX: [number, number]; slot: [number, number, number]; hole: [number, number] }
export const TIN_MARKS: Record<'1915' | '1916' | 'overrun' | '1917' | '1917-early' | '1917-late', TinMark> = {
  // MacDonald: 1915 from Nos. 1825 and 228, 1916 from Nos. 4123 and 7195.
  1915: { arms: [6, 13, 50, 52.5], bc: [33, 101.8, 20.5, 47], year: [31.7, 138, 29, 52], slotX: [54.6, 267.5], slot: [6, 37, 6.5], hole: [9.6, 9.8] },
  1916: { arms: [10, 11.5, 49, 51], bc: [34, 95.3, 20.5, 47], year: [32.8, 131.8, 28, 52], slotX: [54.6, 266.5], slot: [6, 37, 6.5], hole: [9.6, 9.8] },
  // Tacey: over-run No. 9316; 1917 from Nos. 6991, 1416 and 11407.
  overrun: { arms: [18, 13, 45, 53], bc: [41, 100, 21, 47], year: [41, 134, 29, 47], slotX: [62, 280], slot: [8, 31, 7], hole: [12, 12] },
  1917: { arms: [18, 15.5, 38, 41], bc: [40, 82.5, 21, 47], year: [40, 126, 37, 41], slotX: [66.5, 275], slot: [6, 27, 6.5], hole: [16, 17] },
  '1917-early': { arms: [31, 14, 37, 39.5], bc: [50, 84, 21, 47], year: [50, 125, 37, 40], slotX: [66.5, 275], slot: [7, 27, 7], hole: [16, 17] },
  '1917-late': { arms: [17, 15, 49.5, 52], bc: [42, 88, 21, 47], year: [42, 129.6, 37, 44], slotX: [66.5, 278], slot: [14, 31, 8], hole: [11, 11] },
};
export function tin(year: number, mark: keyof typeof TIN_MARKS, b: Base, o: TinOptions): KitRecipe {
  const m = TIN_MARKS[mark], panel = year === 1915;
  const [ax, ay, aw, ah] = m.arms;
  const line = (text: string, [x, baseline, cap, maxWidth]: TinMark['bc'], die: string, role: string): KitText => ({ text, x, baseline, cap, maxWidth, die, role });
  return recipe(o.id ?? `early-${year}`, o.label ?? `${year} tin`, b, '1915-1917', {
    // The turned edge is printed with the ground, not in the figures' colour.
    embossed: false, rim: { inset: 1.2, width: 1.8, color: o.edge },
    holeGeometry: [...slots(m.slotX, [m.slot[0]], m.slot[1], m.slot[2]), ...corners(b, m.hole[0], m.hole[1])],
    art: [
      ...(panel ? [{ art: 'arms-panel', x: 3.5, y: 11, width: 56, height: 61.5, color: b.ink }] : []),
      { art: ARMS_ART[o.arms ?? 'fine'], x: ax, y: ay, width: aw, height: ah, color: panel ? b.bg : b.ink },
    ],
    legends: [{ ...line('B.C.', m.bc, 'bc-legend-1940', 'legend'), spacing: -7 }, { ...line(String(year), m.year, 'bc-tin-1915', 'year'), spread: true }],
    serial: { ...o.serial, die: o.maker === 'macdonald' ? 'bc-tin-macdonald' : 'bc-tin-tacey' },
  });
}

// ── 1918–1923 embossed steel; 1919 and 1921/22 renewed with tabs ────────────
const s1918: Base = { w: 365, h: 133, bg: '#302f2f', ink: '#e2b022' };
const s1920: Base = { w: 363, h: 135, bg: '#343331', ink: '#efc42c' };
const s1923: Base = { w: 361, h: 135, bg: '#4c7547', ink: '#f0b923' };
interface SteelMark { mark: 'monogram' | 'frame' | 'letters'; mono?: [number, number, number, number]; year: [number, number, number, number]; holes: Hole[] }
const STEEL_MARKS: Record<1918 | 1920 | 1923, SteelMark> = {
  // Upright slots beside the frame took the 1919 tab.
  1918: { mark: 'frame', mono: [21.5, 25.5, 62, 59.5], year: [52.5, 110.5, 17.3, 57],
    holes: [...slots([54, 316], [11, 121.5], 24, 6), slot(9.5, 66.5, 5, 24), slot(96.5, 69, 5, 24), ...corners(s1918, 11.5, 15)] },
  1920: { mark: 'monogram', mono: [22.5, 22, 64, 61], year: [54.5, 118, 21.4, 75],
    holes: [...slots([121.5, 321.5], [12.5], 27, 6.5), ...[51, 91.5].flatMap((cy) => [15.3, 97.6].map((cx) => ({ cx, cy, r: 2.2 })))] },
  1923: { mark: 'letters', year: [60, 119.2, 22.8, 80], holes: [...slots([63.6, 296.5], [12.8], 27, 6.5), ...corners(s1923, 12, 13)] },
};
export function steel(year: number, base: keyof typeof STEEL_MARKS, tab?: Omit<KitPanel, 'role'>): KitRecipe {
  const b = { 1918: s1918, 1920: s1920, 1923: s1923 }[base], m = STEEL_MARKS[base];
  const [x, baseline, cap, maxWidth] = m.year;
  const legends: KitText[] = [{ text: String(base), x, baseline, cap, maxWidth, die: base === 1923 ? 'bc-block-1918' : `bc-date-${base}`, role: 'year', spread: true }];
  if (m.mark === 'letters') legends.push({ text: 'BC', x: 61.9, baseline: 84.3, cap: 62.2, maxWidth: 78.2, die: 'bc-legend-bc-1923', role: 'legend', spread: true });
  return recipe(`early-${year}${tab ? '-tab' : ''}`, `${year}${tab ? ' renewal tab' : ''}`, b, '1918-1923', {
    radius: 10, rim: { inset: 3.4, width: 2.6 }, holeGeometry: m.holes,
    shapes: m.mark === 'frame' ? [{ kind: 'rect', x: 15.5, y: 15.5, width: 77.5, height: 100, rx: 1, strokeWidth: 3 }] : [],
    art: m.mono ? [{ art: 'bc-monogram', x: m.mono[0], y: m.mono[1], width: m.mono[2], height: m.mono[3], color: b.ink }] : [],
    legends,
    serial: { x: b.w * 0.624, baseline: base === 1918 ? 117.5 : b.h * 0.865, cap: base === 1918 ? 102 : 100, maxWidth: b.w * 0.64, die: 'bc-block-1918' },
    ...(tab ? { panels: [{ ...tab, role: 'renewal-tab' }] } : {}),
  });
}
/** Thin steel tabs: the number in small round figures, the monogram, and the year spread along the foot. No printed edge. */
export function renewalTab(year: number, x: number, y: number, width: number, height: number, background: string, ink: string, rivets: boolean): Omit<KitPanel, 'role'> {
  return { x, y, width, height, background, ink, radius: 4, rim: false,
    serial: { x: width / 2, baseline: height * 0.275, cap: 24.5, maxWidth: width * 0.8, die: 'bc-tab-1919' },
    art: [{ art: 'bc-monogram', x: width * 0.2, y: height * 0.32, width: width * 0.6, height: height * 0.42, color: ink }],
    texts: [{ text: String(year), x: width / 2, baseline: height * 0.945, cap: 20, maxWidth: width * 0.78, die: 'bc-tab-1919', role: 'tab-year', spread: true }],
    ...(rivets ? { rivets: [[width * 0.11, height * 0.36], [width * 0.95, height * 0.36], [width * 0.11, height * 0.71], [width * 0.95, height * 0.71]] } : {}) };
}

// ── 1924–1935: serial with a small year at right, BRITISH COLUMBIA below ───
export function annual1924(year: number, b: Base, die: string, dashYear: boolean, leadingBar: boolean, long = false): KitRecipe {
  const thompson = year === 1930;
  // Slots sit 95 mm either side of the middle on the long bases, at 0.195/0.805 of the ordinary ones.
  const slotXs = long ? [b.w / 2 - 95.5, b.w / 2 + 95.5] : [b.w * 0.195, b.w * 0.805];
  const holes = thompson ? corners(b, 13, 14) : year <= 1926 ? corners(b, 13, 14, 2.2, ['top']) : [];
  return recipe(`early-${year}${long ? '-long' : ''}`, `${year}${long ? ' long base' : ''}`, b, thompson ? '1930' : year < 1930 ? '1924-1929' : '1931-1935', {
    radius: 8, holeGeometry: [...slots(slotXs, [b.h * 0.088], year < 1930 ? 27 : 24.5, 6.5), ...holes], rim: { inset: 3.7, width: 2.6 },
    legends: [
      // The date was struck with its own small dies each year, not the serial's (traced per year from photos).
      // Dates with a dash are the smaller ones: 18.5% of the height against 26%.
      { text: `${dashYear ? '-' : ''}${String(year).slice(2)}`, x: b.w * (dashYear ? 0.89 : 0.898), baseline: b.h * (dashYear ? 0.49 : 0.53), cap: b.h * (dashYear ? 0.185 : 0.262), maxWidth: b.w * (dashYear ? 0.17 : 0.14), die: `bc-date-${year}`, role: 'year' },
      // Slanted and Thompson legends are 14% of the height, straight ones 16.5%; all span 0.045–0.955 of the width but 1930's and
      // the long bases', which kept the ordinary length.
      { text: 'BRITISH COLUMBIA', x: b.w * (thompson ? long ? 0.514 : 0.478 : 0.5), baseline: b.h * (thompson ? 0.88 : 0.9), cap: b.h * (thompson ? 0.135 : [1924, 1925, 1926, 1931].includes(year) ? 0.14 : 0.165),
        maxWidth: b.w * (thompson ? long ? 0.758 : 0.813 : long ? 0.865 : 0.91), die: thompson ? 'bc-legend-1930' : die === 'bc-straight-1928' ? 'bc-legend-1928' : 'bc-legend-1924', role: 'province', spread: true },
    ],
    // 1930's Thompson plates separate the groups with a small raised dot (36·349, 102·963), not a dash.
    serial: { x: b.w * (thompson ? 0.43 : 0.434), baseline: b.h * 0.67, cap: b.h * 0.55, maxWidth: b.w * 0.79, die, leadingBar, ...(thompson ? { separator: { kind: 'dot' as const } } : {}) },
  });
}

// ── 1936–1939: year stacked at the far right ────────────────────────────────
export function annual1936(year: number, b: Base): KitRecipe {
  const yy = String(year).slice(2);
  return recipe(`early-${year}`, String(year), b, '1936-1939', {
    radius: 8, holeGeometry: slots([b.w / 2 - 82, b.w / 2 + 82], [13.6, b.h - 14], 25, 7), rim: { inset: 3.7, width: 2.6 },
    legends: [
      // 1936 used a small date; the 1937–39 one is the same size as the later stacked years.
      ...(year === 1936 ? stacked(yy, b.w * 0.94, 52.9, 26.6, 18.8, `bc-date-${year}`, 'year') : stacked(yy, b.w * 0.94, 51, 39, 31.5, `bc-date-${year}`, 'year')),
      { text: 'BRITISH COLUMBIA', x: b.w * 0.504, baseline: b.h * 0.865, cap: 19.6, maxWidth: b.w * 0.88, die: 'bc-legend-1936', role: 'province', spread: true },
    ],
    // 71 mm figures 48 mm apart; a raised dot between the groups (3·620, 30·503).
    serial: { x: b.w * 0.47, baseline: b.h * 0.651, cap: 71, maxWidth: b.w * 0.87, die: 'bc-tacey-1936', leadingBar: true, separator: { kind: 'dot' } },
  });
}

interface EarlySpec { id: string; label: string; period: [number, number]; recipe: KitRecipe; grammar: SerialGrammar; description: string; status?: PlateFormat['status'] }
const plain = (hi: number, lo = 1) => numericGrammar([[lo, hi]], false);
const dashed = (hi: number, lo = 1) => numericGrammar([[lo, hi]], true);

export const annual: Array<[number, Base, string, boolean, boolean, number]> = [
  [1924, { w: 343, h: 149, bg: '#2b3031', ink: '#dba212' }, 'bc-tacey-1924', true, false, 45000],
  [1925, { w: 340, h: 147, bg: '#1d1c1e', ink: '#ece7d0' }, 'bc-tacey-1924', false, false, 58500],
  [1926, { w: 338, h: 148, bg: '#e9dec4', ink: '#1e1a16' }, 'bc-tacey-1924', true, false, 69000],
  [1927, { w: 340, h: 148, bg: '#ec781d', ink: '#31302f' }, 'bc-tacey-1924', false, false, 78000],
  [1928, { w: 340, h: 147, bg: '#2e2a29', ink: '#e4741f' }, 'bc-straight-1928', false, false, 90000],
  [1929, { w: 345, h: 148, bg: '#e4b878', ink: '#333a36' }, 'bc-straight-1928', false, false, 99999],
  [1930, { w: 338, h: 148, bg: '#8e2c2a', ink: '#d99206' }, 'bc-thompson-1930', true, false, 99999],
  [1931, { w: 338, h: 148, bg: '#ece2cc', ink: '#2b2c2e' }, 'bc-tacey-1924', false, false, 99999],
  // 1932 photos (223, 103-216) show the curved, slanted Tacey dies of 1931, not the straight ones of 1933–35.
  [1932, { w: 340, h: 149, bg: '#4a2722', ink: '#dacfac' }, 'bc-tacey-1924', false, false, 99999],
  [1933, { w: 342, h: 149, bg: '#e1ac3c', ink: '#863a2c' }, 'bc-straight-1928', false, true, 99000],
  [1934, { w: 342, h: 148, bg: '#1f498e', ink: '#e4e3d9' }, 'bc-straight-1928', false, true, 92000],
  [1935, { w: 348, h: 149, bg: '#e6e8e2', ink: '#1a344f' }, 'bc-straight-1928', false, true, 99999],
];
const annualNotes: Record<number, string> = {
  1924: 'First BRITISH COLUMBIA legend; numbers of four or more figures gain a dash, and the date reads -24.',
  1926: 'Black on white with a -26 date; most survivors have discoloured paint.',
  1927: 'Last year of the 1924 slanted dies; early numbers have extra top holes.',
  1928: 'New straighter dies; one- to three-figure numbers are centred.',
  1930: 'Made by Thompson Heating & Ventilating with one-off dies never used again (traced from photographs; no 8 is known, so it is built from the 3) and a -30 date; six-figure numbers went on a longer base.',
  1931: 'Slanted dies return; about 7,000 unissued sets were dumped at sea.',
  1932: 'The slanted Tacey dies again; about 30,000 sets went unissued, and some turned up in an Oakalla wall in 1991.',
  1933: 'Straight dies 1933–35; four-figure numbers carry a long leading bar.',
  1934: 'Licence year moved to March 1; four-figure numbers carry the leading bar.',
};
const longBases: Array<[number, Base, string, number, number]> = [
  [1930, { w: 355, h: 148, bg: '#8e2c2a', ink: '#d99206' }, 'bc-thompson-1930', 100001, 105000],
  [1931, { w: 355, h: 148, bg: '#ece2cc', ink: '#2b2c2e' }, 'bc-tacey-1924', 100000, 115000],
  [1935, { w: 360, h: 149, bg: '#e6e8e2', ink: '#1a344f' }, 'bc-straight-1928', 100000, 105000],
];
export const late: Array<[number, Base, number]> = [
  [1936, { w: 292, h: 142, bg: '#21523f', ink: '#f0e9c7' }, 90000],
  [1937, { w: 292, h: 142, bg: '#f5e2ad', ink: '#2f2c28' }, 95000],
  [1938, { w: 286, h: 136, bg: '#4d362f', ink: '#f6ebb0' }, 90000],
  [1939, { w: 288, h: 136, bg: '#ddb92c', ink: '#35322b' }, 99999],
];

const specs: EarlySpec[] = [
  { id: '1904-leather', label: '1904–12 · leather', period: [1904, 1912], recipe: leatherRecipe, grammar: plain(4500),
    description: 'Before 1913 owners made their own plates: permanent registration numbers (1904: 1–32 … 1910: 615–1,326) in house-number figures riveted to leather, with B and C set diagonally. No standard size or typeface; this is one representative example with a serif stand-in for the nickel numerals.' },
  { id: '1908-porcelain', label: '1908 · porcelain (doubtful)', period: [1908, 1908], status: 'uncertain',
    recipe: recipe('early-1908-porcelain', '1908 porcelain (doubtful)', { w: 152, h: 102, bg: '#1c1f6a', ink: '#e0e4e6' }, '1904-1912', {
      embossed: false, rim: null, holes: 'none', legends: [],
      shapes: [[0.06, 0.12], [0.94, 0.12], [0.06, 0.88], [0.94, 0.88]].map(([x, y]) => ({ kind: 'circle' as const, cx: 152 * x, cy: 102 * y, r: 2.4, fill: '#111', stroke: '#9a9a90', strokeWidth: 0.8 })),
      serial: { x: 76, baseline: 102 * 0.85, cap: 102 * 0.7, maxWidth: 152 * 0.8, die: 'bc-porcelain-1914' } }),
    grammar: plain(999, 100),
    description: 'A 6 × 4 in white-on-cobalt porcelain found near Nanaimo; BCpl8s notes it may be a house-number sign rather than a plate. No jurisdiction or date appears on it.' },
  { id: '1913', label: '1913 · porcelain', period: [1913, 1913], recipe: porcelain1913, grammar: plain(7000),
    description: 'The first provincial plates: white on blue porcelain, 305 × 167 mm, with B.C. and the year stacked either side of the number between two rules. Numbers 1–7,000.' },
  { id: '1914', label: '1914 · porcelain', period: [1914, 1914], recipe: porcelain1914, grammar: plain(8000),
    description: 'Black on white porcelain with the interlaced BC monogram and 1914 at left. Estimated 1–7,500; No. 7968 is known.' },
  { id: '1915', label: '1915 · tin', period: [1915, 1915], recipe: tin(1915, '1915', { w: 323, h: 146, bg: '#4b7a38', ink: '#ece3a6' }, { maker: 'macdonald', edge: '#345827', serial: { x: 193, baseline: 138, cap: 129.8, maxWidth: 230, cell: 46.3 } }), grammar: plain(8199),
    description: 'Lithographed tin, dark green with “pearl white” figures, the coat of arms on a cream panel. Numbers 1–8,000 plus an over-run to 8,199.' },
  { id: '1916', label: '1916 · tin', period: [1916, 1916], recipe: tin(1916, '1916', { w: 323, h: 146, bg: '#dca51e', ink: '#312b1e' }, { maker: 'macdonald', edge: '#a8780f', serial: { x: 191, baseline: 134.6, cap: 126, maxWidth: 230, cell: 40.6 } }), grammar: plain(9000),
    description: 'Dark on orange-yellow tin by MacDonald Manufacturing, numbers 1–9,000. The over-run above 9,000 is a separate design.' },
  { id: '1916-overrun', label: '1916 · Tacey over-run', period: [1916, 1916],
    recipe: tin(1916, 'overrun', { w: 342, h: 146, bg: '#e0921f', ink: '#2c261c' }, { maker: 'tacey', edge: '#a8780f', serial: { x: 188.5, baseline: 129, cap: 108, maxWidth: 230, cell: 40 }, arms: 'crude', id: 'early-1916-overrun', label: '1916 over-run (Tacey)' }), grammar: plain(9342, 9001),
    description: 'Nos. 9,001–9,342, issued from late 1916 and most likely made by J.R. Tacey & Sons, who won the 1917 contract: heavier, wider numerals, a cruder coat of arms, and a slightly longer plate (about 342 mm, scaled from the BCpl8s side-by-side photo).' },
  { id: '1917', label: '1917 · tin', period: [1917, 1917], recipe: tin(1917, '1917', { w: 342, h: 139, bg: '#e6e3ca', ink: '#161318' }, { maker: 'tacey', edge: '#c9c5ad', serial: { x: 186.5, baseline: 126.8, cap: 107.5, maxWidth: 242 } }), grammar: plain(9999, 3000),
    description: 'Black on cream tin by J.R. Tacey & Sons, 342 × 139 mm, with the fine (Type 2) coat of arms. BCpl8s places the change-overs between arms types around Nos. 3,000, 10,000 and 12,000, but a gap in photographs from 3,000 to 6,500 leaves them uncertain.' },
  { id: '1917-early', label: '1917 · early (Type 1 arms)', period: [1917, 1917],
    recipe: tin(1917, '1917-early', { w: 342, h: 139, bg: '#e6e3ca', ink: '#161318' }, { maker: 'tacey', arms: 'crude', edge: '#a9a48b', serial: { x: 197.5, baseline: 120.5, cap: 102.6, maxWidth: 236 }, id: 'early-1917-type1', label: '1917 tin, Type 1 arms' }), grammar: plain(2999),
    description: 'Low-number 1917 plates: a crude, blotted coat of arms and a wire rim with crimped edging copied from MacDonald. These wore badly within months. The upper number is an estimate.' },
  { id: '1917-late', label: '1917 · late (Type 3 arms)', period: [1917, 1917],
    recipe: tin(1917, '1917-late', { w: 342, h: 139, bg: '#e6e3ca', ink: '#161318' }, { maker: 'tacey', arms: 'bold', edge: '#c9c5ad', serial: { x: 199, baseline: 122.7, cap: 101.5, maxWidth: 239 }, id: 'early-1917-type3', label: '1917 tin, Type 3 arms' }), grammar: plain(13000, 10000),
    description: 'High-number 1917 plates with the heavier (Type 3) coat of arms; the change-over number is an estimate.' },
  { id: '1918', label: '1918 · steel', period: [1918, 1918], recipe: steel(1918, 1918), grammar: plain(20500),
    description: 'Embossed yellow on black steel meant to last three years with renewal tabs; the framed monogram area is where the tab fits. Numbers 1–15,000 with an over-run to 20,500.' },
  { id: '1919-tab', label: '1919 · green tab', period: [1919, 1919],
    recipe: steel(1919, 1918, renewalTab(1919, 13, 14, 90, 110, '#3d6346', '#c9a860', false)), grammar: plain(21500),
    description: 'The 1918 base renewed with a 90 × 110 mm green tab over the monogram frame, repeating the plate number.' },
  { id: '1919-cardboard', label: '1919 · cardboard temporary', period: [1919, 1919],
    recipe: recipe('early-1919-card', '1919 cardboard temporary', { w: 330, h: 140, bg: '#0e111c', ink: '#96c733' }, '1918-1923', {
      embossed: false, rim: null, holes: 'none',
      art: [{ art: 'bc-arms', x: 48, y: 50, width: 38, height: 38.5, color: '#96c733' }],
      legends: [
        { text: 'B. C.', x: 68.5, baseline: 39, cap: 25.7, maxWidth: 57, die: 'bc-legend-condensed', role: 'legend' },
        { text: '1919', x: 67.5, baseline: 123, cap: 28, maxWidth: 61, die: 'bc-tin-1915', role: 'year', spread: true },
      ],
      serial: { x: 211, baseline: 125, cap: 114, maxWidth: 200, die: 'bc-card-1919' } }),
    grammar: plain(22000, 21501),
    description: 'Printed cardboard plates for numbers 21,501–22,000 while metal stock ran out. One survivor (21965) is known and its size is not recorded.' },
  { id: '1920', label: '1920 · steel', period: [1920, 1920], recipe: steel(1920, 1920), grammar: plain(30000),
    description: 'A new yellow on black base with the monogram (no frame) and four rivet holes for the 1921 and 1922 tabs.' },
  { id: '1921-tab', label: '1921 · red tab', period: [1921, 1921],
    recipe: steel(1921, 1920, renewalTab(1921, 4.5, 8, 97.5, 118, '#9a1e1e', '#d8c8c4', true)), grammar: plain(35000),
    description: 'The 1920 base with a brilliant red 98 × 120 mm tab bolted over the monogram.' },
  { id: '1922-tab', label: '1922 · green tab', period: [1922, 1922],
    recipe: steel(1922, 1920, renewalTab(1922, 4.5, 8, 97.5, 118, '#3f6a50', '#d9d0a8', true)), grammar: plain(40000),
    description: 'The 1920 base with a green tab; known high 39-397.' },
  { id: '1923', label: '1923 · steel', period: [1923, 1923], recipe: steel(1923, 1923), grammar: plain(41000),
    description: 'Yellow on green with plain BC capitals instead of the monogram; numbers allotted in blocks per office.' },
  ...annual.map(([year, b, die, dashYear, bar, hi]): EarlySpec => ({ id: String(year), label: String(year), period: [year, year],
    recipe: annual1924(year, b, die, dashYear, bar), grammar: dashed(hi),
    description: annualNotes[year] ?? 'Annual steel plate with BRITISH COLUMBIA along the bottom and a small date beside the number.' })),
  ...longBases.map(([year, b, die, lo, hi]): EarlySpec => ({ id: `${year}-long`, label: `${year} · long base`, period: [year, year],
    recipe: annual1924(year, b, die, year === 1930, false, true), grammar: dashed(hi, lo),
    description: 'Six-figure numbers were stamped on a longer base; its length is not stated, so it is estimated from photo proportions.' })),
  ...late.map(([year, b, hi]): EarlySpec => ({ id: String(year), label: String(year), period: [year, year],
    recipe: annual1936(year, b), grammar: dashed(hi),
    description: year === 1936 ? 'Smaller plates with the two-figure year stacked at far right; four-figure numbers carry a long leading bar. A C prefix moved commercial trucks off the passenger series.'
      : year === 1937 ? 'The 37 stamp was redesigned against counterfeiting; slanted dies with an oval 0.' : 'Annual plate with a stacked year at far right.' })),
];

export const bcEarlyFormats: PlateFormat[] = specs.map((s) => kitFormat({
  id: s.id, label: s.label, family: 'passenger', period: s.period, era: s.period[0] < 1913 ? 'owner-1904' : s.period[0] < 1918 ? 'enamel-1913' : s.period[0] < 1924 ? 'steel-1918' : 'annual-1924',
  ...(s.status ? { status: s.status } : {}), recipe: s.recipe, grammar: s.grammar, description: s.description,
})).flatMap((format) => format.id === '1904-leather' ? bcLeatherFormats : [format]);
