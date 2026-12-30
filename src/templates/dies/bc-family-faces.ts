import {dieProfile} from './profiles';
import outlines from './bc-family-outlines.json';

export function photographedFace(die: string, format: keyof typeof outlines, chapter: {title: string; url: string}) {
  const base = dieProfile(die);
  return {[die]: {...base, params: {...base.params, tracking: 0}, allowResearchReplacement: false,
    overrides: {...base.overrides, ...outlines[format]}, evidence: {
      status: 'specimen-matched' as const, specimens: [chapter],
      notes: 'Recorded characters follow the painted faces in this format’s photograph. Other characters retain the base profile.',
    }}};
}
