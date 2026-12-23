/**
 * Lettering of the 1914 Dealer and Motorcycle porcelain: taller, narrower figures than the passenger plates of the
 * year, and a broad B and C with flared ends, stacked with the 1 and the 4. Proportions are measured on
 * rectified photographs of D749, D600 and motorcycle 1207; the shapes are constructed from them, not traced.
 */
import type { DieProfile } from './engine';
import { registerDieProfile } from './profiles';

const evidence: DieProfile['evidence'] = { status: 'legend-approximation',
  specimens: [{ title: 'BCpl8s · Dealer', url: 'https://www.bcpl8s.ca/Dealer.htm' }, { title: 'BCpl8s · Motorcycle', url: 'https://www.bcpl8s.ca/Motorcycle.htm' }],
  notes: 'Figures about a third as wide as they are tall, with a plain 1; B and C wider than tall with flared ends. Constructed from measured proportions, not traced.' };
registerDieProfile(
  { id: 'bc-porcelain-1914-tall', label: '1914 Dealer and Motorcycle porcelain figures',
    params: { width: 34, stroke: 13.4, curve: 'stadium', tracking: 10, one: 'plain', two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.4, wide: 1.2 }, evidence,
    overrides: { '4': { advance: 37, fill: true, paths: ['M17.5 0 H31 L30.5 63 H37 V75 H30.5 V100 H17.5 V74 L0 73 V60 Z M19 39 L11 63 H18 Z'] },
      '2': { advance: 34, paths: ['M6.7 19 V17 Q6.7 6.7 17 6.7 Q27.3 6.7 27.3 18 V31 Q27.3 41 17 51 Q6.7 61 6.7 72 V93.3 H27.3'] },
      '7': { advance: 35, fill: true, paths: ['M0 0 H35 V11 Q23 50 18.5 100 H2 Q6 52 20.5 14 H0 Z'] } } },
  { id: 'bc-porcelain-1914-small', label: '1914 porcelain date figures',
    params: { width: 72, stroke: 24, curve: 'stadium', tracking: 10, one: 'flag', two: 'curved', three: 'round', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.55, wide: 1.2 }, evidence },
  { id: 'bc-porcelain-1914-wide', label: '1914 porcelain broad B and C', params: { width: 120, stroke: 20, curve: 'stadium', tracking: 10 }, allowConstructedFallback: false, evidence,
    overrides: {
      B: { advance: 120, fill: true, paths: ['M0 0 L86 0 Q113 1 113 24 Q113 43 95 48 Q120 54 120 75 Q120 100 88 100 L0 100 Q14 50 0 0 Z M31 14 L31 40 L78 40 Q90 40 90 27 Q90 14 78 14 Z M31 55 L31 86 L82 86 Q95 86 95 70 Q95 55 82 55 Z'] },
      C: { advance: 142, fill: true, paths: ['M140 0 L135 29 Q112 15 82 15 Q31 15 31 50 Q31 86 84 86 Q116 86 137 62 L142 74 Q122 100 76 100 Q0 100 0 50 Q0 0 76 0 Q104 0 121 7 Q131 6 140 0 Z'] },
    } },
  // City of Victoria, 1913 (168 and 200): the same maker's kind of figure as above, on a broader block, square-shouldered. 0 and 2 are
  // drawn from measurements of No. 200, 6 and 8 from No. 168; the other figures are constructed to match.
  { id: 'bc-porcelain-victoria-1913', label: 'City of Victoria 1913 porcelain figures',
    params: { width: 43.5, stroke: 15, curve: 'box', boxRadius: 13, tracking: 10.5, one: 'plain', two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.35, wide: 1.2 }, evidence, overrides: {
      '0': { advance: 41, fill: true, paths: ['M0 13 Q0 0 13 0 L28 0 Q41 0 41 13 L41 87 Q41 100 28 100 L13 100 Q0 100 0 87 Z M19.6 16.5 Q14.6 16.5 14.6 21.5 L14.6 81 Q14.6 86 19.6 86 L20.4 86 Q25.4 86 25.4 81 L25.4 21.5 Q25.4 16.5 20.4 16.5 Z'] },
      '2': { advance: 41.2, fill: true, paths: ['M0 10 Q0 0 10 0 L31.6 0 Q40.6 0 40.5 9 L40.3 39 Q40.2 46 34.9 50.6 L20.3 63 Q18 65 17.9 68 L17.6 82 Q17.6 83 18.6 83 L40.7 83 Q41.2 83 41.2 83.5 L41.2 100 L0 100 L0 60 Q0 55 4.3 52.5 L21.4 42.5 Q24 41 24.1 38 L24.6 19 Q24.7 15 20.7 15 L19.4 15 Q15.4 15 15.4 19 L15.4 27.7 L0 27.7 Z'] },
      '6': { advance: 43, fill: true, paths: ['M0 10 Q0 0 10 0 L34 0 Q43 0 43 9 L43 26.5 Q43 27.5 42 27.5 L28 27.5 L28 19.5 Q28 15 23.5 15 L20 15 Q15.5 15 15.5 19.5 L15.5 41 L33 41 Q42 41 42 50 L42 91 Q42 100 33 100 L10 100 Q0 100 0 90 Z M20 56.5 Q15.5 56.5 15.5 61 L15.5 81.5 Q15.5 86 20 86 L22 86 Q26.5 86 26.5 81.5 L26.5 61 Q26.5 56.5 22 56.5 Z'] },
      '8': { advance: 44, fill: true, paths: ['M1.5 9 Q1.5 0 10.5 0 L34.5 0 Q43.5 0 43.5 9 L43.5 41 Q43.5 46 39.3 48.8 L40.5 48 L40.2 47.7 Q44 51 44 56 L44 91 Q44 100 35 100 L9 100 Q0 100 0 91 L0 56 Q0 51 4 48 L4 48 L5.4 49.1 Q1.5 46 1.5 41 Z M22 15 Q17 15 17 20 L17 36 Q17 41 22 41 L23.5 41 Q28.5 41 28.5 36 L28.5 20 Q28.5 15 23.5 15 Z M21 56 Q16 56 16 61 L16 80 Q16 85 21 85 L23 85 Q28 85 28 80 L28 61 Q28 56 23 56 Z'] },
    } },
);
