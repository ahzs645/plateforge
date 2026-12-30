import { choices } from '../study';
import { asciiDigits } from '../asia/plate-script';
import { black, divider, dot, example, label, num, panel, region, run, star, vertical, white, word } from './model';
import { seriesStudy } from './series';

/** The zero is individually crossed on both Rarotonga and Samoa examples. */
function crossed(value: string, left: number, top: number, width: number, height: number, round: boolean) {
  return <g data-value={value} data-role="crossed-figures">
    {[...value].map((digit, i) => <g key={i} transform={`translate(${left + i * width} ${top})`}>
      {digit === '0'
        ? <g fill="none" stroke="currentColor" strokeWidth={width * .16}>
          <rect x={width * .17} y={width * .08} width={width * .66} height={height - width * .16} rx={width * (round ? .33 : .19)} />
          <path d={`M${width * .17} ${height * .79}L${width * .83} ${height * .21}`} />
        </g>
        : run(digit, [width * .06, 0, width * .88, height])}
    </g>)}
  </g>;
}
const samoaUS = seriesStudy('AS-auto', 'Motu o Fiafiaga · palm tree', '####', '2378',
  'The palm tree sits to the left of the number. The three stickers record separate validations, including February 2026. Their years do not date the plate design.', {
    width: 305, height: 152, ink: '#1d2e55', radius: 10, border: 3, inset: 4,
    draw: ({ parts: p }) => <>
      {label('MOTU O FIAFIAGA', [68, 15, 170, 15], undefined, 'condensed', 10)}
      {label('AMERICAN SAMOA', [68, 120, 170, 16], undefined, 'condensed', 8)}
      <path d="M18 106Q36 97 56 110M31 103Q42 87 45 57M37 103Q48 83 48 60M44 63Q28 73 27 60L20 64Q12 46 32 46Q34 31 45 44Q57 32 60 46Q71 45 65 64L54 58L51 68Z"
        stroke="currentColor" fill="none" strokeWidth="3.2" />
      {run(p.serial, [96, 43, 163, 61], 'narrow', 4)}
      {[[13,14,'#ac5361','24'],[252,13,'#314274','23'],[251,96,'#ded779','26']].map(([x,y,paint,year]) =>
        <g key={year}>{panel([+x,+y,39,23], String(paint))}
          {label('FEB',[+x+2,+y+5,10,7],year==='26'?black:white)}
          {label(String(year),[+x+14,+y+3,23,17],year==='26'?black:white,'heavy')}</g>)}
    </>,
  });

const cocos = seriesStudy('CC', 'C prefix · blue', 'C-###', '401',
  'C is the island prefix. A small horizontal diamond separates the figures. Other number lengths and colour combinations are outside this example.', {
    width: 372, height: 133, ink: '#1461b0', radius: 9, border: 2, inset: 4,
    references: [{ title: 'Shire of Cocos (Keeling) Islands · vehicle registry', url: 'https://www.shire.cc/en/services/motor-vehicle-registry.html' }],
    draw: ({ parts: p }) => <>
      {run('C', [46, 17, 43, 81])}
      <path d="M146 59L155 54L163 59L155 64Z" />
      {run(p.serial, [214, 17, 126, 81], 'condensed', 7)}
      {label('COCOS (KEELING) ISLANDS', [92, 109, 190, 11])}
    </>,
  });
const cook = seriesStudy('CK', 'Kia Orana · RA', 'RA###', '308',
  'A green RA series on yellow with a crossed zero. The greeting appears above the number. Island and class assignments outside the sample remain open.', {
    width: 338, height: 145, ink: '#1e6137', bg: '#efc329', radius: 9, border: 2, inset: 3,
    draw: ({ parts: p }) => <>
      {label('KIA   ORANA', [68, 14, 204, 16], undefined, 'regular', 33)}
      {run('RA', [40, 35, 95, 73], 'standard', 2)}{crossed(p.serial, 141, 35, 50, 73, true)}
      {label('COOK ISLANDS', [49, 115, 240, 16], undefined, 'regular', 32)}
    </>,
  });
const christmas = seriesStudy('CX', 'CI · Indian Ocean Australia', 'CI ####', '0001',
  'CI and four figures flank a colour emblem with a red crab, a seabird and a spotted fish. The reference uses three leading zeros. Small art details are simplified.', {
    width: 372, height: 134, bg: '#d9d119', radius: 9, border: 3, inset: 4,
    draw: ({ parts: p }) => <>
      {label('CHRISTMAS ISLAND', [93, 13, 186, 13], undefined, 'serif')}
      {label('INDIAN OCEAN AUSTRALIA', [46, 110, 280, 13], undefined, 'sans', 15)}
      {run('CI', [17, 34, 82, 71], 'serif', 8)}
      {dot(148, 64, 27, '#66aede')}{dot(150, 55, 11, '#f5e32a')}
      <path d="M124 81Q165 89 172 55Q185 68 172 94L167 84Q143 99 129 106L135 90Z" fill="#1b519b" />
      {divider('M137 87L165 77M143 93L167 83', 2.5, '#9dcbdf')}
      <path d="M143 56L166 52L155 30L177 50L170 56L174 61L165 58L154 62Z" fill={white} stroke="#697c7b" />
      <g stroke="#d13325" strokeWidth="2" fill="#e44423">
        <ellipse cx="132" cy="69" rx="13" ry="6" />
        <path d="M122 68L115 59L107 63M122 71L113 69L107 73M123 72L116 75L114 82M141 68L149 59L154 62M141 71L150 69L155 72M140 72L147 76L148 82" fill="none" />
      </g>
      {run(p.serial, [197, 34, 153, 71], 'narrow', 4)}
    </>,
  });
const fiji = seriesStudy('FJ', 'Private · P panel', '@@ ###', '100',
  'The caption says P CH100. The second large letter has a W outline and the left panel carries P separately. The reconstruction reads CW 100. The small panel artwork is schematic.', {
    width: 372, height: 134, letters: { sample: 'CW' }, border: 3, inset: 4, radius: 8, uncertain: true,
    references: [{ title: 'Matrículas del Mundo · position of the class sticker', url: 'https://matriculasdelmundo.com/en/fiji.html' }],
    draw: ({ parts: p, ink }) => <>
      {label('FIJI', [149, 12, 74, 16], undefined, 'regular', 18)}
      <rect x="22" y="34" width="35" height="41" fill="none" stroke="currentColor" />
      {star(40, 54, 12, '#65707a', 8)}{panel([22, 88, 35, 23], ink)}
      {label('P', [32, 92, 15, 15], white)}
      {run(p.series, [75, 35, 107, 76])}
      <path d="M192 75L198 66L204 75L198 84Z" />
      {run(p.serial, [224, 35, 128, 76], 'condensed', 7)}
    </>,
  });
const newCaledonia = seriesStudy('NC', 'Five figures and NC', '##### NC', '56538',
  'The NC suffix belongs to the number. The government describes a white reflective ground with black sans-serif letters. No date is visible on this example.', {
    references: [{ title: 'New Caledonia government · plate standardisation, 11 July 2018', url: 'https://gouv.nc/actualites/11-07-2018/les-memes-plaques-pour-tous' }],
    width: 520, height: 113, inset: 1, radius: 9, border: 1, edge: '#b5b3a4',
    box: [53, 11, 416, 87], tracking: 9,
  });
const norfolk = seriesStudy('NF', 'N.I. · red A', 'A-###', '126',
  'A is red, the three figures and N.I. are dark. A small diamond separates the groups. This example covers the photographed A series.', {
    width: 300, height: 160, radius: 9, border: 3, inset: 3, ink: '#1a233b',
    draw: ({ parts: p }) => <>
      {label('N.I.', [124, 13, 54, 20], undefined, 'regular', 15)}
      {run('A', [17, 45, 58, 90], 'narrow', 0, '#a71e3d')}
      <path d="M92 91L101 85L110 91L101 97Z" />
      {run(p.serial, [128, 45, 155, 90], 'narrow', 10)}
    </>,
  });
const niue = seriesStudy('NU', 'Vertical NIUE · four figures', '####', '4275',
  'The island name runs down the left edge. The rest of this example consists of four figures with no other visible prefix.', {
    width: 372, height: 102, radius: 8, border: 2, inset: 4, ink: '#29354e',
    decoration: ({ ink }) => vertical('NIUE', [14, 15, 20, 72], ink),
    face: 'standard', box: [98, 20, 188, 62], tracking: 9,
  });
const zealand = seriesStudy('NZ', 'Three letters and three figures', '@@@###', '112',
  'The photograph reads DMN112. The caption says DDF721. This study uses a subset of the three-letter series, omitting I, O, V and X. It checks the older minimum of 100 before CEA. Individual reserved or skipped combinations remain unresolved.', {
    width: 360, height: 125, letters: { sample: 'DMN', alphabet: 'ABCDEFGHJKLMNPQRSTUWYZ' }, minDigits: 1,
    validate: ({ series, serial }) => {
      const digits = asciiDigits(serial);
      if (digits.startsWith('0')) return 'Use an unpadded number.';
      if (series < 'CEA' && digits.length < 3) return 'For the earlier series, use a number from 100 to 999.';
      return null;
    },
    radius: 9, border: 3, inset: 2, tracking: 4, box: [18, 23, 324, 79],
  });
const polynesia = seriesStudy('PF', 'Six figures and P', '###### P', '168749',
  'P follows the registration number in this example. The large black strokes are irregular on the original. This drawing regularises them.', {
    width: 440, height: 110, border: 5, radius: 5, box: [39, 15, 366, 80], tracking: 6,
  });
const png = seriesStudy('PG', 'PNG · BAA series', 'B@@-###', '000',
  'The source shows BAA with three zeros. B is associated with Port Moresby in this guide. Zeros are preserved to match that view. Whether the all-zero value was issued remains unclear.', {
    width: 372, height: 134, ink: '#343f50', radius: 9, inset: 4, border: 2, uncertain: true,
    letters: { sample: 'AA', title: 'Letters after B' }, allowZero: true,
    draw: ({ parts: p }) => <>
      {label('PNG', [150, 10, 72, 15], black, 'regular', 13)}
      {run('B' + p.series, [20, 33, 155, 84], 'narrow', 6)}
      {dot(195, 75, 5, 'currentColor')}
      {run(p.serial, [213, 33, 142, 84], 'condensed', 7)}
    </>,
  });
const solomon = seriesStudy('SB', 'The Hapi Isles · MB', 'MB-####', '5335',
  'Two large letters and four figures separated by a diamond. This yellow specimen retains the slogan at the foot and the MB pair.', {
    width: 372, height: 134, bg: '#f8dc13', ink: '#26262e', inset: 4, radius: 6, border: 2,
    draw: ({ parts: p }) => <>
      {run('MB', [21, 19, 108, 75], 'heavy', 5)}
      <path d="M139 56L145 46L151 56L145 66Z" />
      {run(p.serial, [159, 19, 191, 75], 'heavy', 6)}
      {label('SOLOMON ISLANDS - THE HAPI ISLES', [40, 105, 292, 12], undefined, 'sans', 5)}
    </>,
  });
const tonga = seriesStudy('TO', 'Light cargo · L', 'L ####', '9974',
  'The letter identifies the class. L is reported for light cargo. White characters on black, with the country name below. The four-digit example is one of several lengths.', {
    id: 'light-cargo', width: 372, height: 134, ink: white, bg: '#23261f', border: 2, inset: 4, radius: 9,
    draw: ({ parts: p }) => <>
      {run('L', [35, 16, 49, 80])}
      {run(p.serial, [145, 16, 184, 80], 'narrow', 6)}
      {label('TONGA', [137, 105, 98, 17], undefined, 'regular', 12)}
    </>,
  });
const tuvalu = example('TV', {
  label: 'Hand lettering · O or zero', pattern: 'AO9999 or A09999', uncertain: true,
  sample: { start: 'AO', serial: '1339' }, text: p => p.start + p.serial,
  fields: [choices('start', 'Reading of the first two characters', [
    { value: 'AO', label: 'AO · two letters' }, { value: 'A0', label: 'A0 · A then zero' },
  ]), num(4)],
  note: 'The guide reads AO1339. Plate Shack lists a matching file as tuvao1339. Matrículas del Mundo describes one letter with five figures from 2003, suggesting A01339. The original mark alone cannot resolve the distinction.',
  references: [
    { title: 'Plate Shack · hand-painted examples', url: 'https://www.plateshack.com/y2k/Tuvalu/tuvaluy2k.html' },
    { title: 'Matrículas del Mundo · one letter with five figures', url: 'https://matriculasdelmundo.com/en/tuvalu.html' },
  ],
  sheet: { width: 286, height: 182, ink: '#f7f2e4', bg: '#292e3c', border: 0,
    draw: ({ parts: p }) => <>
      {label('TUVALU', [48, 24, 190, 34], undefined, 'serif', 12)}
      {run(p.start + p.serial, [5, 72, 276, 87], 'serif', 0)}
    </>,
  },
});
const vanuatu = seriesStudy('VU', 'Five-figure plate · black', '#####', '14303',
  'The photographed number is white on black. The lower “Sold by FAW” mark is a dealer inscription on the example, separate from the registration.', {
    width: 300, height: 176, radius: 16, bg: '#192026', ink: white, border: 2, inset: 5,
    draw: ({ parts: p, bg }) => <>
      {run(p.serial, [25, 41, 248, 79], 'narrow', 10)}
      {panel([69, 154, 162, 22], bg)}{label('SOLD BY FAW', [74, 155, 152, 14])}
    </>,
  });
const samoa = seriesStudy('WS', 'Penina ole Pasefika · crossed zero', '####', '0220',
  'The outer characters are the same crossed zero. This gives 0220 in the four-figure series despite a B220 caption. The flag sits beside the country name.', {
    width: 372, height: 134, radius: 10, inset: 4, border: 3,
    draw: ({ parts: p }) => <>
      {label('SAMOA', [142, 9, 59, 13], undefined, 'regular')}
      {panel([206, 9, 25, 13], '#c72732')}{panel([206, 9, 12, 7], '#16387c')}
      {[[209, 12], [212, 10.5], [215, 12], [212, 14], [214, 13.5]].map(([x,y]) => <g key={x+'-'+y}>{star(x,y,.73,white)}</g>)}
      {crossed(p.serial, 72, 28, 57, 77, false)}
      {word('Penina ole Pasefika', [105, 111, 162, 13])}
    </>,
  });

export const pacific = [
  region('AS', samoaUS), region('CC', cocos), region('CK', cook), region('CX', christmas),
  region('FJ', fiji), region('NC', newCaledonia), region('NF', norfolk), region('NU', niue),
  region('NZ', zealand), region('PF', polynesia), region('PG', png), region('SB', solomon),
  region('TO', tonga), region('TV', tuvalu), region('VU', vanuatu), region('WS', samoa),
];
