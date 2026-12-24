/** Painted face shapes measured on the Industrial Vehicle specimens. */
import type { DieProfile } from './engine';
import masters from './bc-industrial-outlines.json';

const chapter = {title: 'BCpl8s · Industrial Vehicle', url: 'https://www.bcpl8s.ca/IndustrialVehicle.htm'};
const evidence = {
  status: 'specimen-matched' as const, specimens: [chapter],
  notes: 'Industrial plate face-paint reconstructions. Known occurrences and normalized crop boxes are in the Industrial Vehicle glyph ledger. An unobserved glyph uses the selected die’s constructed form. Colour, manufacturing tolerances and exact die contours are unmeasured.',
};

/** `flag` keeps the die's own shared letters: X0-0330, X2-0123 and X5-3030 are struck in the same three sets as every other flag plate. */
export function industrialFace(base: DieProfile, master: keyof typeof masters | 'flag', tracking: number): DieProfile {
  // Inter-group dots occupy much less than a digit slot. Their painted width
  // and advance are independent, so neither side of the serial drifts outward.
  const green = master === 'acme' || master === 'highSigns';
  const advance = master === 'highSigns' ? 25 : green ? 8 : 3;
  const half = green ? 5.4 : 3.6;
  const x = advance / 2;
  const punctuation = {
    '·': {advance, fill: true, paths: [`M${x-half} 47 q0 -1 1 -1 h${2*half-2} q1 0 1 1 v7 q0 1 -1 1 h-${2*half-2} q-1 0 -1 -1 Z`]},
    ' ': {advance: 3, paths: []},
  };
  // Each master is one industrial plate; where the die's face is drawn from many photographs, that drawing stands.
  const own = master === 'flag' ? {} : Object.fromEntries(Object.entries(masters[master]).filter(([char]) => !base.ownChars?.includes(char)));
  return {...base, params: {...base.params, tracking}, overrides: {...base.overrides, ...own, ...punctuation},
    allowResearchReplacement: false, evidence: master === 'flag' ? base.evidence : evidence};
}

export const INDUSTRIAL_LEGENDS: DieProfile[] = (['earlyProvince', 'earlyDate', 'annualDate', 'annualSlogan', 'annualProvince', 'greenSlogan', 'greenProvince'] as const)
  .map(master => ({
    id: 'bc-industrial-' + master, label: 'Industrial · ' + master.replace(/(Slogan|Province)/, ' $1'),
    params: {width: 60, tracking: 7, stroke: 12, curve: 'box'},
    overrides: masters[master], allowResearchReplacement: false, evidence,
  }));
