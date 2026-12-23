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
);
