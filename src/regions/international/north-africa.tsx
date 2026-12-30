import { displayDigits } from '../asia/plate-script';
import { choices, digits } from '../study';
import { black, divider, dot, example, label, num, region, run, star, stripes, white, word } from './model';
import { seriesStudy } from './series';

/** Algeria, JO 58 of 25 July 2021, pp. 22–23. This is a dated numbering table. */
const wilayas = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra', 'Béchar', 'Blida', 'Bouira',
  'Tamenghasset', 'Tébessa', 'Tlemcen', 'Tiaret', 'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel', 'Sétif', 'Saïda',
  'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa', 'Mostaganem', 'M’Sila', 'Mascara', 'Ouargla',
  'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arréridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued', 'Khenchela',
  'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla', 'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane',
  'Timimoun', 'Bordj Badji Mokhtar', 'Ouled Djellal', 'Béni Abbès', 'In Salah', 'In Guezzam', 'Touggourt', 'Djanet', 'El Meghaier', 'El Meniaâ',
];
const dzSource = [{ title: 'Journal officiel n° 58 · 25 July 2021, pp. 22–23', url: 'https://www.joradp.dz/FTP/jo-francais/2021/F2021058.pdf#page=22' }];
const algeria = example('DZ-auto', {
  id: 'rear', label: 'Rear · 2021 regulation table', pattern: '1–999999 114 16',
  fields: [num(6, 1), choices('category', 'Vehicle class', [
    'Passenger car', 'Truck', 'Van', 'Coach or bus', 'Tractor unit', 'Other tractor', 'Special vehicle', 'Trailer or semi-trailer', 'Motorcycle',
  ].map((name, i) => ({ value: String(i + 1), label: (i + 1) + ' · ' + name }))),
  digits('year', 'First circulation · last two digits (33 unknown)', 2),
  choices('area', 'Wilaya · table effective January 2022', wilayas.map((name, i) => {
    const value = String(i + 1).padStart(2, '0');
    return { value, label: value + ' · ' + name };
  }))],
  sample: { serial: '118675', category: '1', year: '14', area: '16' },
  text: p => [p.serial, p.category + p.year, p.area].join(' '), references: dzSource,
  note: 'The Algiers reference has class 1 and first-circulation year 14. Unknown year uses 33 under the 2021 amendment. Codes 49–58 took effect in January 2022. The 58 wilayas and nine classes reproduce that table. Later administrative changes are outside it. The flag, spacing and long shell follow the photographed car even when exploring other class codes.',
  sheet: { width: 480, height: 110, bg: '#f6b422', radius: 10, border: 2, draw: ({ parts: p }) => <>
    {run(p.serial, [16, 17, 210, 76], 'heavy', 3)}
    {run(p.category + p.year, [252, 17, 90, 76], 'heavy', 0)}
    {run(p.area, [355, 17, 69, 76], 'heavy', 1)}
    {stripes([436, 5, 35, 100], ['#118957', white], true)}
    {dot(453, 53, 13, '#ca293e')}{dot(457, 52, 11, white)}{star(458, 53, 6, '#ca293e')}
  </> },
});
const algeriaVan = seriesStudy('DZ', 'Front · Tipaza van', '#### 374 42', '1392',
  'A separate short-number specimen. Class 3 is a van and 42 identifies Tipaza. 74 is kept as printed and refers to first circulation. No issue date is inferred from it.', {
    id: 'front-van', width: 465, height: 110, box: [26, 14, 413, 82], face: 'narrow', tracking: 6, references: dzSource,
  });
const libya = seriesStudy('LY', 'Tripoli · Arabic legend', '5-######', '950171',
  'The Libya inscription is on the right of the Tripoli number group. This single-line study keeps the 5 prefix. Older Jamahiriya plates have different inscriptions and may carry two geographic numbers.', {
    width: 490, height: 107, box: [39, 24, 292, 59], face: 'condensed', tracking: 4,
    decoration: () => word('ليبيا', [352, 22, 97, 63]),
  });
const morocco = seriesStudy('MA-auto', 'Arabic series letter · district 11', '##### أ 11', '16883',
  'The serial, Arabic letter and two-digit district are separated by vertical rules. The editor holds أ and 11 fixed. Distinct Arabic letters and short districts are visible in the gallery.', {
    width: 520, height: 131, border: 3, radius: 12,
    draw: ({ parts: p }) => <>
      {run(p.serial, [31, 31, 217, 69], 'regular', 4)}
      {divider('M289 9V122M358 9V122', 3)}
      {word('أ', [307, 31, 32, 69])}
      {run('11', [393, 31, 94, 69], 'regular')}
    </>,
  });
const sudan = seriesStudy('SD-auto', 'Bilingual · 1 KH', '1KH #####', '67992',
  'Arabic-Indic and Western digits repeat one serial. The left block is read as 1 and خ over 1 KH. The country name appears in both scripts. This study keeps the printed allocation without inferring an office.', {
    width: 338, height: 159, radius: 11, border: 4,
    draw: ({ parts: p }) => <>
      {label('SUDAN', [20, 12, 105, 20], undefined, 'regular', 12)}
      {word('سودان', [200, 10, 118, 23])}
      {divider('M5 43H333', 3)}
      {word('١', [17, 54, 21, 32])}{word('خ', [66, 52, 27, 36])}
      {run('1KH', [22, 102, 86, 36], 'condensed', 26)}
      {run(displayDigits(p.serial, 'arabic'), [129, 53, 191, 59], 'arabic', 6)}
      {run(p.serial, [137, 119, 173, 21], 'condensed', 88)}
    </>,
  });
const tunisia = seriesStudy('TN-auto', 'National series · 102', '102 تونس ####', '7235',
  'تونس separates the national series from four serial digits. 102 is a series number. Diplomatic CD inscriptions use a separate design.', {
    width: 520, height: 112, bg: black, ink: white, radius: 7,
    draw: ({ parts: p }) => <>
      {run('102', [22, 23, 124, 66], 'condensed')}
      {word('تونس', [164, 18, 123, 76])}
      {run(p.serial, [310, 23, 178, 66], 'condensed')}
    </>,
  });
const sahrawi = seriesStudy('EH-car', 'Sahrawi · compact SH', 'SH40 ####', '4384',
  'The photographed rear of a Land Rover carries SH40 above 4384. The angled view makes the last digits and proportions provisional. This is one Sahrawi-issued style. Moroccan and UN mission formats are distinct and the geographic directory makes no claim about sovereignty.', {
    width: 250, height: 204, bg: '#ffce5e', border: 2, radius: 7, uncertain: true,
    draw: ({ parts: p }) => <>
      {run('SH40', [45, 17, 160, 68], 'condensed')}
      {run(p.serial, [40, 110, 170, 73], 'condensed', 7)}
    </>,
  });
export const northAfrica = [
  region('DZ', algeria, algeriaVan), region('EH', sahrawi), region('LY', libya), region('MA', morocco),
  region('SD', sudan), region('TN', tunisia),
];
