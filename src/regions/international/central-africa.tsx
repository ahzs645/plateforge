import { black, blue, divider, dot, example, label, namedCodes, num, panel, region, run, series, star, stripes, white, yellow } from './model';
import { seriesStudy } from './series';

/** Colour and placement only. Country abbreviations belong to the artwork. */
function cemac(x: number, y: number, code: string, colour = '#159676') {
  return <g data-role="simplified-emblem" transform={`translate(${x} ${y})`}>
    {dot(0, 0, 23, colour)}{dot(0, 0, 20, white)}{dot(0, 0, 16, '#3775bd')}
    <path d="M-10 -1L0 -9L12 -4L5 0L6 8L0 12L-8 7Z" fill="#aadaee" />
    {code && label(code, [-25, 29, 50, 20], undefined, 'condensed')}
  </g>;
}

const angola = example('AO', {
  label: 'White series · geographical prefix', pattern: 'LDA 99-99-AA',
  fields: [namedCodes('Article 27 · province or municipality', {
    BGO: 'Bengo', BIE: 'Bié', BLA: 'Benguela', CCU: 'Cuando Cubango', CDA: 'Cabinda',
    CNE: 'Cunene', CNO: 'Cuanza Norte', CSU: 'Cuanza Sul', HBO: 'Huambo', HLA: 'Huíla',
    LDA: 'Luanda', LNO: 'Lunda Norte', LSU: 'Lunda Sul', LTO: 'Lobito', MCO: 'Moxico',
    MJE: 'Malanje', NBE: 'Namibe', UGE: 'Uíge', ZRE: 'Zaire',
  }), num(4), series(2, undefined, 'Final pair')],
  sample: { area: 'LDA', serial: '8049', series: 'AF' },
  text: p => p.area + ' ' + p.serial.slice(0, 2) + '-' + p.serial.slice(2) + '-' + p.series,
  note: 'The 19 prefixes are the examples in Article 27 of Decree 202/16, including Lobito. The decree uses hyphens between groups. This drawing follows the visible gap after LDA on the Luanda specimen. Older codes such as LD belong to a separate table.',
  references: [
    { title: 'LEX.AO · Decree 202/16, Article 27', url: 'https://lex.ao/docs/presidente-da-republica/2016/decreto-presidencial-n-o-202-16-de-27-de-setembro/' },
    { title: 'Angola · traffic authority clarification, 23 January 2026', url: 'https://www.ciam.gov.ao/ao/noticia/4828' },
  ],
  sheet: {
    width: 520, height: 110,
    draw: ({ parts: p }) => <>
      {stripes([11, 11, 47, 28], ['#d62d2b', black])}{star(34, 24, 6, yellow)}
      {label('AO', [14, 66, 40, 25], undefined, 'slim', 12)}
      {divider('M66 5V105', 3, '#c0b9ab')}
      {run(p.area, [79, 17, 117, 76], 'slim')}
      {dot(211, 54, 6, '#89b9c1')}
      {run(p.serial.slice(0, 2) + '-' + p.serial.slice(2) + '-' + p.series, [224, 17, 281, 76], 'slim', 3)}
    </>,
  },
});
const drCongo = seriesStudy('CD', 'Kinshasa · province box', '#### @@ 01', '4471',
  'CGO sits beneath the flag. A separator puts the province code 01 for Kinshasa in its own box. The guide reports a 480 × 112 mm format for this series.', {
    width: 480, height: 112, letters: { sample: 'AT', title: 'Serial letters' },
    draw: ({ parts: p }) => <>
      {panel([13, 17, 48, 32], '#1ca3dd')}
      {divider('M14 44L59 21', 10, yellow)}{divider('M14 44L59 21', 6, '#d52c43')}{star(22, 24, 6, yellow)}
      {label('CGO', [11, 68, 51, 25], undefined, 'heavy')}
      {run(p.serial + p.series, [71, 18, 280, 77], 'narrow', 3)}
      {divider('M366 5V107', 2, '#a0a5a8')}
      {run('01', [377, 18, 88, 77], 'narrow')}
    </>,
  });
const centralAfrican = seriesStudy('CF', 'Bangui · DD series', 'DD ### BG', '350',
  'BG at the right identifies Bangui. DD is the opening pair on this private specimen. The circular CEMAC device and RCA are separate from the serial.', {
    height: 122, box: [78, 20, 422, 82], face: 'slim', tracking: 7,
    decoration: () => cemac(42, 47, 'RCA', '#6985a9'),
  });
const congo = seriesStudy('CG', 'Brazzaville · two-letter MA', '### MA 4', '387',
  'The final 4 is the Brazzaville allocation. This specimen was seen in 2018. One- and three-letter series need separate spacing.', {
    height: 113, box: [80, 17, 350, 79], face: 'heavy', tracking: 12,
    decoration: () => <>
      {cemac(42, 39, 'RC')}
      {stripes([477, 72, 30, 20], ['#299c62', yellow, '#cb3535'], true)}
      <path d="M498 23L505 25L503 43L487 57L488 64L473 59L481 48L492 44Z" fill="#268966" />
      {divider('M482 57L503 37', 5, yellow)}
    </>,
  });
const cameroon = example('CM', {
  label: 'Regional prefix · orange', pattern: 'LT 999 AA',
  fields: [namedCodes('Registration region', {
    AD: 'Adamaoua', CE: 'Centre', EN: 'Extrême-Nord', ES: 'Est', LT: 'Littoral',
    NO: 'Nord', NW: 'Nord-Ouest', OU: 'Ouest', SU: 'Sud', SW: 'Sud-Ouest',
  }), num(3), series(2, undefined, 'Final letters')],
  sample: { area: 'LT', serial: '780', series: 'FQ' },
  text: p => [p.area, p.serial, p.series].join(' '),
  note: 'LT stands for Littoral in the photographed example. The ten regional prefixes are selectable. The car is photographed at an angle, so the plate aspect ratio is estimated.',
  sheet: { width: 520, height: 110, bg: '#f88545', draw: ({ parts: p }) => <>
    {cemac(38, 37, 'CMR')}
    {run([p.area, p.serial, p.series].join(' '), [78, 18, 426, 74], 'condensed', 6)}
  </> },
});
const gabon = seriesStudy('GA-auto', 'Yellow · paired letters', '@@-###-@@', '143',
  'Both letter pairs belong to the serial. The previous provincial G-number convention belongs to a different family. The circular devices at opposite ends indicate the CEMAC and Gabon panels.', {
    letters: { sample: 'DYAA' }, bg: '#f9b426', height: 116, inset: 5, box: [61, 15, 394, 76],
    decoration: () => <>
      {cemac(36, 40, '', '#685e4f')}{dot(483, 40, 19, '#93722b')}{dot(483, 40, 16, '#f5df87')}
      {stripes([471, 32, 24, 15], ['#078c43', yellow, blue])}
      {label('RG', [468, 69, 30, 22], undefined, 'slim')}
    </>,
  });
const equatorialGuinea = example('GQ', {
  label: 'Provincial · GE panel', pattern: 'CS 999 A',
  fields: [namedCodes('Province', {
    AN: 'Annobón', BN: 'Bioko Norte', BS: 'Bioko Sur', CS: 'Centro Sur', KN: 'Kié-Ntem', LT: 'Litoral', WN: 'Wele-Nzas',
  }), num(3), series(1, undefined, 'Final letter')],
  sample: { area: 'CS', serial: '081', series: 'N' },
  text: p => [p.area, p.serial, p.series].join(' '),
  note: 'CS is Centro Sur in the seven-province table. GE beneath the CEMAC badge is a country mark. The source shows leading zeroes and small separators.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {cemac(39, 37, 'GE', '#999691')}
    {run(p.area, [76, 16, 86, 78], 'condensed')}
    {panel([184, 49, 9, 9], 'currentColor')}
    {run(p.serial, [215, 16, 123, 78], 'condensed', 8)}
    {panel([366, 49, 9, 9], 'currentColor')}
    {run(p.series, [398, 16, 55, 78], 'heavy')}
  </> },
});
const chad = seriesStudy('TD', 'N’Djamena · C class', '18 C #### @', '9779',
  '18 is the capital region. The guide assigns C to larger passenger vehicles such as pickups or minivans. The final A is a series letter. The dealer strip below the frame is excluded.', {
    letters: { sample: 'A', title: 'Serial suffix' }, height: 118, border: 5,
    box: [26, 18, 420, 80], face: 'heavy', tracking: 7,
    decoration: () => cemac(478, 40, 'TCH', '#bf9819'),
  });
const saoTome = seriesStudy('ST-auto', 'STP series · paired digits', 'STP-##-## AF', '5182',
  'The STP prefix and AF suffix frame two numeric pairs. The reference has noticeably heavier serif letters than the motorcycle and institutional examples in the gallery.', {
    bg: '#17181c', ink: white, height: 104, inset: 4, radius: 10, face: 'serif', tracking: 4, box: [13, 18, 494, 65],
  });

export const centralAfrica = [
  region('AO', angola), region('CD', drCongo), region('CF', centralAfrican), region('CG', congo),
  region('CM', cameroon), region('GA', gabon), region('GQ', equatorialGuinea), region('ST', saoTome), region('TD', chad),
];
