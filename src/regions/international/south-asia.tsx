import type { StudyWord } from '../../templates/study';
import { displayDigits } from '../asia/plate-script';
import { choices } from '../study';
import { divider, dot, example, label, num, panel, region, run, star, white, word } from './model';
import { seriesStudy } from './series';

const afghanistan = seriesStudy('AF', 'Kabul · private', 'KBL ##### PRV', '11585',
  'The example pairs Kabul in local script with KBL and the private marker ش with PRV. Five numerals appear twice. The building is schematic. The separate barred character between Kabul and the digits is retained as a study of the pictured mark.', {
    width: 335, height: 138, border: 3, uncertain: true,
    draw: ({ parts: p }) => <>
      {word('کابل', [9, 11, 78, 33])}
      <g data-role="architecture" fill="#828389">
        {panel([22, 66, 56, 11], '#a0a1a2')}
        {divider('M19 80H79M27 65V60H43V65M55 65V60H72V65M46 77V48H53V77M49 48V44', 1.5, '#707174')}
        {[24, 28, 32, 36, 40, 44, 54, 58, 62, 66, 70, 74].map(x => <rect key={x} x={x} y="69" width="1.7" height="8" fill={white} />)}
      </g>
      {label('KBL', [12, 94, 74, 31], undefined, 'standard', 8)}
      {run('۵', [91, 50, 28, 41], 'persian')}
      {divider('M94 39H115M94 99H115', 4)}
      {run(displayDigits(p.serial, 'persian'), [126, 11, 143, 51], 'persian', 7)}
      {run(p.serial, [125, 72, 145, 53])}
      {word('ش', [283, 9, 36, 33])}
      {label('PRV', [278, 104, 45, 20], undefined, 'standard', 3)}
    </>,
  });
const pakistan = seriesStudy('PK', 'Islamabad · ICT', 'CH-###', '056',
  'The short CH series is specific to this Islamabad specimen. Single-line number above ICT-ISLAMABAD and a simplified Faisal Mosque panel at left. Pakistan’s provincial systems have separate formats.', {
    width: 432, height: 110, ink: '#0b0d18', border: 3,
    box: [112, 12, 303, 55], face: 'standard', tracking: 23,
    decoration: () => <>
      <g data-role="architecture">
        {panel([5, 5, 98, 100], '#80acca', 2)}
        {[21, 37, 73, 88].map((x, i) => <path key={x} d={`M${x - 2} 95V34L${x} ${11 + i * 4}L${x + 2} 34V95Z`} fill="#d2dce7" stroke="#172948" strokeWidth="1.1" />)}
        <path d="M15 98L55 58L94 98Z" fill="#e0e6ed" stroke="#172849" strokeWidth="2" />
        {divider('M55 55L43 98M55 58L71 98M10 99H97', 2, '#172948')}
      </g>
      {label('ICT-ISLAMABAD', [116, 76, 295, 23], undefined, 'sans', 9)}
    </>,
  });
const india = seriesStudy('IN', 'Karnataka · KA 19', 'KA 19 P ####', '8488',
  'KA identifies Karnataka. The office number and one-letter P series are held to the photographed arrangement, with IND at left. Other series lengths and the separate BH system are outside this study.', {
    width: 415, height: 103, border: 3, radius: 9,
    box: [48, 22, 345, 58], tracking: 4,
    decoration: () => label('IND', [12, 41, 31, 18], '#15233c', 'regular'),
  });
const sriLanka = seriesStudy('LK', 'Compact · CBO series', 'CBO ####', '9847',
  'CBO sits above 9847 in this small angled photo. The top line is difficult to distinguish from CB0. No province panel is inferred from the surrounding trim.', {
    width: 250, height: 213, ink: '#142233', border: 2, uncertain: true,
    draw: ({ parts: p }) => <>{run('CBO', [43, 17, 164, 76], 'narrow', 10)}{run(p.serial, [24, 113, 202, 77], 'narrow', 8)}</>,
  });

const bengali = '০১২৩৪৫৬৭৮৯';
const toBengali = (s: string) => s.replace(/\d/g, n => bengali[Number(n)]);
const fromBengali = (s: string) => s.replace(/[০-৯]/g, n => String(bengali.indexOf(n)));
const fourDigits = num(4);
const bangladesh = example('BD', {
  id: 'dhaka-ga', label: 'Dhaka Metro · Ga', pattern: 'ঢাকা মেট্রো-গ / ৩১-৯৯৯৯',
  fields: [{ ...fourDigits, accepts: value => fourDigits.accepts(fromBengali(value)) }],
  sample: { serial: '9957' }, text: p => 'ঢাকা মেট্রো-গ ৩১-' + toBengali(p.serial),
  note: 'The photographed two-line plate has Dhaka Metro and গ above series 31. Its last digit is cropped at right and read with the source caption. The serial field accepts Bengali and Western digits.',
  uncertain: true,
  sheet: {
    width: 320, height: 180, border: 2, radius: 5,
    draw: ({ parts: p }) => <>
      {word('ঢাকা', [18, 29, 94, 45])}
      {word('মেট্রো', [119, 22, 119, 54])}
      {divider('M244 47H256', 4)}
      {word('গ', [264, 26, 36, 43])}
      {['৩', '১', ...toBengali(p.serial)].map((digit, i) =>
        <g key={i}>{bengali.includes(digit) && word(digit as StudyWord, [18 + i * 45 + (i >= 2 ? 22 : 0), 99, 40, 59])}</g>)}
      {divider('M108 130H125', 6)}
    </>,
  },
});
const nepal = seriesStudy('NP', 'Bagmati · embossed', 'B AA####', '4777',
  'This white example carries BAGMATI, the B class letter and AA before four digits. The serial is kept in Latin script as photographed. Earlier Devanagari layouts and identification chips are outside the study.', {
    width: 400, height: 94, border: 2, ink: '#171820', box: [63, 32, 313, 49], tracking: 10,
    decoration: () => <>
      <path fill="#c82641" stroke="#283f88" strokeWidth="1.8" d="M20 15L48 30H34L49 46H20Z" />
      {dot(27, 27, 2.7, white)}{star(28, 39, 4, white, 8)}
      {label('NEP', [20, 51, 28, 11])}
      {label('BAGMATI', [156, 10, 87, 12], undefined, 'sans', 21)}
    </>,
  });
const bhutan = example('BT', {
  label: 'Private · red BP series', pattern: 'BP-2-A9999',
  fields: [choices('office', 'Registration region', ['Western', 'Central', 'Southern', 'Eastern']
    .map((name, i) => ({ value: String(i + 1), label: (i + 1) + ' · ' + name }))), num(4)],
  sample: { office: '2', serial: '7662' }, text: p => 'BP-' + p.office + '-A' + p.serial,
  references: [{ title: 'Global Plate Collector · Dzongkha legend and four codes', url: 'https://globalplatecollector.com/plates/bhutan' }],
  note: 'A red private registration photographed in the BP series. The central-region example uses 2 and A7662. The fixed Dzongkha word is shaped as a unit. The four-region scheme is source-attributed.',
  sheet: {
    width: 385, height: 145, bg: '#b7271c', ink: white, border: 3, radius: 1,
    draw: ({ parts: p }) => <>
      {word('སྒེར་འཁོར', [93, 7, 199, 59])}
      {run('BP-' + p.office + '-A' + p.serial, [14, 78, 357, 51], 'standard', 5)}
    </>,
  },
});
const maldives = seriesStudy('MV', 'Commercial · C series', 'A B0 A / C####', '1098',
  'White C1098 under a smaller three-part heading on black. The centre of the heading could read B0 or BO. This commercial example is preserved separately from ordinary P plates.', {
    bg: '#121a26', ink: white, width: 272, height: 145, radius: 2, border: 2, uncertain: true,
    draw: ({ parts: p }) => <>
      {label('A B0 A', [54, 13, 164, 42], white, 'sans')}
      {run('C' + p.serial, [18, 66, 236, 64], 'sans', 3)}
    </>,
  });
export const southAsia = [
  region('AF', afghanistan), region('PK', pakistan), region('IN', india), region('LK', sriLanka),
  region('BD', bangladesh), region('NP', nepal), region('BT', bhutan), region('MV', maldives),
];
