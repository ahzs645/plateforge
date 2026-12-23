/**
 * Where each line of lettering really sits. The recipes set a line by its anchor, height and spacing;
 * `placements.json` adds what a letter-by-letter overlay on the plate's photograph then measured
 * (scripts/plate-review/place.py): how far the line, its spread and its height were still off.
 * A line is known by plate and role, so an edited serial keeps the corrected position.
 * The figures are relative to the recipe: after moving a line in a recipe, measure again.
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
  /** Height of the characters, from the baseline up. */
  height: number;
  /** Serials only: how much lower the dash or dot sits than the die has it, in cap-height units. */
  mark?: number;
  /** Fixed wording only: each character's own shift, in cap-height units. The letters of one die were set by hand. */
  letters?: readonly number[];
}
type Row = readonly [x: number, y: number, spread?: number, gap?: number, height?: number, mark?: number | string, letters?: readonly number[]];
const table = PLACEMENTS as unknown as Readonly<Record<string, Readonly<Record<string, Row>>>>;

export function placementOf(role: string, text: string): Placement | undefined {
  const format = renderingFormat(), lines = format === null ? undefined : table[format];
  const row = lines?.[`${role}|${text}`] ?? lines?.[role];
  return row && { x: row[0], y: row[1], spread: row[2] ?? 1, gap: row[3] ?? 0, height: row[4] ?? 1, 
    ...(typeof row[5] === 'number' ? { mark: row[5] } : row[5] === text ? { letters: row[6] } : {}) };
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
