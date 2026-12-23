/**
 * Pieces shared by the two passenger scene builders (1940–63 and 1964–85): a stamped line of lettering,
 * mounting slots, the pressed rim and the hole mask. Layouts are lists of `StampedLine`, in millimetres
 * measured on rectified BCpl8s photographs, so a base is described by numbers rather than by drawing code.
 */
import { node as n, type SvgNode } from '../svg-scene';
import { dieLabel } from './dies';

export const PASSENGER_FAMILY = '"Barlow Condensed", "Arial Narrow", sans-serif';
/** Cap height of the live-text stand-in, as a fraction of its font size. */
const CAP = 0.7;

export interface StampedLine {
  text: string;
  /** Middle of the line, its baseline and cap height, and the width it may fill. */
  x: number; baseline: number; cap: number; width: number;
  role: string;
  /** Space the letters out to fill `width`. */
  spread?: boolean;
  /** Its own die, when it was not struck with the plate's legend set. */
  die?: string;
}

/** Live text fitted into a line; short serials retain a natural width. */
export function liveText(line: StampedLine, ink: string, extra: SvgNode['attrs'] = {}): SvgNode {
  const size = line.cap / CAP;
  const units = [...line.text].reduce((sum, ch) => sum + (ch === ' ' ? 0.24 : /[-·.]/.test(ch) ? 0.2 : ch === '1' ? 0.28 : 0.44), 0);
  return n('text', { x: line.x, y: line.baseline, fill: ink, fontFamily: PASSENGER_FAMILY, fontSize: size, fontWeight: 700, textAnchor: 'middle',
    textLength: line.spread ? line.width : Math.min(line.width, Math.max(size * 0.36, units * size)),
    lengthAdjust: 'spacingAndGlyphs', 'data-role': line.role, ...extra }, line.text);
}

/** Draws lines with the period's dies when source-die lettering is on, else as live text. */
export type Stamper = (line: StampedLine, ink: string, extra?: SvgNode['attrs']) => SvgNode;
export const stamper = (legendDie: string | null): Stamper => (line, ink, extra) =>
  (legendDie && dieLabel(line.die ?? legendDie, line.text, line.x, line.baseline, line.cap / CAP, line.width, ink, line.role, line.spread)) || liveText(line, ink, extra);

/** A line given by its left and right ends. */
export const between = (text: string, left: number, right: number, baseline: number, cap: number, role: string, die?: string): StampedLine =>
  ({ text, x: (left + right) / 2, baseline, cap, width: right - left, role, spread: true, ...(die ? { die } : {}) });

export const slot = (cx: number, cy: number, width: number, height: number): SvgNode =>
  n('rect', { x: cx - width / 2, y: cy - height / 2, width, height, rx: Math.min(width, height) / 2, fill: 'black' });
/** The usual four slots: `half` mm either side of the middle, on two rows. */
export const fourSlots = (w: number, half: number, rows: readonly [number, number], width: number, height = 7): SvgNode[] =>
  [w / 2 - half, w / 2 + half].flatMap((cx) => rows.map((cy) => slot(cx, cy, width, height)));

/** Pressed rim: a painted band whose middle runs `inset` mm inside the edge. */
export const pressedRim = (w: number, h: number, inset: number, width: number, rx: number, ink: string): SvgNode =>
  n('rect', { x: inset, y: inset, width: w - 2 * inset, height: h - 2 * inset, rx, fill: 'none', stroke: ink, strokeWidth: width, 'data-role': 'rim', 'data-relief': 'rim' });

export const holeMask = (id: string, w: number, h: number, holes: readonly SvgNode[]): SvgNode =>
  n('mask', { id: `${id}-holes`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, n('rect', { width: w, height: h, fill: 'white' }), ...holes);
