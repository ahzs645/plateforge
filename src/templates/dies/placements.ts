/**
 * Where each line of lettering really sits. The recipes set a line by its anchor, height and spacing;
 * `placements.json` adds what a letter-by-letter overlay on the plate's photograph then measured
 * (scripts/plate-review/place.py): how far the line, its spread and its height were still off.
 * A line is known by plate and role, so an edited serial keeps the corrected position.
 * `at` is the anchor the recipe had when it was measured. A line set anywhere else (another
 * year's layout, or a recipe changed since) is left as its recipe has it.
 */
import PLACEMENTS from './placements.json';
import { renderingFormat } from './research-dies';

export interface Placement {
  /** Shift of the line, in the units its recipe is written in. */
  x: number; y: number;
  /** Spread of the characters' centres about the middle of the line. The characters keep their own widths. */
  spread: number;
  /** Extra room between words, or between the groups of a serial, in cap-height units. */
  gap: number;
  /** Size of the characters, from the baseline up. */
  height: number;
  /** Width of each character about its own middle, beyond what `height` gives it. */
  wide: number;
  /** Serials only: how much lower the dash or dot sits than the die has it, in cap-height units. */
  mark?: number;
  /** Fixed wording only: each character's own shift, in cap-height units. The letters of one die were set by hand. */
  letters?: readonly number[];
}
type Anchor = readonly [x: number, baseline: number, cap: number];
interface Row extends Partial<Placement> { at: Anchor; /** The wording `letters` was measured on. */ text?: string }
const table = PLACEMENTS as unknown as Readonly<Record<string, Readonly<Record<string, Row>>>>;

let auditing = false;
/** For the review scripts: write each line's recipe anchor into the drawing, as `data-anchor`. */
export const auditAnchors = (on: boolean): void => { auditing = on; };
export const anchorNote = (x: number, baseline: number, cap: number): Record<string, string> => (auditing ? { 'data-anchor': [x, baseline, cap].map((v) => +v.toFixed(2)).join(' ') } : {});

const edited = /serial|^stack|^number/;
export function placementOf(role: string, text: string, at: Anchor): Placement | undefined {
  const format = renderingFormat(), lines = format === null ? undefined : table[format];
  const row = lines?.[`${role}|${text}`] ?? lines?.[role];
  // A serial may start elsewhere when it has other characters, but stands at the same height.
  if (!row || row.at.some((v, i) => Math.abs(v - at[i]) > 0.3 && !(i === 0 && edited.test(role)))) return undefined;
  const { x = 0, y = 0, spread = 1, gap = 0, height = 1, wide = 1, mark, letters } = row;
  return { x, y, spread, gap, height, wide, mark, letters: row.text === text ? letters : undefined };
}

export const isMark = (char: string): boolean => /[\s·.\-‒]/.test(char);

/** Moves the characters of a run apart about its middle, and its groups further still. */
export function spreadRun(chars: readonly string[], advances: readonly number[], offsets: readonly number[], width: number, at: Placement): number[] {
  let group = 0;
  const groups = chars.map((c) => { if (!isMark(c)) return group; group += 1; return group - 0.5; });
  return offsets.map((offset, i) => {
    const centre = offset + advances[i] / 2;
    return width / 2 + (centre - width / 2) * at.spread + (groups[i] - group / 2) * at.gap - advances[i] / 2 + (at.letters?.[i] ?? 0);
  });
}
