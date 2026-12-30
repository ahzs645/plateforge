import { choices, digits } from '../study';
import { band, black, divider, example, label, num, panel, region, run, star, stripes, white, word, yellow } from './model';

const jordan = example('JO', {
  id: 'compact-20', label: 'Private · series 20', pattern: '20 / 99999', fields: [num(5)],
  sample: { serial: '66934' }, text: p => '20 ' + p.serial,
  note: 'Series 20 sits above a five-digit number. The Arabic and Latin Jordan labels occupy the upper left. The prefix is retained from the compact passenger example.',
  sheet: {
    width: 310, height: 160, border: 1.3, edge: '#aaa9a1',
    draw: ({ parts: p }) => <>
      {word('الأردن', [10, 9, 76, 40])}
      {label('JORDAN', [10, 62, 77, 17], undefined, 'regular')}
      {run('20', [140, 14, 91, 55], 'standard')}
      {run(p.serial, [62, 87, 232, 57], 'standard', 9)}
    </>,
  },
});
const lebanon = example('LB', {
  label: 'Private · area letter', pattern: 'B 999999', fields: [choices('area', 'Registration area', [
    ['B', 'Beirut'], ['G', 'Jounieh'], ['T', 'Tripoli'], ['S', 'Sidon'], ['Z', 'Zahle'],
  ].map(([value, name]) => ({ value, label: value + ' · ' + name }))), num(6, 1)],
  sample: { area: 'B', serial: '720737' }, text: p => p.area + ' ' + p.serial,
  note: 'The long B example has a blue panel with a white cedar and a separate registration-area letter. Five documented area letters are offered. Earlier numbers and special series are outside this subset.',
  sheet: {
    width: 520, height: 110, border: 3,
    draw: ({ parts: p }) => <>
      {panel([4, 4, 42, 102], '#2796bf', 2)}
      {word('لبنان', [7, 11, 36, 20], white)}
      <path d="M25 38L14 48H19L10 56H16L8 65H22V72H28V65H42L34 56H40L31 48H36Z" fill={white} />
      {word('خصوصي', [7, 82, 36, 15], white)}
      {run(p.area, [66, 17, 52, 77])}
      {run(p.serial, [160, 16, 309, 79], 'narrow', 10)}
    </>,
  },
});
const israel = example('IL', {
  id: 'eight-digit', label: 'Private · eight-digit series', pattern: '999-99-999', fields: [num(8)],
  sample: { serial: '77550402' }, text: ({ serial: s }) => s.slice(0, 3) + '-' + s.slice(3, 5) + '-' + s.slice(5),
  note: 'Eight-digit civilian sequence associated with the 2017 change. Two gaps separate three, two and three digits on yellow. The small embossed stamps are omitted.',
  sheet: {
    width: 520, height: 110, bg: yellow, border: 1.6, edge: '#8c772f', ink: '#181919',
    draw: ({ parts: { serial: s } }) => <>
      {panel([4, 4, 52, 102], '#1155af', 3)}
      {stripes([12, 11, 36, 23], ['#124a9d', white, white, white, '#124a9d'])}
      {divider('M30 17L35 25H25ZM30 28L25 20H35Z', .9, '#124a9d')}
      {label('IL', [12, 40, 36, 27], white)}
      {word('ישראל', [10, 72, 40, 12], white)}
      {word('إسرائيل', [10, 86, 40, 15], white)}
      {run(s.slice(0, 3), [79, 17, 130, 77])}
      {run(s.slice(3, 5), [245, 17, 88, 77])}
      {run(s.slice(5), [365, 17, 130, 77])}
      {divider('M218 55H235M341 55H358', 6)}
    </>,
  },
});
const westBank = example('PS-long', {
  id: 'west-bank-a', label: 'West Bank · A series', pattern: '9-9999-A', fields: [num(5)],
  sample: { serial: '10123' }, text: ({ serial: s }) => s.slice(0, 1) + '-' + s.slice(1) + '-A',
  note: 'Guide illustration for the 2018 West Bank long series. The example ends in A. Five serial digits are split after the first. A vertical divider precedes ف and P at right.',
  sheet: {
    width: 520, height: 110, ink: '#267747', border: 3,
    draw: ({ parts: { serial: s } }) => <>
      {run(s.slice(0, 1), [24, 18, 45, 74])}
      {run(s.slice(1), [113, 18, 162, 74])}
      {divider('M80 61H94M316 61H344', 9)}
      {run('A', [366, 18, 51, 74])}
      {divider('M440 15V95M450 51H495', 2)}
      {run('ف', [448, 20, 49, 26], 'arabic')}
      {label('P', [454, 59, 36, 35], undefined, 'regular')}
    </>,
  },
});
const gaza = example('PS', {
  id: 'gaza-01', label: 'Gaza Strip · flag panel', pattern: '3-9999-01', fields: [num(4)],
  sample: { serial: '5021' }, text: p => '3-' + p.serial + '-01',
  note: 'The photographed car carries 3-5021-01 and a Palestinian flag on the right. The guide attributes the design to 2021. The small lettering under the flag and exact proportions are difficult to resolve.',
  uncertain: true,
  sheet: {
    width: 520, height: 110, border: 3,
    draw: ({ parts: p }) => <>
      {run('3-' + p.serial + '-01', [22, 17, 386, 76], 'narrow', 7)}
      {stripes([431, 23, 69, 42], [black, white, '#188149'])}
      <path d="M431 23L461 44L431 65Z" fill="#ce2336" />
      {label('PALESTINE', [429, 72, 73, 15], undefined, 'narrow')}
    </>,
  },
});
function SyriaFlag({ x, y, w }: { x: number; y: number; w: number }) {
  return <g transform={`translate(${x} ${y}) scale(${w / 60})`}>
    {stripes([0, 0, 60, 30], ['#087344', white, '#151619'])}
    {[17, 30, 43].map(cx => <g key={cx}>{star(cx, 15, 4.6, '#bc2234')}</g>)}
  </g>;
}
const syriaLong = example('SY-long', {
  id: 'flag-long', label: 'Flag panel · long', pattern: '99 SYR 99999', fields: [digits('prefix', 'First two digits', 2), num(5)],
  sample: { prefix: '12', serial: '12345' }, text: p => p.prefix + ' ' + p.serial,
  references: [{ title: 'SANA · production report, 25 September 2025', url: 'https://sana.sy/locals/2293283/' }],
  note: 'Illustrated seven-digit design with three red stars. SANA documents the change from governorate names to a national design and shows the right-hand group on the long plates. The first pair comes from the illustration. No prefix assignment is inferred.',
  sheet: {
    width: 520, height: 110, border: 4,
    draw: ({ parts: p }) => <>
      {run(p.prefix, [23, 17, 110, 76], 'standard', 6)}
      {word('سورية', [149, 13, 56, 20])}
      <SyriaFlag x={151} y={41} w={53} />
      {label('SYR', [149, 76, 56, 20])}
      {run(p.serial, [220, 17, 276, 76], 'standard', 7)}
    </>,
  },
});
const syriaShort = example('SY-factory', {
  id: 'flag-short', label: 'Flag panel · compact', pattern: '999 / 9999', fields: [digits('prefix', 'Upper digits', 3), num(4)],
  sample: { prefix: '536', serial: '4091' }, text: p => p.prefix + ' ' + p.serial,
  note: 'The front example in SANA’s Damascus factory photograph shows 536 above 4091 with the flag at upper centre. The 3 + 4 grouping differs from the long illustration. Production evidence alone cannot date first registration. Physical size unverified.',
  sheet: {
    width: 300, height: 218, border: 4, radius: 12,
    draw: ({ parts: p }) => <>
      {run(p.prefix, [22, 19, 106, 56])}
      <SyriaFlag x={142} y={32} w={55} />
      {word('سورية', [204, 25, 71, 25])}
      {label('SYR', [204, 58, 71, 24])}
      {run(p.serial, [21, 95, 255, 95], 'narrow', 15)}
    </>,
  },
});

const turkiye = example('TR', {
  id: 'two-four', label: 'Private · two letters, four digits', pattern: '48 TM 3013',
  fields: [choices('province', 'Province code', Array.from({ length: 81 }, (_, i) => String(i + 1).padStart(2, '0'))),
    ...[1, 2].map(n => choices('letter' + n, 'Series ' + n, [...'ABCDEFGHIJKLMNOPRSTUVYZ'])), num(4)],
  sample: { province: '48', letter1: 'T', letter2: 'M', serial: '3013' },
  text: p => p.province + ' ' + p.letter1 + p.letter2 + ' ' + p.serial,
  note: 'The Muğla example starts with 48. This is one of several series lengths. Codes 01–81 are available as structural examples. Individual provincial series assignments and reserved groups are unverified.',
  sheet: {
    width: 520, height: 110, border: 2.5,
    draw: ({ parts: p }) => <>
      {band('TR', 44, 110, '#1461ab', <g />)}
      {run(p.province, [55, 17, 98, 75], 'standard')}
      {run(p.letter1 + p.letter2, [166, 17, 97, 75], 'standard')}
      {run(p.serial, [280, 17, 223, 75], 'standard', 6)}
    </>,
  },
});
export const levant = [
  region('JO', jordan), region('LB', lebanon), region('IL', israel),
  region('PS', westBank, gaza), region('SY', syriaLong, syriaShort), region('TR', turkiye),
];
