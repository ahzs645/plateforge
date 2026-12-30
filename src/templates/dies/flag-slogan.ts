/**
 * The screened serif of the 1985–2025 flag base: one face for the slogan, the class words that take its
 * place (DEMONSTRATION, TRANSPORTER, APPORTIONED …) and British / Columbia beside the well.
 */
import type {DieProfile} from './engine';
import {registerDieProfile} from './profiles';
import type {KitText} from '../bc/kit';
import glyphs from './flag-slogan.json';
import bold from './flag-slogan-bold.json';

/** The blue the slogan and the waving flag were screened in on the 1985– sheeting. Read from photographs of
 * NPN-030, 484-AAE and 525-LWX, whose slogans run from #0f5ec4 to #154382 and whose flags match them. */
export const SCREEN_BLUE = '#2563ae';

const photo = (file: string, title: string) => ({title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/images/${file}`});
const face = {
  params: {width: 70, stroke: 0, curve: 'oval', tracking: 0}, allowConstructedFallback: false, allowResearchReplacement: false,
} satisfies Partial<DieProfile>;
const specimens = [
  photo('Ham/2002-VE7QF(XL).jpg', 'VE7QF'), photo('Consular/1985-178(XL).jpg', 'CONSUL 178'), photo('Passenger/1985-2001/1989-NPN030(XL).jpg', 'NPN-030'),
  photo('Dealer/1985-D00000(XL).jpg', 'DEMONSTRATION D00-000'), photo('Transporter/1986-TR0826(XL).jpg', 'TRANSPORTER TR0-826'),
  {title: 'BCpl8s · Floater', url: 'https://www.bcpl8s.ca/Trailer-Floater.htm'},
];
const notes = 'Beautiful British Columbia is traced from the registered average of 14 flag-base photographs of nine plate classes (Astrographic and Waldale), which overlay one another as one piece of artwork. '
  + 'The other capitals are single-photograph traces of the same face, each from the largest or cleanest print found: O N S U L from CONSUL 178, D M from the dealer’s DEMONSTRATION, A E P R T from TRANSPORTER, F I from TRAILER FLOATER. '
  + 'Advances and proportions are the photographed ones. The typeface has not been identified. No font software is used.';
export const FLAG_SLOGAN_PROFILE: DieProfile = {
  ...face, id: 'bc-flag-slogan', label: 'Flag base · screened serif', overrides: glyphs, evidence: {status: 'photo-averaged', specimens, notes},
};
/** The small plates print the slogan and their class letters heavier. */
export const FLAG_SLOGAN_HEAVY: DieProfile = {
  ...face, id: 'bc-flag-slogan-heavy', label: 'Flag base · screened serif, small plates', filledStroke: 5,
  overrides: {...glyphs, '.': {advance: 27, paths: ['M13.5 77A12 12 0 1 1 13.5 101A12 12 0 1 1 13.5 77Z'], fill: true}},
  evidence: {status: 'photo-averaged', specimens: [...specimens, photo('Motorcycle/1988-H35176(XL).jpg', 'H3-5176')], notes: `${notes} Outlined to the weight printed on motorcycle, utility-trailer and dealer plates; the full stop is drawn.`},
};
/** British and Columbia beside the well, a bolder cut. */
export const FLAG_SLOGAN_BOLD: DieProfile = {
  ...face, id: 'bc-flag-slogan-bold', label: 'Flag base · screened serif, bold', params: {...face.params, tracking: 3},
  overrides: {' ': {advance: 26, paths: [], fill: true}, ...Object.fromEntries(Object.entries(bold).map(([char, glyph]) => [char, {...glyph, fill: true}]))},
  evidence: {status: 'specimen-matched', specimens: [specimens[3]], notes: 'Letters of British and Columbia only, traced from dealer plate D00-000, not taken from a font. A word needing another letter is refused, not patched.'},
};
registerDieProfile(FLAG_SLOGAN_PROFILE, FLAG_SLOGAN_HEAVY, FLAG_SLOGAN_BOLD);

/** Pair positions left over after one advance per letter, from the averaged photograph. */
export const FLAG_SLOGAN_KERNING = {Be: 1.6, if: 0.9, ul: -1.9, Br: -1.6, it: -0.9, is: 2.2, um: 3.2, ia: -0.9};
/** Beautiful British Columbia at its median position on the 300 mm base: ink from 25.7 to 272.5 mm, baseline 38 mm. */
export const flagSlogan = (color: string, at: Partial<KitText> = {}): KitText => ({
  text: 'Beautiful British Columbia', x: 149.2, baseline: 38, cap: 16, die: FLAG_SLOGAN_PROFILE.id,
  kerning: FLAG_SLOGAN_KERNING, color, role: 'slogan', screened: true, ...at,
});
