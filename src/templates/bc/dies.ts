/**
 * Which die profiles a B.C. preset uses for its serial and its small legends,
 * and how its serial separator looks. Chosen from the period, base and maker
 * documented on BCpl8s; see src/templates/dies/profiles.ts for the evidence.
 */
import { buildDieText, dieRunWidth, dieSupports } from '../dies/engine';
import { dieProfile } from '../dies/profiles';
import type { SvgNode } from '../svg-scene';

/** Room per character and per separator, cap-height units, where only the passenger plates of a maker are block-set. */
export interface DieBlocks { cell: number; separatorCell: number }
export interface BcDieSet { serial: string; legend: string; separator: '·' | '-'; blocks?: DieBlocks }

export function bcDieSet(design: Record<string, unknown>): BcDieSet {
  const year = Number(design.year);
  const base = typeof design.baseId === 'string' ? design.baseId : '';
  if (base === '1978-acme') return { serial: 'bc-acme-1978', legend: 'bc-legend-acme', separator: '-', blocks: { cell: 56, separatorCell: 39 } };
  if (base === '1979-first' || base === '1979-second') return { serial: 'bc-acme-1979', legend: 'bc-legend-acme', separator: '-', blocks: { cell: 57, separatorCell: 33 } };
  if (base === '1982-third' || base === '1985-fourth') return { serial: 'bc-hisigns-1982', legend: 'bc-legend-hisigns', separator: '-', blocks: { cell: 64, separatorCell: 44 } };
  if (year >= 1973) return { serial: 'bc-oakalla-1973', legend: 'bc-legend-1973', separator: '·' };
  if (year >= 1970) return { serial: 'bc-oakalla-1970', legend: 'bc-legend-1964', separator: '·' };
  if (year >= 1964) return { serial: 'bc-oakalla-1955', legend: 'bc-legend-1964', separator: '·' };
  if (year >= 1955) return { serial: 'bc-oakalla-1955', legend: 'bc-legend-1955', separator: '·' };
  // 1940–51 bases carry a raised round dot (99·830, 121·464, 230·229); the 1952 base a short, thick dash (42-289).
  if (year >= 1952) return { serial: 'bc-early-1940', legend: 'bc-legend-1940', separator: '-' };
  return { serial: 'bc-early-1940', legend: 'bc-legend-1940', separator: '·' };
}

/**
 * Die replacement for the live-text labels. `size` is the proxy font size;
 * the die's cap height is 0.7 of it. Spread legends keep their glyphs and add
 * letter spacing to reach the slot width instead of stretching.
 */
export function dieLabel(profileId: string, value: string, x: number, baseline: number, size: number, maxWidth: number,
  ink: string, role: string, spread = false, blocks?: DieBlocks): SvgNode | null {
  // A spread legend has its own even gaps, not the serial blocks of a die it borrows.
  const profile = spread ? { ...dieProfile(profileId), cell: undefined } : { ...dieProfile(profileId), ...blocks };
  if (!value || !dieSupports(profile, value)) return null;
  const cap = size * 0.7;
  const natural = (dieRunWidth(profile, value) * cap) / 100;
  const gaps = [...value].length - 1;
  const letterSpacing = spread && gaps > 0 && natural < maxWidth ? ((maxWidth - natural) / gaps) * (100 / cap) : 0;
  return buildDieText({ text: value, profile, x, baseline, capHeight: cap, maxWidth, anchor: 'middle', ink, role, letterSpacing }).node;
}
