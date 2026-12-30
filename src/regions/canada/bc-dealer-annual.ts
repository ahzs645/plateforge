/**
 * Annual Dealer plates, 1914–67, and the 2025 flag plates that carry the passenger slogan.
 *
 * Dealer plates were passenger plates with a D: each year's were struck on the passenger blank, in its colours and
 * with its dies, and only the number line differs. So nothing here is drawn afresh. The bases come from bc-early.ts
 * (1914–39), passenger-layouts.ts (1940–67) and bc-flag.ts (2025), the colours from the passenger year tables, and
 * the D from templates/dies/dealer.ts. What is measured here is how the D, its mark and the figures share the line.
 *
 * Source: BCpl8s, Dealer. The 1913, 1950 and 1968 onward plates are in bc-trade.ts.
 */
import type { PlateFormat } from '../../core/types';
import '../../templates/bc/art-official'; // registers the totem emblem
import '../../templates/dies/porcelain-1914';
import type { KitRecipe, KitSerial, KitText } from '../../templates/bc/kit';
import { CENTENARY_1958, laterLayout, fourSlots, stackedYearLayout, standardLayout, TOTEM_1952, type PassengerLayout } from '../../templates/bc/passenger-layouts';
import type { StampedLine } from '../../templates/bc/passenger-parts';
import { bcDieSet } from '../../templates/bc/dies';
import { dealerDie, type DealerD } from '../../templates/dies/dealer';
import type { DieProfile } from '../../templates/dies/engine';
import { bcYear } from './bc-data';
import { annual, annual1924, annual1936, late, porcelain1914, renewalTab, steel, tin } from './bc-early';
import './bc-flag'; // registers the 2025 flag recipe reused below
import { kitFormat, kitRecipe, numericGrammar, type KitPalette, type SerialGrammar } from './bc-kit';
import { bcLaterRecipe } from './bc-later';

const source = { title: 'BCpl8s · Dealer', url: 'https://www.bcpl8s.ca/Dealer.htm' };
const NOTE = 'Dealer reconstruction from BCpl8s photographs, on the passenger base, colours and dies of the same year. The D and the spacing of the number are measured from the plates shown. Validation checks the documented format, not a real registration.';

// ── The number line ─────────────────────────────────────────────────────────
const DIGITS = [...'0123456789'];
/** Pair adjustments for a mark or letter `before` any figure. */
const beforeFigure = (mark: string, units: number): Record<string, number> => Object.fromEntries(DIGITS.map((d) => [mark + d, units]));
const afterFigure = (mark: string, units: number): Record<string, number> => Object.fromEntries(DIGITS.map((d) => [d + mark, units]));
/** Moves a mark within its own place, leaving the D and the figures where they are. */
const nudge = (mark: string, units: number): Record<string, number> => ({ ['D' + mark]: units, ...beforeFigure(mark, -units), [mark + ' ']: -units });

interface NumberLine {
  /** The stamped form of a number of up to three figures; four figures follow the D directly unless `four` says otherwise. */
  short: (digits: string) => string;
  four?: (digits: string) => string;
  kerning?: Record<string, number>;
}
/** Up to three figures stand at the right of a five-place line, with the mark in the second place. */
const inPlaces = (mark: string) => (digits: string) => `D${mark}${digits.padStart(3)}`;
const line = ({ short, four = (digits) => `D${digits}`, kerning }: NumberLine): Pick<KitSerial, 'displayText' | 'kerning'> => ({
  displayText: (serial) => { const digits = serial.replace(/\D/g, ''); return digits.length > 3 ? four(digits) : short(digits); },
  ...(kerning ? { kerning } : {}),
});
type SerialDie = Pick<KitSerial, 'die' | 'profiles'>;
/** The passenger die of a base with a dealer D. `researchFormat` on the recipe gives the figures the year's passenger lettering. */
const die = (id: string, d: DealerD, place?: number): SerialDie => ({ die: id, profiles: { [id]: dealerDie(id, d, place) } });

// ── Colours: the passenger pair of the year ─────────────────────────────────
const WORDS: Record<number, string> = {
  1924: 'gold on black', 1925: 'white on black', 1926: 'black on white', 1927: 'black on orange', 1928: 'orange on black', 1929: 'black on tan',
  1930: 'yellow on maroon', 1931: 'black on white', 1932: 'white on maroon-brown', 1933: 'maroon on orange', 1936: 'white on green', 1937: 'black on cream', 1938: 'cream on maroon-brown', 1939: 'black on yellow',
  1964: 'blue on white', 1965: 'white on blue', 1966: 'blue on white', 1967: 'red on white',
};
const pal = (year: number, look: { background: string; ink: string }, words: string): KitPalette => ({ id: String(year), label: `${year} · ${words}`, background: look.background, ink: look.ink, year });
const early = (year: number): KitPalette => {
  const row = [...annual, ...late].find(([y]) => y === year)!;
  return pal(year, { background: row[1].bg, ink: row[1].ink }, WORDS[year]);
};
/** Whole dealer plates were made in 1951, 1953 and 1954, when passenger plates only had a strip or a tab of the colour. */
const OWN_COLOURS: Record<number, [string, string, string]> = {
  1951: ['#ece8d6', '#24426b', 'dark blue on white'], 1953: ['#23608c', '#ebe6d6', 'white on blue'], 1954: ['#1f2428', '#e3ac44', 'yellow-orange on black'],
};
const middle = (year: number): KitPalette => {
  const own = OWN_COLOURS[year];
  return own ? pal(year, { background: own[0], ink: own[1] }, own[2]) : pal(year, bcYear(year), bcYear(year).colourDescription);
};
/** The blues of 1964 and 1965 as they are on the dealer plates shown: lighter and darker than the passenger specimens. */
const LATER_COLOURS: Record<number, [string, string]> = { 1964: ['#f2f1eb', '#1366b0'], 1965: ['#1a67a3', '#e8ece9'] };
const later = (year: number): KitPalette => {
  const own = LATER_COLOURS[year];
  return pal(year, own ? { background: own[0], ink: own[1] } : bcLaterRecipe({ baseId: String(year) }), WORDS[year]);
};

// ── Bases ───────────────────────────────────────────────────────────────────
function dealer(id: string, label: string, base: KitRecipe, rest: Partial<KitRecipe>): KitRecipe {
  return { ...base, source, note: NOTE, ...rest, id: `trade-dealer-${id}`, label: `${label} Dealer` };
}
/** A passenger layout as a kit recipe: its stamped lines become legends and its holes and rim carry over. */
function onPassengerBase(id: string, label: string, size: { width: number; height: number }, look: KitPalette, layout: PassengerLayout, legendDie: string, serial: Partial<KitSerial> & Pick<KitSerial, 'die'>, rest: Partial<KitRecipe> = {}): KitRecipe {
  const { x, baseline, cap, width } = layout.serial;
  return { id: `trade-dealer-${id}`, label: `${label} Dealer`, ...size, radius: 9, background: look.background, ink: look.ink, embossed: true, source, note: NOTE,
    rim: { inset: layout.rim.inset, width: layout.rim.width }, holeGeometry: layout.holes, legends: stamped(layout.lines, legendDie),
    serial: { x, baseline, cap, maxWidth: width, ...serial }, ...rest };
}
const stamped = (lines: readonly StampedLine[], legendDie: string): KitText[] =>
  lines.map(({ width, die: own, ...rest }) => ({ ...rest, maxWidth: width, die: own ?? legendDie }));

// 1914 porcelain: the passenger blank in reverse colours, with B, C, 1 and 4 stacked at the right.
const recipe1914 = dealer('1914', '1914', porcelain1914, {
  background: '#1b1a19', ink: '#f0eeea', art: [],
  legends: [
    { text: 'B', x: 279, baseline: 49, cap: 28.7, die: 'bc-porcelain-1914-wide', role: 'legend-b' }, { text: 'C', x: 276, baseline: 81, cap: 25, die: 'bc-porcelain-1914-wide', role: 'legend-c' },
    { text: '1', x: 276, baseline: 115.5, cap: 28.5, die: 'bc-porcelain-1914-small', role: 'year-0' }, { text: '4', x: 273, baseline: 150, cap: 28, die: 'bc-porcelain-1914-small', role: 'year-1' },
  ],
  serial: { x: 125, baseline: 150, cap: 130, maxWidth: 229, ...die('bc-porcelain-1914-tall', 'porcelain'), ...line({ short: (d) => `D${d}` }) },
});

const look1915 = { w: 323, h: 146, bg: '#4b7a38', ink: '#e3b277' };
const recipe1915 = dealer('1915', '1915', tin(1915, '1915', look1915, { maker: 'macdonald', edge: '#345827', serial: { x: 192, baseline: 136, cap: 126, maxWidth: 232, cell: 46.3 } }), { researchFormat: '1915' });
recipe1915.serial = { ...recipe1915.serial, ...die('bc-tin-macdonald', 'tin'), ...line({ short: (d) => `D${d}`, kerning: beforeFigure('D', 8) }) };
recipe1915.serial.profiles = { 'bc-tin-macdonald': { ...recipe1915.serial.profiles!['bc-tin-macdonald'], cell: 46.3 } };

// 1918–23 steel: a wide D with a dash up to 999, a narrow D and no dash for four figures.
/** Reports the D that was picked; the figures still come from the shared passenger alphabet. */
const chosen = (choice: string, profile: DieProfile): DieProfile => ({ ...profile, choice });
const STEEL_DIES = [{ id: 'bc-dealer-1918-wide' }, { id: 'bc-dealer-1918-narrow' }];
const steelSerial = (base: KitRecipe): KitSerial => ({ ...base.serial,
  profiles: { 'bc-dealer-1918-wide': chosen('bc-dealer-1918-wide', dealerDie('bc-block-1918', 'steelWide', 27)), 'bc-dealer-1918-narrow': chosen('bc-dealer-1918-narrow', dealerDie('bc-block-1918', 'steelNarrow')) }, die: 'bc-dealer-1918-wide', dieForSerial: (serial) => (serial.length > 4 ? 'bc-dealer-1918-narrow' : 'bc-dealer-1918-wide'), ...line({ short: (d) => `D-${d}` }) });
const steelDealer = (id: string, label: string, base: KitRecipe, year: number): KitRecipe => dealer(id, label, base, { serial: steelSerial(base), researchFormat: String(year) });
const steelTab = (...args: Parameters<typeof renewalTab>) => {
  const tab = renewalTab(...args);
  return { ...tab, serial: { ...tab.serial!, displayText: (serial: string) => (serial.length > 4 ? serial : serial.replace('D', 'D-')) } };
};

// 1924–33: D at the left edge, the figures toward the right, and the date die of each year. Numbers of up to three
// figures ended at the date in most years, but stood half a place further left in 1925, 1926 and 1928.
const YEARS_1924 = [1924, 1925, 1926, 1927, 1928, 1929, 1930, 1931, 1932, 1933];
function dealer1924(year: number): KitRecipe {
  const row = annual.find(([y]) => y === year)!, base = annual1924(year, { ...row[1], w: 340, h: 148 }, row[2], row[3], false);
  const thompson = year === 1930, place = thompson ? 53.5 : 59, half = [1925, 1926, 1928].includes(year), mark = year >= 1932 ? '‒' : ' ';
  return { ...base, serial: { ...base.serial, x: thompson ? 142.5 : 146.5, separator: undefined, ...die(row[2], thompson ? 'thompson' : 'annual', place),
    ...line({ short: (digits) => inPlaces(mark)(digits) + (half ? ' ' : ''), kerning: { ...beforeFigure('D', thompson ? 4 : 5), ...(half ? { ...beforeFigure(' ', -30), ...afterFigure(' ', -29), '  ': -30 } : {}) } }) } };
}
const recipe1924 = dealer('1924', '1924–33', dealer1924(1924), { layoutsByYear: Object.fromEntries(YEARS_1924.map((year) => {
  const { legends, serial, holeGeometry } = dealer1924(year);
  return [String(year), { legends, serial, holeGeometry, researchFormat: String(year) }];
})) });
// The DX plates went back to the slanted figures and lighter legend of 1924–27 and 1931–32.
const base1933 = annual1924(1933, annual.find(([y]) => y === 1933)![1], 'bc-tacey-1924', false, false);
const recipe1933dx = dealer('1933-dx', '1933 DX', base1933, { background: '#d0791f', ink: '#1a1614',
  serial: { ...base1933.serial, x: 147, ...die('bc-tacey-1924', 'dx', 26), displayText: (serial) => serial }, researchFormat: '1932' });

// 1936–39: the same line on the shorter plate; a long dash after the D up to 999.
const YEARS_1936 = [1936, 1937, 1938, 1939];
function dealer1936(year: number): KitRecipe {
  const base = annual1936(year, { ...late.find(([y]) => y === year)![1], w: 290, h: 139 });
  return { ...base, serial: { ...base.serial, leadingBar: false, separator: undefined, ...die('bc-tacey-1936', 'rounded', 67.5), ...line({ short: inPlaces('‒'), kerning: beforeFigure('D', -2) }) } };
}
const recipe1936 = dealer('1936', '1936–39', dealer1936(1936), { layoutsByYear: Object.fromEntries(YEARS_1936.map((year) => {
  const { legends, serial } = dealer1936(year);
  return [String(year), { legends, serial, researchFormat: String(year) }];
})) });

// 1940–54: a long dash to 1945, a raised dot in 1946–48 and 1953–54, and an empty place in 1949 and 1951.
const YEARS_1940 = [1940, 1941, 1942, 1943, 1944, 1945, 1946, 1947, 1948, 1949, 1951, 1953, 1954];
const legendDie = (year: number) => bcDieSet({ year }).legend;
function serial1940(year: number): Pick<KitSerial, 'die' | 'profiles' | 'displayText' | 'kerning'> {
  const mark = year <= 1945 ? '‒' : year === 1949 || year === 1951 ? ' ' : '·';
  // The dot stood close to the D except in 1946; in 1943 a short number was set as a block, D and all, at the right.
  const short = year === 1943 ? (digits: string) => `D‒${digits}`.padStart(5) : inPlaces(mark);
  return { ...die('bc-early-1940', 'rounded', 67.5), ...line({ short, kerning: { ...beforeFigure('D', -2), ...(mark === '·' && year !== 1946 ? nudge('·', -21) : {}) } }) };
}
const layout1940 = stackedYearLayout(287, 137, ['{y1}', '{y2}']);
const recipe1940 = onPassengerBase('1940', '1940–54', { width: 287, height: 137 }, middle(1940), layout1940, legendDie(1940), serial1940(1940), {
  layoutsByYear: Object.fromEntries(YEARS_1940.map((year) => [String(year), { legends: stamped(layout1940.lines, legendDie(year)), researchFormat: String(year),
    serial: { x: layout1940.serial.x, baseline: layout1940.serial.baseline, cap: layout1940.serial.cap, maxWidth: layout1940.serial.width + 4, ...serial1940(year) } }])),
});

// 1952: the aluminum totem base, dated 52. Its line is a little smaller and higher than the passenger one.
const recipe1952 = onPassengerBase('1952', '1952', { width: 350, height: 140 }, middle(1952), TOTEM_1952, legendDie(1952),
  { ...die('bc-early-1940', 'rounded', 67.5), x: 137, baseline: 93, cap: 71.5, maxWidth: 252, ...line({ short: inPlaces('·'), kerning: { ...beforeFigure('D', -2), ...nudge('·', -9) } }) },
  { researchFormat: '1952', material: 'aluminum', art: [{ art: 'official-totem', ...TOTEM_1952.emblem, role: 'base-emblem' }] });

// 1955–57 and 1959–63: D· with a wide space, then the passenger setting (D779, D1·437).
const YEARS_1955 = [1955, 1956, 1957, 1959, 1960, 1961, 1962, 1963];
const LITTLE_D = { id: 'bc-dealer-1955-little' };
/** The dot stands a little closer than its passenger place. */
const closeDot = { ...afterFigure('·', -3), ...beforeFigure('·', -3) };
/** From 1958 the thousands and hundreds are parted by the passenger dot. */
const dotted = (digits: string) => `D${digits.slice(0, -3)}·${digits.slice(-3)}`;
const oakalla = (place?: number): SerialDie =>
  ({ die: 'bc-oakalla-1955', profiles: { 'bc-oakalla-1955': dealerDie('bc-oakalla-1955', 'box', place), [LITTLE_D.id]: chosen(LITTLE_D.id, dealerDie('bc-oakalla-1955', 'boxNarrow', place)) } });
function serial1955(year: number): Pick<KitSerial, 'die' | 'profiles' | 'displayText' | 'kerning'> {
  const close = beforeFigure('D', 5);
  if (year === 1955) return { ...oakalla(59), ...line({ short: (d) => `D· ${d} `, four: (d) => `D·${d}`, kerning: { 'D·': -13, ...beforeFigure('·', 8), '· ': -22, ...afterFigure(' ', -31) } }) };
  if (year === 1956) return { ...oakalla(59), ...line({ short: (d) => `D ${d} `, four: (d) => `D ${d}`, kerning: { ...beforeFigure(' ', 6), ...afterFigure(' ', -43) } }) };
  if (year === 1957) return { ...oakalla(59), ...line({ short: (d) => `D·${d}`, four: (d) => `D·${d}`, kerning: { 'D·': -13, ...beforeFigure('·', 8) } }) };
  return { ...oakalla(), ...line({ short: (d) => (year === 1960 ? `D·${d}` : `D${d}`), four: dotted, kerning: { ...close, ...closeDot } }) };
}
function dealer1955(year: number): KitRecipe {
  return onPassengerBase('1955', '1955–63', { width: 300, height: 150 }, middle(year), standardLayout(year), legendDie(year), { ...serial1955(year), maxWidth: 274 });
}
const recipe1955: KitRecipe = { ...dealer1955(1955), layoutsByYear: Object.fromEntries(YEARS_1955.map((year) => {
  const { legends, serial, holeGeometry } = dealer1955(year);
  return [String(year), { legends, serial, holeGeometry, researchFormat: String(year) }];
})) };
const recipe1958 = onPassengerBase('1958', '1958', { width: 300, height: 150 }, middle(1958), CENTENARY_1958, legendDie(1958),
  { ...die('bc-oakalla-1955', 'box'), ...line({ short: (d) => `D·${d}`, four: dotted, kerning: beforeFigure('D', 5) }) }, { researchFormat: '1958' });

// 1964–67 BEAUTIFUL plates. Both 1964 plates shown have the long province die of 1955–63, lower than on the passenger plate. 1965 leaves a gap after the D of a short number.
function beautiful(id: string, label: string, year: number): KitRecipe {
  const r = bcLaterRecipe({ baseId: String(year) }), layout = laterLayout(r, year === 1964), [baseline, cap] = layout.serial;
  return onPassengerBase(id, label, { width: r.width, height: r.height }, later(year), { serial: { x: r.width / 2, baseline, cap, width: r.width - 28 },
    lines: year === 1964 ? layout.lines.map((l) => (l.role === 'province' ? { ...l, x: 127.5, baseline: 133, cap: 17, maxWidth: 215 } : l)) : layout.lines,
    holes: fourSlots(r.width, ...layout.slots), rim: { inset: 5, width: 2.4, rx: 6 } }, legendDie(year),
  { ...oakalla(), ...line({ short: (d) => (year === 1965 ? `D ${d}` : `D${d}`), four: dotted, kerning: { ...beforeFigure('D', 5), ...beforeFigure(' ', 7), ...closeDot } }) }, { radius: 8, researchFormat: String(year) });
}
const YEARS_1965 = [1965, 1966, 1967];
const recipe1965: KitRecipe = { ...beautiful('1965', '1965–67', 1965), layoutsByYear: Object.fromEntries(YEARS_1965.map((year) => {
  const { legends, serial } = beautiful('1965', '1965–67', year);
  return [String(year), { legends, serial, researchFormat: String(year) }];
})) };

const recipe2025: KitRecipe = { ...kitRecipe('flag-2025'), id: 'trade-dealer-flag-slogan', label: '2025 Dealer · passenger slogan', source, note: NOTE, researchFormat: '2025-flag' };

// ── Formats ─────────────────────────────────────────────────────────────────
/** D and a number in the given ranges; `dash` stores four figures as D1-437. */
function dealerGrammar(hint: string, ranges: readonly (readonly [number, number])[], dash = false, prefix = 'D'): SerialGrammar {
  const { custom } = numericGrammar(ranges, dash);
  return { blocks: [], hint, custom: { generate: (rng) => prefix + custom!.generate(rng), test: (serial) => serial.startsWith(prefix) && custom!.test(serial.slice(prefix.length)) } };
}
interface Spec { id: string; label: string; era: string; period: readonly [number, number]; recipe: KitRecipe; grammar: SerialGrammar; description: string; palettes?: KitPalette[]; dies?: { id: string; label?: string }[] }
const UNKNOWN = 'BCpl8s gives no issue figures for these years; the upper number is set by the plates shown.';
const specs: Spec[] = [
  { id: '1914', label: '1914 Dealer · porcelain', era: 'trade-early', period: [1914, 1914], recipe: recipe1914, grammar: dealerGrammar('D1–D999', [[1, 999]]),
    description: `White on black porcelain, the passenger colours reversed, with B, C, 1 and 4 stacked at the right instead of the monogram (D749, D600). ${UNKNOWN}` },
  { id: '1915', label: '1915 Dealer · tin', era: 'trade-early', period: [1915, 1915], recipe: recipe1915, grammar: dealerGrammar('D1–D999', [[1, 999]]),
    description: `Lithographed tin by MacDonald Manufacturing on the 1915 passenger design, with orange figures on green (D328). The passenger plates of the year have cream figures; how far the orange is discoloured cream is not known. ${UNKNOWN}` },
  { id: '1918', label: '1918 Dealer', era: 'trade-early', period: [1918, 1918], recipe: steelDealer('1918', '1918', steel(1918, 1918), 1918), dies: STEEL_DIES, grammar: dealerGrammar('D1–D1999', [[1, 1999]]),
    description: `The 1918 steel base, yellow on black with the framed monogram. A number up to 999 has a wide D and a dash (D-624). ${UNKNOWN}` },
  { id: '1919-tab', label: '1919 Dealer · green tab', era: 'trade-early', period: [1919, 1919], dies: STEEL_DIES, grammar: dealerGrammar('D1–D1999', [[1, 1999]]),
    recipe: steelDealer('1919-tab', '1919', steel(1919, 1918, steelTab(1919, 10, 14, 96, 110, '#3d6346', '#c9a860', false)), 1918),
    description: `The 1918 Dealer base renewed with a green tab that repeats the number, D and dash included (D-936). ${UNKNOWN}` },
  { id: '1920', label: '1920 Dealer', era: 'trade-early', period: [1920, 1920], recipe: steelDealer('1920', '1920', steel(1920, 1920), 1920), dies: STEEL_DIES, grammar: dealerGrammar('D1–D2999', [[1, 2999]]),
    description: `The 1920 steel base, yellow on black with an unframed monogram. Up to 999 the D is wide and followed by a dash (D-433); four figures close up against a narrow D (D1884). ${UNKNOWN}` },
  { id: '1922-tab', label: '1922 Dealer · green tab', era: 'trade-early', period: [1922, 1922], dies: STEEL_DIES, grammar: dealerGrammar('D1–D2999', [[1, 2999]]),
    recipe: steelDealer('1922-tab', '1922', steel(1922, 1920, steelTab(1922, 4.5, 8, 97.5, 118, '#3f6a50', '#d9d0a8', true)), 1920),
    description: `The 1920 Dealer base with the 1922 tab riveted over the monogram (D2253). That tab has rusted to brown; a loose D1807 shows the green. ${UNKNOWN}` },
  { id: '1923', label: '1923 Dealer', era: 'trade-early', period: [1923, 1923], recipe: steelDealer('1923', '1923', steel(1923, 1923), 1923), dies: STEEL_DIES, grammar: dealerGrammar('D1–D1000, D1500–D1800', [[1, 1000], [1500, 1800]]),
    description: 'Yellow on green with plain BC capitals (D-520). BCpl8s records D1 to D1-000 and a further 300 numbered between 1,500 and 1,800.' },
  { id: '1924', label: '1924–33 Dealer', era: 'trade-early', period: [1924, 1933], recipe: recipe1924, palettes: YEARS_1924.map(early), grammar: dealerGrammar('D1–D2500 (D1–D1500 in 1924, to D2000 in 1925 and D2500 in 1928)', [[1, 2500]]),
    description: 'The passenger annuals of 1924–33 with a large D at the left edge. One to three figures stand apart from it, with an empty place up to 1931 and a long dash in 1932 and 1933; four figures fill the line (D1102, D2234, D1049). Every year is photographed, though the 1924 plate has faded and the 1930 one is repainted. Issue figures are known only for 1924, 1925 and 1928. Drawn at 340 × 148 mm; the passenger blanks varied by a few millimetres.' },
  { id: '1933-dx', label: '1933 Dealer · DX special issue', era: 'trade-early', period: [1933, 1934], recipe: recipe1933dx, grammar: dealerGrammar('DX-1 to DX-999', [[1, 999]], false, 'DX-'),
    description: 'A special issue marked DX and dated 33, valid for January and February 1934 when the licence year moved to March 1. Black on a deeper orange than the ordinary 1933 plate, with D and X in the narrow width of the figures and a short dash (DX-349). The upper number is not known.' },
  { id: '1936', label: '1936–39 Dealer', era: 'trade-early', period: [1936, 1939], recipe: recipe1936, palettes: YEARS_1936.map(early), grammar: dealerGrammar('D1–D1100 (1939 issue)', [[1, 1100]]),
    description: 'The shorter plate with the year stacked at the far right. A long dash follows the D up to 999 (D‒416, D‒409, D‒108) and four figures fill the line (D1080). Issue figures are known only for 1939. No 1934 or 1935 dealer plate is shown on BCpl8s, so those years are not offered. Drawn at 290 × 139 mm; the passenger blanks varied by a few millimetres.' },
  { id: '1940', label: '1940–54 Dealer', era: 'trade-early', period: [1940, 1954], recipe: recipe1940, palettes: YEARS_1940.map(middle), grammar: dealerGrammar('D1–D2000 (to D450–D975 in 1940–47, D999 in 1948, D1300 in 1949, D1600 in 1951, D2000 in 1953 and 1954)', [[1, 2000]]),
    description: 'Dealers had a whole new plate every year, even in 1951, 1953 and 1954 when passenger plates were renewed with a strip or a tab. The mark after the D changed: a long dash to 1945, a raised dot in 1946–48 and 1953–54, an empty place in 1949 and 1951. Four figures fill the line. In 1943 numbers under 100 have the D set in from the edge (D‒81). Single and two-figure plates of other years vary in where they put the number (D· 34 in 1947, D·36 in 1953). The 1942 plate shown has discoloured to brown, so its blue is taken from the passenger plate. 1950 is a separate design, and 1952 used the totem base.' },
  { id: '1952', label: '1952 Dealer · totem', era: 'trade-early', period: [1952, 1952], recipe: recipe1952, grammar: dealerGrammar('D1–D1900', [[1, 1900]]),
    description: 'Black on the aluminum totem base, dated 52, with a square dot after the D up to 999 (D· 851, D· 34) and none after that (D1404). D1 to D1-900 were issued.' },
  { id: '1955', label: '1955–63 Dealer', era: 'trade-early', period: [1955, 1963], recipe: recipe1955, palettes: YEARS_1955.map(middle), dies: [{ id: 'bc-oakalla-1955', label: 'Oakalla block dies · wide D' }, LITTLE_D], grammar: dealerGrammar('D1–D2-000 (1955 issue; 1956–63 not recorded)', [[1, 2000]], true),
    description: 'The 12 × 6 in annual plate. In 1955 to 1957 the D stands apart with a dot, or in 1956 only a space (D· 656, D 678, D·1498); from 1959 the number is centred like a passenger one, with a dot before the hundreds (D779, D1·437). In 1960 the dot also follows the D of a short number (D·802). A narrower D appears on D209 of 1963. 1958 has its own centenary layout.' },
  { id: '1958', label: '1958 Dealer · centenary', era: 'trade-early', period: [1958, 1958], recipe: recipe1958, grammar: dealerGrammar('D1–D2-000 (issue not recorded)', [[1, 2000]], true),
    description: 'Green on gold centenary plate with the province above the number and 1858 CENTENARY 1958 below (D·852). The upper number is assumed from the years either side.' },
  { id: '1964', label: '1964 Dealer · BEAUTIFUL', era: 'trade-annual', period: [1964, 1964], recipe: beautiful('1964', '1964', 1964), grammar: dealerGrammar('D1–D3-100', [[1, 3100]], true),
    description: 'Blue on white with BEAUTIFUL above and the year at lower right (D1·097, D885). D1 to D3-100 were issued.' },
  { id: '1965', label: '1965–67 Dealer · BEAUTIFUL yy', era: 'trade-annual', period: [1965, 1967], recipe: recipe1965, palettes: YEARS_1965.map(later), dies: [{ id: 'bc-oakalla-1955', label: 'Oakalla block dies · wide D' }, LITTLE_D], grammar: dealerGrammar('D1–D3-500 (D3-100 in 1965)', [[1, 3500]], true),
    description: 'BEAUTIFUL with the year at upper right and a gap between BRITISH and COLUMBIA (D2·496, D1·086, D1·141). BCpl8s notes a big and a little D in 1965; both are offered as dies. D1 to D3-100 were issued in 1965 and to D3-500 in 1966 and 1967.' },
  { id: 'flag-slogan', label: '2025 Dealer · passenger slogan', era: 'trade-flag', period: [2025, 2025], recipe: recipe2025, grammar: { hint: 'D8-7000–D8-8000 (approximate block)', blocks: [{ pattern: '\\D8-7999' }, { pattern: '\\D8-8000' }] },
    description: 'A block of about a thousand Dealer plates, D8-7000 to about D8-8000, was made with “Beautiful British Columbia” instead of DEMONSTRATION, and no British / Columbia below; BCpl8s calls it an error block and first saw one in November 2025. The drawing is the 2025 passenger base with a D number.' },
];

export const BC_DEALER_ANNUAL_FORMATS: PlateFormat[] = specs.map(({ id, ...spec }) => kitFormat({ id: `trade-dealer-${id}`, family: 'trade', ...spec }));
