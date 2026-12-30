/**
 * B.C. dealer & trade, industrial and carrier plates: Dealer (Demonstration),
 * Manufacturer, Repairer, Transporter; Industrial Vehicle, Logging Truck,
 * Restricted, Off-Road and Special Agreement; Motor Carrier, Passenger Carrier,
 * Motive Fuel, Prorate, Reciprocity and a possible temporary X plate.
 * Facts come from the BCpl8s class chapters (see each recipe's source); layout
 * fractions and colours were read from the photographs those chapters show.
 * Class plates share the passenger bases of their period, so the 1964–78
 * annual, 1979 and flag geometry follows the passenger recipes.
 */
import { oakallaSmall, waldaleSmall } from '../../templates/dies/bc-specialty-dies';
import type { PlateEra, PlateFamily, PlateFormat, PlateStatus } from '../../core/types';
import type { KitFontText, KitRecipe, KitSerial, KitText } from '../../templates/bc/kit';
import { registerDash, trianglePath } from '../../templates/bc/art-trade';
import { registerArtwork } from '../../templates/bc/art';
import { CLASSIC, type AstroDie, DIES_FLAG, DIES_FLAG_CLASSIC, DOT, baseStacked, wellAt, GAP, MC_DEALER, OAKALLA_1955, OAKALLA_1964, across, base1955, base1964, base1979, baseStackedBC, expiry, flagBase, flanks, letter, printed,
  serialOn, type Base } from './bc-bases';
import { node as svgNode } from '../../templates/svg-scene';
import { dieProfile } from '../../templates/dies/profiles';
import { industrialFace } from '../../templates/dies/bc-industrial';
import { industrialAnnualRenewals, industrial1979Renewals, industrialFlagRenewals } from './bc-industrial-decals';
import { industrialSpecimens, industrialOutliers } from './bc-industrial-specimens';
import { kitFormat, type KitPalette, type SerialGrammar } from './bc-kit';

const page = (name: string, file: string) => ({ title: `BCpl8s · ${name}`, url: `https://www.bcpl8s.ca/${file}` });
const SRC = {
  dealer: page('Dealer', 'Dealer.htm'), dealerMc: page('Motorcycle Dealer', 'Dealer-Motorcycle.htm'),
  manufacturer: page('Manufacturer', 'Manufacturer.htm'), repairer: page('Repairer', 'Repairer.htm'), transporter: page('Transporter', 'Transporter.htm'),
  industrial: page('Industrial Vehicle', 'IndustrialVehicle.htm'), logging: page('Logging Truck', 'Logging.htm'),
  restricted: page('Restricted', 'Restricted.html'), offRoad: page('Off-Road Vehicle', 'Off-Road.html'), sa: page('Special Agreement', 'SpecialAgreement.htm'),
  carrier: page('Motor Carrier', 'MotorCarrier.htm'), passengerCarrier: page('Passenger Carrier', 'PassengerCarrier.html'),
  fuel: page('Motive Fuel', 'MotiveFuel.htm'), prorate: page('Prorate', 'Prorate.htm'), cavr: page('Prorate · CAVR', 'Prorate-CAVR.html'),
  reciprocity: page('Reciprocity', 'Reciprocity.htm'), temporary: page('Temporary Permits', 'Temporary-Permits.html'),
};
const NOTE = 'Class-plate reconstruction from BCpl8s photographs: layout proportions, paint colours and dies are approximate, and legends use the nearest reconstructed legend die. Validation checks the documented serial format and ranges, not a real registration.';
const SMALL_NOTE = 'Small-plate reconstruction. BCpl8s gives no size for this plate; it is drawn at the documented 5 × 8 in (203 × 127 mm) B.C. small-plate size, which matches the photographed proportions. Layout, colours and dies are approximate.';

// ── Serial grammars: a prefix/suffix around a formatted number in documented ranges ──
type Fmt = (n: number) => string;
/** Dash before the last three figures once there are four or more (9-999, 99-999). */
const dash3: Fmt = (n) => { const t = String(n); return t.length > 3 ? `${t.slice(0, -3)}-${t.slice(-3)}` : t; };
const plain: Fmt = (n) => String(n);
/** Zero-padded to `digits`, with a dash `dashAt` figures from the right (0 = none). */
const fixed = (digits: number, dashAt = 0): Fmt => (n) => { const t = String(n).padStart(digits, '0'); return dashAt ? `${t.slice(0, -dashAt)}-${t.slice(-dashAt)}` : t; };
interface Run { prefix?: string; suffix?: string; from: number; to: number; fmt: Fmt }
function runs(hint: string, ...list: Run[]): SerialGrammar {
  const show = (r: Run, n: number) => `${r.prefix ?? ''}${r.fmt(n)}${r.suffix ?? ''}`;
  return { blocks: [], hint, custom: {
    generate: (rng) => { const r = rng.pick(list); return show(r, rng.int(r.from, r.to)); },
    test: (serial) => list.some((r) => {
      const p = r.prefix ?? '', x = r.suffix ?? '';
      if (serial.length <= p.length + x.length || !serial.startsWith(p) || !serial.endsWith(x)) return false;
      const body = serial.slice(p.length, serial.length - x.length);
      if (!/^\d+(?:-\d+)?$/.test(body)) return false;
      const n = Number(body.replace('-', ''));
      return n >= r.from && n <= r.to && show(r, n) === serial;
    }),
  } };
}
const each = (prefixes: string, run: Omit<Run, 'prefix'>): Run[] => [...prefixes].map((p) => ({ ...run, prefix: p }));

// ── Small helpers ──────────────────────────────────────────────────────────
const B300 = (bg: string, ink: string): Base => ({ w: 300, h: 150, bg, ink });
const B302 = (bg: string, ink: string): Base => ({ w: 302, h: 150, bg, ink });
const SMALL = (bg: string, ink: string): Base => ({ w: 203, h: 127, bg, ink });
const C300 = B300('', ''), S203 = SMALL('', ''), S200 = { w: 200 };
/** Coordinates already in mm. */
const MM = { w: 300 };
function t(text: string, x: number, baseline: number, cap: number, die: string, o: Partial<KitText> = {}): KitText {
  return { text, x, baseline, cap, die, role: o.role ?? `legend-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, ...o };
}
const serif = (text: string, x: number, baseline: number, size: number, color: string, o: Partial<KitFontText> = {}): KitFontText =>
  ({ text, x, baseline, size, font: 'serif', color, role: o.role ?? `legend-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, ...o });
const pal = (year: number, bg: string, ink: string, words: string): KitPalette => ({ id: String(year), label: `${year} · ${words}`, background: bg, ink, year });
const stacked = (chars: string, x: number, from: number, step: number, cap: number, die: string, role: string): KitText[] =>
  [...chars].map((c, i) => ({ text: c, x, baseline: from + i * step, cap, die, role: `${role}-${i}` }));

function recipe(id: string, label: string, b: Base, source: KitRecipe['source'], rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return { id, label, width: b.w, height: b.h, radius: 6, background: b.bg, ink: b.ink, rim: { inset: 3.5, width: 1.4 }, holes: 'slots',
    holeAt: { x: [0.21, 0.79], y: [9 / b.h, 1 - 9 / b.h] }, embossed: true, source, note: NOTE, ...rest };
}
function small(id: string, label: string, b: Base, source: KitRecipe['source'], rest: Partial<KitRecipe> & Pick<KitRecipe, 'serial' | 'legends'>): KitRecipe {
  return recipe(id, label, b, source, { radius: 5, rim: { inset: 3, width: 1.2 }, holeAt: { x: [0.2, 0.8], y: [0.06, 0.94] }, note: SMALL_NOTE, ...rest });
}

const SERIAL_BLUE = '#1a45a0', SHEETING = '#eef2f5', RIM = '#c5cfda';
const DIES_1979 = [{ id: 'bc-acme-1979', label: 'ACME (1979 bloc)' }, { id: 'bc-hisigns-1982', label: 'Hi-Signs (later blocs)' }];
const HOLES_1979 = { radius: 8, holeAt: { x: [0.21, 0.79], y: [0.09, 0.91] } };

// ── Palettes shared by annual class plates (they followed the passenger colours until 1971) ──
const PASSENGER_196X = (year: number): KitPalette => year === 1967 ? pal(1967, '#f2f1e9', '#bb2737', 'red on white')
  : year % 2 ? pal(year, '#245993', '#f1f0e7', 'white on blue') : pal(year, '#f2f1e9', '#20538e', 'blue on white');

// ════════════════════════════════════════════════════════════════════════════
// DEALER & TRADE
// ════════════════════════════════════════════════════════════════════════════
const p1913 = { w: 305, h: 167 };
const dealer1913 = recipe('trade-dealer-1913', '1913 Dealer · porcelain', { ...p1913, bg: '#e6ecee', ink: '#262626' }, SRC.dealer, {
  embossed: false, rim: null, radius: 5, holeAt: { x: [0.2, 0.8], y: [0.06] },
  shapes: [{ kind: 'line', x1: p1913.w * 0.835, y1: p1913.h * 0.07, x2: p1913.w * 0.835, y2: p1913.h * 0.95, strokeWidth: 2.4 },
    ...[[0.025, 0.06], [0.975, 0.06], [0.025, 0.94], [0.975, 0.94]].map(([x, y]) => ({ kind: 'circle' as const, cx: p1913.w * x, cy: p1913.h * y, r: 2.2, fill: '#1c1c1c', stroke: '#9a9a90', strokeWidth: 0.8 }))],
  legends: stacked('1913', p1913.w * 0.92, p1913.h * 0.26, p1913.h * 0.22, p1913.h * 0.17, 'bc-porcelain-1913', 'year'),
  serial: { x: p1913.w * 0.42, baseline: p1913.h * 0.9, cap: p1913.h * 0.77, maxWidth: p1913.w * 0.76, die: 'bc-porcelain-1913' },
  note: 'Porcelain reconstruction from BCpl8s photographs of D18 and D78: drawn at the 305 × 167 mm size of the 1913 passenger porcelain, which the photographed proportions match. Numerals are the 1913 porcelain die reconstruction.',
});
const b1950 = { w: 287, h: 137 };
const dealer1950 = recipe('trade-dealer-1950', '1950 Dealer', { ...b1950, bg: '#1b2022', ink: '#deb65c' }, SRC.dealer, {
  ...baseStacked(b1950, 'dealer', 'bc-early-1940', ['5', '0']),
});
/** The 1968–71 dealer D is a boxed letter half as wide again as the figures (D1·066, D3·362, D4·816); from 1972 it is an ordinary one. */
const WIDE_D = Object.fromEntries(['bc-oakalla-1970', 'bc-oakalla-1973'].map(id => {
  const profile = dieProfile(id);
  return [id, { ...profile, researchExcept: 'D', overrides: { ...profile.overrides, D: { advance: 73, paths: ['M8 8H50Q65 8 65 23V77Q65 92 50 92H8Z'] } } }];
}));
const dealerSplit = (x: number, more: Partial<KitSerial> = {}) => {
  const layout = base1964(C300, 'bc-oakalla-1970', 'split', undefined, more);
  return { ...layout, serial: { ...layout.serial, x } };
};
const dealer1968 = recipe('trade-dealer-1968', '1968–75 Dealer · 19 BEAUTIFUL yy', B300('#eceeec', '#202020'), SRC.dealer, {
  ...dealerSplit(157.5, { profiles: WIDE_D, kerning: Object.fromEntries([...'0123456789'].map(figure => [`D${figure}`, 15.5])) }), layoutsByYear: { '1973': dealerSplit(147) },
});
const dealer1976 = recipe('trade-dealer-1976', '1976–78 Dealer · 19 BEAUTIFUL 76', B300('#d9deda', '#911b0a'), SRC.dealer, base1964(C300, 'bc-oakalla-1973', 'whole'));
const dealer1979 = recipe('trade-dealer-1979', '1979 Dealer · DEMONSTRATION', B300('#e8eff2', '#bf3b40'), SRC.dealer, { ...base1979(C300, 'DEMONSTRATION'), ...HOLES_1979 });
const dealerFlag = flagBase('trade-dealer-flag', 'Flag Dealer · DEMONSTRATION', SRC.dealer, { word: 'DEMONSTRATION', ...CLASSIC });

// Motorcycle dealer plates on the small base, shared with the Motorcycle family.
const mcDealer1976 = { ...MC_DEALER['1976'], id: 'trade-dealer-mc-1976', label: '1976 Motorcycle Dealer' };
const mcDealer1979 = { ...MC_DEALER['1979'], id: 'trade-dealer-mc-1979', label: '1979 Motorcycle Dealer · M.C. / TRLR.' };
const mcDealerFlag = { ...MC_DEALER.flag, id: 'trade-dealer-mc-flag', label: 'Flag Motorcycle Dealer · DM' };

const manufacturer1968 = recipe('trade-manufacturer-1968', '1968–78 Manufacturer · MANUFACTURER', B300('#ece6e0', '#262f63'), SRC.manufacturer, baseStackedBC(C300, 'MANUFACTURER', 'bc-oakalla-1970'));
const manufacturer1979 = recipe('trade-manufacturer-1979', '1979 Manufacturer', B300('#f0f0f0', '#d03030'), SRC.manufacturer, { ...base1979(C300, 'MANUFACTURER'), ...HOLES_1979 });
const manufacturerFlag = flagBase('trade-manufacturer-flag', 'Flag Manufacturer · MA', SRC.manufacturer, { word: 'MANUFACTURER', ...CLASSIC });

const repairerSerial = { separator: GAP };
const repairer1976 = base1964(C300, 'bc-oakalla-1973', 'whole', 'REPAIRER', repairerSerial);
const repairer1974 = recipe('trade-repairer-1974', '1974–78 Repairer · 19 REPAIRER yy', B300('#f5faf8', '#c85710'), SRC.repairer, {
  ...repairer1976, layoutsByYear: { '1974': base1964(C300, 'bc-oakalla-1973', 'split', 'REPAIRER', repairerSerial) },
});
const repairer1979 = recipe('trade-repairer-1979', '1979 Repairer · REPAIRMAN', B300('#f0f0f0', '#d03030'), SRC.repairer, { ...base1979(C300, 'REPAIRMAN'), ...HOLES_1979 });
const repairmanFlag = flagBase('trade-repairer-flag', 'Flag Repairer · REPAIRMAN', SRC.repairer, { word: 'REPAIRMAN', ...CLASSIC });
const repairerFlag = flagBase('trade-repairer-flag-1995', 'Flag Repairer · REPAIRER', SRC.repairer, { word: 'REPAIRER' });

const transporter1964 = recipe('trade-transporter-1964', '1964–78 Transporter · TRANSPORTER', B300('#1a69a5', '#e0e0e0'), SRC.transporter, {
  ...baseStackedBC(C300, 'TRANSPORTER', 'bc-oakalla-1955'), layoutsByYear: { '1965': baseStackedBC(C300, 'TRANSPORTER', 'bc-oakalla-1955', 155.5) } });
const transporter1979 = recipe('trade-transporter-1979', '1979 Transporter', B300('#f0f0f0', '#d03030'), SRC.transporter, { ...base1979(C300, 'TRANSPORTER', {}, { gaps: { dash: 27 } }), ...HOLES_1979 });
const transporterFlag = flagBase('trade-transporter-flag', 'Flag Transporter · TR / TS', SRC.transporter, { word: 'TRANSPORTER' });

const ANNUAL_DIES_70 = [{ id: 'bc-oakalla-1970', label: 'Oakalla (1970–72)' }, { id: 'bc-oakalla-1955', label: 'Oakalla (1955–69)' }, { id: 'bc-oakalla-1973', label: 'Oakalla (1973–77)' }];
const ANNUAL_DIES_73 = [{ id: 'bc-oakalla-1973', label: 'Oakalla (1973–77)' }, { id: 'bc-acme-1978', label: 'ACME (1978)' }];

interface Spec { id: string; label: string; family: string; era: string; period: [number, number]; recipe: KitRecipe; grammar: SerialGrammar; description: string; references?: PlateFormat['references'];
  palettes?: KitPalette[]; dies?: { id: string; label?: string }[]; decals?: [number, number]; status?: PlateStatus }
const fmt = (s: Spec): PlateFormat => {
  const format = kitFormat({ ...s, ...(s.status ? { recipe: { ...s.recipe, status: s.status } } : {}) });
  const specimens = industrialSpecimens(s.id);
  return specimens ? {...format, specimens} : format;
};

const tradeSpecs: Spec[] = [
  { id: 'trade-dealer-1913', label: '1913 Dealer · porcelain', family: 'trade', era: 'trade-early', period: [1913, 1913], recipe: dealer1913,
    grammar: runs('D1–D120', { prefix: 'D', from: 1, to: 120, fmt: plain }),
    description: 'The first provincial Demonstration plates: black on white porcelain on heavy steel by McClary Manufacturing, with 1913 stacked behind a rule at the right and, unusually, no reference to the province. Five of each number were ordered (D1–D120 is the 1911 allocation; 1913 totals are unknown). Size assumed equal to the 1913 passenger porcelain.' },
  { id: 'trade-dealer-1950', label: '1950 Dealer', family: 'trade', era: 'trade-early', period: [1950, 1950], recipe: dealer1950,
    grammar: runs('D1–D1450 (1950 issue)', { prefix: 'D', from: 1, to: 1450, fmt: plain }),
    description: 'Dealer plates followed the passenger colours and layout of each year: in 1950 dark yellow on black with the year stacked at the right and BRITISH COLUMBIA below. The D is the same size as the figures and D1158 shows no separator. Size assumed equal to the 1950 short passenger/commercial base (287 × 137 mm).' },
  { id: 'trade-dealer-1968', label: '1968–75 Dealer · 19 BEAUTIFUL yy', family: 'trade', era: 'trade-annual', period: [1968, 1975], recipe: dealer1968,
    palettes: [pal(1970, '#f0ece2', '#1f5cb0', 'blue on white'), pal(1973, '#eeeeee', '#202020', 'black on white')], dies: ANNUAL_DIES_70,
    grammar: runs('D1–D9-000 (1969–75 blocks D1-001 … D9-000; raised dot)', { prefix: 'D', from: 1, to: 9000, fmt: dash3 }),
    description: 'Annual Dealer plates with the split date 19 … yy either side of BEAUTIFUL and a gap between BRITISH and COLUMBIA (1970 D3·362, 1973 D3·792). Issued D1-001 to D5-000 (1970), D1-001 to D5-500 (1973) and D5-001 to D9-000 (1974).' },
  { id: 'trade-dealer-1976', label: '1976–78 Dealer', family: 'trade', era: 'trade-annual', period: [1976, 1978], recipe: dealer1976,
    palettes: [pal(1976, '#e6e9e6', '#911b0a', 'red on white')], dies: ANNUAL_DIES_73,
    grammar: runs('D10-001–D23-000 (1976)', { prefix: 'D', from: 10001, to: 23000, fmt: dash3 }),
    description: 'The 1976 Dealer base (D10-001 to D23-000): red on white, 19 BEAUTIFUL 76 across the top and an unbroken BRITISH COLUMBIA below, as on D14·000. 1977–78 figures are unknown.' },
  { id: 'trade-dealer-1979', label: '1979 Dealer · DEMONSTRATION', family: 'trade', era: 'trade-1979', period: [1979, 1986], recipe: dealer1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('D50-000–D73-000 (photographed blocks D53-000 … D75-000; above D73-000 presumed unissued)', { prefix: 'D', from: 50000, to: 73000, fmt: dash3 }),
    description: 'Red on white 1979 base with DEMONSTRATION replacing BEAUTIFUL, BRITISH and COLUMBIA either side of the bottom-centre decal box. BCpl8s notes any plate above D73-000 is presumed never issued.' },
  { id: 'trade-dealer-flag', label: 'Flag Dealer · DEMONSTRATION', family: 'trade', era: 'trade-flag', period: [1985, 2026], recipe: dealerFlag, dies: DIES_FLAG_CLASSIC, decals: [1985, 2023],
    grammar: runs('D0-0000 … D4-0099 (1985–94), flag after the first figure', { prefix: 'D', from: 0, to: 49999, fmt: fixed(5, 4) }),
    description: 'Flag base with DEMONSTRATION screened in place of the slogan and small serif British / Columbia either side of the decal well. D0-0000 to D2-5499 in 1985, reaching D4-0099 by 1994. Issued as singles.' },
  { id: 'trade-dealer-mc-1976', label: '1976 Motorcycle Dealer', family: 'trade', era: 'trade-annual', period: [1976, 1976], recipe: mcDealer1976,
    grammar: runs('D1–D2000 (1972–78)', { prefix: 'D', from: 1, to: 2000, fmt: plain }),
    description: 'Motorcycle Dealer plate on the small base: B.C. and the year above a D-prefix number, MOTORCYCLE below (D601–D1600 issued in 1976).' },
  { id: 'trade-dealer-mc-1979', label: '1979 Motorcycle Dealer', family: 'trade', era: 'trade-1979', period: [1979, 1986], recipe: mcDealer1979, dies: DIES_1979, decals: [1980, 1985],
    grammar: runs('D1-000–D6-999 (D5·305 … D6·389 photographed; issue figures unknown)', { prefix: 'D', from: 1, to: 6999, fmt: dash3 }),
    description: 'Red on white small base with B.C. at top left, a decal box at top right and M.C. / TRLR. along the bottom (the plate served motorcycle and trailer dealers).' },
  { id: 'trade-dealer-mc-flag', label: 'Flag Motorcycle Dealer · DM', family: 'trade', era: 'trade-flag', period: [1985, 2026], recipe: mcDealerFlag, dies: DIES_FLAG_CLASSIC, decals: [1985, 2023],
    grammar: runs('DM-0000–DM-2269 (1985–94)', { prefix: 'DM-', from: 0, to: 2269, fmt: fixed(4) }),
    description: 'Small flag base: “Beautiful British Columbia” above DM, the flag and four figures, with MC and TRLR either side of the decal well. DM-0000 to DM-2119 in 1985, DM-2120 to DM-2269 in 1994.' },
  { id: 'trade-manufacturer-1968', label: '1968–78 Manufacturer', family: 'trade', era: 'trade-annual', period: [1968, 1978], recipe: manufacturer1968,
    palettes: [pal(1970, '#ece6e0', '#262f63', 'dark blue on white'), pal(1976, '#eeeeee', '#c83030', 'red on white')], dies: ANNUAL_DIES_70,
    grammar: runs('1–999 (e.g. 501–700 in 1969, 1–125 in 1975)', { from: 1, to: 999, fmt: plain }),
    description: 'MANUFACTURER stamped across the bottom with B and C stacked at the left and the year at bottom right; plain numbers with no prefix.' },
  { id: 'trade-manufacturer-1979', label: '1979 Manufacturer', family: 'trade', era: 'trade-1979', period: [1979, 1986], recipe: manufacturer1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('1–999', { from: 1, to: 999, fmt: plain }),
    description: 'Red on white 1979 base with MANUFACTURER across the top and a bottom-centre decal box (e.g. 678). Issue figures unknown.' },
  { id: 'trade-manufacturer-flag', label: 'Flag Manufacturer · MA', family: 'trade', era: 'trade-flag', period: [1985, 2026], recipe: manufacturerFlag, dies: DIES_FLAG_CLASSIC, decals: [1985, 2023],
    grammar: runs('MA-0000 … (MA-0000 to MA-0299 in 1985; MA0642 seen in 2021)', { prefix: 'MA-', from: 0, to: 999, fmt: fixed(4) }),
    description: 'Flag base with Manufacturer screened across the top, an MA prefix in the AA-0000 style and small serif British / Columbia either side of the well.' },
  { id: 'trade-repairer-1974', label: '1974–78 Repairer', family: 'trade', era: 'trade-annual', period: [1974, 1978], recipe: repairer1974,
    palettes: [pal(1974, '#f7fbfa', '#c85710', 'orange on white'), pal(1975, '#f5fbfa', '#095033', 'green on white'), pal(1976, '#f4f4f4', '#d83030', 'red on white')], dies: ANNUAL_DIES_73,
    grammar: runs('R80-001–R90-000 (1974–75), R1–R3-000 (1976)', { prefix: 'R', from: 80001, to: 90000, fmt: dash3 }, { prefix: 'R', from: 1, to: 3000, fmt: dash3 }),
    description: '19 REPAIRER yy across the top and BRITISH COLUMBIA below; the number is spaced rather than dashed (R80 331). The 1974 plate parts BRITISH from COLUMBIA; the 1976 plate has them in one line.' },
  { id: 'trade-repairer-1979', label: '1979 Repairer · REPAIRMAN', family: 'trade', era: 'trade-1979', period: [1979, 1986], recipe: repairer1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('R9-999 / R99-999 (R11-980 photographed; issue figures unknown)', { prefix: 'R', from: 1, to: 29999, fmt: dash3 }),
    description: 'In 1979 the legend became the “rather un-inclusive” REPAIRMAN: red on white 1979 base with a bottom-centre decal box.' },
  { id: 'trade-repairer-flag', label: 'Flag Repairer · REPAIRMAN', family: 'trade', era: 'trade-flag', period: [1985, 1995], recipe: repairmanFlag, dies: DIES_FLAG_CLASSIC, decals: [1985, 1996],
    grammar: runs('R0-0000–R1-3149 (1985–94)', { prefix: 'R', from: 0, to: 13149, fmt: fixed(5, 4) }),
    description: 'Flag base with REPAIRMAN in place of the slogan (R0·0800 1985, R0·4631 1994). R00-000 to R09-999 were allocated in 1985, reaching R13-149 in 1994.' },
  { id: 'trade-repairer-flag-1995', label: 'Flag Repairer · REPAIRER', family: 'trade', era: 'trade-flag', period: [1995, 2013], recipe: repairerFlag, dies: DIES_FLAG, decals: [1995, 2013],
    grammar: runs('R1-3150 onward (range not recorded)', { prefix: 'R', from: 13150, to: 19999, fmt: fixed(5, 4) }),
    description: 'REPAIRER was reinstated in the mid-1990s on the same flag base. No REPAIRER flag plate is photographed on BCpl8s; this is the REPAIRMAN layout with the documented word.' },
  { id: 'trade-transporter-1964', label: '1964–78 Transporter', family: 'trade', era: 'trade-annual', period: [1964, 1978], recipe: transporter1964,
    palettes: [pal(1965, '#1a69a5', '#e6e6e0', 'white on blue'), pal(1972, '#f0eeea', '#c0302a', 'red on white'), pal(1976, '#e4e9ec', '#b32d25', 'red on white')], dies: ANNUAL_DIES_70,
    grammar: runs('T1–T250 (1965), 1–350 (1964–73), 501–2700 (1975–76, raised dot)', { prefix: 'T', from: 1, to: 250, fmt: plain }, { from: 1, to: 350, fmt: plain }, { from: 501, to: 2700, fmt: dash3 }),
    description: 'TRANSPORTER across the bottom until 1979, with B and C stacked at the left and the year at bottom right. The 1965 plates carry a T prefix and start further left; the others are plain numbers.' },
  { id: 'trade-transporter-1979', label: '1979 Transporter', family: 'trade', era: 'trade-1979', period: [1979, 1986], recipe: transporter1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('9-999 (5-977 photographed)', { from: 1, to: 9999, fmt: dash3 }),
    description: 'From 1979 TRANSPORTER moved to the top of the red on white base, with a bottom-centre decal box.' },
  { id: 'trade-transporter-flag', label: 'Flag Transporter · TR / TS', family: 'trade', era: 'trade-flag', period: [1985, 2026], recipe: transporterFlag, dies: DIES_FLAG, decals: [1985, 2023],
    grammar: runs('TR-0000–TR-9999 (1985–2022), TS-0000 on (2022)', { prefix: 'TR-', from: 0, to: 9999, fmt: fixed(4) }, { prefix: 'TS-', from: 0, to: 2999, fmt: fixed(4) }),
    description: 'Flag base with TRANSPORTER across the top and small serif British / Columbia below. TR-0000 to TR-5999 from 1985, then to TR-9999; the TS series began in 2022.' },
];

// ════════════════════════════════════════════════════════════════════════════
// INDUSTRIAL, LOGGING, RESTRICTED, OFF-ROAD, SPECIAL AGREEMENT
// ════════════════════════════════════════════════════════════════════════════
const earlyDie = 'bc-oakalla-1955', annualDie = 'bc-oakalla-1973';
const earlyFace = industrialFace(dieProfile(earlyDie), 'early', 10);
const annualFace = industrialFace(dieProfile(annualDie), 'annual', 10);
const annual70Face = industrialFace(dieProfile('bc-oakalla-1970'), 'annual', 10);
const annualFaces = {[earlyDie]: earlyFace, [annualDie]: annualFace, 'bc-oakalla-1970': annual70Face};
const stamped = (serial: string) => serial.replace('-', '·');
// The early three-digit plates could have a dot between the prefix and digits.
const prefixDot = (serial: string) => /^[A-Z]+\d{3}$/.test(serial) ? serial.replace(/\d/, '·$&') : stamped(serial);
const earlySerial: KitSerial = {x: 151, baseline: 101, cap: 76, maxWidth: 281, die: earlyDie, profiles: annualFaces, separator: DOT};
const earlyLegends = [
  t('BRITISH COLUMBIA', 119, 130, 19, 'bc-industrial-earlyProvince', {maxWidth: 210, spread: true, role: 'province'}),
  t('{yy}', 267, 131, 23, 'bc-industrial-earlyDate', {maxWidth: 34, spread: true, role: 'year'}),
];
const centenary = {
  legends: [t('BRITISH COLUMBIA', 151, 32, 17, 'bc-legend-1964', {maxWidth: 232, spread: true, role: 'province'}),
    t('1858', 32, 142, 12, 'bc-legend-1955', {maxWidth: 44, spread: true, role: 'year-left'}),
    t('CENTENARY', 151, 142, 14, 'bc-legend-1955', {maxWidth: 154, spread: true, role: 'centenary'}),
    t('1958', 272, 142, 12, 'bc-legend-1955', {maxWidth: 44, spread: true, role: 'year-right'})],
  serial: {...earlySerial, cap: 74, baseline: 117, displayText: prefixDot},
};
const industrial1957 = recipe('industrial-x-1957', '1957–63 Industrial Vehicle · X', B302('#f2f0e8', '#192842'), SRC.industrial, {
  legends: earlyLegends, serial: {...earlySerial, displayText: prefixDot},
  layoutsByYear: {
    '1958': centenary,
    '1959': {legends: earlyLegends, serial: earlySerial},
    '1961': {legends: earlyLegends, serial: {...earlySerial, x: 144}},
    '1962': {legends: earlyLegends, serial: {...earlySerial, x: 155, baseline: 98}},
    // The dot on X1·122 has a wider gap on both sides.
    '1963': {legends: earlyLegends, serial: {...earlySerial, x: 159, baseline: 100,
      kerning: Object.fromEntries([...'0123456789'].flatMap(d => [[d + '·', 10], ['·' + d, 10]]))}},
  },
});
const industrial1958 = recipe('industrial-xh-1958', '1958–59 Industrial Vehicle · XH', B302('#debf6c', '#577455'), SRC.industrial, {
  ...centenary, layoutsByYear: {'1959': {legends: earlyLegends, serial: earlySerial}},
});
const industrialAnnualSerial: KitSerial = {...earlySerial, cap: 76, baseline: 110, die: annualDie};
const annualSlogan = t('BEAUTIFUL', 151, 26, 15, 'bc-industrial-annualSlogan', {maxWidth: 112, spread: true, role: 'top-legend'});
const splitProvince = [
  t('BRITISH', 83, 130, 14, 'bc-industrial-annualProvince', {maxWidth: 76, spread: true, role: 'province-left'}),
  t('COLUMBIA', 207, 130, 14, 'bc-industrial-annualProvince', {maxWidth: 104, spread: true, role: 'province-right'}),
];
const topYear = t('{yy}', 273, 27, 16, 'bc-industrial-annualDate', {maxWidth: 31, spread: true, role: 'year'});
const splitDate = [t('19', 29, 27, 16, 'bc-industrial-annualDate', {maxWidth: 32, spread: true, role: 'century'}), annualSlogan, topYear, ...splitProvince];
const industrial1964 = recipe('industrial-x-1964', '1964–71 Industrial Vehicle', B302('#f2f0e8', '#397fa7'), SRC.industrial, {
  legends: [{...annualSlogan, maxWidth: 121},
    t('BRITISH COLUMBIA', 122, 133, 16, 'bc-industrial-annualProvince', {maxWidth: 219, spread: true, role: 'province'}),
    {...topYear, baseline: 135}], serial: {...earlySerial, x: 146, baseline: 110},
  layoutsByYear: Object.fromEntries([1965,1966,1967,1968,1969,1970,1971].map(y =>
    [y, {legends: y < 1968 ? [annualSlogan, topYear, ...splitProvince] : splitDate,
      serial: {...industrialAnnualSerial, x: y === 1965 ? 144 : industrialAnnualSerial.x, die: y < 1970 ? earlyDie : 'bc-oakalla-1970'}}])),
});
const industrial1972 = recipe('industrial-x-1972', '1972–73 Industrial Vehicle', B302('#f3f1e9', '#bd3828'), SRC.industrial, {
  legends: splitDate, serial: industrialAnnualSerial,
});
const industrial1974 = recipe('industrial-x-1974', '1974 base Industrial Vehicle', B302('#f4f0e7', '#bc582b'), SRC.industrial, {
  legends: splitDate, serial: industrialAnnualSerial, ...industrialAnnualRenewals(1974),
});
const industrial1975 = recipe('industrial-x-1975', '1975 base Industrial Vehicle', B302('#f4f0e7', '#bc582b'), SRC.industrial, {
  legends: splitDate,
  serial: {...industrialAnnualSerial, displayText: s => s.replace('-', '').replace(/^X/, 'X ')},
  ...industrialAnnualRenewals(1975),
});
const industrial1976 = recipe('industrial-x-1976', '1976 base Industrial Vehicle', B302('#f3f1e9', '#ce642b'), SRC.industrial, {
  legends: [{...annualSlogan, maxWidth: 130, baseline: 29, die: 'bc-legend-1973'},
    t('BRITISH COLUMBIA', 135, 130, 15, 'bc-legend-1973', {maxWidth: 226, spread: true, role: 'province'}),
    {...topYear, baseline: 138, cap: 13}],
  serial: {...industrialAnnualSerial, baseline: 113, cap: 75,
    displayText: s => stamped(s).replace(/^X/, 'X ')},
  shapes: [4, 249].map(x => ({kind: 'rect', x, y: 4, width: 49, height: 25, rx: 2, strokeWidth: 1.6})),
  ...industrialAnnualRenewals(1976),
});
const industrial1979 = recipe('industrial-x-1979', '1979 base Industrial Vehicle', B300('#f1f1e8', '#24704f'), SRC.industrial, {
  legends: [
    t('BEAUTIFUL', 152, 23, 15, 'bc-industrial-greenSlogan', {maxWidth: 136, spread: true, role: 'top-legend'}),
    t('BRITISH', 44, 126, 15, 'bc-industrial-greenProvince', {maxWidth: 66, spread: true, role: 'province-left'}),
    t('COLUMBIA', 246, 126, 15, 'bc-industrial-greenProvince', {maxWidth: 87, spread: true, role: 'province-right'}),
  ],
  rim: {inset: 3.5, width: 1.8}, holeAt: {x: [.21,.79], y: [.09,.91]},
  serial: {x: 150, baseline: 102, cap: 73, maxWidth: 278, die: 'bc-acme-1979', separator: DOT,
    dieForSerial: serial => /^X7[0-3]-/.test(serial) ? 'bc-hisigns-1982' : 'bc-acme-1979',
    profiles: {'bc-acme-1979': industrialFace(dieProfile('bc-acme-1979'), 'acme', 13),
      'bc-hisigns-1982': industrialFace(dieProfile('bc-hisigns-1982'), 'highSigns', 13)}},
  ...industrial1979Renewals,
});
const industrialFlag = flagBase('industrial-x-flag', 'Flag Industrial Vehicle · X', SRC.industrial, {extra: {
  serial: {x: 150, baseline: 109, cap: 65, maxWidth: 282, die: 'bc-astro-3',
    profiles: {'bc-astro-3': industrialFace(dieProfile('bc-astro-3'), 'flag', 12),
      'bc-astro-4': industrialFace(dieProfile('bc-astro-4'), 'flag', 13),
      'bc-waldale': industrialFace(dieProfile('bc-waldale'), 'flag', 10)},
    separator: {kind: 'art', gap: 8.5, art: {art: 'bc-spirit-flag', x: 0, y: 63, width: 41, height: 30}}},
  note: 'Industrial flag base reconstructed from the linked photographs. Serial stroke, width and pitch vary between the photographed runs. The gallery does not date each tooling change. Unobserved numerals use the selected reference die as a fallback.',
  ...industrialFlagRenewals,
}});
const b1938 = { w: 286, h: 136 };
const loggingPF = recipe('industrial-logging-pf-1938', '1938 Forestry Department · PF', { ...b1938, bg: '#4d362f', ink: '#f6ebb0' }, SRC.logging, {
  holeAt: { x: [0.22, 0.77], y: [0.1, 0.9] }, rim: { inset: 3, width: 1.6 },
  legends: [...stacked('38', b1938.w * 0.93, b1938.h * 0.36, b1938.h * 0.22, b1938.h * 0.19, 'bc-tacey-1936', 'year'),
    t('BRITISH COLUMBIA', b1938.w * 0.505, b1938.h * 0.85, b1938.h * 0.12, 'bc-legend-1924', { maxWidth: b1938.w * 0.87, spread: true, role: 'province' })],
  serial: { x: b1938.w * 0.465, baseline: b1938.h * 0.65, cap: b1938.h * 0.48, maxWidth: b1938.w * 0.8, die: 'bc-tacey-1936' },
  note: 'Only a rusted 1938 PF-91 is known, so the colours are ASSUMED to be the 1938 passenger brown and cream; the layout and 286 × 136 mm size follow the 1938 passenger base the plate is stamped on.',
});
// BCpl8s, Logging.htm, quarterly issue tables. Each row gives the starts of the
// March, June, September and December runs and their common production quantity.
const loggingBlocks: Record<number, readonly [number, number, number, number, number]> = {
  1980: [1000, 29000, 54000, 79000, 3500], 1981: [10000, 32500, 57500, 82500, 3500],
  1982: [13500, 36000, 61000, 86000, 4000], 1983: [17500, 40000, 65000, 90000, 4000],
  1984: [1000, 44000, 69000, 94000, 4000], 1986: [9500, 32500, 55500, 78506, 4500],
  1987: [14000, 37000, 60000, 84500, 6000], 1988: [20000, 43000, 66000, 90500, 6000],
};
const loggingExpiry: NonNullable<KitRecipe['legendTokens']> = (parts, paletteYear) => {
  const year = Number(paletteYear || parts.palette || 1984);
  const number = Number((parts.serial ?? '').replace(/[^0-9]/g, ''));
  if (year < 1980) {
    const q = year === 1979 ? [19150, 26443, 51444].indexOf(number)
      : number >= 50000 ? 2 : number >= 25000 ? 1 : 0;
    const date = ['31-5-', '31-8-', '30-11-'][q];
    return {expiry: date ? date + String(year).slice(2) : ''};
  }
  const blocks = loggingBlocks[year];
  let quarter = blocks?.slice(0,4).findIndex((first, i) =>
    number >= first && number < first + blocks[4] && !(year === 1986 && i === 3 && number > 82999)) ?? -1;
  if (year === 1986 && number === 84388) quarter = 3; // photographed above the table's upper bound
  if (quarter < 0) return {expiry: ''};
  if (year >= 1985) return {expiry: ['MAR. 31', 'JUNE 30', 'SEPT. 30', 'DEC. 31'][quarter] + ', ' + year};
  const month = [3, 6, 9, 12][quarter], day = [31, 30, 30, 31][quarter], yy = String(year).slice(2);
  return {expiry: year === 1984 ? day + '.' + String(month).padStart(2, '0') + '.' + yy : day + '-' + month + '-' + yy};
};
function laterLoggingRuns(years: number[], split: number) {
  return years.flatMap(year => {
    const blocks = loggingBlocks[year];
    return blocks.slice(0,4).map((from, i) => ({prefix: 'T', from,
      to: year === 1986 && i === 3 ? 82999 : from + blocks[4] - 1, fmt: fixed(5, split)}));
  });
}
const annualExpiry = {legendTokens: loggingExpiry};
/** Dated logging plates: the expiry over the serial, BRITISH COLUMBIA below (with the year to 1971). */
const lowYear1964 = base1964(B302('', ''), 'bc-oakalla-1955', 'low-year').legends.slice(1);
const logging1961 = recipe('industrial-logging-1961', '1961–62 Logging · EXPIRES', B302('#e4abac', '#4e282e'), SRC.logging, {
  legends: [across(B302('', ''), 'EXPIRES', 78, 147, 22.8, 12.5, 'bc-class-1955', 'expiry-word'), across(B302('', ''), '{expiry}', 160, 224, 22.8, 12.5, 'bc-class-1955', 'expiry'), ...base1955(B302('', '')).legends],
  serial: serialOn(B302('', ''), { ...OAKALLA_1955, baseline: 104.5, cap: 75 }, 'bc-oakalla-1955', { separator: DOT }), ...annualExpiry });
const logging1963 = recipe('industrial-logging-1963', '1963–71 Logging · EXP.', B302('#214d93', '#e8dfce'), SRC.logging, {
  legends: [...expiry(B302('', ''), 'bc-class-1964').map((t) => ({ ...t, baseline: 21.8 })), ...lowYear1964],
  serial: serialOn(B302('', ''), { ...OAKALLA_1964, baseline: 105 }, 'bc-oakalla-1955', { separator: DOT }), ...annualExpiry });
const lowProvince = (b: Base, die: string) => across(b, 'BRITISH COLUMBIA', 51, 248, 130, 14.4, die, 'province');
const logging1972 = recipe('industrial-logging-1972', '1972–79 Logging · EXP.', B302('#dde2df', '#2e6a55'), SRC.logging, {
  legends: [...expiry(B302('', ''), 'bc-class-1964'), lowProvince(B302('', ''), 'bc-class-1964')],
  serial: serialOn(B302('', ''), { ...OAKALLA_1964, x: 150 }, 'bc-oakalla-1973', { separator: DOT }), ...annualExpiry });
const DATED_1979 = { x: 150, baseline: 110, cap: 74, pitch: 41, gaps: { dot: 23, dash: 23 } };
const logging1980 = recipe('industrial-logging-1980', '1980–83 Logging · EXP', B300('#ecebdd', '#c26333'), SRC.logging, {
  legends: [...expiry(C300, 'bc-class-1979', 'EXP'), lowProvince(C300, 'bc-class-1979')], serial: serialOn(C300, DATED_1979, 'bc-acme-1979', { separator: DOT }), ...annualExpiry });
const logging1984Base = base1979(C300, null, { separator: DOT }, { x: 146, gaps: { dot: 28 } });
const logging1984 = recipe('industrial-logging-1984', '1984 Logging · quarterly expiry', B300('#f2f0ee', '#d9642e'), SRC.logging, {
  ...logging1984Base, ...HOLES_1979, ...annualExpiry,
  legends: [across(C300, 'EXP.', 84, 121, 22.8, 14, 'bc-class-1979', 'expiry-word'), across(C300, '{expiry}.', 143, 216, 22.8, 14, 'bc-class-1979', 'expiry'), ...logging1984Base.legends] });
const loggingStrip = flagBase('industrial-logging-1985', '1985–88 Logging · expiry strip', SRC.logging, { ...CLASSIC, extra: {
  legendTokens: loggingExpiry, legends: flanks(C300, undefined, 121.8),
  art: [{ art: 'trade-solid', x: 48, y: 20, width: 206, height: 18.5, color: '#1d4590', role: 'expiry-strip' }],
  fontLegends: [serif('EXPIRES {expiry}', 150, 35, 16.5, '#f4f6f8', {width: 187, role: 'expiry'})],
} });
const loggingFlag = flagBase('industrial-logging-flag', 'Flag Logging · T', SRC.logging, CLASSIC);

const restricted = small('industrial-restricted', 'Restricted · RESTRICTED bar', SMALL('#e9ecec', '#c3322b'), SRC.restricted, {
  radius: 7, rim: null, holeAt: { x: [0.147, 0.853], y: [0.065, 0.93] },
  art: [{ art: 'trade-solid', x: 0, y: 0, width: 203, height: 25, color: '#cf3226', role: 'restricted-bar' }],
  legends: [printed(S203, 'RESTRICTED', 72, 231, 26, 17, 'bc-flag-slogan-heavy', 'class-word', '#f8f8f8')],
  fontLegends: [serif('B.C.', 27.8, 109, 16, '#c3322b', { weight: 700, width: 30, role: 'province' })],
  serial: serialOn(S203, { x: 152.5, baseline: 122, cap: 71, pitch: 38, gaps: { space: 46 } }, 'bc-astro-4', { separator: GAP, profiles: waldaleSmall() }),
  decal: wellAt(S203, 76, 135, 150, 46),
  note: `${SMALL_NOTE} The Waldale version adds a white band round the RESTRICTED bar; not drawn.`,
});
const offRoad = small('industrial-off-road', 'Off-Road Vehicle', SMALL('#fbfafb', '#26262c'), SRC.offRoad, {
  radius: 7, rim: null, holeAt: { x: [0.15, 0.85], y: [0.07, 0.93] },
  art: [{ art: 'trade-solid', x: 0, y: 0, width: 203, height: 26, color: '#2b62b0', role: 'orv-bar' },
    { art: 'bc-logo-wordmark', x: 160, y: 90, width: 36, height: 24.5, role: 'bc-mark' }],
  legends: [t('OFF ROAD VEHICLE', 101.5, 20, 12, 'bc-legend-condensed', { maxWidth: 130, color: '#ffffff', role: 'class-word' }), t('BC', 22, 110, 11, 'bc-legend-condensed', { role: 'province' })],
  serial: serialOn(S203, { x: 151, baseline: 129, cap: 76.5, pitch: 46.5, max: 284 }, 'bc-waldale', { profiles: waldaleSmall() }),
  decal: { x: 76, y: 94, width: 76, height: 27 }, extraWells: [{ x: 40, y: 94, width: 32, height: 27 }],
});

const saSplit = recipe('industrial-sa-1973', '1973–75 Special Agreement · GR / CL', B300('#0d6fb1', '#e6d356'), SRC.sa, base1964(C300, 'bc-oakalla-1973', 'split'));
const saWhole = recipe('industrial-sa-1976', '1976–78 Special Agreement · GR / CL', B300('#e4e6e4', '#bd2b1d'), SRC.sa, base1964(C300, 'bc-oakalla-1973', 'whole'));
const sa1979 = recipe('industrial-sa-1979', '1979 Special Agreement', B300('#ecebf0', '#b0324c'), SRC.sa, {
  ...base1979(C300, null, { displayText: value => value === 'CL-786' ? value.replace('-', '·') : value }), ...HOLES_1979 });
const saFlag = flagBase('industrial-sa-flag', 'Flag Special Agreement · SA', SRC.sa);
const SA_RUNS: Run[] = [{ prefix: 'GR', from: 1, to: 400, fmt: fixed(3) }, { prefix: 'CL', from: 501, to: 800, fmt: fixed(3) }];

const orange = (year: number) => pal(year, '#f4f0e7', '#be5427', 'orange on white');
const centenaryPalette = pal(1958, '#dfc77d', '#57785d', 'green on gold');
const maroon1959 = pal(1959, '#533740', '#72b4a5', 'green on maroon');

function includeSpecimens(grammar: SerialGrammar, photographed: ReadonlySet<string>): SerialGrammar {
  const allocation = grammar.custom!;
  return {...grammar, custom: {...allocation, test: serial => allocation.test(serial) || photographed.has(serial)}};
}

const industrialSpecs: Spec[] = [
  { id: 'industrial-x-1957', label: '1957–63 Industrial Vehicle · X', family: 'industrial', era: 'industrial-annual', period: [1957, 1963], recipe: industrial1957,
    palettes: [pal(1957, '#f0efe8', '#1e3048', 'dark blue on white'), centenaryPalette, maroon1959,
      pal(1961, '#d6a5a0', '#49343c', 'maroon on pink'), pal(1962, '#57363b', '#dfb5a9', 'pink on maroon'),
      pal(1963, '#365b81', '#eeeae0', 'white on blue')],
    grammar: runs('X1–X9-999 (one to four digits, issuance totals unknown)', {prefix: 'X', from: 1, to: 9999, fmt: dash3}),
    description: 'The 1958 X908 carries the centenary inscriptions. The other photographed annuals place the province and two-digit year below the serial. The gallery has no 1960 plate photograph.' },
  { id: 'industrial-xh-1958', label: '1958–59 Industrial Vehicle · XH', family: 'industrial', era: 'industrial-annual', period: [1958, 1959], recipe: industrial1958,
    palettes: [centenaryPalette, maroon1959], grammar: runs('XH1–XH999 (three digits photographed)', {prefix:'XH', from:1, to:999, fmt:plain}),
    description: 'The 1958 XH·896 centenary plate has a dot after the prefix. XH646 and the matched XH958 pair have a continuous serial and a bottom date in 1959.' },
  { id: 'industrial-x-1964', label: '1964–71 Industrial Vehicle', family: 'industrial', era: 'industrial-annual', period: [1964, 1971], recipe: industrial1964,
    palettes: [pal(1964, '#f2f0e8', '#397fa7', 'blue on white'), ...[1965,1966,1967,1968,1969,1970,1971].map(PASSENGER_196X)],
    grammar: runs('X1–X4-500 across the 1964–71 allocations', {prefix:'X', from:1, to:4500, fmt:dash3}),
    description: 'The date moves from bottom right in 1964 to top right in 1965–67. From 1968 the century and year flank BEAUTIFUL above the number; the province is split below.' },
  { id: 'industrial-x-1972', label: '1972–73 Industrial Vehicle', family: 'industrial', era: 'industrial-annual', period: [1972, 1973], recipe: industrial1972,
    palettes: [pal(1973, '#efeee7', '#20201e', 'black on white'), pal(1972, '#f3f1e9', '#c23e32', 'red on white')], dies: ANNUAL_DIES_70,
    grammar: includeSpecimens(runs('X35-001–X41-700 across both years, plus photographed X42-042', {prefix:'X', from:35001, to:41700, fmt:dash3}), new Set(['X42-042'])),
    description: 'Both years carry a small raised dot between groups. The published upper limits are X40-000 for 1972 and X41-700 for 1973. The photographed 1973 X42·042 is retained as an individual exception.' },
  { id: 'industrial-x-1974', label: '1974 base Industrial Vehicle', family: 'industrial', era: 'industrial-decal', period: [1974, 1978], recipe: industrial1974,
    palettes: [orange(1974)], decals: [1975,1978],
    grammar: runs('X35-001–X45-000 (1974 base)', {prefix:'X', from:35001, to:45000, fmt:dash3}),
    description: 'Orange serial and split 1974 date with renewal stickers below. X36·435, X39·661 and X40·231 show three different sticker positions on this base.' },
  { id: 'industrial-x-1975', label: '1975 base Industrial Vehicle', family: 'industrial', era: 'industrial-decal', period: [1975, 1978], recipe: industrial1975,
    palettes: [orange(1975)], decals: [1976,1978],
    grammar: runs('X45-001–X50-000 (1975 base)', {prefix:'X', from:45001, to:50000, fmt:dash3}),
    description: 'X46041 shows a gap after the X and five consecutive figures. The bottom province is split and the year flanks BEAUTIFUL at the top.' },
  { id: 'industrial-x-1976', label: '1976 base Industrial Vehicle', family: 'industrial', era: 'industrial-decal', period: [1976, 1978], recipe: industrial1976,
    palettes: [orange(1976)], dies: ANNUAL_DIES_73, decals: [1977,1978],
    grammar: runs('X00-001–X10-000 (1976 base)', {prefix:'X', from:1, to:10000, fmt:fixed(5,3)}),
    description: 'X00·521 has two short top-corner renewal boxes. The small 76 appears at lower right beside the province.' },
  { id: 'industrial-x-1979', label: '1979 Industrial Vehicle', family: 'industrial', era: 'industrial-decal', period: [1979, 1986], recipe: industrial1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('X50-000–X73-999 (1979 and 1983 blocks)', {prefix:'X', from:50000, to:73999, fmt:fixed(5,3)}),
    description: 'The green 1979 base carries a raised dot, a wide BEAUTIFUL and a renewal frame between the province words. BCpl8s attributes X50-000–X69-999 to ACME and the 1983 X70-000–X73-999 block to High Signs. The default die follows the typed serial.' },
  { id: 'industrial-x-flag', label: 'Flag Industrial Vehicle · X', family: 'industrial', era: 'industrial-flag', period: [1985, 2026], recipe: industrialFlag, dies: DIES_FLAG, decals: [1985, 2023],
    grammar: includeSpecimens(runs('X0-0000–X2-9449 and later photographed serials', {prefix:'X', from:0, to:29449, fmt:fixed(5,4)}), industrialOutliers),
    description: 'Two characters precede the waving flag and four follow it. The gallery gives allocation bounds through 1994 and photographs later examples through X6-0457. Later examples are accepted individually.' },
  { id: 'industrial-logging-pf-1938', label: '1938 Forestry Department · PF', family: 'industrial', era: 'industrial-annual', period: [1938, 1939], recipe: loggingPF,
    grammar: runs('PF-1–PF-99', { prefix: 'PF-', from: 1, to: 99, fmt: plain }),
    description: 'PF plates were for vehicles belonging to the Forestry Department, stamped on the 1938 base (PF-91). The one known example is rusted; colours are assumed to be the 1938 passenger colours.' },
  { id: 'industrial-logging-1961', label: '1961–62 Logging · EXPIRES', family: 'industrial', era: 'industrial-annual', period: [1961, 1962], recipe: logging1961,
    palettes: [pal(1961, '#e4abac', '#4e282e', 'maroon on pink'), pal(1962, '#54282e', '#dfb2ae', 'pink on maroon')],
    grammar: runs('T1–T59-999 (quarterly blocks from T1, T25-000, T50-000)', { prefix: 'T', from: 1, to: 59999, fmt: dash3 }),
    description: 'Quarterly Logging Truck plates distinguished by the full word EXPIRES and a date at the top (EXPIRES 31-8-61), BRITISH COLUMBIA and the year below. The serial block determines the May, August or November expiry. 1962 colours follow the passenger plate.' },
  { id: 'industrial-logging-1963', label: '1963–71 Logging · EXP.', family: 'industrial', era: 'industrial-annual', period: [1963, 1971], recipe: logging1963,
    palettes: [pal(1965, '#214d93', '#e8dfce', 'white on blue'), ...[1964, 1966, 1967, 1968, 1969].map(PASSENGER_196X)],
    grammar: runs('T1–T2-900 and quarterly blocks to T59-999', { prefix: 'T', from: 1, to: 59999, fmt: dash3 }),
    description: 'From 1963 the expiry reads EXP. 31-8-65; the year stays at bottom right until 1971. BEAUTIFUL was never used on Logging plates. 1965 is photographed; other years follow the passenger colours.' },
  { id: 'industrial-logging-1972', label: '1972–79 Logging · EXP.', family: 'industrial', era: 'industrial-annual', period: [1972, 1979], recipe: logging1972,
    palettes: [pal(1974, '#e4e6e6', '#cf5e26', 'orange on white'), pal(1978, '#dde2df', '#2e6a55', 'green on white'), pal(1979, '#ecece6', '#202020', 'black on white')],
    dies: [{ id: 'bc-oakalla-1973', label: 'Oakalla (1973–77)' }, { id: 'bc-acme-1978', label: 'ACME Quebec dies (1978–79)' }, { id: 'bc-oakalla-1970', label: 'Oakalla (1970–72)' }],
    grammar: includeSpecimens(runs('Three quarterly T blocks, with the known 1979 examples', {prefix: 'T', from: 1, to: 18000, fmt: dash3}, {prefix: 'T', from: 25001, to: 43000, fmt: dash3}, {prefix: 'T', from: 50001, to: 73000, fmt: dash3}), new Set(['T19-150'])),
    description: 'Expiry date at the top, BRITISH COLUMBIA below and no year. The serial block determines the expiry. Only the three photographed numbers have confirmed dates for 1979.' },
  { id: 'industrial-logging-1980', label: '1980–83 Logging · EXP', family: 'industrial', era: 'industrial-decal', period: [1980, 1983], recipe: logging1980,
    palettes: [pal(1980, '#ecebdd', '#c26333', 'orange on white'), pal(1981, '#f0f0f0', '#202020', 'black on white'), pal(1982, '#ecebdd', '#c26333', 'orange on white'), pal(1983, '#f0f0f0', '#202020', 'black on white')], dies: DIES_1979,
    grammar: runs('Quarterly T blocks in the 1980–83 issue tables', { prefix: 'T', from: 1000, to: 4499, fmt: fixed(5, 3) }, { prefix: 'T', from: 10000, to: 21499, fmt: fixed(5, 3) }, ...laterLoggingRuns([1980, 1981, 1982, 1983], 3)),
    description: 'Orange on white in 1980, rotated with the 1979 black on white scheme; EXP 30-6-80 at the top. The serial block determines the calendar-quarter expiry.' },
  { id: 'industrial-logging-1984', label: '1984 Logging · quarterly expiry', family: 'industrial', era: 'industrial-decal', period: [1984, 1984], recipe: logging1984, dies: DIES_1979, decals: [1985, 1985],
    grammar: includeSpecimens(runs('Quarterly T blocks in the 1984 issue table', { prefix: 'T', from: 1000, to: 4999, fmt: fixed(5, 3) }, { prefix: 'T', from: 40000, to: 49999, fmt: fixed(5, 3) }, ...laterLoggingRuns([1984], 3)), new Set(['T94-077'])),
    description: 'The 1984 plate (thought to be by High Signs) writes the date with dots (30.06.84) and adds a decal box between BRITISH and COLUMBIA.' },
  { id: 'industrial-logging-1985', label: '1985–88 Logging · expiry strip', family: 'industrial', era: 'industrial-flag', period: [1985, 1988], recipe: loggingStrip, dies: DIES_FLAG_CLASSIC, decals: [1988, 1988],
    palettes: [1986, 1987, 1988].map((y) => ({ ...pal(y, SHEETING, SERIAL_BLUE, 'blue strip'), label: `${y} · quarterly expiry` })),
    grammar: includeSpecimens(runs('Quarterly T blocks in the 1986–88 issue tables', { prefix: 'T', from: 9500, to: 39999, fmt: fixed(5, 4) }, ...laterLoggingRuns([1986, 1987, 1988], 4)), new Set(['T8-4388'])),
    description: 'Flag base with a reverse white-on-blue (or black) expiry strip across the top in place of the slogan (EXPIRES JUNE 30 - 1986) and small serif British / Columbia below. The printed serif date follows the quarterly issue tables. The strip colour is a reconstruction of the blue variant.' },
  { id: 'industrial-logging-flag', label: 'Flag Logging · T', family: 'industrial', era: 'industrial-flag', period: [1989, 2026], recipe: loggingFlag, dies: DIES_FLAG_CLASSIC, decals: [1989, 2023],
    grammar: runs('T0-0001–T3-0750 (1989–2001)', { prefix: 'T', from: 1, to: 30750, fmt: fixed(5, 4) }),
    description: 'From 1989 Logging plates are on the flag base with decal renewal and the full “Beautiful British Columbia” across the top.' },
  { id: 'industrial-restricted', label: 'Restricted (ATV)', family: 'industrial', era: 'industrial-small', period: [1998, 2026], recipe: restricted, dies: [{ id: 'bc-astro-4', label: 'Astrographic' }, { id: 'bc-waldale', label: 'Waldale' }], decals: [1998, 2023],
    grammar: runs('AT 0000–AT 2999 (1998), then 00 000X (Astrographic) or 00000 X (Waldale)',
      { prefix: 'AT-', from: 0, to: 2999, fmt: fixed(4) }, { suffix: 'X', from: 0, to: 9999, fmt: fixed(5, 3) }, { suffix: '-X', from: 0, to: 9999, fmt: fixed(5) }),
    description: 'Small plate for ATVs, golf carts and similar: white serif RESTRICTED in a red bar across the top, red serial, B.C. at bottom left and the decal well at bottom centre. No flag graphic. Later plates have a separate day box beside the well (not drawn).' },
  { id: 'industrial-off-road', label: 'Off-Road Vehicle', family: 'industrial', era: 'industrial-small', period: [2014, 2026], recipe: offRoad, dies: [{ id: 'bc-waldale' }], decals: [2014, 2023],
    grammar: runs('0B0001–9B9999', ...Array.from({ length: 10 }, (_, d) => ({ prefix: `${d}B`, from: 0, to: 9999, fmt: fixed(4) }))),
    description: 'OFF ROAD VEHICLE in a blue bar across the top, large black figures, BC at bottom left (carried over from the Restricted plate) and the BC Mark at bottom right. Day and month/year boxes are used only when the vehicle is insured for road use. Numbering runs 0B0001 to 9B9999, then 0C0001. The numbered adhesive sticker version is not a plate and is not drawn.' },
  { id: 'industrial-sa-1973', label: '1973–75 Special Agreement · GR / CL', family: 'industrial', era: 'industrial-annual', period: [1973, 1975], recipe: saSplit,
    palettes: [pal(1973, '#0d6fb1', '#e6d356', 'yellow on blue'), pal(1974, '#edc370', '#281b12', 'black on yellow'), pal(1975, '#0d6fb1', '#e6d356', 'yellow on blue')],
    grammar: runs('GR001–GR400 (Gold River), CL501–CL800 (Cominco)', ...SA_RUNS),
    description: 'Annual plates for vehicles of the Gold River (GR) and Cominco (CL) special agreements, new each year in alternating colours: 19 BEAUTIFUL yy across the top and a gap between BRITISH and COLUMBIA. GR-001 to GR-050 (1973), CL-551 to CL-575 (1975).' },
  { id: 'industrial-sa-1976', label: '1976–78 Special Agreement · GR / CL', family: 'industrial', era: 'industrial-annual', period: [1976, 1978], recipe: saWhole,
    palettes: [pal(1976, '#e4e6e4', '#bd2b1d', 'red on white'), pal(1977, '#efede8', '#1e1a19', 'black on white'), pal(1978, '#e2e8e6', '#265841', 'green on white')],
    grammar: runs('GR001–GR400 (Gold River), CL501–CL800 (Cominco)', ...SA_RUNS),
    description: 'From 1976 the GR and CL plates carry an unbroken BRITISH COLUMBIA below the number (GR253, GR317, GR357). GR-251 to GR-400 were issued 1976–78.' },
  { id: 'industrial-sa-1979', label: '1979 Special Agreement', family: 'industrial', era: 'industrial-decal', period: [1979, 1986], recipe: sa1979, dies: DIES_1979, decals: [1980, 1986],
    grammar: runs('GR-001–GR-999, CL-001–CL-999', { prefix: 'GR-', from: 1, to: 999, fmt: fixed(3) }, { prefix: 'CL-', from: 1, to: 999, fmt: fixed(3) }),
    description: 'Yearly validated red on white plates like the Dealer and Repairer bases, with no top legend and a bottom-centre decal box (GR-459). Cominco plates show a raised dot (CL·786) rather than the dash drawn here.' },
  { id: 'industrial-sa-flag', label: 'Flag Special Agreement · SA', family: 'industrial', era: 'industrial-flag', period: [1985, 2026], recipe: saFlag, dies: DIES_FLAG, decals: [1985, 2023],
    grammar: runs('0000-SA … (0000-SA to 0499-SA in 1985)', { suffix: '-SA', from: 0, to: 999, fmt: fixed(4) }),
    description: 'In 1985 the plates switched to the 1234-SA format on the standard “Beautiful British Columbia” flag base, the flag between the figures and SA.' },
];

// ════════════════════════════════════════════════════════════════════════════
// CARRIER, MOTIVE FUEL, PRORATE, RECIPROCITY, TEMPORARY
// ════════════════════════════════════════════════════════════════════════════
const pwd1928 = small('carrier-pwd-1928', '1928 P.W.D. Special Permit', SMALL('#f0f0ee', '#101010'), SRC.carrier, {
  holes: 'round', holeAt: { x: [0.05, 0.95], y: [0.1] },
  legends: [across(S203, 'P.W.D.', 20, 95, 46.7, 28, 'bc-class-1955', 'pwd'), across(S203, '1928', 210, 285, 46.7, 29, 'bc-class-1955', 'year'),
    across(S203, 'SPECIAL', 9, 89, 106, 20, 'municipal-stamp-condensed', 'special'), across(S203, 'PERMIT', 217, 291, 106, 20, 'municipal-stamp-condensed', 'permit'),
    across(S203, 'BRITISH', 18, 132, 174, 28, 'bc-class-1955', 'province-left'), across(S203, 'COLUMBIA', 170, 290, 174, 28, 'bc-class-1955', 'province-right')],
  serial: serialOn(S203, { x: 152, baseline: 131.7, cap: 74.5, pitch: 40.5, max: 125 }, 'bc-straight-1928'),
});
/** 427 (1934) and 371 (1933): a near-equilateral triangle, 203 mm across the top and 183 mm deep, with rounded corners and three slots. */
const pc1934 = small('carrier-pc-1934', '1934 P.C. Licence · triangle', { w: 203, h: 183, bg: '#061c33', ink: '#e9d5a4' }, SRC.carrier, {
  rim: null, radius: 0, cutOutline: { path: trianglePath(0), viewBox: [203, 183] },
  holeGeometry: [{ cx: 40.4, cy: 10.6, width: 24, height: 4.8, rx: 2.4 }, { cx: 162.6, cy: 10.6, width: 24, height: 4.8, rx: 2.4 }, { cx: 101.5, cy: 152, width: 24, height: 4.8, rx: 2.4 }],
  art: [{ art: 'trade-pc-triangle', x: 0, y: 0, width: 203, height: 183, role: 'triangle-rim' }],
  shapes: [{ kind: 'line', x1: 90.3, y1: 14.6, x2: 103, y2: 14.6, strokeWidth: 2.6 }],
  legends: [across(MM, 'B.C.', 56, 84.5, 21, 10.5, 'bc-legend-1924', 'province'), across(MM, '1934', 109, 148.5, 20.2, 10.5, 'bc-legend-1924', 'year'), across(MM, 'P.C.LICENCE', 51, 152, 39, 12, 'bc-legend-1924', 'licence'),
    across(MM, 'FREIGHT', 62, 142, 56.6, 12.6, 'bc-legend-1924', 'class')],
  serial: serialOn(MM, { x: 101.8, baseline: 112.9, cap: 50.7, pitch: 25.6, max: 110 }, 'bc-straight-1928'),
});

/** 1935–50: class letter in a stamped box (drawn as an artwork separator; see art-trade.ts). */
/** 1935–50: a small class letter in a stamped box at left; the narrow upright figures, as on the small trailer plates, are set to the right-hand end. */
interface Boxed { legend: [from: number, to: number, baseline: number, cap: number]; x: number; baseline: number; cap: number; box: [x: number, y: number, width: number, height: number]; letterCap: number }
function boxedCL(year: number, b: Base, die: string, legendDie: string, o: Boxed): KitRecipe {
  const u = (value: number) => value * b.w / 300, [x, y, width, height] = o.box;
  return small(`carrier-cl-${year}`, `${year} Motor Carrier · B.C.-${year}-C.L.`, b, SRC.carrier, {
    holes: 'round', holeAt: { x: [0.05, 0.95], y: [0.08, 0.92] }, rim: { inset: 3, width: 1.4 },
    legends: [across(b, `B.C.-${year}-C.L.`, ...o.legend, legendDie, 'legend')],
    shapes: [{ kind: 'rect', x: u(x), y: u(y), width: u(width), height: u(height), rx: u(5), strokeWidth: 1.6 }],
    serial: serialOn(b, { x: o.x, baseline: o.baseline, cap: o.cap, pitch: 40, max: 206 }, die, {
      prefix: { x: u(x + width / 2), baseline: u(y + (height + o.letterCap) / 2), cap: u(o.letterCap), maxWidth: u(width - 8), die: 'bc-class-1955' } }),
  });
}
const cl1936 = boxedCL(1936, SMALL('#9a2a28', '#d8c090'), 'bc-trailer-early-serial', 'bc-legend-1924', { legend: [21, 268, 57.5, 28], x: 194, baseline: 157.5, cap: 80, box: [19.5, 67, 47.5, 64], letterCap: 29 });
const cl1946 = boxedCL(1946, SMALL('#ece8e0', '#d83030'), 'bc-trailer-early-serial', 'bc-legend-1940', { legend: [21, 271, 60.8, 31], x: 178, baseline: 159.8, cap: 82, box: [24, 79, 46, 71], letterCap: 36 });
const cl1951 = small('carrier-cl-1951', '1951–69 Motor Carrier · B.C.-yyyy-C.L.', SMALL('#e8ece8', '#2a9040'), SRC.carrier, {
  holeAt: { x: [0.175, 0.845], y: [0.1, 0.9] }, rim: { inset: 3, width: 1.4 },
  legends: [across(S203, 'B.C.-{yyyy}-C.L.', 29, 280, 62.5, 26, 'bc-class-1979', 'legend')],
  serial: serialOn(S203, { x: 158, baseline: 139, cap: 65, pitch: 44.5, max: 280 }, 'bc-oakalla-1955'),
});
const CARRIER_BLUE = '#20558b', CARRIER_WHITE = '#efede2';
const CARRIER_NOTE = 'Motor Carrier operating-authority plate reconstruction, separate from vehicle or utility-trailer registration. Canvas coordinates are provisional drawing units based on photographs, not measured millimetres. Each inscription is set in one even alphabet to its photographed span; paint is uncalibrated. The supplied 1972 2-816 supports the large 1, 2, 6, 8 and dash only; other large digits are constructed. Nearby-year reuse remains approximate. No manufacturer, owner, vehicle or class meaning is assigned to the numeric prefix. Validation checks supported notation, not actual allocations.';
const carrierHoles = [
  {cx:34.8,cy:14.1,width:23.4,height:6.2,rx:3.1},
  {cx:165.6,cy:13.8,width:22.2,height:6.0,rx:3.0},
  {cx:33.5,cy:116.3,width:23.0,height:6.1,rx:3.0},
  {cx:164.9,cy:116.2,width:23.8,height:6.3,rx:3.1},
];
/** Strips of the 1970–74 shell, measured on 2-816 (1972) and checked on 7-667 and 13-878. */
const NARROW = 'bc-class-narrow';
const carrierProvince = across(S200, 'BRITISH COLUMBIA', 42, 264, 44.5, 17.5, 'bc-class-1964', 'province');
const carrierCommission = across(S200, 'PUBLIC UTILITIES COMMISSION', 18, 281, 171, 17.2, NARROW, 'commission');
const carrierClassAfterYear = [across(S200, '{yyyy}', 20, 74, 81.5, 27.5, NARROW, 'year'),
  across(S200, 'MOTOR', 84, 162, 81.5, 27.5, NARROW, 'class-motor'), across(S200, 'CARRIER', 182, 280, 81.5, 27.5, NARROW, 'class-carrier')];
const carrierClassBeforeYear = [across(S200, 'MOTOR', 23, 104, 82, 27.5, NARROW, 'class-motor'),
  across(S200, 'CARRIER', 119, 216, 82, 27.5, NARROW, 'class-carrier'), across(S200, '{yyyy}', 225, 277, 82, 27.5, NARROW, 'year')];
const carrierSerial = (x: number, baseline: number, cap: number) =>
  serialOn(S200, { x, baseline, cap, pitch: 28.6, gaps: { dash: 21 } }, 'bc-carrier-serial-1972', { separator: { kind: 'dash' } });
const carrierBase: Pick<KitRecipe,'dimensionEvidence'|'radius'|'rim'|'holeGeometry'|'note'> = {
  dimensionEvidence:'provisional',radius:14,rim:{inset:4,width:1.6},holeGeometry:carrierHoles,note:CARRIER_NOTE,
};
const mc1970 = recipe('carrier-mc-1970','1970–71 Motor Carrier · year before class',{w:200,h:130,bg:CARRIER_BLUE,ink:CARRIER_WHITE},SRC.carrier,{
  ...carrierBase,legends:[carrierProvince,...carrierClassAfterYear,carrierCommission],serial:carrierSerial(155.5,133.5,39),
});
const mc1972 = recipe('carrier-mc-1972','1972–73 Motor Carrier · Public Utilities Commission',{w:200,h:130,bg:CARRIER_BLUE,ink:CARRIER_WHITE},SRC.carrier,{
  ...carrierBase,legends:[carrierProvince,...carrierClassBeforeYear,carrierCommission],serial:carrierSerial(159.6,136,39),
});
// The gallery's 1974 13-878 retains the upper old-layout shell after its lower
// commission strip was removed. The exposed bottom edge is not a painted rim.
registerArtwork('carrier-1974-cutdown-rim',{viewBox:[200,102],aspect:'meet',draw:() => [
  svgNode('path',{d:'M4 102 V14 Q4 4 14 4 H186 Q196 4 196 14 V102',fill:'none',stroke:'currentColor',strokeWidth:1.6}),
]});
const mc1974 = recipe('carrier-mc-1974','1974 Motor Carrier · cut-down P.U.C. shell',{w:200,h:102,bg:CARRIER_BLUE,ink:CARRIER_WHITE},SRC.carrier,{
  ...carrierBase,radius:0,rim:null,holeGeometry:carrierHoles.slice(0,2),
  cutOutline:{path:'M0 14 Q0 0 14 0 H186 Q200 0 200 14 V102 H0 Z',viewBox:[200,102]},
  art:[{art:'carrier-1974-cutdown-rim',x:0,y:0,width:200,height:102,role:'cutdown-rim'}],
  legends:[carrierProvince,...carrierClassBeforeYear],serial:carrierSerial(145.8,139.6,42.5),
  note:CARRIER_NOTE+' The 1974 cut-down shell is a separate layout: commission strip, lower slots and lower painted rim omitted. The exact cut line and surviving shell dimensions are unmeasured.',
});
const mc1974Overrun = recipe('carrier-mc-1974-overrun','1974 Motor Carrier · full-shell overrun',{w:200,h:130,bg:'#1c6cb4',ink:CARRIER_WHITE},SRC.carrier,{
  ...carrierBase,
  legends: [across(S200, 'MOTOR', 28, 100, 49.6, 27, 'bc-class-1964', 'class-motor'), across(S200, 'CARRIER', 124, 210, 49.6, 27, 'bc-class-1964', 'class-carrier'),
    across(S200, '{yyyy}', 226, 274, 49.6, 26, 'bc-class-1964', 'year'), across(S200, 'BRITISH COLUMBIA', 30, 265, 162, 20, 'bc-class-1964', 'province')],
  serial: serialOn(S200, { x: 147, baseline: 128, cap: 67, pitch: 43, gaps: { dash: 25 } }, 'bc-carrier-overrun-1974', { separator: { kind: 'dash' } }),
  note:CARRIER_NOTE+' Separate full-shell 1974 overrun, following photographed 19-435: class/year above a much larger serial, province below, four slots and complete rim. The serial has the block spacing of the 1975–81 carrier plates and is a geometric approximation, not the small 1972 tooling. The source establishes a 1974 issue, not a precise manufacture month.',
});
const mc1975 = small('carrier-mc-1975', '1975–81 Motor Carrier', SMALL('#f0f0f0', '#2a50a0'), SRC.carrier, {
  legends: [across(S203, 'MOTOR', 28, 99, 45.8, 26, 'bc-class-narrow', 'class-motor'), across(S203, 'CARRIER', 124, 212, 45.8, 26, 'bc-class-narrow', 'class-carrier'),
    across(S203, '{yyyy}', 226, 279, 45.8, 26, 'bc-class-1979', 'year'), across(S203, 'BRITISH COLUMBIA', 30, 268, 154.6, 19.5, 'bc-class-1964', 'province')],
  serial: serialOn(S203, { x: 154, baseline: 122, cap: 67, pitch: 43.3, gaps: { dot: 13 } }, 'bc-oakalla-1973', { separator: DOT, profiles: oakallaSmall() }),
});
const mc1982 = small('carrier-mc-1982', '1982–84 Motor Carrier', SMALL('#f0f0f0', '#b03040'), SRC.carrier, {
  legends: [across(S203, 'MOTOR CARRIER', 38, 205, 49.6, 24, 'bc-class-1955', 'class'), across(S203, '{yy}', 241, 277, 49.6, 24, 'bc-class-1979', 'year'),
    across(S203, 'BRITISH COLUMBIA', 41, 259, 160, 22.5, 'bc-class-1955', 'province')],
  serial: serialOn(S203, { x: 150, baseline: 135, cap: 75, pitch: 38.7, gaps: { dash: 20 } }, 'bc-hisigns-1982'),
});
/** A screened block between the two groups, in the legend colour, `width` by about 10 (1/300 of the plate width), in `space` of clear metal. */
const dash = (id: string, color: string, baseline: number, cap: number, width: number, space: number): KitSerial['separator'] => {
  registerDash(id, color);
  const u = (value: number) => value * 203 / 300;
  return { kind: 'art', gap: u((space - width) / 2), art: { art: id, x: 0, y: u(baseline - cap / 2 - 13), width: u(width), height: u(27) } };
};
const RED = '#c03040', BLUE = '#2a40a0';
const SEMI = 'bc-flag-slogan-heavy', BOLD = 'bc-flag-slogan-bold';
const mc1985 = small('carrier-mc-1985', '1985–87 Motor Carrier · serif legends', SMALL('#e4e4e2', '#2040a0'), SRC.carrier, {
  holeAt: { x: [0.2, 0.8], y: [0.07, 0.93] }, rim: { inset: 3, width: 1, color: RIM },
  legends: [printed(S203, 'MOTOR CARRIER', 46, 226, 46, 15, SEMI, 'class', RED), printed(S203, 'British Columbia', 55, 250, 157, 19, BOLD, 'province', RED)],
  fontLegends: [serif('{yy}', 167, 31.1, 14.2, RED, { width: 15, role: 'year' })],
  serial: serialOn(S203, { x: 153, baseline: 121, cap: 69, pitch: 38, max: 294 }, 'bc-astro-4', { separator: dash('carrier-dash-red', RED, 121, 69, 26, 42) }),
});
interface Carrier1988 { digits: string; legends: string; top: [from: number, to: number, baseline: number, size: number]; serial: Parameters<typeof serialOn>[1]; dash: [width: number, space: number]; taxi?: boolean; die?: AstroDie }
function mc1988(id: string, label: string, o: Carrier1988): KitRecipe {
  const [from, to, baseline, size] = o.top;
  return small(id, label, SMALL('#eeeeec', o.digits), SRC.carrier, {
    holeAt: { x: [0.15, 0.85], y: [0.1, 0.9] }, rim: { inset: 3, width: 1, color: RIM },
    legends: [printed(S203, 'MOTOR CARRIER', from, to, baseline, size * 0.72, SEMI, 'class-0', o.legends), 
      printed(S203, 'British', 14, 58, 159, 10.6, BOLD, 'province-left', o.legends), printed(S203, 'Columbia', 229, 294, 159, 10.6, BOLD, 'province-right', o.legends)],
    // No traced X yet.
    fontLegends: o.taxi ? [serif('TAXI', 100.2, 30.2, 12.2, o.legends, { width: 29.8, weight: 700, role: 'class-1' })] : [],
    serial: serialOn(S203, o.serial, o.die ?? 'bc-astro-3', { profiles: waldaleSmall(), separator: o.taxi ? GAP : dash(`${id}-dash`, o.legends, o.serial.baseline, o.serial.cap, ...o.dash) }),
    decal: { x: 55, y: 92, width: 93, height: 29 },
  });
}
const mcRed = mc1988('carrier-mc-1988', '1988–94 Motor Carrier · red numbers', { digits: '#d03030', legends: BLUE, top: [65, 231, 37.5, 19], serial: { x: 147, baseline: 128, cap: 80, pitch: 43.8, max: 294 }, dash: [13, 19], ...CLASSIC });
const mcBlue = mc1988('carrier-mc-1995', '1995–2005 Motor Carrier · blue numbers', { digits: '#2a40a0', legends: RED, top: [72, 226, 28, 18], serial: { x: 150, baseline: 122, cap: 69, pitch: 39.5, max: 294 }, dash: [19, 42], ...CLASSIC });
const mcTaxi = mc1988('carrier-mc-taxi', '1994–2001 Motor Carrier · Taxi', { digits: '#1f5cb0', legends: '#d84830', top: [70, 228, 27, 18], serial: { x: 152, baseline: 120, cap: 69.4, pitch: 38, gaps: { space: 50 }, max: 294 }, dash: [0, 50], taxi: true, ...CLASSIC });
const passengerCarrier = small('carrier-passenger-2005', 'Passenger Carrier · flag background', SMALL('#f4f4f4', '#101010'), SRC.passengerCarrier, {
  rim: { inset: 2.5, width: 1, color: '#9aa4b4' }, holes: 'round', holeAt: { x: [0.05, 0.95], y: [0.08, 0.92] },
  art: [{ art: 'trade-flag-wash', x: 4, y: 4, width: 195, height: 119, role: 'flag-background' }],
  artworkAccuracy:'Supplied BC flag SVG; plate fitting and pale screened colour are approximate.',
  legends: [
    {text:'BRITISH COLUMBIA',x:101.5,baseline:18.8,cap:10.5,maxWidth:140,die:'bc-corrected-carrier-province',color:'#101417',role:'province',screened:true,spacing:2},
    {text:'PASSENGER',x:31,baseline:106,cap:6.7,maxWidth:48,die:'bc-corrected-carrier-class',color:'#101010',role:'class-left',screened:true},
    {text:'CARRIER',x:171,baseline:106,cap:6.7,maxWidth:39,die:'bc-corrected-carrier-class',color:'#101010',role:'class-right',screened:true},
  ],fontLegends: [],
  serial: { x: 101.5, baseline: 77, cap: 48, maxWidth: 180, die: 'bc-astro-4', profiles: waldaleSmall(), separator: GAP,
    kerning:Object.fromEntries([...('0123456789 ')].flatMap(a=>[...('0123456789 ')].map(b=>[a+b,18]))) },
  decal: { x: 60, y: 82, width: 82, height: 39, background: '#eef0ee' },
});
const passengerCarrier2010 = small('carrier-passenger-2010', '2010 Games Passenger Transportation (temporary)', SMALL('#ecd13c', '#101010'), SRC.passengerCarrier, {
  rim: null, holes: 'slots', holeAt: { x: [0.18, 0.82], y: [0.07, 0.93] },
  legends: [],
  fontLegends: [serif('BRITISH COLUMBIA', 101.5, 26, 13, '#3a3220', { weight: 700, width: 136, role: 'province' }),
    { text: 'PASSENGER', x: 34.8, baseline: 106.2, size: 9, width: 37, font: 'sans', weight: 700, color: '#101010', role: 'class-left' },
    { text: 'TRANSPORTATION', x: 170.8, baseline: 106.2, size: 9, width: 53.5, font: 'sans', weight: 700, color: '#101010', role: 'class-right' }],
  serial: serialOn(S203, { x: 151, baseline: 118.5, cap: 59.6, pitch: 38.7, max: 280 }, 'bc-astro-4', { profiles: waldaleSmall(), separator: { kind: 'art', gap: 3, art: { art: 'bc-logo-wordmark', x: 0, y: 61, width: 21, height: 23.5, role: 'bc-logo' } } }),
  decal: wellAt(S203, 94, 131, 109, 49),
});

const fuel1961 = small('carrier-fuel-1961', '1961–68 Motive Fuel', SMALL('#dcdcdc', '#202020'), SRC.fuel, {
  legends: [across(S203, 'B.C. MOTIVE FUEL', 40, 262, 48, 22, 'bc-class-1964', 'class'), across(S203, 'EXP.-JUNE-1-{yy}', 47, 254, 152.7, 20, 'bc-class-1964', 'expiry')],
  serial: serialOn(S203, { x: 150, baseline: 124, cap: 66.5, pitch: 41.7, max: 270 }, 'bc-oakalla-1955'),
});
// The M and F of the 1969–70 plates are a larger pair of dies than the figures beside them, the M far wider. Drawn from MF 12-864.
const FUEL_1969 = { ...dieProfile('bc-oakalla-1970'), ownChars: `${dieProfile('bc-oakalla-1970').ownChars ?? ''}FM`, overrides: { ...dieProfile('bc-oakalla-1970').overrides,
  M: { advance: 49, fill: true, paths: ['M-59.2 -6 Q-59.2 -9.2 -56.2 -9.2 L-49.2 -9.2 Q-47.2 -9.2 -46.2 -7 L-12.7 55 Q-9.6 60 -6.5 55 L23.8 -7 Q24.8 -9.2 26.8 -9.2 L33.8 -9.2 Q36.7 -9.2 36.7 -6 L36.7 112 Q36.7 115 33.8 115 L28.3 115 Q26.2 115 26.4 112 L26.4 36 Q26.4 30.3 23.5 30.3 Q21.3 30.3 19.8 34 L-8.2 84 Q-9.6 86.4 -11 84 L-39.2 32 Q-42.2 28 -44.4 28 Q-46.8 28 -46.8 33 L-46.8 112 Q-46.8 115.6 -50.2 115.6 L-56.2 115.6 Q-59.2 115.6 -59.2 112 Z'] },
  F: { advance: 49, fill: true, paths: ['M4.3 -2.7 Q4.3 -5.7 7.3 -5.7 L67.6 -5.7 L67.6 4.6 L17.3 4.6 Q13.1 4.6 13.1 9 L13.1 36 Q13.1 41.8 17.8 41.8 L57.3 41.8 Q59.3 41.8 59.3 44 L59.3 51 Q59.3 53.2 57.3 53.2 L17.3 53.2 Q13.1 53.2 13.1 58 L13.1 111 Q13.1 113.9 10.3 113.9 L7.3 113.9 Q4.3 113.9 4.3 111 Z'] },
} };
const fuel1969 = small('carrier-fuel-1969', '1969–70 Motive Fuel · MF', SMALL('#e0e070', '#202020'), SRC.fuel, {
  legends: [across(S203, 'BRITISH COLUMBIA', 40, 262, 48, 20, 'bc-class-1964', 'province'), across(S203, 'EXP.-JUNE-1 {yy}', 47, 254, 160, 19, 'bc-class-1964', 'expiry')],
  serial: serialOn(S203, { x: 150.5, baseline: 113, cap: 40, pitch: 29, gaps: { dash: 20 } }, 'bc-oakalla-1970', { profiles: { 'bc-oakalla-1970': FUEL_1969 }, displayText: (s) => s.replace(/^MF/, 'MF ') }),
});

const prorate1962 = recipe('carrier-prorate-1962', '1962–63 Prorate · P', B302('#5a1a28', '#e8b8b0'), SRC.prorate, base1955(B302('', '')));
const prorate1964 = recipe('carrier-prorate-1964', '1964–71 Prorate', B302('#eeeeee', '#3080c0'), SRC.prorate, base1964(B302('', ''), 'bc-oakalla-1955', 'top-year'));
const prorate1972 = recipe('carrier-prorate-1972', '1972–78 Prorate', B302('#f0f0f0', '#d83030'), SRC.prorate, base1964(B302('', ''), 'bc-oakalla-1970', 'split'));
const prorate1979 = recipe('carrier-prorate-1979', '1979 Prorate · 19 PRORATE yy', B300('#f0f0f0', '#202020'), SRC.prorate, {
  legends: [across(C300, 'PRORATE', 85, 205, 29, 14.4, 'municipal-stamp-wide', 'top-legend'), across(C300, '19', 13, 36, 29, 15, 'bc-class-1979', 'century'), across(C300, '{yy}', 257, 286, 29, 15, 'bc-class-1979', 'year'),
    { ...lowProvince(C300, 'bc-class-1979'), baseline: 125 }],
  serial: serialOn(C300, { ...DATED_1979, x: 147, baseline: 104, cap: 71 }, 'bc-acme-1979', { separator: DOT }) });
/** DEC PRORATE yy over the serial, and no decal box: P17·192 (1980) and the P27-100 to P28-999 run of 1982. */
const prorate1980 = recipe('carrier-prorate-1980', '1980–82 Prorate · DEC PRORATE yy', B300('#eef0ea', '#d9762e'), SRC.prorate, {
  ...HOLES_1979, legends: [across(C300, 'DEC', 12, 45, 28, 15, 'bc-class-1979', 'month'), across(C300, 'PRORATE', 91, 209, 28, 14.6, 'municipal-stamp-wide', 'top-legend'), across(C300, '{yy}', 257, 286, 28, 15, 'bc-class-1979', 'year'),
    across(C300, 'BRITISH', 53, 126, 126.5, 14.6, 'bc-class-1979', 'province-left'), across(C300, 'COLUMBIA', 145, 247, 126.5, 14.6, 'bc-class-1979', 'province-right')],
  serial: serialOn(C300, { x: 150.3, baseline: 106, cap: 70, pitch: 38.7, gaps: { dot: 31 } }, 'bc-acme-1979', { separator: DOT, researchFormats: { 'bc-acme-1979': 'carrier-prorate-1981' } }),
});
const prorate1981 = recipe('carrier-prorate-1981', '1981–84 Prorate · DEC yy', B300('#f4f4f4', '#202020'), SRC.cavr, { ...base1979(C300, 'DEC {yy}', { separator: DOT }, { x: 148.3, pitch: 42, gaps: { dot: 31 } }), ...HOLES_1979 });
const prorateFlag1985 = flagBase('carrier-prorate-flag-1985', '1985–88 Prorate · red flag base', SRC.prorate, { ...CLASSIC, sloganColor: '#c03040', serialColor: '#b82030', extra: {
  fontLegends: [serif('{yy}', 254, 124.5, 13, '#b82030', { width: 15.5, weight: 700, role: 'year' })], decal: null,
  extraWells: [{ x: 94, y: 113, width: 112, height: 32 }] } });
/** The first blue plates of the 1985 series: slogan printed, flag left off, a stamped dash in its place (P4-1186, P4-2829). */
const prorateDash1985 = flagBase('carrier-prorate-dash-1985', '1985 Prorate · slogan and dash', SRC.prorate, { extra: {
  serial: serialOn(C300, { x: 153.5, baseline: 107.5, cap: 64.5, pitch: 38.5, gaps: { dash: 22 } }, 'bc-astro-3', { separator: { kind: 'dash' },
    profiles: Object.fromEntries((['bc-astro-3', 'bc-astro-4'] as const).map(id => { const die = dieProfile(id); return [id, { ...die, params: { ...die.params, dash: { width: 20, y: 50, weight: 13 } } }]; })) }), decal: null,
  extraWells: [{ x: 94, y: 113, width: 112, height: 32 }] } });
const prorateFlag1989 = flagBase('carrier-prorate-flag-1989', '1989–95 Prorate · flag', SRC.prorate, CLASSIC);
const apportioned = flagBase('carrier-prorate-apportioned', 'Apportioned (IRP) · flag', SRC.prorate, { ...CLASSIC, word: 'APPORTIONED' });

/** No. 500: the year stacked at right, pink on maroon like the 1962 passenger plates. */
const reciprocity1962 = small('carrier-reciprocity-1962', '1962 Reciprocity · year at right', SMALL('#5c1330', '#dfa6b6'), SRC.reciprocity, {
  rim: { inset: 4.2, width: 1.8 }, holes: 'round', holeAt: { x: [0.167, 0.81], y: [0.123, 0.88] },
  legends: [across(S203, 'BR.COLUMBIA', 58.5, 234, 50.5, 21, 'bc-class-1979', 'province'), across(S203, 'RECIPROCITY', 59.5, 232, 160, 21, 'bc-class-1979', 'class'),
    letter(S203, '{y1}', 262, 89.5, 27.5, 'bc-class-1964', 'year-decade'), letter(S203, '{y2}', 262, 128, 27.5, 'bc-class-1964', 'year-unit')],
  serial: serialOn(S203, { x: 145.5, baseline: 127, cap: 64.8, pitch: 43.2, max: 200 }, 'bc-oakalla-1955', { researchFormats: { 'bc-oakalla-1955': 'carrier-reciprocity-1963' } }),
});
const reciprocity1963 = small('carrier-reciprocity-1963', '1963–72 Reciprocity · BR.COLUMBIA', SMALL('#2060c0', '#f0f0f0'), SRC.reciprocity, {
  legends: [across(S203, 'BR.COLUMBIA', 61, 242, 53.8, 25, 'bc-class-1955', 'province'), across(S203, 'RECIPROCITY', 61, 241, 165, 25, 'bc-class-1955', 'class')],
  serial: serialOn(S203, { x: 162, baseline: 130.6, cap: 66.5, pitch: 45, max: 250 }, 'bc-oakalla-1955'),
});
const reciprocity1973 = small('carrier-reciprocity-1973', '1973–79 Reciprocity · BR.COLUMBIA yy', SMALL('#eeeeee', '#101010'), SRC.reciprocity, {
  legends: [across(S203, 'BR.COLUMBIA', 34, 209, 53, 22.5, 'bc-class-1955', 'province'), across(S203, '{yy}', 231, 270, 53, 21.5, 'bc-class-1964-year', 'year'),
    across(S203, 'RECIPROCITY', 65, 238, 160, 22, 'bc-class-1955', 'class')],
  serial: serialOn(S203, { x: 150, baseline: 128, cap: 63.5, pitch: 43, max: 250 }, 'bc-oakalla-1973'),
});
const reciprocity1980 = small('carrier-reciprocity-1980', '1980–81 Reciprocity · DEC', SMALL('#dcdcdc', '#c05040'), SRC.reciprocity, {
  legends: [across(S203, 'BRITISH COLUMBIA', 18, 282, 54.6, 22, 'bc-class-1979', 'province'),
    across(S203, 'DEC', 20, 57, 167, 17.5, 'bc-class-1979', 'month'), across(S203, 'RECIPROCITY', 78, 223, 167, 17.5, 'bc-class-1979', 'class'), across(S203, '{yy}', 243, 268, 167, 17.5, 'bc-class-1979', 'year')],
  serial: serialOn(S203, { x: 147.5, baseline: 137, cap: 70.5, pitch: 36.3, gaps: { dash: 33 } }, 'bc-acme-1979'),
});
const b1947 = { w: 287, h: 137 };
const temporaryX = recipe('carrier-temporary-x', 'Possible temporary X plate', { ...b1947, bg: '#e2e0d8', ink: '#2a2a2a' }, SRC.temporary, {
  legends: [t('BRITISH COLUMBIA', b1947.w / 2, b1947.h * 0.9, b1947.h * 0.13, 'bc-legend-1940', { maxWidth: b1947.w * 0.86, spread: true, role: 'province' })],
  serial: { x: b1947.w / 2, baseline: b1947.h * 0.7, cap: b1947.h * 0.55, maxWidth: b1947.w * 0.8, die: 'bc-early-1940' },
  note: 'Known only from black-and-white photographs (X-439, around 1952); colours are a neutral light-on-dark guess and the size is the 1947–51 passenger base. Purpose unconfirmed.',
});

const carrierSpecs: Spec[] = [
  { id: 'carrier-pwd-1928', label: '1928 P.W.D. Special Permit', family: 'carrier', era: 'carrier-early', period: [1926, 1929], recipe: pwd1928, status: 'uncertain',
    palettes: [pal(1928, '#f0f0ee', '#101010', 'black on white')],
    grammar: runs('1–999', { from: 1, to: 999, fmt: plain }),
    description: 'Public Works Department “Special Permit” plate: P.W.D. and 1928 at the top, SPECIAL and PERMIT either side of the number, BRITISH COLUMBIA below. The 1928 permits were to be “black letters on a white background” (1927: white on olive). BCpl8s calls their placement as early motor-carrier plates “purely speculative”.' },
  { id: 'carrier-pc-1934', label: '1934 P.C. Licence · triangle', family: 'carrier', era: 'carrier-early', period: [1930, 1934], recipe: pc1934, status: 'uncertain',
    grammar: runs('1–999', { from: 1, to: 999, fmt: plain }),
    description: 'A downward-pointing triangular plate, cream on dark navy: B.C. — 1934, P.C. LICENCE and FREIGHT above the number (427). Attribution to motor carriers is speculative. Size is not recorded; drawn 203 mm across the top and, in the photographed proportions, 183 mm deep.' },
  { id: 'carrier-cl-1936', label: '1936 Motor Carrier · boxed class letter', family: 'carrier', era: 'carrier-early', period: [1935, 1939], recipe: cl1936,
    grammar: runs('A–L class letter + 1–99999; the stored dash marks the end of the boxed letter', ...each('ABCDEFGHJKL', { from: 1, to: 99999, fmt: plain }).map((r) => ({ ...r, prefix: `${r.prefix}-` }))),
    description: 'B.C.-1936-C.L. across the top and a class letter (A–L, eleven prefixes) enclosed in a rectangle before the number (H2733), cream on red. The boxed letter is about a third of the height of the figures.' },
  { id: 'carrier-cl-1946', label: '1946 Motor Carrier · boxed class letter', family: 'carrier', era: 'carrier-early', period: [1940, 1950], recipe: cl1946,
    grammar: runs('A–L class letter + 1–99999; the stored dash marks the end of the boxed letter', ...each('ABCDEFGHJKL', { from: 1, to: 99999, fmt: plain }).map((r) => ({ ...r, prefix: `${r.prefix}-` }))),
    description: 'The 1940s layout, red on white (K20510, 1946): B.C.-1946-C.L. above, class letter in a stamped rectangle. From late 1950 the rectangle was dropped for a larger stand-alone letter.' },
  { id: 'carrier-cl-1951', label: '1951–69 Motor Carrier · B.C.-yyyy-C.L.', family: 'carrier', era: 'carrier-early', period: [1951, 1969], recipe: cl1951,
    palettes: [pal(1953, '#e8ece8', '#2a9040', 'green on white'), pal(1965, '#f0f0f0', '#4a9ad0', 'light blue on white'), pal(1969, '#ecebe4', '#2b3f8f', 'dark blue on white (no prefix)')],
    dies: [{ id: 'bc-oakalla-1955', label: 'Oakalla (1955–69)' }, { id: 'bc-early-1940', label: 'Early rounded (1951–54)' }],
    grammar: runs('A–L + 1–99999; 1969 plain numbers', ...each('ABCDEFGHJKL', { from: 1, to: 99999, fmt: plain }), { from: 1, to: 9999, fmt: plain }),
    description: 'Large stand-alone class letter before the number with B.C.-yyyy-C.L. above (L41173 1953, J15888 1965). The 1969 plates display no letter prefix (6315).' },
  { id:'carrier-mc-1970',label:'1970–71 Motor Carrier · year before class',family:'carrier',era:'carrier-annual',period:[1970,1971],recipe:mc1970,
    palettes:[pal(1970,CARRIER_BLUE,CARRIER_WHITE,'white on blue'),pal(1971,CARRIER_WHITE,CARRIER_BLUE,'blue on white')],
    grammar:runs('Up to four figures, plain or a dash before the last three; format coverage, allocations unknown',
      {from:1,to:9999,fmt:plain},{from:1000,to:9999,fmt:dash3}),
    description:'Supplementary Motor Carrier operating-authority plate: BRITISH COLUMBIA, year before MOTOR CARRIER, small serial and PUBLIC UTILITIES COMMISSION. Photographed 1970 7-667 is white on blue; 1971 3389 is blue on white and undashed. Numeric notation does not establish a carrier class or vehicle registration.',
    references:[{title:'1970 7-667 · Ron Garay Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1970-7667.jpg'},
      {title:'1971 3389 · Ron Garay Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1971-3389.jpg'}]},
  { id:'carrier-mc-1972',label:'1972–73 Motor Carrier · P.U.C.',family:'carrier',era:'carrier-annual',period:[1972,1973],recipe:mc1972,
    palettes:[pal(1972,CARRIER_BLUE,CARRIER_WHITE,'white on blue'),pal(1973,CARRIER_WHITE,CARRIER_BLUE,'blue on white')],
    grammar:runs('Up to five figures, dash before the last three; format coverage, allocations unknown',{from:1,to:99999,fmt:dash3}),
    description:'Supplementary Motor Carrier operating-authority plate: BRITISH COLUMBIA, MOTOR CARRIER followed by the year, small dashed serial and PUBLIC UTILITIES COMMISSION. The supplied 1972 2-816 and photographed 13-990 belong here; 1973 259 uses the same arrangement in blue on white. Separate from utility-trailer and ordinary vehicle registration. The leading 2 in 2-816 is not assigned a class or district meaning.',
    references:[{title:'1972 13-990 · Ron Garay Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1972-13990.jpg'},
      {title:'1973 259 · Ron Garay Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1973-259.jpg'},
      {title:'1967 Motor Carrier Act and Regulations · government facsimile, regulations 5.31–5.32',url:'https://www.bcpl8s.ca/PDFs/Legislation/MotorCarrierAct/1967.pdf'}]},
  { id:'carrier-mc-1974',label:'1974 Motor Carrier · cut-down shell',family:'carrier',era:'carrier-annual',period:[1974,1974],recipe:mc1974,
    palettes:[pal(1974,CARRIER_BLUE,CARRIER_WHITE,'white on blue')],
    grammar:runs('Up to five figures, dash before the last three; format coverage, allocations unknown',{from:1,to:99999,fmt:dash3}),
    description:'The cut-down 1974 layout illustrated by 13-878 retains BRITISH COLUMBIA above MOTOR CARRIER 1974. The former commission strip and lower mounting slots are absent. Physical plate changes are distinct from the 1973 legal transfer to the Motor Carrier Commission; the 1974 overrun is a separate full-shell layout.',
    references:[{title:'1974 13-878 · Ron Garay Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1974-13878.jpg'},
      {title:'Energy Act 1973, sections 174–175 · Motor Carrier Commission transition',url:'https://free.bcpublications.ca/civix/document/id/hstats/hstats/305612376'}]},
  { id:'carrier-mc-1974-overrun',label:'1974 Motor Carrier · full-shell overrun',family:'carrier',era:'carrier-annual',period:[1974,1974],recipe:mc1974Overrun,
    palettes:[pal(1974,'#1c6cb4',CARRIER_WHITE,'white on blue')],
    grammar:runs('Up to five figures, dash before the last three; format coverage, allocations unknown',{from:1,to:99999,fmt:dash3}),
    description:'The separate 1974 overrun illustrated by 19-435: full-height shell, MOTOR CARRIER 1974 at top, a larger serial and BRITISH COLUMBIA below. Four mounting slots and the full border distinguish it from the cut-down 1974 plate. Exact dimensions, manufacture month and tooling are unconfirmed.',
    references:[{title:'1974 19-435 · Dave Hollins Collection via BCpl8s',url:'https://www.bcpl8s.ca/images/MotorCarrier/1974-19435(mid).jpg'}]},
  { id: 'carrier-mc-1975', label: '1975–81 Motor Carrier', family: 'carrier', era: 'carrier-annual', period: [1975, 1981], recipe: mc1975,
    palettes: [pal(1977, '#f0f0f0', '#2a50a0', 'blue on white')],
    grammar: runs('1–19·999 (raised dot)', { from: 1, to: 19999, fmt: dash3 }),
    description: 'MOTOR CARRIER and the year across the top, BRITISH COLUMBIA below (6·932, 1977).' },
  { id: 'carrier-mc-1982', label: '1982–84 Motor Carrier', family: 'carrier', era: 'carrier-annual', period: [1982, 1984], recipe: mc1982,
    palettes: [pal(1983, '#f0f0f0', '#b03040', 'red on white')], dies: [{ id: 'bc-hisigns-1982' }, { id: 'bc-acme-1979' }],
    grammar: runs('000-001–099-999', { from: 1, to: 99999, fmt: fixed(6, 3) }),
    description: 'MOTOR CARRIER yy across the top, a six-figure number (008-385) and BRITISH COLUMBIA below.' },
  { id: 'carrier-mc-1985', label: '1985–87 Motor Carrier · serif', family: 'carrier', era: 'carrier-annual', period: [1985, 1987], recipe: mc1985, dies: DIES_FLAG_CLASSIC,
    palettes: [pal(1985, '#e4e4e2', '#2040a0', 'blue on white'), pal(1986, '#e4e4e2', '#2040a0', 'blue on white'), pal(1987, '#e4e4e2', '#2040a0', 'blue on white')],
    grammar: runs('000-001–099-999', { from: 1, to: 99999, fmt: fixed(6, 3) }),
    description: 'Flag-era small base: MOTOR CARRIER and the year in red serif, blue figures with a red dash, British Columbia in red serif below (006-470, 1986). The class and province lettering is traced from flag-base plates; the year is set in a similar serif.' },
  { id: 'carrier-mc-1988', label: '1988–94 Motor Carrier · red numbers', family: 'carrier', era: 'carrier-1988', period: [1988, 1994], recipe: mcRed, dies: DIES_FLAG_CLASSIC,
    grammar: runs('000-001–199-999', { from: 1, to: 199999, fmt: fixed(6, 3) }),
    description: 'Red figures with a blue dash, MOTOR CARRIER in blue serif caps and small serif British / Columbia either side of the Motor Carrier decal (052-798, 1990). Renewed with MC decals.' },
  { id: 'carrier-mc-1995', label: '1995–2005 Motor Carrier · blue numbers', family: 'carrier', era: 'carrier-1988', period: [1995, 2005], recipe: mcBlue, dies: DIES_FLAG_CLASSIC,
    grammar: runs('000-001–199-999', { from: 1, to: 199999, fmt: fixed(6, 3) }),
    description: 'The colours reversed: blue figures, red dash, red MOTOR CARRIER and British / Columbia (139-986, 1997).' },
  { id: 'carrier-mc-taxi', label: '1994–2001 Motor Carrier · Taxi', family: 'carrier', era: 'carrier-1988', period: [1994, 2001], recipe: mcTaxi, dies: DIES_FLAG_CLASSIC,
    grammar: runs('6-figure numbers, spaced (102 386 photographed)', { from: 1, to: 199999, fmt: fixed(6, 3) }),
    description: 'Taxi version: MOTOR CARRIER over TAXI in red serif, blue figures spaced in two groups of three, British / Columbia beside the decal.' },
  { id: 'carrier-passenger-2005', label: 'Passenger Carrier', family: 'carrier', era: 'carrier-1988', period: [2005, 2026], recipe: passengerCarrier, dies: [{ id: 'bc-astro-4' }, { id: 'bc-waldale' }],
    grammar: runs('800 000 onward (from 800-000 in 2005)', { from: 800000, to: 899999, fmt: fixed(6, 3) }),
    description: 'Passenger Transportation Board plates, similar in size to the former Motor Carrier plates. The supplied British Columbia flag SVG forms the pale printed background inside the rim, with its crown, waves and sun retained. BRITISH COLUMBIA in serif above, black figures starting with 8, PASSENGER and CARRIER either side of the decal. Flag placement and print colour remain approximate; lettering is independently reconstructed.',
    references:[{title:'BCpl8s · Passenger Carrier 810-301, flag background',url:'https://www.bcpl8s.ca/images/MotorCarrier/2005-810301(XL).jpg'}]},
  { id: 'carrier-passenger-2010', label: '2010 Games Passenger Transportation', family: 'carrier', era: 'carrier-1988', period: [2010, 2010], recipe: passengerCarrier2010, dies: [{ id: 'bc-astro-4' }, { id: 'bc-waldale' }],
    grammar: runs('S10-000–S10-999 (S10-010 photographed)', { prefix: 'S10-', from: 0, to: 999, fmt: fixed(3) }),
    description: 'Temporary plates for the 2010 Winter Games, “a bright yellow background” to set them apart: BRITISH COLUMBIA above an S-prefix number, the BC logo at centre, PASSENGER and TRANSPORTATION either side of the decal. The yellow gradient and small day box are simplified.' },
  { id: 'carrier-fuel-1961', label: '1961–68 Motive Fuel', family: 'carrier', era: 'carrier-annual', period: [1961, 1968], recipe: fuel1961,
    palettes: [pal(1962, '#dcdcdc', '#202020', 'black on silver'), pal(1965, '#d8e8e0', '#2a7050', 'green on pale green'), pal(1968, '#f0f0f0', '#e06040', 'orange-red on white')],
    grammar: runs('1–9999', { from: 1, to: 9999, fmt: plain }),
    description: 'The Motive Fuel (diesel tax) “emblem” took the form of a small plate: B.C. MOTIVE FUEL above the number and the June 1 expiry below.' },
  { id: 'carrier-fuel-1969', label: '1969–70 Motive Fuel · MF', family: 'carrier', era: 'carrier-annual', period: [1969, 1970], recipe: fuel1969,
    palettes: [pal(1970, '#e0e070', '#202020', 'black on yellow')],
    grammar: runs('MF1–MF19-999', { prefix: 'MF', from: 1, to: 19999, fmt: dash3 }),
    description: 'BRITISH COLUMBIA above an MF-prefix number (MF12-864) and EXP.-JUNE-1 70 below. Discontinued after 1970.' },
  { id: 'carrier-prorate-1962', label: '1962–63 Prorate · P', family: 'carrier', era: 'carrier-annual', period: [1962, 1963], recipe: prorate1962,
    palettes: [pal(1962, '#5a1a28', '#e8b8b0', 'pink on maroon'), pal(1963, '#327e9e', '#eeeede', 'white on light blue')],
    grammar: runs('P1–P999', { prefix: 'P', from: 1, to: 999, fmt: plain }),
    description: 'P-prefix plates for prorated trucks, BRITISH COLUMBIA and the year along the bottom (P217, 1962). 1963 colours follow the passenger plate.' },
  { id: 'carrier-prorate-1964', label: '1964–71 Prorate', family: 'carrier', era: 'carrier-annual', period: [1964, 1971], recipe: prorate1964,
    palettes: [pal(1966, '#eeeeee', '#3080c0', 'blue on white'), ...[1964, 1965, 1967, 1968, 1969].map(PASSENGER_196X)],
    grammar: runs('P1–P1-000', { prefix: 'P', from: 1, to: 1000, fmt: dash3 }),
    description: 'BEAUTIFUL and the year across the top, BRITISH and COLUMBIA split below (P229, 1966). Other years follow the passenger colours.' },
  { id: 'carrier-prorate-1972', label: '1972–78 Prorate', family: 'carrier', era: 'carrier-annual', period: [1972, 1978], recipe: prorate1972,
    palettes: [pal(1972, '#f0f0f0', '#d83030', 'red on white')], dies: ANNUAL_DIES_70,
    grammar: runs('P2-001–P24-500 (1972–78 blocks)', { prefix: 'P', from: 2001, to: 24500, fmt: dash3 }),
    description: '19 BEAUTIFUL yy across the top (P20·075, 1972). The 1976 plate joins BRITISH COLUMBIA into one line; not drawn separately.' },
  { id: 'carrier-prorate-1979', label: '1979 Prorate · 19 PRORATE yy', family: 'carrier', era: 'carrier-annual', period: [1979, 1979], recipe: prorate1979,
    palettes: [pal(1979, '#f0f0f0', '#202020', 'black on white')], dies: DIES_1979,
    grammar: runs('P10-501–P15-499', { prefix: 'P', from: 10501, to: 15499, fmt: dash3 }),
    description: '19 PRORATE 79 across the top, black on white (P13·143). A 1979 variant has an errant dot before the P (not drawn).' },
  { id: 'carrier-prorate-1980', label: '1980–82 Prorate · DEC PRORATE yy', family: 'carrier', era: 'carrier-annual', period: [1980, 1982], recipe: prorate1980,
    palettes: [pal(1980, '#eef0ea', '#d9762e', 'orange on white'), pal(1982, '#f1eff3', '#e8672c', 'orange on white')], dies: DIES_1979,
    grammar: runs('P15-500–P19-999 (1980), P27-100–P28-999 (1982)', { prefix: 'P', from: 15500, to: 19999, fmt: dash3 }, { prefix: 'P', from: 27100, to: 28999, fmt: dash3 }),
    description: 'DEC, PRORATE and the year across the top and BRITISH COLUMBIA in one line below, with no decal box (P17·192, 1980). BCpl8s infers that the last 1,900 plates of 1982, from about P27-100, went back to this layout; P27-790 is one of them. Its separator is a short dash rather than a dot.',
    references: [{ title: '1980 P17-192 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Prorated/1980-Prorated-P17192.gif' }, { title: '1982 P27-790 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Prorated/1982-P27790(XL).jpg' }] },
  { id: 'carrier-prorate-1981', label: '1981–84 Prorate · DEC yy', family: 'carrier', era: 'carrier-annual', period: [1981, 1984], recipe: prorate1981,
    palettes: [pal(1981, '#f4f4f4', '#202020', 'black on white'), pal(1982, '#f4f4f4', '#e86a20', 'orange on white'), pal(1983, '#f4f4f4', '#e86a20', 'orange on white'), pal(1984, '#f4f4f4', '#e86a20', 'orange on white')], dies: DIES_1979,
    grammar: runs('P20-000–P37-999', { prefix: 'P', from: 20000, to: 37999, fmt: fixed(5, 3) }),
    description: 'A December expiry at the top and a decal box between BRITISH and COLUMBIA for the CAVR “PRP” decal (P21·135 1981, P26·680 1982). The PRP decal itself is not drawn.' },
  { id: 'carrier-prorate-flag-1985', label: '1985–88 Prorate · red flag base', family: 'carrier', era: 'carrier-1988', period: [1985, 1988], recipe: prorateFlag1985, dies: DIES_FLAG_CLASSIC,
    palettes: [1985, 1986, 1987, 1988].map((y) => pal(y, SHEETING, '#b82030', 'red on white')),
    grammar: runs('P3-8000–P6-6999 (P38-000–P66-999, 1985–88)', { prefix: 'P', from: 38000, to: 66999, fmt: fixed(5, 4) }),
    description: 'Dated flag-base Prorate plates in red: red slogan and serial with a small year at bottom right (P4·4433 86). The embossed well is empty; decal renewal began in 1989.' },
  { id: 'carrier-prorate-dash-1985', label: '1985 Prorate · slogan and dash', family: 'carrier', era: 'carrier-1988', period: [1985, 1985], recipe: prorateDash1985, dies: DIES_FLAG,
    grammar: runs('P4-xxxx (P4-1186 and P4-2829 photographed; the extent of this run is unknown)', { prefix: 'P', from: 40000, to: 42999, fmt: fixed(5, 4) }),
    description: 'Blue on white flag-era base with “Beautiful British Columbia” but no flag: a stamped dash stands where the flag would be. BCpl8s shows two under 1985, P4-1186 and P4-2829; P4-3299 already has the flag, in red. The PRP decal of the empty well is not drawn.',
    references: [{ title: '1985 P4-1186 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Prorated/1985-P41186(XL).jpg' }, { title: '1985 P4-2829 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Prorated/1985-P42829(XL).jpg' }] },
  { id: 'carrier-prorate-flag-1989', label: '1989–95 Prorate · flag', family: 'carrier', era: 'carrier-1988', period: [1989, 1995], recipe: prorateFlag1989, dies: DIES_FLAG_CLASSIC, decals: [1989, 1995],
    grammar: runs('P0-0001–P2-1450 (1989–94)', { prefix: 'P', from: 1, to: 21450, fmt: fixed(5, 4) }),
    description: 'Standard blue “Beautiful British Columbia” flag base with decal renewal and no class legend (P0·0070).' },
  { id: 'carrier-prorate-apportioned', label: 'Apportioned (IRP) · flag', family: 'carrier', era: 'carrier-1988', period: [1996, 2026], recipe: apportioned, dies: DIES_FLAG_CLASSIC, decals: [1996, 2023],
    grammar: runs('P9-9999 to 2010 (P7·5280), then 9999-9P (0000-1P from 2010)',
      { prefix: 'P', from: 21451, to: 99999, fmt: fixed(5, 4) }, { suffix: 'P', from: 1, to: 29999, fmt: fixed(5, 1) }),
    description: 'International Registration Plan plates with APPORTIONED in place of the slogan and small serif British / Columbia either side of the well. From 2010 the P moved to the end (1225·5P). A Waldale bloc around 2004 omitted APPORTIONED (not drawn).' },
  { id: 'carrier-reciprocity-1962', label: '1962 Reciprocity · year at right', family: 'carrier', era: 'carrier-annual', period: [1962, 1962], recipe: reciprocity1962, status: 'uncertain',
    palettes: [pal(1962, '#5c1330', '#dfa6b6', 'pink on maroon')],
    grammar: runs('1–500 (only 500 is known)', { from: 1, to: 500, fmt: plain }),
    description: 'BR.COLUMBIA above and RECIPROCITY below, with 62 stacked at the right, pink on maroon. BCpl8s classes No. 500 as a prototype on a hunch: it is the only one known from 1962, the number is higher than a year’s usual issue and the plate looks unused.',
    references: [{ title: '1962 No. 500 via BCpl8s', url: 'https://www.bcpl8s.ca/images/Reciprocity/1962-500(XL).jpg' }] },
  { id: 'carrier-reciprocity-1963', label: '1963–72 Reciprocity', family: 'carrier', era: 'carrier-annual', period: [1963, 1972], recipe: reciprocity1963,
    palettes: [pal(1963, '#2060c0', '#f0f0f0', 'white on blue')],
    grammar: runs('1–400', { from: 1, to: 400, fmt: plain }),
    description: 'Small plates for out-of-province trucks: BR.COLUMBIA above the number and RECIPROCITY below (No. 25, dated 1963–64 by colour). Later colours of this layout are not photographed.' },
  { id: 'carrier-reciprocity-1973', label: '1973–79 Reciprocity', family: 'carrier', era: 'carrier-annual', period: [1973, 1979], recipe: reciprocity1973,
    palettes: [pal(1973, '#eeeeee', '#101010', 'black on white'), pal(1976, '#f4f4f4', '#c03020', 'red on white')],
    grammar: runs('1–1200 (401–800 in 1975, 801–1200 in 1976)', { from: 1, to: 1200, fmt: plain }),
    description: 'From 1973 the year appears at top right after BR.COLUMBIA (227, 1973; 1053, 1976).' },
  { id: 'carrier-reciprocity-1980', label: '1980–81 Reciprocity · DEC', family: 'carrier', era: 'carrier-annual', period: [1980, 1981], recipe: reciprocity1980,
    palettes: [pal(1980, '#dcdcdc', '#c05040', 'red on grey-white')],
    grammar: runs('1–9-999', { from: 1, to: 9999, fmt: dash3 }),
    description: 'A December expiry was added and the full name BRITISH COLUMBIA spelled out at the top; DEC RECIPROCITY 80 along the bottom (2-206).' },
  { id: 'carrier-temporary-x', label: 'Possible temporary X plate', family: 'carrier', era: 'carrier-early', period: [1936, 1954], recipe: temporaryX, status: 'uncertain',
    grammar: runs('X-1–X-999', { prefix: 'X-', from: 1, to: 999, fmt: plain }),
    description: 'Undated X-prefix plates with BRITISH COLUMBIA below, seen only in black-and-white photographs; BCpl8s assumes they “might be examples of the special number-plates” for temporary use. No example survives; colours and size are guesses.' },
];

export const BC_TRADE_FAMILIES: PlateFamily[] = [
  { id: 'trade', label: 'Dealer & trade', summary: 'Dealer (Demonstration), Manufacturer, Repairer and Transporter plates, 1913 onward.' },
  { id: 'industrial', label: 'Industrial & logging', summary: 'Industrial Vehicle (X), Logging Truck, Special Agreement, Restricted and Off-Road plates.' },
  { id: 'carrier', label: 'Carrier & prorate', summary: 'Motor Carrier, Passenger Carrier, Motive Fuel, Prorate/Apportioned and Reciprocity plates, plus a possible temporary X plate.' },
];
export const BC_TRADE_ERAS: PlateEra[] = [
  { id: 'trade-early', family: 'trade', label: 'Porcelain & annual plates', period: [1913, 1963], summary: 'D-prefix Demonstration plates in the colours of each year.' },
  { id: 'trade-annual', family: 'trade', label: 'BEAUTIFUL-era class plates', period: [1964, 1978], summary: 'Class words stamped on the annual and 1976 bases.' },
  { id: 'trade-1979', family: 'trade', label: '1979 red class base', period: [1979, 1986], summary: 'Red on white with the class word replacing BEAUTIFUL.' },
  { id: 'trade-flag', family: 'trade', label: 'Flag base class plates', period: [1985, 2026], summary: 'The class word replaces the slogan; small serif British / Columbia flank the well.' },
  { id: 'industrial-annual', family: 'industrial', label: 'Annual plates', period: [1938, 1979], summary: 'X, XH, PF, T and GR/CL prefixes on annual and quarterly plates.' },
  { id: 'industrial-decal', family: 'industrial', label: '1974–79 renewal bases', period: [1974, 1986], summary: 'Decal bases and dated logging plates.' },
  { id: 'industrial-flag', family: 'industrial', label: 'Flag base', period: [1985, 2026], summary: 'Standard flag base with no class legend (logging with an expiry strip 1985–88).' },
  { id: 'industrial-small', family: 'industrial', label: 'Restricted & off-road', period: [1998, 2026], summary: 'Small plates with a coloured bar across the top.' },
  { id: 'carrier-early', family: 'carrier', label: 'Permits & C.L. plates', period: [1926, 1969], summary: 'Public Works permits and B.C.-yyyy-C.L. motor-carrier plates.' },
  { id: 'carrier-annual', family: 'carrier', label: 'Annual carrier & prorate plates', period: [1961, 1987], summary: 'Motor Carrier, Motive Fuel, Prorate and Reciprocity annuals.' },
  { id: 'carrier-1988', family: 'carrier', label: 'Flag-era carrier plates', period: [1985, 2026], summary: 'Decal-renewed Motor Carrier, Passenger Carrier and Apportioned plates.' },
];
export const BC_TRADE_FORMATS: PlateFormat[] = [...tradeSpecs, ...industrialSpecs, ...carrierSpecs].map(fmt);
