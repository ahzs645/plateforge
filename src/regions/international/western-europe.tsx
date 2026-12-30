import { choices } from '../study';
import { divider, dot, euroBand, example, label, num, panel, region, run, shield, white, word } from './model';
import { seriesStudy } from './series';

const gold = '#e39b36', red = '#ba2433';
const andorra = seriesStudy('AD', 'L series · national arms', 'L ####', '3705',
  'The compact L 3705 example carries AND beneath the arms and a blue Catalan legend below the serial. The four quadrants are indicated without the detailed heraldry or patterned background.', {
    width: 330, height: 115, border: 1.5, radius: 8, edge: '#c2c2b7', box: [111, 17, 196, 61], face: 'heavy', tracking: 7,
    decoration: () => <>
      {shield([38, 15, 49, 60], gold, <>
        {panel([3, 3, 11, 12], red)}
        {divider('M3 17H27M15 2V31M19 2V14M23 2V14M7 18V27M11 18V30M17 21H25M17 25H23', 1.7, red)}
        {divider('M5 12L11 5', 1.6, gold)}
      </>, '#7f421c')}
      {label('AND', [32, 86, 59, 20], '#215490')}
      {word('PRINCIPAT D’ANDORRA', [110, 89, 196, 14], '#215490')}
    </>,
  });
const liechtenstein = seriesStudy('LI', 'FL · compact rear', 'FL ####', '9494',
  'FL and the gold and red shield sit over the holder number. The study covers the compact black rear example with four digits. The crown is simplified.', {
    bg: '#1d1c1a', ink: white, width: 300, height: 160, border: 0, radius: 10,
    draw: ({ parts: p }) => <>
      {run('FL', [74, 13, 79, 52], 'standard', 12)}
      {shield([182, 23, 39, 43], '#dc202c', panel([1, 2, 28, 14], gold))}
      <path fill={gold} d="M187 20L185 11L194 15L201 7L208 15L218 11L216 20Z" />
      {run(p.serial, [57, 82, 186, 69], 'narrow', 10)}
    </>,
  });
const monaco = seriesStudy('MC', 'MC · numeric front', '####', '6448',
  'The front example has a four-digit serial, red lozenges and MC at left. The rear plate’s country legend and validation area are absent on this face.', {
    width: 260, height: 90, ink: '#143b78', radius: 10, border: 3, inset: 4,
    box: [72, 17, 172, 56], face: 'condensed', tracking: 10,
    decoration: ({ ink }) => shield([16, 16, 42, 56], white, <>
      {[7, 13].map(y => [5, 11, 17, 23].map(x => <path key={x + '-' + y} transform={`translate(${x} ${y})`} fill="#d23232" d="M0 -3L3 0L0 3L-3 0Z" />))}
      {label('MC', [3, 18, 24, 10], ink, 'regular')}
    </>, ink),
  });
const sanMarino = seriesStudy('SM', 'J series · blue', 'J####', '0484',
  'J0484 has a leading zero. The upper-left arms use a schematic three-tower motif over REPUBBLICA DI SAN MARINO. The J carries no district meaning.', {
    width: 390, height: 115, ink: '#509bd8', edge: '#a1a6ad', radius: 11, border: 2,
    box: [107, 18, 260, 79], face: 'condensed', tracking: 8,
    decoration: () => <>
      {shield([28, 28, 45, 49], '#20538b', <>
        {[9, 15, 21].map(x => <path key={x} d={`M${x} 20V9`} stroke={gold} strokeWidth="3" />)}
        {divider('M6 20H24', 2, '#54803f')}
      </>, gold)}
      <path d="M37 26L34 15L44 20L50 10L56 20L65 15L63 26Z" fill={gold} />
      {divider('M20 42Q20 72 56 79M81 42Q80 72 44 79', 3, '#487343')}
      {label('REPUBBLICA DI', [18, 88, 65, 6], '#3b76a7', 'regular', 7)}
      {label('SAN MARINO', [20, 97, 61, 7], '#3b76a7', 'regular', 6)}
    </>,
  });
const vatican = seriesStudy('VA', 'Private · CV', 'CV.#####', '03470',
  'CV identifies the private series. The small low separator is drawn independently so the five-digit group retains its leading zero. SCV registrations belong to a different series.', {
    width: 360, height: 104, border: 2, radius: 5,
    draw: ({ parts: p }) => <>
      {run('CV', [26, 17, 76, 68], 'narrow', 10)}
      {dot(124, 80, 5)}
      {run(p.serial, [145, 17, 190, 68], 'condensed', 6)}
    </>,
  });
const expiryMonths = [
  ['January', 'AMY'], ['February', 'BNZ'], ['March', 'CO'], ['April', 'DP'],
  ['May', 'EQ'], ['June', 'FR'], ['July', 'GS'], ['August', 'HT'],
  ['September', 'IU'], ['October', 'JV'], ['November', 'KW'], ['December', 'LX'],
];
const malta = example('MT', {
  label: 'Passenger · licence expiry', pattern: 'ACH 999',
  fields: [choices('initial', 'First letter · road licence expiry', expiryMonths.flatMap(([month, group]) =>
    [...group].map(value => ({ value, label: value + ' · ' + month })))), num(3)],
  sample: { initial: 'A', serial: '406' }, text: p => p.initial + 'CH ' + p.serial,
  note: 'Transport Malta §1.4 lists the expiry months. The first letter of ACH 406 corresponds to January. This example holds CH fixed and omits special series and the watermark.',
  references: [{ title: 'Transport Malta · number plates', url: 'https://www.transport.gov.mt/land/vehicles/registering-and-licensing-a-motor-vehicle/number-plates-808' }],
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {euroBand('M', 49)}
    {run(p.initial + 'CH ' + p.serial, [68, 17, 421, 76], 'standard', 11)}
  </> },
});
export const westernEurope = [
  region('AD', andorra), region('LI', liechtenstein), region('MC', monaco), region('SM', sanMarino),
  region('VA', vatican), region('MT', malta),
];
