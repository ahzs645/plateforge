/**
 * The D (and the X of 1933) on annual Dealer plates. The makers struck it from its own die: usually about half as
 * wide again as the figures, square on the left with two rounded corners on the right. The figures are the
 * passenger ones of the same year, so a dealer die is the passenger profile with this letter added.
 * Proportions are measured on rectified BCpl8s photographs, in cap-height units; every shape is plain enough to
 * draw from those numbers and none is traced.
 */
import type { DieProfile } from './engine';
import { dieProfile, registerDieProfile } from './profiles';
import type { SkeletonGlyph } from './skeleton';

interface DShape {
  /** Width, the stem's and the bars' thickness, and the radii of the outer and inner right-hand corners. */
  width: number; stem: number; bar: number; outer: number; inner: number;
}
/** Filled D. `slant` undoes the slant a die gives its figures: the D stood upright beside them. */
function blockD({ width: w, stem, bar, outer: R, inner: r }: DShape, slant = 0): SkeletonGlyph {
  const lean = Math.tan((slant * Math.PI) / 180);
  const at = (x: number, y: number) => `${Math.round((x + (y - 50) * lean) * 100) / 100} ${y}`;
  const [x0, x1, y0, y1] = [stem, w - stem, bar, 100 - bar];
  return { advance: w, fill: true, paths: [
    `M${at(0, 0)} L${at(w - R, 0)} Q${at(w, 0)} ${at(w, R)} L${at(w, 100 - R)} Q${at(w, 100)} ${at(w - R, 100)} L${at(0, 100)} Z `
    + `M${at(x0, y0)} L${at(x0, y1)} L${at(x1 - r, y1)} Q${at(x1, y1)} ${at(x1, y1 - r)} L${at(x1, y0 + r)} Q${at(x1, y0)} ${at(x1 - r, y0)} Z`] };
}

/** One D per set of dies, read from the plates named. */
const D = {
  porcelain: { width: 47, stem: 12.5, bar: 12.5, outer: 9, inner: 1 }, // 1914 D749, D600
  tin: { width: 36, stem: 15.5, bar: 14, outer: 8, inner: 1 }, // 1915 D328
  steelWide: { width: 60, stem: 12.5, bar: 14.5, outer: 9, inner: 3 }, // 1918 D-624, 1920 D-433, 1923 D-520
  steelNarrow: { width: 41, stem: 11.5, bar: 13, outer: 8, inner: 3 }, // 1920 D1884, 1922 D2253
  annual: { width: 74, stem: 17.5, bar: 17.5, outer: 24, inner: 9 }, // 1925 D576, 1927 D1102, 1931 D852
  thompson: { width: 47, stem: 13.5, bar: 14.5, outer: 16, inner: 6 }, // 1930 D1049
  dx: { width: 47, stem: 14, bar: 15, outer: 22, inner: 10 }, // 1933 DX-349
  rounded: { width: 78, stem: 17, bar: 17, outer: 36, inner: 22 }, // 1938 D-108, 1940 D-879, 1952 D-851
  box: { width: 73, stem: 16, bar: 15, outer: 13, inner: 2 }, // 1955 D-656, 1960 D1-176, 1966 D1-086
  boxNarrow: { width: 48, stem: 13, bar: 14, outer: 12, inner: 3 }, // 1963 D209, 1965 D2-496
} satisfies Record<string, DShape>;
export type DealerD = keyof typeof D;

/** The 1933 special issue's X: two crossing bars with flat ends. */
const X_1933: SkeletonGlyph = { advance: 45, fill: true, paths: ['M0 0 L17 0 L22.5 29 L28 0 L45 0 L32 50 L45 100 L28 100 L22.5 71 L17 100 L0 100 L13 50 Z'] };

/** The short, thick dash of 1918–23. */
const DASH_1918: SkeletonGlyph = { advance: 17, fill: true, paths: ['M0 46 L17 46 L17 57 L0 57 Z'] };
/** The square raised dot of 1946–54. */
const DOT_1946: SkeletonGlyph = { advance: 16, fill: true, paths: ['M1.5 41 H14.5 Q16 41 16 42.5 V54.5 Q16 56 14.5 56 H1.5 Q0 56 0 54.5 V42.5 Q0 41 1.5 41 Z'] };

/**
 * The passenger die `base` with the dealer D. The profile keeps the passenger id, so the figures still use the
 * reviewed passenger lettering of the year. `separatorCell` is the room a mark or an empty place takes.
 */
export function dealerDie(base: string, d: DealerD, separatorCell?: number): DieProfile {
  const profile = dieProfile(base);
  const own = { D: blockD(D[d], profile.slant), ...(d === 'dx' ? { X: X_1933 } : {}), ...(d === 'steelWide' ? { '-': DASH_1918 } : {}),
    ...(d === 'rounded' ? { '·': DOT_1946 } : {}) };
  return { ...profile, ...(separatorCell ? { separatorCell } : {}), ownChars: [...new Set([...(profile.ownChars ?? ''), ...Object.keys(own)])].join(''), overrides: { ...profile.overrides, ...own } };
}

/** Alternatives to a year's usual D have their own ids, so the editor can offer both. */
const named = (id: string, label: string, base: string, d: DealerD, separatorCell?: number): DieProfile =>
  ({ ...dealerDie(base, d, separatorCell), id, label });
registerDieProfile(
  named('bc-dealer-1918-wide', '1918–23 dies · wide D (up to 999)', 'bc-block-1918', 'steelWide', 27),
  named('bc-dealer-1918-narrow', '1918–23 dies · narrow D (four figures)', 'bc-block-1918', 'steelNarrow'),
  named('bc-dealer-1955-little', 'Oakalla block dies · little D (seen in 1963 and 1965)', 'bc-oakalla-1955', 'boxNarrow'),
);
