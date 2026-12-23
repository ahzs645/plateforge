/** The screened serif of the 1985–2025 flag base, shared by every class that printed it. */
import type {DieProfile} from './engine';
import {registerDieProfile} from './profiles';
import type {KitText} from '../bc/kit';
import glyphs from './flag-slogan.json';

const photo = (file: string, title: string) => ({title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/images/${file}`});
export const FLAG_SLOGAN_PROFILE: DieProfile = {
  id: 'bc-flag-slogan', label: 'Flag base · screened serif',
  params: {width: 70, stroke: 0, curve: 'oval', tracking: 0},
  overrides: glyphs, allowConstructedFallback: false, allowResearchReplacement: false,
  evidence: {status: 'photo-averaged', specimens: [
    photo('Ham/2002-VE7QF(XL).jpg', 'VE7QF'), photo('Consular/1985-178(XL).jpg', 'CONSUL 178'), photo('Passenger/1985-2001/1989-NPN030(XL).jpg', 'NPN-030'),
    photo('Dealer/1985-D00000(XL).jpg', 'DEMONSTRATION D00-000'), photo('Transporter/1986-TR0826(XL).jpg', 'TRANSPORTER TR0-826'),
  ], notes: 'Beautiful British Columbia is traced from the registered average of 14 flag-base photographs of nine plate classes (Astrographic and Waldale), which overlay one another as one piece of artwork. '
    + 'The other capitals are single-photograph traces of the same face: O N S U L from CONSUL 178, D E M T I from the dealer’s DEMONSTRATION, A R P from TRANSPORTER; F is the E without its lower arm. '
    + 'Advances and proportions are the photographed ones. The typeface has not been identified. No font software is used.'},
};
registerDieProfile(FLAG_SLOGAN_PROFILE);

/** Pair positions left over after one advance per letter, from the averaged photograph. */
export const FLAG_SLOGAN_KERNING = {Be: 1.6, if: 0.9, ul: -1.9, Br: -1.6, it: -0.9, is: 2.2, um: 3.2, ia: -0.9};
/** Beautiful British Columbia at its median position on the 300 mm base: ink from 25.7 to 272.5 mm, baseline 38 mm. */
export const flagSlogan = (color: string, at: Partial<KitText> = {}): KitText => ({
  text: 'Beautiful British Columbia', x: 149.2, baseline: 38, cap: 16, die: FLAG_SLOGAN_PROFILE.id,
  kerning: FLAG_SLOGAN_KERNING, color, role: 'slogan', screened: true, ...at,
});
