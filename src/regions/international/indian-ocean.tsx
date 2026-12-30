import { choices, digits } from '../study';
import { black, blue, dot, example, label, namedCodes, num, panel, region, run, star, stripes, white, yellow } from './model';
import { seriesStudy } from './series';

const comoros = seriesStudy('KM-auto', '73 suffix · crescent', '### CF 73', '555',
  'The guide attributes 73 to Grande Comore. Other references are more tentative about this association. This example retains the full CF and 73 groups. KM beneath the flag and COMORES below the crescent are separate legends.', {
    width: 520, height: 112, ink: white, bg: '#171716', radius: 10, border: 3, box: [103, 16, 334, 80], face: 'heavy', tracking: 4,
    draw: ({ bg, ink }, line) => <>
      {dot(64, 43, 32, ink)}{dot(76, 43, 32, bg)}
      {[25, 38, 51, 64].map(y => <g key={y}>{star(66, y, 5.8, ink)}</g>)}
      {label('COMORES', [25, 83, 66, 10])}
      {run(line, [102, 15, 334, 80], 'heavy', 3)}
      {stripes([451, 29, 51, 29], [yellow, white, '#c31b31', blue])}
      <path d="M451 29L474 43L451 58Z" fill="#08784e" />{star(459, 43, 4, white)}
      {label('KM', [456, 69, 42, 19])}
    </>,
  });
const madagascar = example('MG', {
  label: 'Province initial · dark field', pattern: '9999 TBK',
  fields: [num(4), namedCodes('Provincial initial', {
    A: 'Toamasina', D: 'Antsiranana', F: 'Fianarantsoa', M: 'Mahajanga', T: 'Antananarivo', U: 'Toliara',
  })], sample: { serial: '7491', area: 'T' }, text: p => p.serial + ' ' + p.area + 'BK',
  references: [{ title: 'Matrículas del Mundo · six regional initials', url: 'https://matriculasdelmundo.com/en/madagascar.html' }],
  note: 'Antananarivo uses T as the first letter after the digits. The six provincial initials are selectable while BK remains fixed. A dark field alone is insufficient to date a specimen.',
  sheet: { width: 520, height: 112, ink: white, bg: black, border: 0, draw: ({ parts: p }) => <>
    {panel([3, 3, 46, 106], '#385799', 3)}
    <path d="M38 14L38 34L28 57L16 81L11 67L18 35L29 27Z" fill="#d7dce7" />
    {label('M', [13, 44, 24, 23], '#556583', 'regular')}
    {stripes([26, 94, 18, 10], [white, '#db5037', '#18955b'], true)}
    {run(p.serial, [81, 16, 213, 80], 'narrow', 12)}
    {run(p.area + 'BK', [347, 16, 157, 80], 'narrow', 12)}
  </> },
});
const mauritius = example('MU-auto', {
  label: 'Front · registration month', pattern: '9999 OC 99',
  fields: [num(4, 1), choices('month', 'Month of registration',
    'JN FB MR AP MY JU JL AG SP OC NV DC'.split(' ').map((value, i) => ({
      value, label: value + ' · ' + 'January February March April May June July August September October November December'.split(' ')[i],
    }))), digits('year', 'Registration year · two digits', 2)],
  sample: { serial: '7746', month: 'OC', year: '20' }, text: p => [p.serial, p.month, p.year].join(' '),
  references: [
    { title: 'Grand-Baie · month abbreviations and import exceptions', url: 'http://grandbaie.a.ba.free.fr/mon_mesures/immatriculation/immatriculation.htm' },
    { title: 'National Land Transport Authority · registration marks', url: 'https://nlta.govmu.org/Pages/Registration%20mark/regmark.aspx' },
  ],
  note: 'OC 20 means registration in October 2020. The month abbreviations apply to the ordinary date series. A Z block on an imported used vehicle follows a different convention. The numeric entry is limited to four digits in this study.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) =>
    run(p.serial + ' ' + p.month + ' ' + p.year, [36, 15, 443, 79], 'narrow', 4) },
});
const rodrigues = seriesStudy('MU-R', 'Rodrigues · yellow R series', '## R DC 10', '51',
  'The island marker R follows the numeric part and precedes DC 10 for December 2010. RODRIGUES ISLAND appears in smaller red letters on the lower margin.', {
    id: 'rodrigues', width: 465, height: 122, bg: '#f3d91d', edge: '#fbe689', radius: 10, border: 2,
    box: [22, 18, 421, 84], face: 'condensed', tracking: 7,
    decoration: () => label('RODRIGUES ISLAND', [153, 104, 159, 11], '#a51e1b'),
  });
const seychelles = seriesStudy('SC-auto', 'Private · S series', 'S#####', '14116',
  'An S prefix is followed by the number on this dark plate. Shorter examples include S7. The same prefix also occurs on some special series, which require their own additional markers.', {
    width: 365, height: 168, bg: '#12131a', ink: '#f2f3f4', minDigits: 1, border: 0, box: [42, 55, 281, 58], face: 'sans', tracking: 3,
  });
export const indianOcean = [
  region('KM', comoros), region('MG', madagascar), region('MU', mauritius, rodrigues), region('SC', seychelles),
];
