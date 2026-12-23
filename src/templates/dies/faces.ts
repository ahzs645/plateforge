/**
 * The faces behind the dies. A die here is a setting (one maker, one run of years, with its own spacing);
 * a face is the alphabet it strikes. Several dies turned out to strike one alphabet: photographs of their
 * lettering cannot be told apart (scripts/plate-review/families.py). `faces.json` records which.
 *
 * Where a face is marked `traced`, each letter is drawn once, from the median of all the photographs of it
 * (scripts/plate-review/trace-faces.py), and every die of the face uses that drawing. Before, each plate
 * carried a tracing of its own single photograph, or letters built by rule, so one alphabet came out
 * differently from plate to plate. Letters no photograph shows are built at the face's own weight.
 */
import type { DieProfile } from './engine';
import type { SkeletonGlyph } from './skeleton';
import FACES from './faces.json';
import OUTLINES from './face-outlines.json';

export interface DieFace { id: string; label: string; traced: boolean; dies: readonly string[] }
export const DIE_FACES: readonly DieFace[] = Object.entries(FACES).map(([id, face]) => ({ id, ...face }));
const byDie = new Map(DIE_FACES.flatMap((face) => face.dies.map((die) => [die, face] as const)));
/** The face a die strikes, when more than one die or plate is known to share it. */
export const faceOf = (die: string): DieFace | undefined => byDie.get(die);

type Outlines = Record<string, { stroke: number; glyphs: Record<string, { advance: number; paths: string[] }> }>;
const drawn = new WeakMap<DieProfile, DieProfile>();
export function drawnFromFace(profile: DieProfile): DieProfile {
  const face = byDie.get(profile.id), outlines = face?.traced ? (OUTLINES as Outlines)[face.id] : undefined;
  if (!outlines) return profile;
  let made = drawn.get(profile);
  if (!made) {
    const glyphs = Object.fromEntries(Object.entries(outlines.glyphs).map(([char, glyph]): [string, SkeletonGlyph] => [char, { ...glyph, fill: true }]));
    drawn.set(profile, made = {
      ...profile, overrides: { ...profile.overrides, ...glyphs }, constructedStroke: outlines.stroke, allowResearchReplacement: false,
      evidence: { ...profile.evidence, status: 'photo-averaged', notes: `${face!.label}: ${Object.keys(glyphs).join('')} are drawn from the median of all their photographs, shared by ${face!.dies.join(', ')}. Other characters are built at the same weight. ${profile.evidence.notes}` },
    });
  }
  return made;
}
