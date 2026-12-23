/**
 * Legend strips of the stamped B.C. vehicle-class plates: BRITISH COLUMBIA, BEAUTIFUL and the class
 * words (REPAIRER, COMM-TLR-, DEMONSTRATION, EXP …). Each base has one strip alphabet, an even
 * rounded stroke, so the whole set is constructed at one weight. The traced passenger candidates
 * cover only part of these words, and mixing them in put light and heavy letters side by side.
 */
import type {DieProfile} from './engine';
import type {SkeletonParams} from './skeleton';
import {registerDieProfile} from './profiles';
import serif from './bc-class-serif-outlines.json';

const chapter = (title: string, file: string) => ({title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/${file}`});

function classLegend(id: string, label: string, params: SkeletonParams, specimens: ReturnType<typeof chapter>[], extra: DieProfile['overrides'] = {}): DieProfile {
  return {id: `bc-class-${id}`, label: `Class legend · ${label}`, params, overrides: extra, allowResearchReplacement: false,
    evidence: {status: 'legend-approximation', specimens,
      notes: 'Constructed even-stroke letters. Width, stroke weight and corner shape were set by eye against photographs of this base; no letter is traced and no die is identified.'}};
}

registerDieProfile(
  classLegend('1955', '1955–63 bases', {width: 62, stroke: 18, curve: 'box', boxRadius: 22, tracking: 12, narrow: 0.38, wide: 1.42,
    one: 'plain', three: 'round', four: 'closed', seven: 'straight', dash: {width: 34}},
  [chapter('Commercial Truck 1957–1963', 'CommercialTruck1957-1963.html'), chapter('Motive Fuel', 'MotiveFuel.htm')]),
  classLegend('1964', '1964–78 bases', {width: 72, stroke: 14, curve: 'stadium', tracking: 14, narrow: 0.3, wide: 1.36,
    one: 'plain', three: 'round', four: 'closed', seven: 'straight', dash: {width: 40}},
  [chapter('Commercial Truck 1964–1971', 'CommercialTruck1964-1971.html'), chapter('Repairer', 'Repairer.htm')]),
  classLegend('1979', '1979 base', {width: 63, stroke: 15, curve: 'stadium', tracking: 15, narrow: 0.36, wide: 1.36,
    one: 'flag', three: 'round', four: 'closed', seven: 'straight', dash: {width: 34}},
  [chapter('Dealer', 'Dealer.htm'), chapter('Commercial Truck 1979–1986', 'CommercialTruck1979-1986.html')],
  {'/': {advance: 40, paths: ['M4 108 L36 -8']}}),
  classLegend('1964-year', '1964–78 year figures', {width: 94, stroke: 17, curve: 'stadium', tracking: 14, narrow: 0.3, wide: 1.3, one: 'plain', three: 'round', four: 'closed', seven: 'straight'},
  [chapter('Commercial Truck 1964–1971', 'CommercialTruck1964-1971.html'), chapter('Dealer', 'Dealer.htm')]),
);

type Outlines = Readonly<Record<string, {advance: number; paths: string[]}>>;
const filled = (outlines: Outlines): DieProfile['overrides'] => Object.fromEntries(Object.entries(outlines).map(([char, g]) => [char, {...g, fill: true}]));
/** The screened old-style serif of the flag era. A word needing a letter nobody has traced is refused, not patched. */
function screenedSerif(id: string, label: string, overrides: DieProfile['overrides'], notes: string, filledStroke?: number): DieProfile {
  return {id, label, filledStroke, params: {width: 80, stroke: 12, curve: 'stadium', tracking: 3, narrow: 0.5, wide: 1.2, one: 'plain', three: 'round', four: 'closed', seven: 'straight'},
    overrides: {' ': {advance: 26, paths: [], fill: true}, ...overrides}, allowConstructedFallback: false, allowResearchReplacement: false,
    evidence: {status: 'specimen-matched', specimens: [chapter('Dealer', 'Dealer.htm'), chapter('Transporter', 'Transporter.htm'), chapter('Floater', 'Floater.htm'), chapter('Manufacturer', 'Manufacturer.htm')],
      notes: `Outlines traced from the printing on photographed plates, not taken from a font. ${notes}`}};
}
const capitals = 'Capitals: A E N O P R S T from TRANSPORTER (TR-0826), D M from DEMONSTRATION (D0-0000), F I L from TRAILER FLOATER (TF-1011), C U from MANUFACTURER (MA-0046, with two specks of dirt removed from the C).';
const stop = {advance: 27, paths: ['M13.5 77A12 12 0 1 1 13.5 101A12 12 0 1 1 13.5 77Z'], fill: true};
registerDieProfile(
  screenedSerif('bc-class-serif', 'Class word · screened serif', filled(serif.caps), capitals),
  screenedSerif('bc-class-serif-semi', 'Class word · screened serif, heavier', {...filled(serif.caps), '.': stop}, `${capitals} Thickened for the small plates, whose class words are printed bolder; the full stop is drawn.`, 5),
  screenedSerif('bc-class-serif-bold', 'British / Columbia · screened serif', filled(serif.bold), 'Letters of British and Columbia only, from dealer plate D0-0000.'),
);
