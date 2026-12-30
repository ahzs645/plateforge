import { displayDigits } from '../asia/plate-script';
import { choices } from '../study';
import { divider, example, label, num, panel, region, run, white, word } from './model';

export const EGYPT_PAIRS: Record<string, string> = {
  A: 'أ', B: 'ب', G: 'ج', D: 'د', R: 'ر', S: 'س', C: 'ص', T: 'ط', E: 'ع', F: 'ف', K: 'ق', L: 'ل', M: 'م', N: 'ن', H: 'هـ', W: 'و', Y: 'ي',
};
const letters = Object.entries(EGYPT_PAIRS).map(([value, arabic]) => ({ value, label: value + ' · ' + arabic }));
const positions = ['first', 'second', 'third'];
const cairo = example('EG', {
  id: 'cairo-bilingual', label: 'Cairo · early bilingual', pattern: '999 A B T · two scripts',
  fields: [num(3), ...positions.map((key, index) => choices(key, 'Letter ' + (index + 1) + ' from left', letters))],
  sample: { serial: '846', first: 'A', second: 'B', third: 'T' },
  text: p => [p.serial, p.first, p.second, p.third].join(' '),
  note: 'This early Cairo example has a blue header and small Western equivalents below the Arabic registration. Letter controls and the Latin transcription use physical left-to-right positions. The Egyptian mapping differs from the Saudi one. Other governorate systems use different lengths and prefixes.',
  sheet: {
    width: 350, height: 176, bg: '#f6f2de', ink: '#1d2022', border: 3,
    draw: ({ parts: p }) => <>
      {panel([3, 3, 344, 61], '#399fbc', 3)}
      {divider('M4 65H346', 2)}
      {label('EGYPT', [39, 19, 102, 27], undefined, 'narrow', 24)}
      {word('مصر', [213, 13, 105, 37])}
      <path d="M175 69V168" strokeWidth="8" strokeDasharray="18 12" stroke={white} />
      {[...p.serial].map((c, i) => <g key={i}>
        {run(displayDigits(c, 'arabic'), [23 + i * 49, 77, 38, 57], 'arabic')}
        {run(c, [29 + i * 49, 142, 26, 22])}
      </g>)}
      {positions.map((key, i) => <g key={key}>
        {run(EGYPT_PAIRS[p[key]], [189 + i * 49, 77, 43, 57], 'arabic')}
        {run(p[key], [198 + i * 49, 142, 26, 22])}
      </g>)}
    </>,
  },
});
export const egypt = region('EG', cairo);
