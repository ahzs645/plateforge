import type { Parts } from '../../core/types';
import { displayDigits } from '../asia/plate-script';
import { choices } from '../study';
import { otherEmirates } from './emirates';
import { black, divider, dot, example, label, num, panel, region, run, vertical, white, word } from './model';

export const SAUDI_PAIRS: Record<string, string> = {
  A: 'ا', B: 'ب', J: 'ح', D: 'د', R: 'ر', S: 'س', X: 'ص', T: 'ط', E: 'ع', G: 'ق', K: 'ك', L: 'ل', Z: 'م', N: 'ن', H: 'هـ', U: 'و', V: 'ى',
};
const saudiLetters = Object.entries(SAUDI_PAIRS).map(([value, arabic]) => ({ value, label: value + ' · ' + arabic }));
const saudis = ['first', 'second', 'third'];
export const saudiSeries = (p: Parts, arabic = false) => saudis.map(k => arabic ? SAUDI_PAIRS[p[k]] : p[k]).join('');

export function Palm() {
  return <g data-role="simplified-palm">
    <path d="M0 1L-1 12H1L0 1M0 3Q-3 -5 -11 2Q-5 0 0 5Q7 -1 11 2Q3 -5 0 3M0 2Q-3 -7 -8 -5Q-4 -4 0 3Q4 -4 8 -5Q2 -7 0 2" />
    {divider('M-8 7Q0 18 8 17M8 7Q0 18 -8 17', 1.6)}
  </g>;
}
const saudi = example('SA', {
  id: 'private-long', label: 'Private · long bilingual', pattern: '1234 ABC · two scripts',
  fields: [num(4, 1), ...saudis.map((field, i) => choices(field, 'Letter ' + (i + 1) + ' from left', saudiLetters))],
  sample: { serial: '4734', first: 'A', second: 'G', third: 'J' },
  text: p => p.serial + ' ' + saudiSeries(p),
  note: 'The long illustration has four digits on the left and three letter pairs on the right of the KSA panel. Both rows follow physical left-to-right positions. In this 17-letter mapping م pairs with Z and ق with G. The palm and circle are schematic.',
  sheet: {
    width: 520, height: 110, border: 2, radius: 9,
    draw: ({ parts: p }) => <>
      {divider('M235 3V107M311 3V107M3 55H235M311 55H517', 1.9)}
      {[...(p.serial ?? '')].map((digit, index) => {
        const x = 103 + (index - (p.serial.length - 1) / 2) * 46;
        return <g key={index}>
          {run(displayDigits(digit, 'arabic'), [x, 11, 30, 36], 'arabic')}
          {run(digit, [x, 63, 30, 35])}
        </g>;
      })}
      {saudis.map((key, index) => <g key={key}>
        {run(SAUDI_PAIRS[p[key]], [340 + 50 * index, 11, 38, 35], 'arabic')}
        {run(p[key], [340 + 50 * index, 64, 38, 34])}
      </g>)}
      <g transform="translate(273 18)"><Palm /></g>
      {word('السعودية', [246, 39, 54, 14])}
      {label('KSA', [248, 59, 50, 16])}
      {dot(292, 90, 9)}
    </>,
  },
});
const oman = example('OM', {
  label: 'Private · D series', pattern: '1–5 digits · D / د', fields: [num(5, 1)],
  sample: { serial: '340' }, text: p => p.serial + ' D',
  note: 'The yellow reference shows 340 in the left compartment, D and د in the middle, and Oman at right. This study retains the single observed pair. A mounting point between the letters is omitted.',
  sheet: {
    width: 520, height: 110, bg: '#ecbf25', ink: '#12121a', border: 3,
    draw: ({ parts: p }) => <>
      {divider('M199 4V106M323 4V106', 3)}
      {run(p.serial, [10, 16, 179, 78])}
      {run('D', [207, 33, 41, 43], 'sans')}
      {run('د', [275, 30, 39, 46], 'arabic')}
      {word('عمان', [335, 22, 169, 63])}
    </>,
  },
});
const kuwait = example('KW', {
  id: 'series-1', label: 'Private · compact series 1', pattern: '1 / 9999', fields: [num(4)],
  sample: { serial: '2071' }, text: p => '1 ' + p.serial,
  note: 'A compact example of the 2007-style passenger design. The series digit sits by the Arabic state name above a separate four-digit serial. The stack at left spells KUWAIT. Other series and long shells need separate evidence.',
  sheet: {
    width: 305, height: 156, radius: 10, border: 3,
    draw: ({ parts: p, ink }) => <>
      {divider('M44 4V152')}
      {vertical('KUWAIT', [10, 13, 27, 140], ink, 'regular')}
      {run('1', [80, 13, 44, 44], 'standard')}
      {word('دولة الكويت', [145, 12, 147, 46])}
      {run(p.serial, [67, 72, 216, 67], 'standard', 7)}
    </>,
  },
});
const bahrain = example('BH', {
  label: 'Private · six digits', pattern: '999999', fields: [num(6)],
  sample: { serial: '539228' }, text: p => p.serial,
  note: 'The photographed long plate uses blue digits, the national flag on the left and a small Arabic and English legend on the right. This example supplies no district coding.',
  sheet: {
    width: 520, height: 110, border: 2.5, ink: '#222a5a',
    draw: ({ parts: p }) => <>
      {panel([23, 31, 75, 49], white)}
      <path fill="#d9142a" d={'M98 31H46' + 'l9 4.9 -9 4.9'.repeat(5) + 'H98Z'} />
      {divider('M23 31H98V80H23Z', .8, black)}
      {run(p.serial, [107, 16, 273, 78], 'narrow', 5)}
      {word('البحرين', [395, 15, 95, 31])}
      {label('BAHRAIN', [395, 70, 94, 23], undefined, 'narrow')}
    </>,
  },
});
const dubai = example('AE', {
  id: 'dubai-j', label: 'Dubai · long J series', pattern: 'J · 9999', fields: [num(4)],
  sample: { serial: '5914' }, text: p => 'J ' + p.serial,
  note: 'Dubai long plate with a single J at left and a stacked bilingual city name. The 08 / 2018 mark on the photographed plate is omitted. It cannot date the design. Other emirates issue different plates.',
  sheet: {
    width: 520, height: 110, radius: 8,
    draw: ({ parts: p }) => <>
      {run('J', [24, 17, 59, 77])}
      {word('دبي', [102, 12, 114, 39])}
      {label('DUBAI', [102, 64, 114, 31], undefined, 'narrow', 6)}
      {run(p.serial, [263, 14, 228, 83], 'narrow', 14)}
    </>,
  },
});
const yemen = example('YE', {
  id: 'blue-2', label: 'Private · blue, code 2', pattern: '2 | 99999 · two scripts', fields: [num(5)],
  sample: { serial: '23857' }, text: p => '2 ' + p.serial, uncertain: true,
  note: 'The worn blue example shows code 2 and 23857 below a private-use header. Both numerals are repeated in Western digits. Issuing control and local changes prevent a single national date assignment.',
  sheet: {
    width: 320, height: 150, bg: '#4ba3d9', ink: '#10202a', border: 2,
    draw: ({ parts: p }) => <>
      {word('خصوصي', [23, 10, 106, 29])}
      {divider('M149 28H167M3 47H317M61 47V147', 2.5)}
      {word('اليمن', [186, 9, 105, 28])}
      {run('٢', [14, 53, 32, 46], 'arabic')}
      {run('2', [14, 108, 32, 31])}
      {run(displayDigits(p.serial, 'arabic'), [99, 53, 178, 46], 'arabic', 13)}
      {run(p.serial, [99, 108, 178, 31], 'standard', 35)}
    </>,
  },
});
export const gulf = [
  region('SA', saudi), region('OM', oman), region('KW', kuwait), region('BH', bahrain),
  region('AE', dubai, ...otherEmirates), region('YE', yemen),
];
