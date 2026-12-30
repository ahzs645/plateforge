import type { DieProfile } from './engine';
import type { SkeletonGlyph } from './skeleton';

/** Control numbers printed one decal at a time, apart from the rest of the artwork. */
const r = (v: number) => Math.round(v * 100) / 100;

/** Numbering-machine figures: one stroke weight throughout, round ends, every figure on the same block. */
function numbering(stroke: number, foot: boolean, W = 52, advance = 62): Record<string, SkeletonGlyph> {
  const t = stroke / 2, b = 100 - t, L = t, R = W - t, c = W / 2, x = (R - L) / 2;
  const glyph = (...paths: string[]): SkeletonGlyph => ({ advance, paths, stroke, cap: 'round' });
  const six = (px: (v: number) => number, py: (v: number) => number): string => {
    const at = (a: number, d: number) => `${r(px(a))} ${r(py(d))}`;
    return `M${at(R - 5, t)} C${at(c - 4, 20)} ${at(L, 44)} ${at(L, 68)} C${at(L, 84)} ${at(c - x * .6, b)} ${at(c, b)} C${at(c + x * .6, b)} ${at(R, 86)} ${at(R, 69)} C${at(R, 52)} ${at(c + x * .55, 42)} ${at(c, 42)} C${at(c - x * .6, 42)} ${at(L, 52)} ${at(L, 68)}`;
  };
  return {
    '0': glyph(`M${L} 32 C${L} ${r(t + 9)} ${r(c - x * .55)} ${t} ${c} ${t} C${r(c + x * .55)} ${t} ${R} ${r(t + 9)} ${R} 32 V68 C${R} ${r(b - 9)} ${r(c + x * .55)} ${b} ${c} ${b} C${r(c - x * .55)} ${b} ${L} ${r(b - 9)} ${L} 68 Z`),
    '1': glyph(`M${r(c - 13)} ${r(t + 14)} L${r(c + 1)} ${t} V${b}`, ...(foot ? [`M${r(c - 14)} ${b} H${r(c + 15)}`] : [])),
    '2': glyph(`M${L} 28 C${L} 12 ${r(c - x * .55)} ${t} ${c} ${t} C${r(c + x * .6)} ${t} ${R} 13 ${R} 28 C${R} 48 ${r(L + 3)} 66 ${L} ${b} H${R}`),
    '3': glyph(`M${L} 24 C${r(L + 2)} 11 ${r(c - x * .5)} ${t} ${c} ${t} C${r(c + x * .6)} ${t} ${r(R - 1)} 13 ${r(R - 1)} 26 C${r(R - 1)} 39 ${r(c + 9)} 47 ${r(c - 4)} 47 C${r(c + 12)} 47 ${R} 57 ${R} 71 C${R} 87 ${r(c + x * .55)} ${b} ${c} ${b} C${r(c - x * .55)} ${b} ${r(L + 1)} 88 ${L} 75`),
    '4': glyph(`M${r(R - 10)} ${b} V${t} L${L} 71 H${R}`),
    '5': glyph(`M${r(R - 2)} ${t} H${r(L + 4)} L${r(L + 1)} 47 C${r(L + 6)} 40 ${r(c - 4)} 37 ${r(c + 1)} 37 C${r(c + x * .65)} 37 ${R} 49 ${R} 66 C${R} 84 ${r(c + x * .55)} ${b} ${c} ${b} C${r(c - x * .55)} ${b} ${r(L + 1)} 89 ${L} 78`),
    '6': glyph(six(v => v, v => v)),
    '7': glyph(`M${L} ${t} H${R} C${r(R - 9)} 32 ${r(c - 5)} 64 ${r(c - 7)} ${b}`),
    '8': glyph(`M${c} 47 C${r(c - x * .6)} 47 ${r(L + 2)} 38 ${r(L + 2)} 26 C${r(L + 2)} 13 ${r(c - x * .55)} ${t} ${c} ${t} C${r(c + x * .55)} ${t} ${r(R - 2)} 13 ${r(R - 2)} 26 C${r(R - 2)} 38 ${r(c + x * .6)} 47 ${c} 47 C${r(c + x * .65)} 47 ${R} 58 ${R} 71 C${R} 86 ${r(c + x * .55)} ${b} ${c} ${b} C${r(c - x * .55)} ${b} ${L} 86 ${L} 71 C${L} 58 ${r(c - x * .65)} 47 ${c} 47 Z`),
    '9': glyph(six(v => W - v, v => 100 - v)),
  };
}

/** Five-by-seven needle figures, as the 1983–1988 numbering printers struck them. */
const NEEDLES: Record<string, string> = {
  '0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110',
  '2': '01110 10001 00001 00110 01000 10000 11111', '3': '01110 10001 00001 00110 00001 10001 01110',
  '4': '00010 00110 01010 10010 11111 00010 00010', '5': '11111 10000 11110 00001 00001 10001 01110',
  '6': '00010 00100 01000 11110 10001 10001 01110', '7': '11111 00001 00010 00010 00100 00100 00100',
  '8': '01110 10001 10001 01110 10001 10001 01110', '9': '01110 10001 10001 01111 00010 00100 01000',
};
const OPEN_ZERO = '01110 10001 10001 10001 10001 10001 01110';
function needles(zero: string): Record<string, SkeletonGlyph> {
  const radius = 9, down = (100 - 2 * radius) / 6, across = 10.5;
  return Object.fromEntries(Object.entries({ ...NEEDLES, '0': zero }).map(([char, rows]) => [char, {
    advance: across * 4 + 2 * radius + 4, fill: true,
    paths: rows.split(' ').flatMap((row, y) => [...row].flatMap((dot, x) => dot === '1'
      ? [`M${r(x * across)} ${r(radius + y * down)} a${radius} ${radius} 0 1 0 ${2 * radius} 0 a${radius} ${radius} 0 1 0 ${-2 * radius} 0 Z`] : [])),
  }]));
}

const base = { allowConstructedFallback: false, allowResearchReplacement: false } as const;
const photo = (name: string, file: string) => ({ title: name, url: `https://www.bcpl8s.ca/images/Decals/Passenger/${file}` });
const numberingNotes = 'Independent centreline figures of one stroke weight with round ends, set on equal blocks. Read from small photographs, so curve detail is approximate; the numbering machine and its maker are unidentified.';
const needleNotes = 'Independent five-by-seven dot pattern. The photographs show straight-backed 6 and 9, a footed 1 and uneven strokes typical of needle printing, but are too small to resolve single dots; the pattern is a conventional one, not a recovered printer font.';

export const DECAL_CONTROL_PRINTING_PROFILES: DieProfile[] = [
  { id: 'bc-decal-print-numbering', label: 'Decal control · numbering machine', ...base,
    params: { width: 52, stroke: 9.5, curve: 'oval', tracking: 0 }, overrides: numbering(9.5, true),
    evidence: { status: 'legend-approximation', specimens: [photo('1978 decal', '1978.jpg'), photo('1980 decal', '1980.jpg'), photo('1999 thick-border decal', '1999-thick.jpg')], notes: numberingNotes } },
  { id: 'bc-decal-print-numbering-heavy', label: 'Decal control · numbering machine, heavier print', ...base,
    params: { width: 52, stroke: 15, curve: 'oval', tracking: 0 }, overrides: numbering(15, false),
    evidence: { status: 'legend-approximation', specimens: [photo('1974 decal', '1974.jpg'), photo('1976 decal', '1976.jpg'), photo('1981 decal', '1981.jpg')], notes: numberingNotes } },
  { id: 'bc-decal-print-needle', label: 'Decal control · needle printer, slashed zero', ...base,
    params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 }, overrides: needles(NEEDLES['0']),
    evidence: { status: 'legend-approximation', specimens: [photo('1987 decal', '1987.jpg'), photo('1988 decal', '1988.jpg')], notes: needleNotes } },
  { id: 'bc-decal-print-needle-open-zero', label: 'Decal control · needle printer, open zero', ...base,
    params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 }, overrides: needles(OPEN_ZERO),
    evidence: { status: 'legend-approximation', specimens: [photo('1986 decal', '1986.jpg')], notes: needleNotes } },
];

/** The class line of the 1980-84 trade stickers needs a hyphen and a dash, which the shared faces do not have.
 * Both are plain bars, of the length and weight measured on the stickers. */
export function withDashes(face: DieProfile, id: string, label: string, thickness: number): DieProfile {
  const bar = (length: number): SkeletonGlyph => ({ advance: length + 12, fill: true, paths: [`M6 ${r(60 - thickness / 2)} h${length} v${thickness} h${-length} Z`] });
  return { ...face, id, label, overrides: { ...face.overrides, '-': bar(40), '—': bar(92) },
    evidence: { status: 'legend-approximation', specimens: [
      { title: 'BCpl8s · Repairer R11·980, 1980 trade sticker', url: 'https://www.bcpl8s.ca/Repairers.html' }],
    notes: 'A printed face from the renewal decals with an added hyphen and dash.' } };
}
