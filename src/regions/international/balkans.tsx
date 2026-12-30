import { asciiDigits } from '../asia/plate-script';
import { band, blue, divider, dot, euroBand, example, label, namedCodes, num, panel, region, run, series, shield, star, white, word } from './model';
import { seriesStudy } from './series';

const gold = '#ffcd59', red = '#c22836';
const albania = seriesStudy('AL', 'Passenger · double blue band', '@@ ### @@', '558',
  'The post-2011 national layout has two pairs of Latin letters. The left panel carries AL and the right a pale circle. The eagle is schematic. This editor checks group lengths without inferring a district or available combination.', {
    letters: { sample: 'AAEE', title: 'Both pairs of letters' }, border: 2, radius: 4,
    draw: ({ parts: p }) => <>
      {band('AL', 49, 110, blue, <path fill={white} d="M26 19L20 12L31 12L27 19L44 13L41 23L34 26L42 32L30 33L31 41L26 37L21 41L22 33L10 32L18 26L11 23L8 13Z" />)}
      {panel([468, 3, 49, 104], blue, 2)}
      <circle cx="492" cy="80" r="18" fill="none" stroke={white} strokeWidth="1.3" />
      {run(p.series.slice(0, 2), [73, 19, 92, 73], 'heavy', 7)}
      {run(p.serial + p.series.slice(2), [205, 19, 254, 73], 'heavy', 5)}
    </>,
  });
const bosnia = seriesStudy('BA', 'Passenger · BIH', '@##-@-###', '85901',
  'The seven shared Latin and Cyrillic letter shapes are A, E, O, J, K, M and T. Both letter positions are editable. There is no city code in this example. The small label above the first dash is omitted.', {
    letters: { sample: 'MJ', alphabet: 'AEOJKMT' },
    decoration: () => band('BIH', 48, 110, blue, <g />),
    box: [65, 17, 435, 76], face: 'standard', tracking: 2,
  });
const greece = seriesStudy('GR', 'Passenger · IHB', 'IHB-####', '5620',
  'The IHB group has the same silhouette in Greek and Latin capitals. The editor holds it fixed and accepts the usual passenger range 1000–9999. The small seal above the separator is represented by rings.', {
    validate: p => asciiDigits(p.serial).startsWith('0') ? 'Enter a four-digit number from 1000 to 9999.' : null,
    draw: ({ parts: p, ink }) => <>
      {euroBand('GR', 51)}
      {run('IHB', [96, 17, 139, 76], 'condensed', 8)}
      {divider('M247 57H272', 8)}
      <circle cx="260" cy="30" r="13" fill="none" stroke={ink} strokeWidth="2" />
      <circle cx="260" cy="30" r="8" fill="none" stroke={ink} strokeWidth="1" />
      {run(p.serial, [285, 17, 216, 76], 'condensed', 10)}
    </>,
  });
const croatia = seriesStudy('HR', 'Zagreb · ZG', 'ZG ###-AA', '543',
  'The ZG registration area is followed by a chequered shield and 543-AA in the illustrated mark. The upper and lower Croatian tricolour rules continue to the edge. Other cities and digit lengths are separate.', {
    border: 1.6,
    draw: ({ parts: p }) => <>
      {euroBand('HR', 46)}
      {divider('M48 6H516M48 100H516', 1.5, red)}
      {divider('M48 10H516M48 104H516', 1.5, blue)}
      {run('ZG', [56, 18, 100, 74], 'condensed', 6)}
      {shield([161, 36, 34, 44], white, <>
        {Array.from({ length: 19 }, (_, i) => i % 2 ? null : <rect key={i} x={2 + (i % 5) * 5.2} y={3 + Math.floor(i / 5) * 6} width="5.2" height="6" fill={red} />)}
        {panel([12, 27, 6, 6], red)}
      </>, '#946767')}
      {divider('M161 34Q178 22 195 34', 6, blue)}
      {run(p.serial + '-AA', [207, 18, 290, 74], 'condensed', 5)}
    </>,
  });
const montenegro = example('ME', {
  label: 'Passenger · municipality', pattern: 'PG BJ999',
  fields: [namedCodes('Registration municipality', {
    AN: 'Andrijevica', BA: 'Berane', BD: 'Budva', BP: 'Bijelo Polje', BR: 'Bar', CT: 'Cetinje', DG: 'Danilovgrad',
    GS: 'Gusinje', HN: 'Herceg Novi', KL: 'Kolašin', KO: 'Kotor', MK: 'Mojkovac', NK: 'Nikšić', PG: 'Podgorica',
    PL: 'Plav', PT: 'Petnjica', PŽ: 'Plužine', PV: 'Pljevlja', RO: 'Rožaje', ŠN: 'Šavnik', TV: 'Tivat',
    TZ: 'Tuzi', UL: 'Ulcinj', ZT: 'Zeta', ŽB: 'Žabljak',
  }), num(3)],
  sample: { area: 'PG', serial: '043' }, text: p => p.area + ' BJ' + p.serial,
  note: 'PG marks Podgorica. Twenty-five municipality prefixes from the linked area table are selectable, including the diacritics. The round device separates the area from the BJ series.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {band('MNE', 52, 110, '#236abd', <g />)}
    {p.area === 'PŽ' || p.area === 'ŠN' || p.area === 'ŽB' ? word(p.area, [67, 10, 106, 83]) : run(p.area, [67, 17, 106, 76], 'condensed', 6)}
    {dot(205, 55, 20, '#ed3c21')}
    {star(205, 55, 15, gold, 8)}
    {run('BJ' + p.serial, [236, 17, 263, 76], 'condensed', 11)}
  </> },
});
const northMacedonia = seriesStudy('MK', 'Ohrid · NMK band', 'OH #### AF', '1507',
  'OH identifies Ohrid. The red badge repeats the two fixed groups as ОХ and АФ in Cyrillic. The long blue strip reads NMK. The digits can change without changing the badge.', {
    draw: ({ parts: p }) => <>
      {band('NMK', 45, 110, '#1453c3', <g />)}
      {run('OH', [65, 18, 91, 73], 'standard', 6)}
      {panel([169, 35, 36, 41], '#ce2949')}
      {word('ОХ', [172, 38, 30, 14], gold)}
      {word('АФ', [172, 57, 30, 15], gold)}
      {run(p.serial + 'AF', [224, 18, 278, 73], 'standard', 5)}
    </>,
  });
const serbia = seriesStudy('RS', 'Subotica · SU', 'SU ###-FX', '014',
  'SU is repeated as СУ below the shield. The sampled three digits include a leading zero. The study preserves the FX pair and the SRB national strip.', {
    draw: ({ parts: p }) => <>
      {band('SRB', 41, 110, '#225db7', <g />)}
      {run('SU', [67, 17, 88, 76], 'standard', 13)}
      {shield([174, 22, 35, 42], red, divider('M15 1V34M2 16H28', 4, white))}
      {word('СУ', [177, 69, 30, 23])}
      {run(p.serial + '-FX', [227, 17, 270, 76], 'standard', 6)}
    </>,
  });
const slovenia = seriesStudy('SI', 'Ljubljana · LJ', 'LJ GF-###', '893',
  'LJ identifies the registration area. The municipal arms belong to the pictured example and are simplified here. The green outer rule and GF series are retained.', {
    edge: '#23822f', border: 4,
    draw: ({ parts: p }) => <>
      {euroBand('SLO', 55)}
      {run('LJ', [72, 17, 85, 76], 'standard', 6)}
      {shield([168, 32, 40, 47], white, <>
        {panel([3, 19, 24, 6], '#23643f')}
        {panel([7, 25, 16, 5], red)}
        {star(15, 14, 9, '#222d29')}
      </>, '#585b59')}
      {run('GF-' + p.serial, [217, 17, 279, 76], 'standard', 6)}
    </>,
  });
const kosovo = example('XK', {
  label: 'RKS · registration district', pattern: '01 999-AA',
  fields: [namedCodes('District', {
    '01': 'Pristina', '02': 'Mitrovica', '03': 'Peja', '04': 'Prizren', '05': 'Ferizaj', '06': 'Gjilan', '07': 'Gjakova',
  }), num(3), series(2, undefined, 'Suffix')],
  sample: { area: '01', serial: '620', series: 'AC' }, text: p => p.area + ' ' + p.serial + '-' + p.series,
  note: '01 identifies Pristina. The pictured RKS strip has no EU stars. All seven district codes are selectable. Suffix input checks Latin capitals. Earlier KS and UNMIK plates are separate.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {panel([2, 2, 45, 106], '#0c6ba5', 3)}
    {label('RKS', [6, 64, 37, 21], gold)}
    {run(p.area, [62, 17, 91, 76], 'condensed', 10)}
    {shield([174, 39, 32, 36], '#12518c', star(15, 17, 11, gold, 6), gold)}
    {run(p.serial + '-' + p.series, [223, 17, 276, 76], 'condensed', 7)}
  </> },
});
export const balkans = [
  region('AL', albania), region('BA', bosnia), region('GR', greece), region('HR', croatia),
  region('ME', montenegro), region('MK', northMacedonia), region('RS', serbia), region('SI', slovenia), region('XK', kosovo),
];
