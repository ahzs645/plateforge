/**
 * Legend strips of the stamped B.C. vehicle-class plates: BRITISH COLUMBIA, BEAUTIFUL and the class
 * words (REPAIRER, COMM-TLR-, DEMONSTRATION, EXP …). Each base has one strip alphabet, an even
 * rounded stroke, so the whole set is constructed at one weight. The traced passenger candidates
 * cover only part of these words, and mixing them in put light and heavy letters side by side.
 */
import type {DieProfile} from './engine';
import type {SkeletonParams} from './skeleton';
import {registerDieProfile} from './profiles';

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
  {'/': {advance: 108, paths: ['M10 106 L98 -6']}}),
  classLegend('1964-year', '1964–78 year figures', {width: 76, stroke: 15, curve: 'stadium', tracking: 14, narrow: 0.3, wide: 1.3, one: 'plain', three: 'round', four: 'closed', seven: 'straight'},
  [chapter('Commercial Truck 1964–1971', 'CommercialTruck1964-1971.html'), chapter('Dealer', 'Dealer.htm')]),
  // The year figures that depart from their wording's alphabet; `yearDie` says which plates carry them.
  ...([['1961', '1961 year, 1 on a foot', '1955'], ['1964', '1964–67 square year figures', '1964'], ['1972', '1972–78 century, 1 on a foot', '1964']] as const).map(([id, label, wording]) => ({
    ...classLegend(id, label, wording === '1955' ? {width: 62, stroke: 18, curve: 'box', boxRadius: 22, tracking: 12, narrow: 0.38, wide: 1.42} : {width: 76, stroke: 15, curve: 'stadium', tracking: 14, narrow: 0.3, wide: 1.3, one: 'plain'},
      [chapter('Passenger 1964–1969', 'Passenger1964-1969.html'), chapter('Commercial Truck 1964–1971', 'CommercialTruck1964-1971.html')]),
    id: `bc-year-${id}`,
  })),
  classLegend('narrow', '1970–74 Motor Carrier shell', {width: 52, stroke: 16, curve: 'stadium', tracking: 9, narrow: 0.3, wide: 1.3,
    one: 'flag', three: 'round', four: 'closed', seven: 'straight', dash: {width: 30}},
  [chapter('Motor Carrier', 'MotorCarrier.htm')]),
);
