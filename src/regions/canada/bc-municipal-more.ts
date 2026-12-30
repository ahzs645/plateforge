/**
 * Municipal and bicycle plates added from the second pass over the BCpl8s galleries.
 * One format per layout: `issues` lists the years, half-years and colours of that layout
 * that a photograph shows, the measured plate first. Boxes are in
 * bc-municipal-more-layouts.ts, the builder in bc-municipal-build.ts.
 */
import type { KitShape } from '../../templates/bc/kit';
import { NO_SERIAL } from './bc-kit';
import {
  CITY, CW, EST, MFR, band, bike, bikeDesc, cycle, hexagon, nums, tbd, van, type Issue, type Spec,
} from './bc-municipal-build';

// ── Issues of one layout ────────────────────────────────────────────────────
type Swap = NonNullable<Issue['swap']>;
/** A whole year, or with `part` one half of it; `swap` is what the plate reads instead of the measured one. */
const issue = (year: number, words: string, bg: string, ink: string, swap?: Swap): Issue => ({ id: String(year), label: `${year} · ${words}`, year, bg, ink, ...(swap ? { swap } : {}) });
const first = (year: number, words: string, bg: string, ink: string, swap?: Swap): Issue => ({ ...issue(year, words, bg, ink, swap), id: `${year}-1`, label: `${year} · 1st half · ${words}` });
const second = (year: number, words: string, bg: string, ink: string, swap?: Swap): Issue => ({ ...issue(year, words, bg, ink, swap), id: `${year}-2`, label: `${year} · 2nd half · ${words}` });
/** The half-year mark struck as a figure and two small letters. */
const TO_FIRST = { 2: '1', ND: 'ST' }, TO_SECOND = { 1: '2', ST: 'ND' };

type Rest = Omit<Spec, 'id' | 'family' | 'label' | 'period' | 'era' | 'source' | 'w' | 'h' | 'description' | 'bg' | 'ink' | 'issues'> & { source?: Spec['source'] };
/** A municipality's plate. The period is that of the photographed issues; undated plates have none. */
function town(id: string, name: string, issuer: string, aspect: number, label: string, what: string, issues: readonly Issue[], rest: Rest): Spec {
  const h = Math.round(CW / aspect), years = issues.flatMap((i) => i.year ?? []), span = [Math.min(...years), Math.max(...years)] as const;
  const dated = years.length ? { period: span } : {}, when = years.length ? span[0] === span[1] ? String(span[0]) : `${span[0]}–${String(span[1]).slice(2)}` : 'undated';
  return { id: `city-${id}`, family: 'municipal', label: `${name} · ${when} · ${label}`, ...dated, era: 'municipal-city', source: CITY, w: CW, h, bg: issues[0].bg, ink: issues[0].ink,
    ...(issues.length > 1 ? { issues } : {}),
    description: `Issued by the ${issuer} (not the province). ${what} The gallery page has no text; ${issues.length > 1 ? 'only issues with a photograph are listed' : 'one photographed plate is reproduced'}. ${EST(CW, h)}`, ...rest };
}
/** Bare metal stamped and then painted in the letters only. */
const BARE = 'bare metal';

export const MORE_MUNICIPAL: Spec[] = [
  town('alberni-1953', 'Alberni', 'City of Alberni', 1.58, 'year up the side', 'The year turned up the left side, ALBERNI and a small serif number; no half-year is named. The 1953 plate is a blank and the 1956 one the 00 specimen, so the number is placed from 1956.', [
    issue(1956, 'black on yellow', '#dda80a', '#2c2922'), issue(1953, 'black on green', '#4a8a66', '#1d2a20', { 1956: '1953' }),
  ], { rim: 4, rimWidth: 2.2, radius: 9, grammar: nums(999, 1, ['00']) }),
  town('burnaby-1937', 'Burnaby', 'District of Burnaby', 1.8, 'vehicle licence', 'BURNABY over the number and VEHICLE LICENSE, the half-year down the left side and the year down the right. The 1938 first-half plate is heavily worn.', [
    second(1937, 'black on orange', '#d2601e', '#1c1815'), first(1937, 'black on teal', '#50928a', '#1f2622', TO_FIRST),
    second(1938, 'black on cream', '#d9d2a8', '#262824', { 1937: '1938' }), first(1938, 'black on maroon', '#8a2430', '#1c1a1a', { 1937: '1938', ...TO_FIRST }),
  ], { rim: 4.4, rimWidth: 2.3, radius: 9, room: 0.52, grammar: nums(999, 1, ['000']) }),
  town('burnaby-1940', 'Burnaby', 'District of Burnaby', 1.83, 'vehicle licence', 'BURNABY over the number and VEHICLE LICENSE as before, now with the year down the left side and the half-year down the right.', [
    first(1940, 'cream on brown', '#6b4631', '#d9d0b2'), second(1940, 'white on black', '#262b29', '#e2e4d8', TO_SECOND),
  ], { rim: 5.4, rimWidth: 2.4, radius: 11, room: 0.5, grammar: nums(999, 1, ['000']) }),
  town('burnaby-vehicle-1954', 'Burnaby', 'District of Burnaby', 2.3, 'vehicle', 'A long narrow plate: the year stacked behind a rule, VEHICLE, a small number and BURNABY, for a whole year. The 1955 plate (No. 541) has the same layout but is too worn to read its colours, and 1957 has a larger number, so neither is listed.', [
    issue(1956, 'cream on dark green', '#1f5138', '#d6d3ac'), issue(1954, 'white on light blue', '#74b6b4', '#eef0e4', { 1956: '1954' }),
  ], { rim: 2.4, rimWidth: 1.8, radius: 6, grammar: nums(2999) }),
  town('burnaby-vehicle-1958', 'Burnaby', 'District of Burnaby', 2.31, 'vehicle, half-yearly', 'The year stacked behind a rule, VEHICLE, the half-year either side of a heavy number, and BURNABY.', [
    second(1958, 'cream on dark blue', '#274453', '#e6dcb4'), first(1958, 'white on green', '#62a850', '#eef3dc', TO_FIRST),
    first(1959, 'black on yellow', '#dcbb10', '#2a2a22', { 1958: '1959', ...TO_FIRST }), second(1959, 'yellow on black', '#1f1f1b', '#d3c22c', { 1958: '1959' }),
    first(1960, 'cream on maroon', '#a81c3a', '#ead3a0', { 1958: '1960', ...TO_FIRST }), second(1960, 'maroon on cream', '#e2d9a4', '#8a2e45', { 1958: '1960' }),
    first(1961, 'black on orange', '#d46a22', '#2a211b', { 1958: '1961', ...TO_FIRST }), second(1961, 'orange on black', '#222321', '#cf6a3a', { 1958: '1961' }),
  ], { rim: 2.4, rimWidth: 1.8, radius: 8, room: 0.42, grammar: nums(3999, 1, ['000', '0000']) }),
  town('burnaby-gas-oil-1958', 'Burnaby', 'District of Burnaby', 2.35, 'gas & oil delivery', 'GAS & OIL DEL. in place of VEHICLE on the 1958 vehicle plate.', [first(1958, 'black on red', '#bb3a1f', '#1f1815')],
    { rim: 3, rimWidth: 1.4, radius: 9, room: 0.42, grammar: nums(999) }),
  town('burnaby-cab-1959', 'Burnaby', 'District of Burnaby', 2.36, 'cab', `The vehicle layout with CAB over the number, painted lettering on ${BARE} that looks like aluminium. The first halves of 1959 and 1960 are blanks.`, [
    first(1961, `black on ${BARE}`, '#c9cdca', '#1c1a18'), first(1959, `green on ${BARE}`, '#cfd0cb', '#2a5244', { 1961: '1959' }),
    first(1960, `dark blue on ${BARE}`, '#cfd0cb', '#3b4560', { 1961: '1960' }), second(1960, `green on ${BARE}`, '#cfd0cb', '#2a5244', { 1961: '1960', ...TO_SECOND }),
  ], { rim: 3.4, rimWidth: 2, radius: 9, room: 0.36, grammar: nums(999, 1, ['000']) }),
  town('chilliwack-1935', 'Chilliwhack', 'Township of Chilliwhack', 1.43, 'motor truck licence', 'TOWNSHIP OF CHILLIWHACK (so spelled), 19 · number · 35 and MOTOR TRUCK LICENSE; no half-year is named. The photographed plate is the 00 specimen.', [issue(1935, 'black on yellow', '#c9a210', '#201d16')],
    { rim: 6, rimWidth: 3.6, radius: 14, room: 0.44, grammar: nums(999, 1, ['00']) }),
  town('chilliwack-1937', 'Chilliwhack', 'Township of Chilliwhack', 1.69, 'motor truck licence', 'TOWNSHIP OF CHILLIWHACK, the year beside a tall oval number, MOTOR TRUCK LICENSE and 2ND HALF down the right side. The photographed plate is the 00 specimen; the other figures come from the bold engraved dates of other plates.', [second(1937, 'yellow on black', '#171817', '#b3b92a')],
    { rim: 5, rimWidth: 2.2, radius: 12, room: 0.33, grammar: nums(999, 1, ['00']) }),
  town('coquitlam-1962', 'Coquitlam', 'District of Coquitlam', 1.72, 'half-yearly', '1962, DIST.COQUITLAM, a small number and 1ST. HALF. A fifth, drilled hole on the photographed plate is not drawn.', [first(1962, 'white on green', '#5f9a52', '#f0f1e6')],
    { rim: 2.8, rimWidth: 2, radius: 6, grammar: nums(999) }),
  town('delta-1952', 'Delta', 'Corporation of Delta', 1.57, 'year up the side', 'DELTA, a small serif number and the half-year, with the year turned up the left side.', [
    first(1952, 'black on cream', '#e8e3bb', '#1f1f1c'), second(1952, 'cream on red', '#b82c36', '#f0e2d0', TO_SECOND),
  ], { rim: 4.4, rimWidth: 2.2, radius: 9, grammar: nums(999, 1, ['000']) }),
  town('delta-1957', 'Delta', 'Corporation of Delta', 1.57, 'half-yearly', 'DELTA and the year on one line, a large number, and FIRST HALF or SECOND HALF.', [
    first(1957, 'white on red', '#b02a32', '#f2eeea'), second(1957, 'red on white', '#eef0ec', '#b82f36', { 'FIRST HALF': ['SECOND HALF', 14, 85] }),
    first(1958, 'yellow on brown', '#5a2a2c', '#d8d27a', { 1957: '1958' }), second(1958, 'brown on yellow', '#d2c01c', '#6a3f30', { 1957: '1958', 'FIRST HALF': ['SECOND HALF', 14, 85] }),
  ], { rim: 2.6, rimWidth: 1.4, radius: 6, grammar: nums(1999) }),
  town('langley-1956', 'Langley', 'Township of Langley', 1.54, 'year up the side', 'LANGLEY, a heavy number and 1ST HALF, with the year turned up the left side.', [first(1956, 'black on yellow', '#e2bd12', '#23211c')],
    { rim: 3.5, rimWidth: 2, radius: 8, grammar: nums(999) }),
  town('matsqui-1935', 'Matsqui', 'District of Matsqui', 1.47, 'licence', 'MATSQUI LICENSE, 19 · number · year and the half-year in words. The same layout returned in 1950–51.', [
    second(1935, 'black on yellow', '#dbb70c', '#1f211c'), first(1935, 'maroon on grey-green', '#8b8d6c', '#7a2430', { 'SECOND HALF': 'FIRST HALF' }),
    second(1936, 'black on tan', '#e6bd74', '#1f1d17', { 35: '36' }), second(1937, 'cream on dark green', '#1f3a2c', '#e6e2c0', { 35: '37' }),
    first(1950, 'cream on brown', '#74493a', '#e0d6c0', { 35: '50', 'SECOND HALF': 'FIRST HALF' }), second(1950, 'cream on blue', '#2f69a0', '#e6dfbe', { 35: '50' }),
    first(1951, 'black on white', '#e3dfcc', '#2a2823', { 35: '51', 'SECOND HALF': 'FIRST HALF' }), second(1951, 'black on blue', '#14569a', '#0f1216', { 35: '51' }),
  ], { rim: 5.6, rimWidth: 2.8, radius: 13, room: 0.45, grammar: nums(999, 1, ['00']) }),
  town('matsqui-1961', 'Matsqui', 'District of Matsqui', 1.85, 'half-yearly', 'The half-year and 1961 on one line, the number and MATSQUI, in light letters.', [
    second(1961, 'cream on red', '#c23a3c', '#eadfba'), first(1961, 'red on white', '#eeecd8', '#a23236', { 2: '1', 'ND.': 'ST.' }),
  ], { rim: 5.4, rimWidth: 2, radius: 12, grammar: nums(999) }),
  town('mission-1937', 'Mission', 'District of Mission', 1.45, 'motor truck licence', 'MISSION in very wide letters, MOTOR TRUCK LICENSE, 19 · number · 37 and the half-year in words. Both photographed plates are 00 specimens.', [
    first(1937, 'black on green', '#5f9150', '#14170f'), second(1937, 'white on black', '#1c1c1a', '#ecebd2', { 'FIRST HALF': 'SECOND HALF' }),
  ], { rim: 5.4, rimWidth: 2.6, radius: 13, room: 0.45, grammar: nums(999, 1, ['00']) }),
  town('mission-1950', 'Mission', 'District of Mission', 1.81, 'vehicle licence, blank', `VEHICLE LICENSE, 19 and 50, FIRST HALF and MISSION, B. C. stamped into ${BARE} and filled with green. The only photographed plate is a blank: no number is drawn, and none is known. The roman letters and the date are traced from it and exist only in those characters.`, [first(1950, `green on ${BARE}`, '#cfc8c0', '#2e6a3c')],
    { rim: null, radius: 17, incised: true, grammar: NO_SERIAL }),
  town('new-westminster-1955', 'New Westminster', 'City of New Westminster', 1.59, 'year up the side', 'NEW in short, very wide letters over WESTMINSTER, the number and 2ND HALF, with the year turned up the left side.', [second(1955, 'cream on blue', '#2f5f84', '#dcd8bc')],
    { rim: 3.9, rimWidth: 2, radius: 9, grammar: nums(999) }),
  town('new-westminster-1957', 'New Westminster', 'City of New Westminster', 1.8, 'half-yearly', 'NEW / WESTMINSTER, 19 · number · year and the half-year.', [
    first(1957, 'brown on white', '#e4e6dc', '#7a4a1c'), second(1962, 'white on black', '#1f211f', '#d3d2bb', { 57: '62', '1ST. HALF': '2ND. HALF' }),
  ], { rim: 1.7, rimWidth: 1.8, radius: 6, room: 0.5, grammar: nums(999) }),
  town('north-vancouver-1962', 'North Vancouver', 'City of North Vancouver', 1.68, 'city, half-yearly', 'CITY NORTH / VANCOUVER, 19 · number · 62 and 1ST. HALF.', [first(1962, 'green on cream', '#e8c88e', '#3f8a35')],
    { rim: 3.5, rimWidth: 2.1, radius: 8, room: 0.5, grammar: nums(999) }),
  town('north-vancouver-district-1960', 'North Vancouver District', 'District of North Vancouver', 1.73, 'half-yearly', 'DIST. NORTH / VANCOUVER, 19 · number · year and 1ST. HALF. The paint of the 1960 plate (No. 1818) is mostly gone; its ground may not have been bare when new.', [
    first(1961, 'cream on brown', '#5a3322', '#cfc8ae'), first(1960, 'red, ground worn to the metal', '#b9b2a8', '#b5494a', { 61: '60' }),
  ], { rim: 4, rimWidth: 2, radius: 8, room: 0.5, grammar: nums(1999) }),
  town('north-vancouver-taxicab', 'North Vancouver', 'City of North Vancouver', 2.37, 'taxicab', 'TAXICAB over the number and CITY NORTH VAN, with the space behind the left rule left empty. Nothing on the plate or the page gives a year.', [{ id: 'red', label: 'Cream on red', bg: '#b8212c', ink: '#ece0c4' }],
    { rim: 3.2, rimWidth: 1.8, radius: 9, grammar: nums(999) }),
  town('port-coquitlam-1960', 'Port Coquitlam', 'City of Port Coquitlam', 2.46, 'half-yearly', 'The year stacked behind a rule, CITY OF, the half-year in words either side of the number, and PORT COQUITLAM.', [
    second(1961, 'green on copper', '#c08a5a', '#2c5a38'), first(1960, 'gold on black', '#262521', '#e0b552', { 1961: '1960', SECOND: 'FIRST' }), first(1962, 'red on turquoise', '#6fdcc4', '#a83a34', { 1961: '1962', SECOND: 'FIRST' }),
  ], { rim: 3.5, rimWidth: 1.7, radius: 9, room: 0.28, grammar: nums(999) }),
  town('powell-river-1958', 'Powell River', 'District of Powell River', 2.49, 'expiry date', `VEHICLE, POWELL · number · RIVER and a whole expiry date rather than a half-year, painted on ${BARE}. The photographs are small; the 1960 plate is a blank.`, [
    issue(1958, `black on ${BARE}, expires July 15`, '#b4b5b9', '#1a1a1d'), issue(1960, `yellow on ${BARE}, expires January 15`, '#cfcac0', '#d9c31e', { JULY: 'JAN.', 1958: '1960' }),
  ], { rim: 2.4, rimWidth: 1.5, radius: 5, room: 0.34, grammar: nums(999) }),
  town('richmond-peddler', 'Richmond', 'Township of Richmond', 1.88, 'peddler, blank', `RICHMOND and PEDDLER between two rules inside a frame that stops short of the slots, black on ${BARE}. The only photographed plate is a blank with no number or year.`, [{ id: 'bare', label: `Black on ${BARE}`, bg: '#b5b3ac', ink: '#1a1a1a' }],
    { rim: null, radius: 12, shapes: [band(96, 0.12, 0.85)], grammar: NO_SERIAL }),
  town('richmond-taxi-cab', 'Richmond', 'Township of Richmond', 1.84, 'taxi cab', `RICHMOND, the number and TAXI CAB between two rules inside a frame that stops short of the slots, black on ${BARE} that looks like aluminium. Nothing on the plate or the page gives a year.`, [{ id: 'bare', label: `Black on ${BARE}`, bg: '#d3d6d0', ink: '#1d1d1d' }],
    { rim: null, radius: 12, shapes: [band(98, 0.155, 0.86)], room: 0.64, grammar: nums(999) }),
  town('surrey-1955', 'Surrey', 'District of Surrey', 1.75, 'half-yearly', 'The year across the top, SURREY, a small number and the half-year.', [
    first(1956, 'black on yellow', '#e0ba10', '#26251e'), second(1955, 'navy on cream', '#ebe2c2', '#24385a', { 1956: '1955', '1ST. HALF': '2ND. HALF' }), first(1957, 'green on cream', '#efe2b8', '#2c5a36', { 1956: '1957' }),
    second(1959, 'yellow on black', '#222220', '#d3b63c', { 1956: '1959', '1ST. HALF': '2ND. HALF' }), second(1962, 'black on tan', '#e6c068', '#1d1914', { 1956: '1962', '1ST. HALF': '2ND. HALF' }),
  ], { rim: 2.6, rimWidth: 1.7, radius: 7, grammar: nums(999) }),
  { ...town('tahsis', 'Tahsis Company', 'Tahsis Company', 1.67, 'large number', '', [{ id: 'red', label: 'Red on white', bg: '#f0f2ea', ink: '#cc2438' }],
      { rim: 3.6, rimWidth: 2, radius: 8, grammar: nums(999) }), id: 'tahsis-undated',
    description: `Issued by the Tahsis Company, a private logging company (neither a municipality nor the province), for vehicles on its road: TAHSIS, a large number and B.C. with no year. The page shows it among the 1960s plates without dating it. A green-on-cream plate of the same wording (No. 59) has a smaller number and is not drawn. ${EST(CW, 108)}` },
  town('trail-peddler-1950', 'Trail', 'City of Trail', 1.8, 'peddler', 'PEDDLER, 19 · number · year and TRAIL-B.C. Two colourings are photographed for every year; what told them apart is not recorded. The 1950 plates are blanks. The 1951 pair, blue and green, are also blanks whose lettering was never painted, and are not listed.', [
    { ...issue(1953, 'cream on teal', '#12667a', '#e2e4cc'), id: '1953-teal' }, { ...issue(1953, 'black on cream', '#ebe8cf', '#24272a'), id: '1953-cream' },
    { ...issue(1950, 'red on white', '#e6ebe8', '#c02b34', { 53: '50' }), id: '1950-red' }, { ...issue(1950, 'black on white', '#e6ebe8', '#1a1d20', { 53: '50' }), id: '1950-black' },
    { ...issue(1952, 'white on black', '#1a1c1f', '#e2e5de', { 53: '52' }), id: '1952-black' }, { ...issue(1952, 'black on red', '#ae1d2a', '#1f1719', { 53: '52' }), id: '1952-red' },
    { ...issue(1954, 'black on orange', '#cc4512', '#241a16', { 53: '54' }), id: '1954-orange' }, { ...issue(1954, 'red on black', '#141416', '#a8343a', { 53: '54' }), id: '1954-black' },
  ], { rim: 5.3, rimWidth: 2.2, radius: 12, room: 0.5, grammar: nums(999, 1, ['00']) }),
  town('victoria-1971', 'Victoria', 'City of Victoria', 1.91, 'cab', `CAB, the number and VICTORIA B.C. with 1971 stacked between rules on both sides, green on ${BARE}. A lightly punched control number either side of the figures is not drawn.`, [issue(1971, `green on ${BARE}`, '#b9bab4', '#1f4a36')],
    { rim: null, radius: 14, shapes: [band(94, 0.145, 0.855)], room: 0.6, grammar: nums(999) }),
  town('west-vancouver-taxicab-1972', 'West Vancouver', 'District of West Vancouver', 2.35, 'taxicab', 'The year stacked behind a rule, TAXICAB, the number and WEST VANCOUVER.', [issue(1972, 'white on black', '#2a2e34', '#eef0ec')],
    { rim: 3.6, rimWidth: 1.8, radius: 9, grammar: nums(999) }),

  // City of Vancouver
  van('disc-1924', 'Vehicle License disc · 1924', 1924, 1, `A round disc of ${BARE} that looks like aluminium, without a rim: VEHICLE arched over LICENSE, the engraved number, and VANCOUVER = 1924 arched along the bottom edge.`,
    { w: 110, shell: 'oval', rim: null, incised: true, bg: '#b5b5b0', ink: '#1c1c1c',
      arc: [['VEHICLE', 0.5, 0.5, 0.32, 0.13, 'top', 'condensed', 93], ['VANCOUVER', 0.5, 0.5, 0.43, 0.1, 'bottom', 'condensed', 97, 28.4], ['1924', 0.5, 0.5, 0.43, 0.1, 'bottom', 'condensed', 39, -56.9]],
      shapes: [0.365, 0.402].map((r): KitShape => ({ kind: 'line', x1: 110 * (0.5 + r * 0.48 - 0.023), y1: 110 * (0.5 + r * 0.877 + 0.0125), x2: 110 * (0.5 + r * 0.48 + 0.023), y2: 110 * (0.5 + r * 0.877 - 0.0125), strokeWidth: 1.2 })),
      grammar: nums(9999) }),
  van('vehicle-1940', 'Vehicle License · 1940', 1940, 1.07, `A nearly square plate of ${BARE}: VANCOUVER in narrow serif capitals, VEHICLE LICENSE, 1940 stacked beside the engraved number, and an empty panel below a pressed ridge. The headings are stamped into the metal; the drawing shows them in the dark of their filling.`,
    { w: 130, rim: null, radius: 7, incised: true, bg: '#c3c6ca', ink: '#4a4a48', room: 0.56,
      shapes: [[0.052, 0.71], [0.768, 0.935]].map(([top, bottom]): KitShape => ({ kind: 'rect', x: 130 * 0.035, y: 121 * top, width: 130 * 0.93, height: 121 * (bottom - top), rx: 4, stroke: '#aeb2b7', strokeWidth: 2.2 })),
      grammar: nums(9999) }),
  van('vehicle-1944', 'Vehicle License · 1944–45', 1945, 1.68, 'The year turned up the left side, VEHICLE LICENSE, the number and VANCOUVER, with both slots at the bottom. Both photographed plates are worn, so the colours are approximate.',
    { period: [1944, 1945], rim: 2.6, rimWidth: 1.7, radius: 9, bg: '#7a2a28', ink: '#d8c39a', issues: [issue(1945, 'cream on dark red', '#7a2a28', '#d8c39a'), issue(1944, 'black on red', '#8e3226', '#1c1a18', { 1945: '1944' })],
      grammar: nums(9999) }),
  van('motor-cycle-1951', 'Motor Cycle · 1951', 1951, 2.42, 'White on black: MOTOR CYCLE, the number and VANCOUVER, with the year stacked behind a rule at the right. The photographed plate is the 00 specimen.',
    { rim: 3.4, rimWidth: 1.9, radius: 9, bg: '#141717', ink: '#f0f2f0', grammar: nums(999, 1, ['00']) }),
  van('trailer-1953', 'Trailer · 1953', 1953, 2.37, 'Cream on dark blue: the year stacked behind a rule at the left, TRAILER, the number and VANCOUVER. The photographed plate is the 00 specimen.',
    { rim: 3.2, rimWidth: 2, radius: 9, bg: '#24506a', ink: '#d3cba0', grammar: nums(999, 1, ['00']) }),
  van('u-drive-truck-1960', 'U-Drive Truck · 1960', 1960, 2.38, 'Black on yellow, for rental trucks: the year stacked behind a rule at the left, U-DRIVE TRUCK, the number and VANCOUVER.',
    { rim: 3.4, rimWidth: 1.6, radius: 9, bg: '#dfcf58', ink: '#2a2a24', grammar: nums(999) }),
];

export const MORE_BICYCLES: Spec[] = [
  cycle('cranbrook-1953', 'Cranbrook', '1953–55 · year at the side', { period: [1953, 1955], era: 'bicycle-later', source: bike('Cranbrook', 'Cranbrook'), w: 130, h: 86, rim: 3.4, rimWidth: 1.9, radius: 9, bg: '#2a6296', ink: '#eaf0ee',
    grammar: nums(1999), issues: [issue(1953, 'white on blue', '#2a6296', '#eaf0ee'), issue(1955, 'black on yellow', '#c9962a', '#2a2016', { 1953: '1955' })],
    description: bikeDesc('City of Cranbrook', 'Tin: BICYCLE, a mounting hole left of the number and CRANBROOK, with the year stacked down the right side instead of along the top (1953 and 1955 photographed).', tbd(130, 86), MFR) }),
  hexagon('oak-bay-hex-1949', 'Oak Bay', '1949–51 hexagon', { period: [1949, 1951], era: 'bicycle-early', source: bike('OakBay', 'Oak Bay'), bg: '#a81a24', ink: '#e6dccb', room: 0.6,
    grammar: nums(999, 1, ['0000']), issues: [issue(1950, 'cream on red', '#a81a24', '#e6dccb'), issue(1951, 'black on orange', '#c8742a', '#241810', { 1950: '1951' })],
    description: bikeDesc('District of Oak Bay', 'The first Oak Bay hexagons: OAK BAY, the whole year on one line between two holes, and the number. The 1949 plate has the same layout but has rusted, so its colours are not listed.', tbd(100, 57), MFR) }),
];
