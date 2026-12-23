/** Dies seen only on B.C. specialty, consular and official plates, plus the spacing single plates gave a shared die. */
import type { DieProfile } from './engine';
import { dieProfile, registerDieProfile } from './profiles';
import { skeletonGlyph } from './skeleton';
import prototype91 from './antique-prototype-91.json';
import antiqueThin from './antique-motorcycle-thin.json';
import baseOutlines from './base-plate-outlines.json';

const photo = (file: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/images/${file}` });

/** A shared die on the pitch one plate set it at: `cell` centre to centre, `separatorCell` for the dash or gap. */
export const onPitch = (id: string, cell: number, separatorCell?: number): Record<string, DieProfile> =>
  ({ [id]: { ...dieProfile(id), cell, ...(separatorCell === undefined ? {} : { separatorCell }) } });
/**
 * A die drawn from its own construction at one stroke weight. The research outlines come from several photographs
 * whose strokes run from 8% to 13% of the height, so a serial that needs more than one of them mixes weights.
 */
export const evenWeight = (id: string, cell: number, stroke: number, m = 1.06): Record<string, DieProfile> => {
  const base = dieProfile(id);
  return { [id]: { ...base, params: { ...base.params, stroke }, cell, allowResearchReplacement: false, overrides: { ...base.overrides, ...flatCutLetters({ ...base.params, stroke }, m) } } };
};
/**
 * Waldale's A, M, R, V and Y with their stroke ends cut level, and its 3 with hooked ends, as 005-MAA, UYM-69C,
 * 731-VBN and G9-0039 show them. The shared construction cuts a diagonal's end square to the stroke.
 */
function flatCutLetters(params: DieProfile['params'], m: number): NonNullable<DieProfile['overrides']> {
  const { width: w, stroke: s } = params, r = skeletonGlyph('R', params);
  const n = (v: number) => Math.round(v * 100) / 100, c = w / 2, h = s / 2;
  const poly = (points: number[][]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')} Z`;
  /** Level thickness of a stroke that crosses `dx` while it falls `dy`. */
  const level = (dx: number, dy: number) => s * Math.hypot(dx, dy) / dy;
  const mirrored = (left: number[][], width = w) => [...left, ...left.map(([x, y]) => [width - x, y]).reverse()];
  const v = level(c - h, 100), foot = level(c - h, 100) / 2;
  const top = s * 0.7, a = level(c - top, 100), inner = (y: number) => a + (c - top) * (100 - y) / 100, bar = [70 - h, 70 + h];
  const join = 55, y = level(c - h, join);
  const mw = w * m, vertex = 83, d = level(mw / 2 - s, 70);
  return {
    V: { advance: w, fill: true, paths: [poly([[0, 0], [v, 0], [c, 100 * (c - v) / (c - v / 2)], [w - v, 0], [w, 0], [c + foot, 100], [c - foot, 100]])] },
    // The counter is part of the same path, so the even-odd fill leaves it open.
    A: { advance: w, fill: true, paths: [`${poly(mirrored([[inner(bar[1]), bar[1]], [a, 100], [0, 100], [c - top, 0]]))
    } ${poly([[c, 100 - 100 * (c - a) / (c - top)], [w - inner(bar[0]), bar[0]], [inner(bar[0]), bar[0]]])}`] },
    Y: { advance: w, fill: true, paths: [poly([[0, 0], [y, 0], [c, join * (c - y) / (c - y / 2)], [w - y, 0], [w, 0],
      [c + h, join * (c - h) / (c - y / 2)], [c + h, 100], [c - h, 100], [c - h, join * (c - h) / (c - y / 2)]])] },
    M: { advance: mw, fill: true, paths: [poly([[0, 0], [d, 0], [mw / 2, vertex - d * (vertex / (mw / 2 - h))], [mw - d, 0], [mw, 0], [mw, 100], [mw - s, 100],
      [mw - s, vertex - (mw / 2 - s) * (vertex / (mw / 2 - h))], [mw / 2, vertex], [s, vertex - (mw / 2 - s) * (vertex / (mw / 2 - h))], [s, 100], [0, 100]])] },
    ...(r ? { R: { ...r, paths: [...r.paths.slice(0, -1), r.paths.at(-1)!.replace(/ L([\d.]+) ([\d.]+)$/, (_, x, bottom) => ` L${x} ${n(+bottom - 5)} V${bottom}`)] } } : {}),
    3: { advance: w, paths: [`M${n(h)} ${n(h + 15)} C${n(h)} ${n(h + 5)} ${n(c * 0.55)} ${n(h)} ${n(c)} ${n(h)} C${n(w - h - 8)} ${n(h)} ${n(w - h - 1.5)} ${n(h + 8)} ${n(w - h - 1.5)} 27`
      + ` C${n(w - h - 1.5)} 40 ${n(w - h - 9)} 48.5 ${n(c - 4)} 48.5 M${n(c - 4)} 48.5 C${n(w - h - 7)} 48.5 ${n(w - h)} 58 ${n(w - h)} 72 C${n(w - h)} ${n(88)} ${n(w - h - 9)} ${n(100 - h)} ${n(c)} ${n(100 - h)} C${n(c * 0.5)} ${n(100 - h)} ${n(h)} ${n(95 - h)} ${n(h)} ${n(82 - h)}`] },
  };
}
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

// ── Armed forces base plates ──
const BASE_SOURCE = { title: 'BCpl8s · National Defence', url: 'https://www.bcpl8s.ca/NationalDefence.html' };
const traced = (key: keyof typeof baseOutlines): Partial<DieProfile> => ({ overrides: baseOutlines[key] as NonNullable<DieProfile['overrides']> });
const baseDie = (id: string, label: string, params: DieProfile['params'], files: [string, string][], notes: string, rest: Partial<DieProfile> = {}): void => registerDieProfile({
  id, label, maker: 'unestablished', allowResearchReplacement: false, params, ...rest,
  evidence: { status: rest.overrides ? 'specimen-matched' : 'legend-approximation', specimens: [BASE_SOURCE, ...files.map(([file, title]) => photo(`Military/${file}`, title))],
    notes: `${notes} ${rest.overrides ? `${Object.keys(rest.overrides).join(', ')} are traced from the photographs; symmetrical letters are evened against their mirror image, and any other character is constructed at the same width and stroke. No font software is used.` : 'Contours are constructed.'}` },
});
baseDie('bc-base-plate', 'Base plate block figures', { width: 58, stroke: 17, curve: 'box', boxRadius: 10, tracking: 14, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.7, wide: 1.2, dot: 'square' },
  [['JerichoBeach-000(XL).jpg', 'Jericho Beach 000'], ['Tofino-000(XL).jpg', 'Tofino 000'], ['SeaIsland-R000(XL).jpg', 'Sea Island R·000'], ['RCAF-A000(XL).jpg', 'Sea Island A·000']],
  'Heavy rounded-box 0 and R, 0.58 of their height wide with a 0.17 stroke on a 0.74 pitch, the same on the Jericho Beach, Tofino and Sea Island samples. Only 0, R and A are pictured.', { ...traced('base-plate'), cell: 74, separatorCell: 28 });
baseDie('bc-base-station', 'Station plate figures', { width: 60, stroke: 17, curve: 'stadium', tracking: 12, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.62, wide: 1.2, dash: { width: 13, weight: 11, y: 50 } },
  [['RCAF-BaldyHughes(XL).jpg', 'Baldy Hughes A-109'], ['RCAFKamloops(XL).jpg', 'Kamloops A-93']],
  'Round-shouldered figures and A, 0.6 of their height wide with a 0.17 stroke, a based 1 and a very short dash.', { ...traced('station'), cell: 73, separatorCell: 13.5 });
baseDie('bc-base-armstrong', 'RCAF Armstrong figures', { width: 60, stroke: 20, curve: 'oval', tracking: 8, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.78, wide: 1.2 },
  [['Armstrong-194(XL).jpg', 'RCAF Armstrong 184']], 'Very heavy display figures: a flagged 1 on a wide foot, an oval 8 and a closed 4. Only 1, 8 and 4 are pictured.', { ...traced('armstrong'), cell: 68 });
baseDie('bc-base-comox', 'RCAF Comox 1059 figures', { width: 55, stroke: 18.5, curve: 'stadium', tracking: 8, one: 'short-flag', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.42, wide: 1.2 },
  [['RCAFComox-1059(XL).jpg', 'RCAF Comox 1059']], 'Heavy figures 0.55 of their height wide with a slim, barely flagged 1. The 0 is dented on the plate, so it is constructed.', { ...traced('comox-1059'), cell: 65.4 });
baseDie('bc-base-station-legend', 'Station plate wide legend', { width: 110, stroke: 22, curve: 'stadium', tracking: 16, one: 'plain', three: 'round', narrow: 0.4, wide: 1.1, dot: 'round' },
  [['RCAF-BaldyHughes(XL).jpg', 'Baldy Hughes A-109'], ['RCAFKamloops(XL).jpg', 'Kamloops A-93']], 'R.C.A.F. on the long station plates, wider than it is tall and heavier than on the Sea Island plates.');
baseDie('bc-base-legend', 'Base plate legend', { width: 72, stroke: 21, curve: 'stadium', tracking: 16, one: 'plain', three: 'round', narrow: 0.3, wide: 1.15 },
  [['SeaIsland-R000(XL).jpg', 'Sea Island R·000'], ['RCAF-BaldyHughes(XL).jpg', 'Baldy Hughes A-109'], ['RCAFKamloops(XL).jpg', 'Kamloops A-93']],
  'The small station names: letters about 0.72 of their height wide with a 0.2 stroke.');
baseDie('bc-base-wide-legend', 'Base plate wide legend', { width: 95, stroke: 17, curve: 'stadium', tracking: 16, one: 'flag-base', two: 'curved', three: 'round', four: 'closed', seven: 'curved', nine: 'curved', narrow: 0.6, wide: 1.1, dot: 'round' },
  [['SeaIsland-R000(XL).jpg', 'Sea Island R·000'], ['1957-SeaIsland-R000(XL).jpg', '1957 Sea Island R·000']],
  'R.C.A.F. and the stacked 1957, about as wide as they are tall.');
baseDie('bc-base-tall-legend', 'Jericho Beach legend', { width: 45, stroke: 14.5, curve: 'stadium', tracking: 9, one: 'plain', three: 'round', narrow: 0.4, wide: 1.2 },
  [['JerichoBeach-000(XL).jpg', 'Jericho Beach 000']], 'Tall condensed capitals, 0.45 of their height wide with a 0.15 stroke.');
baseDie('bc-base-tofino-legend', 'Tofino legend', { width: 57, stroke: 17, curve: 'stadium', tracking: 9, one: 'plain', three: 'round', narrow: 0.3, wide: 1.2, dash: { width: 38, weight: 13, y: 45 }, dot: 'round' },
  [['Tofino-000(XL).jpg', 'Tofino 000']], 'Capitals 0.57 of their height wide with a 0.17 stroke; the dash sits high.');

registerDieProfile({
  id: 'bc-antique-thin', label: 'VINTAGE MOTORCYCLE thin dies (BC 400)', maker: 'unestablished', cell: 55.5, separatorCell: 57, allowResearchReplacement: false,
  params: { width: 46, stroke: 7.5, curve: 'stadium', tracking: 8, one: 'flag', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.6, wide: 1 },
  overrides: antiqueThin as NonNullable<DieProfile['overrides']>,
  evidence: { status: 'specimen-matched', specimens: [photo('Antique/BC400(XL).jpg', 'BC 400'), photo('Antique/BC522(XL).jpg', 'BC 522')],
    notes: 'B, C, 4 and 0 are the outlines observed on BC 400, 2 and 5 those on BC 522; 1, 3, 6, 7, 8 and 9 are constructed at the same width and stroke. The B and 4 are really heavier than the C and 0 on the plate. No font software is used.' },
});
registerDieProfile({
  id: 'bc-sam-dogwood', label: 'SAM dogwood prototype', maker: 'unestablished', cell: 62, allowResearchReplacement: false,
  params: { width: 49.5, stroke: 12, curve: 'box', boxRadius: 8, tracking: 9, one: 'flag', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.6, wide: 1.09, a: 'flat' },
  ...traced('sam-dogwood'),
  evidence: { status: 'specimen-matched', specimens: [photo('Prototype/GreenDogwood(XL).jpg', 'SAM 000, green dogwood'), photo('Prototype/BlueDogwood(XL).jpg', 'SAM 000, blue dogwood')],
    notes: 'Rounded-box S and 0 half as wide as they are tall, stroke 0.12, pitch 0.625, measured on both SAM 000 plates; S, A, M and 0, the only characters known, are traced from the blue version, with A, M and 0 evened against their mirror image. No font software is used.' },
});
