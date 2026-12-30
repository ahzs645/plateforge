import { asciiDigits } from '../asia/plate-script';
import type { StudyWord } from '../../templates/study';
import { choices, digits, type StudyField } from '../study';
import { black, divider, dot, example, label, num, region, run, white, word } from './model';
import { seriesStudy } from './series';

const whiteOnBlack = { bg: '#101214', ink: '#f9fafb', border: 0 };

/** Public registration check-letter rule used here only for the sampled SNB passenger series. */
export function singaporeSuffix(input: string) {
  const s = asciiDigits(input);
  if (!/^[1-9]\d{0,3}$/.test(s)) return '';
  const [a, b, c, d] = Array.from(s.padStart(4, '0'), Number);
  const index = (14 * 9 + 2 * 4 + a * 5 + b * 4 + c * 3 + d * 2) % 19;
  return 'AZYXUTSRPMLKJHGEDCB'[index];
}
const singapore = example('SG', {
  id: 'snb', label: 'SNB · computed check letter', pattern: 'SNB 1–9999 + check letter',
  fields: [num(4, 1)], validate: p => singaporeSuffix(p.serial) ? null : 'Enter 1 to 9999 without leading zeros.',
  sample: { serial: '9538' }, text: p => 'SNB' + p.serial + singaporeSuffix(p.serial),
  references: [{ title: 'Land Transport Authority · vehicle registration numbers', url: 'https://onemotoring.lta.gov.sg/content/onemotoring/home/buying/upfront-vehicle-costs/vehicle-registration-number--vrn-.html' }],
  note: 'The photographed SNB9538E confirms the final E for this example. The editor updates the letter as the number changes using the ordinary passenger rule described in the linked registration overview. Special prefixes may use different rules.',
  sheet: {
    ...whiteOnBlack, width: 500, height: 98,
    draw: ({ parts: p }) => run('SNB' + p.serial + singaporeSuffix(p.serial), [15, 15, 470, 68], 'standard', 13),
  },
});
const malaysia = seriesStudy('MY', 'WDP · four digits', 'WDP ####', '3194',
  'White characters on a black field. The W prefix is associated with Kuala Lumpur. This example fixes the full WDP sequence. East Malaysia and later format variations are separate.', {
    ...whiteOnBlack, face: 'standard', box: [76, 20, 368, 70], tracking: 6,
  });
const brunei = seriesStudy('BN', 'KN series · compact', 'KN ###', '232',
  'An undated black KN example, photographed with three white digits on a tall shell. The KN series is retained. No date or vehicle use is inferred from the photo alone.', {
    ...whiteOnBlack, width: 305, height: 154, radius: 17, box: [18, 36, 269, 73], face: 'standard', tracking: 5,
  });
const indonesia = example('ID', {
  label: 'Riau · white BM series', pattern: 'BM 9999 RQ',
  fields: [num(4), choices('month', 'Expiry month', Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))),
    digits('year', 'Expiry year · last two digits', 2)],
  sample: { serial: '1517', month: '08', year: '26' }, text: p => 'BM ' + p.serial + ' RQ',
  note: 'The white BM 1517 RQ plate has a smaller 08·26 marking on the bottom line. Expiry is separate from the copied serial and from issue chronology. BM is associated with Riau.',
  sheet: {
    width: 430, height: 135, border: 3,
    draw: ({ parts: p }) => <>
      {run('BM', [23, 13, 74, 72])}
      {run(p.serial, [143, 12, 142, 72])}
      {run('RQ', [336, 13, 71, 72])}
      {label(p.month, [161, 101, 43, 22], undefined, 'sans', 10)}
      {dot(215, 112, 3)}
      {label(p.year, [226, 101, 43, 22], undefined, 'sans', 10)}
    </>,
  },
});
const laos = seriesStudy('LA', 'Khammouane · orange', 'ກກ ####', '0394',
  'The source shows a two-letter Lao prefix with four Western digits and an upper province name. The small photograph makes the Khammouane reading and colour approximate. Leading zero retained.', {
    width: 340, height: 140, bg: '#f7ac20', ink: '#1f160d', border: 2, uncertain: true,
    draw: ({ parts: p }) => <>
      {word('ຄໍາມ່ວນ', [99, 12, 142, 34])}
      {word('ກກ', [20, 62, 90, 65])}
      {run(p.serial, [141, 61, 180, 66], 'standard', 6)}
    </>,
  });
const myanmar = seriesStudy('MM', 'Yangon · YGN-36', 'YGN-36 5J-####', '1638',
  'YGN-36 appears above the serial on the black two-line example. The small lower model legend in this photograph reads TOYOTA WISH and is retained only for this study.', {
    ...whiteOnBlack, width: 340, height: 140, border: 3,
    draw: ({ parts: p }) => <>
      {label('YGN-36', [89, 12, 162, 20], undefined, 'sans', 23)}
      {run('5J-' + p.serial, [23, 43, 294, 61], 'regular', 4)}
      {label('TOYOTA WISH', [108, 115, 124, 14], undefined, 'narrow', 16)}
    </>,
  });
const burmese = '၀၁၂၃၄၅၆၇၈၉';
const burmeseNumber = (s: string) => s.replace(/[၀-၉]/g, n => String(burmese.indexOf(n)));
const oldSerial = num(4);
const myanmarOld = example('MM-old', {
  id: 'archive-2b', label: 'Archive · 2B with Burmese digits', pattern: '2B/9999',
  fields: [{ ...oldSerial, accepts: s => oldSerial.accepts(burmeseNumber(s)) }],
  sample: { serial: '6456' }, text: p => '2B/' + burmeseNumber(p.serial),
  uncertain: true,
  note: 'The guide calls the upper line numeric. The smaller Latin line reads 2B/6456. The second Burmese sign is provisionally read as ခ. Both rows update from the same four digits. No place or issue year is assigned.',
  sheet: { ...whiteOnBlack, width: 308, height: 139, draw: ({ parts: p }) => {
    const digits = burmeseNumber(p.serial);
    return <>
      {word('၂ခ', [23, 47, 73, 52])}
      {divider('M114 32L110 100', 7)}
      {[...digits].map((digit, i) => /[0-9]/.test(digit) &&
        <g key={i}>{word(burmese[Number(digit)] as StudyWord, [125 + i * 41, 34, 37, 64])}</g>)}
      {label('2B/' + digits, [99, 109, 110, 19], undefined, 'sans')}
    </>;
  } },
});
const thailand = seriesStudy('TH', 'Chachoengsao · กท', 'กท ####', '2058',
  'The Chachoengsao specimen has a two-letter Thai series followed by Western numerals. The province is printed below in Thai. No number is prefixed to this series.', {
    width: 340, height: 150, border: 3,
    draw: ({ parts: p }) => <>
      {word('กท', [38, 21, 94, 58])}
      {run(p.serial, [164, 21, 157, 58], 'standard', 7)}
      {word('ฉะเชิงเทรา', [69, 99, 202, 34])}
    </>,
  });
const cambodia = seriesStudy('KH', 'Phnom Penh · 2AB', '2AB-####', '3146',
  'The left side names Phnom Penh in Khmer above red Latin lettering. The 2AB passenger series has a narrow blue underline. The source is a cropped photograph.', {
    width: 490, height: 145, ink: '#173364', border: 2, radius: 3, box: [187, 42, 282, 61], tracking: 12,
    decoration: () => <>
      {word('ភ្នំពេញ', [20, 36, 142, 42])}
      {label('PHNOM PENH', [23, 92, 141, 16], '#a82522', 'sans', 8)}
      {divider('M220 112H429', 2, '#214ba0')}
    </>,
  });
const philippines = seriesStudy('PH', 'CBC · four digits', 'CBC ####', '2080',
  'The photographed CBC 2080 shows three letters and four digits in black on a white field. The study fixes the letter group. Older lengths and separately coded classes remain outside it.', {
    width: 390, height: 140, box: [16, 35, 354, 73], tracking: 13, border: 2,
  });

const taiwanDigits: StudyField = {
  field: { key: 'serial', label: 'Four digits · no 4', maxLength: 4 },
  generate: rng => Array.from({ length: 4 }, (_, i) => rng.pick(i ? '012356789' : '12356789')).join(''),
  accepts: v => /^(?!0000)[012356789]{4}$/.test(asciiDigits(v)),
};
const taiwan = example('TW', {
  label: 'ATD · passenger', pattern: 'ATD-9999', fields: [taiwanDigits], sample: { serial: '8363' }, text: p => 'ATD-' + p.serial,
  note: 'The source labels a blurred three-letter, four-digit example ATD-8363. This series omits the digit 4. Earlier plates and particular withheld combinations are outside the rule.',
  uncertain: true,
  sheet: {
    width: 380, height: 160, border: 2, edge: '#999995',
    draw: ({ parts: p }) => run('ATD-' + p.serial, [20, 40, 340, 79], 'narrow', 6),
  },
});
const hkSource = { title: 'Transport Department · registration marks and number plates', url: 'https://www.td.gov.hk/en/public_services/licences_and_permits/registration_marks_and_number_plates/index.html' };
const hongKong = example('HK', {
  label: 'PR · front and rear', pattern: 'PR 1–9999', fields: [num(4, 1), choices('side', 'Vehicle end', ['Rear', 'Front'])],
  sample: { serial: '278', side: 'Rear' }, text: p => 'PR ' + p.serial,
  references: [hkSource], validate: p => asciiDigits(p.serial)[0] === '0' ? 'Use 1 to 9999 with no leading zero.' : null,
  note: 'The photographed PR 278 has black characters on yellow at the rear. Front shows the corresponding white plate. This covers the ordinary PR series. Cross-border permits are separate.',
  sheet: {
    width: 510, height: 120, bg: '#ffdf24', ink: black, border: 2, edge: '#807772',
    draw: ({ parts: p, bg }) => <>
      {p.side === 'Front' && bg === '#ffdf24' && <rect x="4" y="4" width="502" height="112" rx="4" fill={white} />}
      {run('PR ' + p.serial, [49, 19, 412, 82], 'sans', 13)}
    </>,
  },
});
const macao = seriesStudy('MO', 'Motorcycle · MD', 'MD ##-##', '3207',
  'A two-row MD motorcycle plate from Macao. The upper letters are centred over two pairs of digits. The tiny manufacturer inscription and fasteners are omitted.', {
    ...whiteOnBlack, width: 220, height: 146, radius: 4, border: 1.5, edge: '#a2a3a0',
    draw: ({ parts: p }) => <>
      {run('MD', [56, 11, 108, 55], 'standard')}
      {run(p.serial.slice(0, 2) + '-' + p.serial.slice(2), [11, 78, 198, 55], 'standard')}
    </>,
  });
export const eastAsia = [
  region('SG', singapore), region('MY', malaysia), region('BN', brunei), region('ID', indonesia),
  region('LA', laos), region('MM', myanmar, myanmarOld), region('TH', thailand), region('KH', cambodia), region('PH', philippines),
  region('TW', taiwan), region('HK', hongKong), region('MO', macao),
];
