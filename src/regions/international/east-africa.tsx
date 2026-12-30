import { digits } from '../study';
import { black, blue, divider, dot, example, label, num, panel, region, run, shield, star, stripes, vertical, white, word, yellow } from './model';
import { seriesStudy } from './series';

const green = '#058350', red = '#c51d32';
const burundi = seriesStudy('BI', 'Front · BU flag panel', '@ #### @', '3720',
  'The two letters belong to a national serial. BU is printed below the flag on the white front specimen. The directory key BI and the printed mark serve different purposes.', {
    letters: { sample: 'AA' }, height: 115, box: [97, 18, 337, 76], face: 'condensed', tracking: 10,
    decoration: () => <>
      {panel([16, 17, 57, 42], green)}
      <path d="M16 17H73L44.5 38L73 59H16L44.5 38Z" fill={red} />
      {divider('M16 17L73 59M16 59L73 17', 6, white)}
      {dot(44.5, 38, 12, white)}
      {star(44, 32, 4, red, 6)}{star(39, 42, 4, red, 6)}{star(49, 42, 4, red, 6)}
      {label('BU', [26, 70, 37, 22])}
    </>,
  });
const djibouti = example('DJ', {
  label: 'Ordinary · D series', pattern: '1–3 digits D 1–2 digits',
  fields: [num(3, 1), digits('sequence', 'Registration series', 2, 1, true)],
  sample: { serial: '692', sequence: '28' }, text: p => p.serial + ' D ' + p.sequence,
  note: 'Article 4 specifies up to three digits, D and up to two digits for the series in white on black. The right-hand digits are a series number. This study uses positive numbers in both groups.',
  references: [{ title: 'Journal officiel de Djibouti · Decree 80-153/PR/MI, Article 4', url: 'https://www.journalofficiel.dj/arabe/texte-juridique/decret-n80-153-pr-mi-completant-le-code-de-la-route-et-relatif-a-la-mise-en-circulation-et-a-limmatriculation-des-vehicules/' }],
  sheet: { width: 490, height: 110, bg: black, ink: '#efefeb', border: 0, draw: ({ parts: p }) =>
    run(p.serial + ' D ' + p.sequence, [76, 13, 353, 80], 'condensed', 16) },
});
const eritrea = seriesStudy('ER', 'Private · circled 1', 'ER 1 #####', '17474',
  'ER is vertical. The reversed 1 denotes a private vehicle in this family. The five large figures that follow it are the numeric allocation. Their first 1 is separate from the class marker.', {
    width: 470, height: 136, ink: white, bg: black, border: 3, inset: 7,
    draw: ({ parts: p, bg }) => <>
      {vertical('ER', [19, 20, 31, 110], undefined, 'regular')}
      {dot(94, 67, 33)}{label('1', [79, 45, 29, 44], bg, 'sans')}
      {run(p.serial, [142, 32, 305, 74], 'standard', 18)}
    </>,
  });
const addis = seriesStudy('ET', 'Addis Ababa · regional private', '2 AA A#####', '45699',
  'The circled 2 indicates private use. አ አ and AA name Addis Ababa. The A below belongs to the serial. The national ETH design omits this regional header and is a separate example.', {
    id: 'regional', width: 305, height: 158, ink: '#1746b2', radius: 9, inset: 4, border: 2,
    draw: ({ parts: p, bg }) => <>
      {dot(46, 33, 20)}{dot(46, 33, 16, bg)}
      {label('2', [36, 22, 20, 22])}
      {word('አ', [81, 13, 28, 39])}{word('አ', [125, 13, 28, 39])}
      {label('AA', [216, 12, 68, 42], undefined, 'condensed', 30)}
      {run('A' + p.serial, [20, 67, 265, 75], 'condensed', 4)}
    </>,
  });
const ethiopiaDemo = example('ET-demo', {
  id: 'national', label: 'National ETH · demonstration', pattern: 'AAA9999',
  fields: [digits('serial', 'Illustrative digits', 4)], sample: { serial: '0000' }, text: p => 'AAA' + p.serial,
  note: 'EBC shows a green AAA0000 demonstration plate with ኢት and ETH at the national unveiling. The Reporter describes issuance in Addis Ababa on 11 June 2026. This example preserves the presentation prefix and allows all zeroes. It makes no claim that this combination was issued.',
  references: [{ title: 'The Reporter · issuance in Addis Ababa, 11 June 2026', url: 'https://www.thereporterethiopia.com/51124/' }],
  sheet: { width: 520, height: 128, ink: '#236853', bg: '#f0ecea', radius: 10, border: 4, inset: 3,
    draw: ({ parts: p }) => <>
      {word('ኢት', [16, 17, 50, 37], '#3c3e41')}
      {label('ETH', [21, 59, 39, 15], '#3c3e41', 'serif')}
      {run('AAA' + p.serial, [94, 19, 405, 90], 'narrow', 4)}
    </>,
  },
});
const kenya = seriesStudy('KE', 'Front · KDN', 'KDN ###@', '559',
  'The white KDN front plate has a flag panel and a smaller validation area on the left. A subsequent replacement may keep an older number. The serial alone cannot establish when a plate was made.', {
    letters: { sample: 'V', title: 'Suffix letter' }, width: 500, height: 116, inset: 5, border: 3, radius: 12,
    box: [91, 21, 377, 75], tracking: 5,
    decoration: () => <>
      {stripes([24, 23, 43, 25], [black, white, red, white, green])}
      <ellipse cx="45" cy="35" rx="4" ry="11" fill={red} stroke={white} />
    </>,
  });
const rwanda = seriesStudy('RW-auto', 'Rear · RAE series', 'RAE###@', '926',
  'The yellow rear plate uses a three-letter opening block with R, a three-digit number and a final series letter. It does not identify a district. The country device sits at the upper right.', {
    letters: { sample: 'C', title: 'Suffix letter' }, width: 440, height: 134, bg: '#edb420', inset: 5, border: 4, radius: 10,
    box: [17, 23, 368, 89], face: 'narrow', tracking: 2,
    decoration: () => <>{dot(404, 33, 17, '#795727')}{dot(404, 33, 14, '#e4b635')}{star(404, 33, 12, '#795727', 12)}</>,
  });
const somalia = seriesStudy('SO-auto', 'National style · AC series', 'AC####', '2874',
  'SOM and الصومال flank the arms. AC is the observed letter pair on this two-row specimen. It is held together without an assumed district interpretation.', {
    width: 300, height: 151, radius: 11, border: 3,
    draw: (_, line) => <>
      {label('SOM', [17, 13, 85, 40], undefined, 'heavy')}
      {shield([126, 15, 27, 32], '#438cb8', star(15, 16, 9, white), '#a47932')}
      {divider('M120 19Q109 33 122 44L160 49M159 19Q170 33 157 44L119 49', 4, '#a47932')}
      {word('الصومال', [167, 12, 117, 43])}
      {run(line, [25, 65, 252, 69], 'condensed', 7)}
    </>,
  });
const southSudan = seriesStudy('SS-auto', 'National · SSD', 'SSD ### @@', '860',
  'The national prefix sits beside the flag on the upper row. The letters after the three figures below are serial letters. The earlier CE examples in the gallery have a different geographic scheme.', {
    letters: { sample: 'AJ', title: 'Final pair' }, width: 300, height: 160, radius: 9,
    draw: ({ parts: p }) => <>
      {stripes([18, 20, 61, 39], [black, white, red, white, green])}
      <path d="M18 20L40 39.5L18 59Z" fill={blue} />{star(26, 39, 6, yellow)}
      {run('SSD', [111, 18, 122, 54], 'standard')}
      {run(p.serial + ' ' + p.series, [25, 87, 253, 57], 'standard', 12)}
    </>,
  });

function tanzaniaFlag(x: number, y: number) {
  return <g transform={`translate(${x} ${y})`}>
    {panel([0, 0, 49, 29], '#32a05f')}
    <path d="M0 29L49 0V29Z" fill="#3189c8" />
    <path d="M0 19L34 0H49V10L15 29H0Z" fill={yellow} />
    <path d="M0 22L38 0H49V7L11 29H0Z" fill={black} />
  </g>;
}
const tanzania = seriesStudy('TZ-auto', 'Mainland · yellow private', 'T### @@@', '438',
  'T precedes the three digits. The final block is a series allocation. The yellow mainland private design differs from mainland for-hire plates and the white Zanzibar example.', {
    id: 'mainland', letters: { sample: 'ANQ', title: 'Serial letters' }, width: 520, height: 112, bg: '#ecc61b',
    draw: ({ parts: p }) => <>
      {tanzaniaFlag(12, 47)}
      {run('T' + p.serial, [68, 18, 198, 76], 'narrow')}
      {run(p.series, [348, 18, 145, 76], 'narrow')}
    </>,
  });
const zanzibar = seriesStudy('TZ-Z', 'Zanzibar · private', 'Z### @@', '117',
  'Zanzibar uses a Z prefix and two final letters. The compact example shows EAZ below the country device. Its flag includes the union flag in the canton.', {
    id: 'zanzibar', letters: { sample: 'JA', title: 'Final pair' }, width: 302, height: 161, radius: 8,
    draw: ({ parts: p }) => <>
      {stripes([16, 18, 39, 24], ['#3197db', black, green])}
      <g transform="translate(16 18) scale(.3)">{tanzaniaFlag(0, 0)}</g>
      {shield([21, 65, 25, 31], '#e1d8b0', star(15, 16, 10, red), '#5d6466')}
      {label('EAZ', [15, 118, 37, 20], undefined, 'condensed')}
      {run('Z' + p.serial, [74, 12, 167, 61], 'heavy', 9)}
      {run(p.series, [118, 84, 82, 61], 'heavy')}
    </>,
  });
function ugandaFlag(x: number, y: number) {
  return <g>{stripes([x, y, 45, 30], [black, yellow, red, black, yellow, red])}{dot(x + 22, y + 15, 5, white)}</g>;
}
const uganda = seriesStudy('UG-new', 'UA · two letters at each end', 'UA ###@@', '075',
  'The digital-series photograph shows UA followed by 075AK. EAC appears beneath the flag in a separate panel. The oblique angle makes the proportions approximate. Preserve the leading zero.', {
    id: 'ua', letters: { sample: 'AK', title: 'Final pair' }, width: 520, height: 105, border: 1, radius: 3, face: 'condensed', tracking: 9, box: [112, 15, 378, 75],
    decoration: () => <>{ugandaFlag(17, 11)}{label('EAC', [24, 47, 32, 11])}{divider('M84 2V103', 10, '#444a4e')}</>,
  });
const ugandaOlder = seriesStudy('UG-auto', 'UBD · compact rear', 'UBD ###@', '219',
  'The earlier three-letter block fills the upper line. The serial and final letter sit below. This yellow tall plate is kept separate from the white UA example.', {
    id: 'ubd', letters: { sample: 'H', title: 'Final letter' }, width: 230, height: 205, bg: '#e3a316', inset: 4, border: 3, radius: 11,
    draw: ({ parts: p }) => <>
      {ugandaFlag(14, 14)}
      {run('UBD', [69, 19, 144, 78], 'narrow')}
      {run(p.serial + p.series, [19, 110, 192, 77], 'narrow', 3)}
    </>,
  });

export const eastAfrica = [
  region('BI', burundi), region('DJ', djibouti), region('ER', eritrea), region('ET', ethiopiaDemo, addis),
  region('KE', kenya), region('RW', rwanda), region('SO', somalia), region('SS', southSudan),
  region('TZ', tanzania, zanzibar), region('UG', uganda, ugandaOlder),
];
