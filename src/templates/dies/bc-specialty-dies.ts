/** Dies seen only on B.C. specialty, consular and official plates, plus the spacing single plates gave a shared die. */
import type { DieProfile } from './engine';
import { dieProfile, registerDieProfile } from './profiles';
import prototype91 from './antique-prototype-91.json';

const photo = (file: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/images/${file}` });

/** A shared die on the pitch one plate set it at: `cell` centre to centre, `separatorCell` for the dash or gap. */
export const onPitch = (id: string, cell: number, separatorCell?: number): Record<string, DieProfile> =>
  ({ [id]: { ...dieProfile(id), cell, ...(separatorCell === undefined ? {} : { separatorCell }) } });
/**
 * A shared die's construction at another letter width, for plates whose maker used a second set. The personalized
 * plates have narrower letters: 0.44–0.46 of their height wide on BCPL8S, SAMPLE, OL-PAPA and
 * ALL 4ME, where the same makers' passenger letters are 0.52. 
 */
export const atWidth = (id: string, cell: number, width = 45): Record<string, DieProfile> => {
  const base = dieProfile(id);
  return { [id]: { ...base, params: { ...base.params, width, tracking: Math.min(base.params.tracking, cell - width), wide: 1 }, overrides: undefined, cell, allowResearchReplacement: false } };
};

registerDieProfile({
  id: 'bc-mississippi', label: 'Waldale “Mississippi” dies', maker: 'Waldale', cell: 56,
  params: { width: 41, stroke: 10.5, curve: 'stadium', tracking: 7, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 1, wide: 1 },
  evidence: { status: 'category', specimens: [{ title: 'BCpl8s · Memorial Cross', url: 'https://www.bcpl8s.ca/MemorialCross.html' }, photo('MemorialCross/2016-MC000R(XL).jpg', 'MC000R')],
    notes: 'BCpl8s says the Memorial Cross base uses the Waldale "Mississippi" dies. Width (0.41 of the height), stroke and pitch (0.56) are measured on MC000R and MC1000, where M is no wider than the figures and the 1 has a base as wide as its block. They show straight-sided O, 0, C and R bowls and a near-straight 7.' },
});
registerDieProfile({
  id: 'bc-consul-prefix', label: 'CONSUL condensed letters (1967–78)', maker: 'Oakalla Prison Plate Shop', cell: 41.5,
  params: { width: 31, stroke: 10.5, curve: 'box', boxRadius: 9, tracking: 7, narrow: 0.6, wide: 1.2 },
  evidence: { status: 'legend-approximation', specimens: [photo('Consular/1968-554(XL).jpg', 'CONSUL 554'), photo('Consular/1973-500(XL).jpg', 'CONSUL 500')],
    notes: 'The word CONSUL on the 1967–78 plates is a set of condensed letters, two thirds as tall as the number: letters 0.31–0.34 of their height wide on a pitch of about 0.41. Proportions are measured on plates 554 and 500; contours are constructed.' },
});
registerDieProfile({
  ...dieProfile('bc-oakalla-1973'), id: 'bc-vintage-motorcycle', label: 'VINTAGE MOTORCYCLE serial', cell: 64, separatorCell: 62, allowResearchReplacement: false,
  params: { ...dieProfile('bc-oakalla-1973').params, width: 50, stroke: 17 },
  evidence: { status: 'legend-approximation', specimens: [photo('Antique/BC100(XL).jpg', 'BC 100')],
    notes: 'The heavy 1973–77 Oakalla dies on the pitch of the low-numbered VINTAGE MOTORCYCLE plates (BC 5 to BC 264). Plates from about BC 400 use a thin die, which is where the research glyphs bound to this format come from, so they are not substituted here.' },
});
registerDieProfile({
  id: 'bc-antique-prototype-91', label: 'VINTAGE prototype numerals', cell: 76.5,
  params: { width: 50, stroke: 10, curve: 'box', boxRadius: 14, tracking: 0, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.6, wide: 1.2 },
  overrides: prototype91 as NonNullable<DieProfile['overrides']>, allowResearchReplacement: false,
  evidence: { status: 'specimen-matched', specimens: [photo('Antique/Prototype-91(XL).jpg', 'VINTAGE prototype 91')],
    notes: 'Embossed 9 with a rounded-rectangle bowl and hooked tail, and a flagged 1 on a base, traced from the photograph of plate 91, the only two characters known. Any other figure is constructed at the same width and stroke. No font software is used.' },
});
registerDieProfile({
  ...dieProfile('bc-acme-1978'), id: 'bc-vintage-oval', label: 'VINTAGE oval numerals', maker: 'unestablished', cell: 69, separatorCell: undefined, allowResearchReplacement: false,
  params: { ...dieProfile('bc-acme-1978').params, width: 49, stroke: 15 },
  evidence: { status: 'legend-approximation', specimens: [{ title: 'BCpl8s · Antique', url: 'https://www.bcpl8s.ca/Antique.html' }],
    notes: 'Oval 9 and 0, flat-topped 3 and curved 2 as on plate 3902 (open-hub car), drawn from the ACME 1978 construction at the width, stroke and pitch measured there. Who stamped it is not established.' },
});
registerDieProfile({
  ...atWidth('bc-astro-4', 58)['bc-astro-4'], id: 'bc-personalized-astro', label: 'Personalized letters, Astrographic',
  evidence: { status: 'legend-approximation', specimens: [{ title: 'BCpl8s · Personalized', url: 'https://www.bcpl8s.ca/Personalized.htm' }],
    notes: 'The Astrographic construction at the 0.45 width measured on FREE 2B, OL-PAPA and SAMPLE; used where a registered number is drawn in two parts.' },
});
registerDieProfile({
  id: 'bc-call-sign-booster', label: 'VE7ANQ call-sign booster', maker: 'unestablished', cell: 80, allowResearchReplacement: false,
  params: { width: 58, stroke: 14, curve: 'stadium', tracking: 10, one: 'plain', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.6, wide: 1.2 },
  evidence: { status: 'legend-approximation', specimens: [photo('Ham/Booster-VE7ANQ(XL).jpg', 'VE7ANQ')],
    notes: 'Low, wide letters: 0.58 of their height wide on a pitch of 0.80, measured on the only pictured booster. Contours are constructed; which works made it is unknown.' },
});
