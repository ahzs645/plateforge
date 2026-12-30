/**
 * Where each passenger base puts its lettering, holes and rim, in millimetres measured on rectified BCpl8s
 * photographs. The passenger scene builders draw from these, and so do the classes stamped on the same bases
 * (annual dealer plates), so a base is measured once.
 */
import { yearDie } from './year-figures';
import type { BcLaterRecipe } from '../../regions/canada/bc-later';
import { between, type HoleSpec, type StampedLine } from './passenger-parts';

export interface PassengerLayout {
  serial: { x: number; baseline: number; cap: number; width: number };
  lines: StampedLine[];
  holes: HoleSpec[];
  rim: { inset: number; width: number; rx: number };
}

const province = (left: number, right: number, baseline: number, cap: number) => between('BRITISH COLUMBIA', left, right, baseline, cap, 'province');
/** The usual four slots: `half` mm either side of the middle, on two rows. */
export const fourSlots = (w: number, half: number, rows: readonly number[], width: number, height = 7): HoleSpec[] =>
  [w / 2 - half, w / 2 + half].flatMap((cx) => rows.map((cy) => ({ cx, cy, width, height, rx: Math.min(width, height) / 2 })));
const rounds = (xs: readonly number[], ys: readonly number[], r: number): HoleSpec[] => xs.flatMap((cx) => ys.map((cy) => ({ cx, cy, r })));

// 1940–54 plates carry the raised rim right at the edge; from 1955 it is set in a little.
const EDGE_RIM = { inset: 2.8, width: 3.2, rx: 7 }, INSET_RIM = { inset: 5, width: 2.8, rx: 7 };

/** 1940–51 bases: slot centres sit 82 mm either side of the middle on both widths, 12.6 mm in from the edges. */
export const STACKED_SLOTS = { half: 82, inset: 12.6 };
/**
 * Year stacked at the right. Measured from 1940 99·830, 1949 71·064 / 121·464 and 1950 230·229: a 71 mm serial
 * spanning about 13 mm to w − 29 mm; 31 mm year digits stacked 16.5 mm from the right edge, level with the serial's
 * top and baseline; and a 21 mm legend with ordinary letter spacing whose word gap widens to fill the plate.
 */
export function stackedYearLayout(w: number, h: number, yy: readonly [string, string], long = false): PassengerLayout {
  const year = (digit: string, baseline: number, role: string): StampedLine => ({ text: digit, x: w - 16.5, baseline, cap: 31, width: 17, role, die: 'bc-year-1940' });
  return { serial: { x: (w - 16) / 2, baseline: 89.2, cap: 71, width: w - 42 }, rim: EDGE_RIM,
    lines: [long ? province(23, w - 23, 119.5, 21) : province(17.5, w - 15.5, 119.5, 21), year(yy[0], 48.5, 'base-year-tens'), year(yy[1], 87.7, 'base-year-ones')],
    holes: fourSlots(w, STACKED_SLOTS.half, [STACKED_SLOTS.inset, h - STACKED_SLOTS.inset], 25) };
}

/** Tab holes, digits and emblem centre about 41.5 mm across, left of the tab's middle: only the right side has a rim
 *  (measured from BCpl8s 1953/54 tab photos). */
export const TOTEM_TAB = { width: 90, height: 140, cx: 41.6, holeYs: [14.5, 126] };
/** 1952 aluminum base. Measured from 42-289: 75 mm serial over 15–260 mm, 19.5 mm legend beneath it, 34 mm 52 paired at
 *  275–330 mm with the leaf's tip rising between the digits. A hole on the left and a pair on the right, for different
 *  bumper spacings, and two more ready for the next years' tabs. */
export const TOTEM_1952: PassengerLayout & { emblem: { x: number; y: number; width: number; height: number } } = {
  serial: { x: 137, baseline: 95.5, cap: 75, width: 246 }, rim: EDGE_RIM,
  lines: [province(15, 259, 123.3, 19.5), { text: '52', x: 350 - 47.4, baseline: 55, cap: 34, width: 55, role: 'base-year', spread: true, die: 'bc-year-1952' }],
  emblem: { x: 350 - 85.2, y: 50.2, width: 69.4, height: 67.6 },
  holes: [...rounds([96, 245, 258], [12.4, 140 - 11.3], 3.2), ...rounds([350 - TOTEM_TAB.width + TOTEM_TAB.cx], TOTEM_TAB.holeYs, 3)],
};

/** 1958 centenary, measured from No. 1858. The province line keeps the 1936–54 letters; the centenary line has the new ones. */
export const CENTENARY_1958: PassengerLayout = {
  serial: { x: 150.5, baseline: 117, cap: 76, width: 268 }, rim: INSET_RIM,
  lines: [between('BRITISH COLUMBIA', 35.7, 273, 35, 18.5, 'province', 'bc-legend-1940'), between('1858', 11.7, 52, 137.5, 15, 'centenary-from'),
    between('CENTENARY', 80.7, 231.7, 139.5, 17.5, 'centenary'), between('1958', 253, 293, 137.5, 15, 'centenary-to')],
  holes: fourSlots(300, 87.5, [11, 150 - 11.5], 24.5),
};

/** 1955–63, measured from 1955 222·222, 1959 426·335, 1961 444·444 and 1963 No. 425: 75 mm figures standing above a
 *  legend that stops well short of the year at lower right. Slots moved 8 mm outward in 1958. */
export function standardLayout(year: number, dateDie?: string): PassengerLayout {
  return { serial: { x: 150, baseline: 99, cap: 75, width: 270 }, rim: INSET_RIM,
    lines: [province(15, 230, 127.7, 19), { text: String(year).slice(2), x: 268, baseline: 130, cap: 22, width: 35, role: 'base-year', die: dateDie ?? yearDie(String(year).slice(2), 'bc-legend-1955', year) }],
    holes: [...fourSlots(300, year >= 1958 ? 87.5 : 79.5, [15.3, 150 - 15.7], 24.5),
      // 1955–57 bases were also ready for a renewal tab at lower right that was never issued.
      ...(year <= 1957 ? [{ cx: 237.7, cy: 119.3, r: 1.9 }, { cx: 289.7, cy: 119.6, width: 3.5, height: 12, rx: 1.75 }] : [])] };
}

/** The 1964–85 bases: serial, legends, slots and decal box. */
export interface LaterLayout {
  /** Baseline and cap height of the serial. */
  serial: [baseline: number, cap: number];
  lines: StampedLine[];
  /** Distance of the slots from the middle, their two rows and their width. */
  slots: [half: number, rows: [number, number], width: number];
  /** Pressed frame for the renewal decal, open into the plate's rim. */
  box?: { x: number; y: number; width: number; height: number };
}
const split = (british: [number, number], columbia: [number, number], baseline: number, cap: number): StampedLine[] =>
  [between('BRITISH', ...british, baseline, cap, 'province-left'), between('COLUMBIA', ...columbia, baseline, cap, 'province-right')];
export function laterLayout(r: Pick<BcLaterRecipe, 'id' | 'layout' | 'width' | 'height' | 'baseYear' | 'datePosition'>, longDie: boolean): LaterLayout {
  const { height: h } = r, rim = h - 4;
  if (r.layout === 'annual-beautiful') {
    // 1964 555·555, 1965 624·997, 1966 444·444, 1967 719·002, 1968 33·333, 1969 9·999.
    const yy = String(r.baseYear).slice(2), beautiful = between('BEAUTIFUL', 96.5, 206.5, 27, 14, 'slogan');
    const slots: LaterLayout['slots'] = [85, [15, 134], 34];
    const figures = yearDie(yy, 'bc-legend-1964', r.baseYear);
    const year = (text: string, x: number, role: string, die = 'bc-legend-1964'): StampedLine => ({ text, x, baseline: 26.5, cap: 15.2, width: 34, role, die });
    if (r.datePosition === 'bottom-right') return { serial: [109, 75], slots, lines: [beautiful,
      // 1964's short legend die, two words; the long 1955–63 die re-appears at random, as it was set in those years.
      ...(longDie ? [between('BRITISH COLUMBIA', 15, 240, 128.5, 19, 'province', 'bc-legend-1955')] : split([53, 128], [144, 250], 128, 13.5)),
      between(yy, 256, 288, 133, 18.7, 'base-year', figures)] };
    return { serial: [108.7, 75], slots, lines: [beautiful, ...split([43, 120], [156, 260], 130, 14.5),
      year(yy, 271, 'base-year', figures), ...(r.datePosition === 'split-top' ? [year('19', 28, 'base-century')] : [])] };
  }
  if (r.layout === 'bottom-small-decal') return { serial: [113, 77.5], slots: [85, [13.7, 140], 34],
    lines: [between('BEAUTIFUL', 96.5, 206.5, 27, 14, 'slogan'), ...split([42.6, 117.4], [185.6, 289.6], 134, 13.8)],
    box: { x: 128.5, y: 120, width: 46.5, height: rim - 120 } };
  if (r.layout === 'top-right-decal') {
    const acme = r.id === '1978-acme';
    return { serial: acme ? [109, 71.5] : [111.8, 75.5], slots: [85, [16, 136], 20], box: { x: 251, y: 4, width: r.width - 255, height: 25 },
      lines: acme ? [between('BEAUTIFUL', 87, 222, 31, 14, 'slogan'), between('BRITISH COLUMBIA', 53, 250, 129, 14, 'province')]
        : [between('BEAUTIFUL', 83, 219, 30, 14.5, 'slogan'), between('BRITISH COLUMBIA', 42, 261, 131, 13.3, 'province')] };
  }
  // The 1979 base: ACME figures first, then Hi-Signs' smaller ones from 1982.
  return { serial: r.id === '1982-third' || r.id === '1985-fourth' ? [96.7, 65.5] : [101, 70.5], slots: [85.2, [15.3, 132.5], 20],
    lines: [between('BEAUTIFUL', 83, 218, 24.5, 14, 'slogan'), ...split([12, 76], [200, 287], 124, 13.5)],
    box: { x: 80, y: 105.5, width: 113.5, height: rim - 105.5 } };
}
