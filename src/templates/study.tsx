/**
 * Portable outline primitives shared by the international studies. Each study
 * supplies its own face, field positions and evidence. Lengths are drawing
 * units unless the study cites a measured or specified dimension.
 */
import type { ReactNode } from 'react';
import type { Parts, PlateTemplate } from '../core/types';
import { IRAN_FONT_PROFILES } from './iran-custom-fonts';
import { IRAQ_FONT_PROFILES } from './iraq-custom-fonts';
import { STUDY_WORDS } from './study-words';
import { STUDY_SERIALS } from './study-serials';

const faces = {
  ...STUDY_SERIALS,
  narrow: IRAQ_FONT_PROFILES['modern-eng'],
  standard: IRAQ_FONT_PROFILES['modern-mtl'],
  arabic: IRAQ_FONT_PROFILES['naskh-candidate'],
  persian: IRAN_FONT_PROFILES['parastoo-candidate'],
  sans: IRAN_FONT_PROFILES['latin-sans-bold-candidate'],
  regular: IRAN_FONT_PROFILES['latin-sans-candidate'],
};
export type StudyFace = keyof typeof faces;
interface RunFont {
  id: string;
  glyphs: Record<string, {
    advance: number; path: string; bounds: { x: number; y: number; width: number; height: number };
    fillRule?: 'evenodd' | 'nonzero';
  }>;
}
export type Box = readonly [number, number, number, number];
const n = (v: number) => Math.round(v * 1e5) / 1e5;
const validInk = (ink?: string) => /^#[0-9a-f]{6}$/i.test(ink ?? '');

export type StudyWord = keyof typeof STUDY_WORDS;
/** A connected word is one shaped outline, independent of the browser's script support. */
export function Legend({ word, box: [x, y, w, h], fill }: { word: StudyWord; box: Box; fill?: string }) {
  const [[x0, y0, x1, y1], d] = STUDY_WORDS[word];
  const scale = Math.min(w / (x1 - x0), h / (y1 - y0));
  const tx = x + w / 2 - (x1 + x0) * scale / 2;
  const ty = y + h / 2 - (y1 + y0) * scale / 2;
  return <path data-role="legend" data-value={word} d={d} fill={fill}
    transform={`translate(${n(tx)} ${n(ty)}) scale(${n(scale)})`} />;
}

interface Run {
  value: string;
  box: Box;
  face?: StudyFace;
  /** Additional advance per 100 cap units. */
  tracking?: number;
  fill?: string;
  role?: string;
  align?: 'start' | 'middle' | 'end';
}

/** Scale a complete run uniformly, preserving dots, counters and relative advances. */
export function PlateRun({ value, box: [x, y, w, h], face = 'narrow', tracking = 4, fill, role = 'serial', align = 'middle' }: Run) {
  const profile: RunFont = faces[face];
  const chars = value.match(/هـ|./gu) ?? [];
  if (!chars.length) return null;
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity, pen = 0;
  const paths = chars.map((char, index) => {
    const g = profile.glyphs[char];
    const at = pen;
    pen += (g?.advance ?? 39) + tracking;
    if (char === ' ') return null;
    const b = g?.bounds ?? { x: 0, y: -82, width: 35, height: 65 };
    left = Math.min(left, at + b.x);
    top = Math.min(top, b.y);
    right = Math.max(right, at + b.x + b.width);
    bottom = Math.max(bottom, b.y + b.height);
    return g ? <path key={index} d={g.path} fillRule={g.fillRule} transform={`translate(${n(at)} 0)`} />
      : <path key={index} data-missing={char} d="M0 -82L35 -17M0 -17L35 -82" transform={`translate(${n(at)} 0)`} stroke="currentColor" strokeWidth="4" />;
  });
  if (!(right > left && bottom > top)) return null;
  // A run of only zeros in Arabic-Indic still has the same original cap scale.
  if (/^[٠۰.-]+$/.test(value)) { top = Math.min(top, -100); bottom = Math.max(bottom, 0); }
  const scale = Math.min(w / (right - left), h / (bottom - top));
  const offset = align === 'middle' ? .5 : align === 'end' ? 1 : 0;
  const tx = x + (w - (right - left) * scale) * offset - left * scale;
  const ty = y + (h - (bottom - top) * scale) / 2 - top * scale;
  return <g data-role={role} data-value={value} data-face={profile.id} fill={fill}
    transform={`translate(${n(tx)} ${n(ty)}) scale(${n(scale)})`}>{paths}</g>;
}

export interface StudySurface {
  parts: Parts;
  width: number;
  height: number;
  bg: string;
  ink: string;
}
export interface StudySheet {
  width: number;
  height: number;
  bg?: string;
  ink?: string;
  radius?: number;
  border?: number;
  inset?: number;
  edge?: string;
  draw(surface: StudySurface): ReactNode;
}
export type StudyDesign = { sheet: StudySheet };
export const studyPalette = (sheet: StudySheet) => ({ bg: sheet.bg ?? '#fafaf6', ink: sheet.ink ?? '#121316' });

export const studyTemplate: PlateTemplate<StudyDesign> = {
  id: 'study', name: 'International · evidence studies',
  size: ({ sheet }) => ({ width: sheet.width, height: sheet.height }),
  render({ parts, design: { sheet }, text }) {
    const { width, height, radius = 6, border = 3, inset = 2 } = sheet;
    const palette = studyPalette(sheet);
    const bg = validInk(parts.bg) ? parts.bg : palette.bg;
    const ink = validInk(parts.ink) ? parts.ink : palette.ink;
    const edge = inset + border / 2;
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text}>
      <title>{text}</title>
      <desc>Editable layout study. Candidate outlines and approximate colours. Serial values are illustrative.</desc>
      <rect data-role="background" width={width} height={height} rx={radius} fill={bg} />
      <g fill={ink} color={ink}>{sheet.draw({ parts, width, height, bg, ink })}</g>
      {border > 0 && parts.border !== 'off' &&
        <rect data-role="outline" x={edge} y={edge} width={width - 2 * edge} height={height - 2 * edge}
          rx={Math.max(1, radius - inset)} fill="none" stroke={sheet.edge ?? ink} strokeWidth={border} />}
    </svg>;
  },
};
