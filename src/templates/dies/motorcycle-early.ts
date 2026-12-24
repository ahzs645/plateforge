/**
 * Lettering of the 1913 porcelain and 1918–48 steel motorcycle plates, and of the 1974 series finished on the 1979 base. The steel plates kept one set of tall, narrow
 * square-shouldered figures for thirty years, checked on a plate of every year. Proportions are measured on rectified
 * photographs and drawn as single strokes; nothing is traced.
 */
import type { DieProfile } from './engine';
import { registerDieProfile } from './profiles';

const evidence = (notes: string): DieProfile['evidence'] => ({ status: 'legend-approximation', specimens: [{ title: 'BCpl8s · Motorcycle', url: 'https://www.bcpl8s.ca/Motorcycle.htm' }], notes });
/** A stem with a short slanted flag. */
const flagged = (stroke: number) => ({ advance: stroke + 7, paths: [`M${stroke / 2 + 2} 13 L${stroke / 2 + 7} ${stroke / 2} V${100 - stroke / 2}`] });

registerDieProfile(
  { id: 'bc-motorcycle-1918', label: '1918–48 motorcycle figures',
    params: { width: 31, stroke: 9.6, curve: 'box', boxRadius: 11, tracking: 9, two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.5, wide: 1.2 },
    overrides: {
      '1': flagged(9.6),
      '2': { advance: 31, paths: ['M4.8 25 V16 Q4.8 4.8 14 4.8 H17 Q26.2 4.8 26.2 16 V35 Q26.2 43 19 53 L11 65 Q4.8 74 4.8 83 V95.2 H26.2'] },
      '4': { advance: 33, fill: true, paths: ['M15 0 H25.5 V66 L31 68 V76 L25.5 78 V100 H16 V76 H0 V66 Z M16 34 L8 66 H16 Z'] },
      '7': { advance: 31, paths: ['M4.8 4.8 H26.2 Q25.5 18 21 40 Q14 72 12.5 95.2'] },
    },
    allowResearchReplacement: false,
    evidence: evidence('Height to width about 3.2, stroke about a tenth of the height, flat stroke ends. The same figures stand on the photographed plates of 1918 to 1948; that is a likeness of form, not proof of one set of tools.') },
  { id: 'bc-motorcycle-date', label: '1920–48 motorcycle year', evidence: evidence('Year under the BC or the monogram, about 21 mm tall.'), allowResearchReplacement: false,
    params: { width: 43, stroke: 13, curve: 'box', boxRadius: 14, tracking: 12, two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.5 }, overrides: { '1': flagged(13) } },
  { id: 'bc-motorcycle-date-small', label: '1918–19 motorcycle year', evidence: evidence('Smaller and broader year under the monogram, about 13 mm tall.'), allowResearchReplacement: false,
    params: { width: 62, stroke: 16, curve: 'box', boxRadius: 20, tracking: 16, two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.5 }, overrides: { '1': { advance: 27, paths: ['M5 21 L15 8 V92'] } } },
  { id: 'bc-motorcycle-1913', label: '1913 motorcycle porcelain figures', evidence: evidence('Heavy square-shouldered figures with a plain 1, measured on 14 and 648; the other figures follow them.'), allowResearchReplacement: false,
    params: { width: 38, stroke: 13.5, curve: 'box', boxRadius: 14, tracking: 7, one: 'plain', two: 'curved', three: 'round', four: 'closed', six: 'straight', seven: 'straight', nine: 'straight', narrow: 0.37, wide: 1.2 },
    overrides: { '4': { advance: 41, fill: true, paths: ['M23 0 H38 L36.5 59.5 H41 V71 H36 L35.5 100 H22 L22.5 70 L0 69 V54 Z M24 31 L13 59 H22.5 Z'] } } },
  { id: 'bc-motorcycle-1913-date', label: '1913 motorcycle porcelain year', evidence: evidence('Broad year figures stacked at the right, with a plain 1.'), allowResearchReplacement: false, allowConstructedFallback: true,
    params: { width: 88, stroke: 24, curve: 'box', boxRadius: 26, tracking: 8, one: 'plain', three: 'round', nine: 'straight', narrow: 0.3 } },
  { id: 'bc-motorcycle-1974-overrun', label: 'Motorcycle 1979 base · N64-001', evidence: evidence('Measured on N64-001, new and unfaded: strokes a tenth of the height, oval 0 and 6, a short thick dash. The figures 2, 3, 5, 7, 8 and 9 follow the pattern and are not seen. Lighter than the ACME car figures of the same years.'), allowResearchReplacement: false,
    params: { width: 41, stroke: 9.4, curve: 'oval', tracking: 13, one: 'flag', two: 'curved', three: 'flat-top', four: 'closed', six: 'curved', seven: 'straight', nine: 'curved', narrow: 0.62, wide: 1.2 },
    overrides: { '-': { advance: 17, fill: true, paths: ['M3 36.5 H14 Q17 36.5 17 39.5 V43 Q17 46 14 46 H3 Q0 46 0 43 V39.5 Q0 36.5 3 36.5 Z'] } } },
  { id: 'bc-motorcycle-1974-legend', label: 'Motorcycle 1979 base · legend', evidence: evidence('Bold rounded B.C., 74 and MOTORCYCLE on N64-001.'), allowResearchReplacement: false,
    params: { width: 62, stroke: 14.5, curve: 'stadium', tracking: 14, one: 'flag', three: 'round', four: 'closed', seven: 'straight', narrow: 0.5, wide: 1.2 } },
);
