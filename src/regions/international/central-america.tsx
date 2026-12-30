import { black, blue, divider, dot, label, panel, region, run, shield, star, stripes, vertical, white, word } from './model';
import { seriesStudy } from './series';

const belize = seriesStudy('BZ', 'San Pedro · private', 'SP C-###', '651',
  'SP is San Pedro Town. The stacked letters describe the place, and C marks a private vehicle. BELIZE C.A. is the upper legend. A green ring indicates the seal position.', {
    width: 305, height: 152, border: 4, inset: 4, radius: 14, box: [64, 47, 203, 63], face: 'heavy', tracking: 8,
    decoration: ({ ink }) => <>
      {label('BELIZE C.A.', [92, 20, 120, 14], ink, 'sans', 11)}
      {vertical('SP', [38, 56, 16, 51], ink)}
      <circle cx="277" cy="118" r="11" stroke="#338647" fill="none" strokeWidth="3" strokeDasharray="2 1" />
    </>,
  });
const guatemala = seriesStudy('GT', 'Private · blue top band', 'P###@@@', '230',
  'P indicates the private series. Three digits precede three consonants. The reference describes the blue-band design as 2021. A small simplified crest replaces the detailed arms.', {
    letters: { sample: 'KKP', alphabet: 'BCDFGHJKLMNPQRSTVWXYZ', title: 'Three consonants' },
    width: 305, height: 152, radius: 10, border: 2, edge: '#807f82',
    decoration: () => <>
      {panel([4, 4, 297, 31], '#214e99', 5)}
      {shield([19, 9, 19, 21], '#8bb7df', star(15, 16, 9, white))}
      {label('GUATEMALA', [84, 13, 136, 17], white, 'regular')}
      {word('CENTRO AMÉRICA', [67, 118, 171, 21])}
    </>,
    draw: ({ parts: p }) => <>
      {run('P', [19, 41, 30, 69], 'narrow')}
      {run(p.serial + p.series, [61, 41, 225, 69], 'narrow', 3)}
    </>,
  });
const honduras = seriesStudy('HN', 'Car · H series', 'H@@ ####', '8671',
  'H identifies cars under the 2018 arrangement. BQ is the pictured letter pair. Input checks Latin capitals. Matrix codes, stickers and attachment holes are omitted.', {
    letters: { sample: 'BQ', title: 'Serial pair' },
    width: 305, height: 152, radius: 10, border: 3, box: [13, 40, 279, 75], face: 'narrow', tracking: 1,
    decoration: () => <>
      {panel([4, 4, 297, 30], '#123fbf', 5)}
      {stripes([15, 10, 29, 17], ['#789adf', white, '#789adf'])}
      {label('HONDURAS', [93, 9, 119, 17], white, 'regular')}
      {word('CENTROAMÉRICA', [73, 120, 159, 20], blue)}
    </>,
  });
const nicaragua = seriesStudy('NI', 'Managua · M', 'M ### ###', '108129',
  'The department code M means Managua. This six-digit serial is printed as two groups of three. The blue map and arms across the pictured white face are simplified.', {
    width: 305, height: 152, radius: 10, border: 2, edge: '#c7c4bb', box: [15, 44, 275, 65], face: 'narrow', tracking: 4,
    decoration: () => <>
      <path d="M78 64L113 51L135 25L215 12L205 55L212 75L190 123L170 137L128 116Z" fill="#63c2d5" opacity=".38" />
      {label('NICARAGUA', [66, 12, 174, 18], black, 'serif')}
      {label('CENTROAMERICA', [75, 122, 155, 15], black, 'serif')}
      {divider('M23 28L33 10L43 28Z', 1.4, '#608282')}
    </>,
  });
const panama = seriesStudy('PA-auto', 'ET · 26–30 display', 'ET####', '2902',
  'The illustrated ET2902 plate shows 26–30 below the number. This validity range is excluded from the registration. The graphic is distinct from the separate 2014 windshield sticker in the same gallery.', {
    width: 305, height: 152, radius: 11, border: 3, box: [21, 41, 263, 70], face: 'standard', tracking: 6,
    decoration: () => <>
      {star(83, 23, 7, '#1a2f59')}{star(222, 23, 7, '#bc2438')}
      {[...'PANAMA'].map((c, i) => <g key={i}>{label(c, [91 + 21 * i, 13, 19, 20], i % 2 ? '#162a51' : '#bc233a', 'regular')}</g>)}
      {label('CON PASO', [26, 119, 53, 9], black, 'regular')}
      {label('FIRME', [35, 131, 36, 9], black, 'regular')}
      {star(18, 125, 6, '#162a51')}{star(87, 125, 6, '#bc233a')}
      {label('26 - 30', [105, 119, 95, 20], undefined, 'standard', 7)}
    </>,
  });
const elSalvador = seriesStudy('SV', 'Private · rear', 'P### ###', '116875',
  'The P class letter precedes two three-digit groups with the arms between them. The sample reads TRASERA and 2011 above the main line. The year is reproduced as printed and does not date an individual issue.', {
    width: 305, height: 152, radius: 11, border: 2, bg: '#f6f3df',
    draw: ({ parts: p }) => <>
      <path d="M5 7H300V43Q213 65 147 43T5 40Z M5 112Q91 84 149 108T300 100V146H5Z" fill="#6178bd" opacity=".77" />
      {label('TRASERA', [13, 10, 35, 6], undefined, 'condensed')}
      {label('EL SALVADOR', [74, 10, 151, 22], undefined, 'condensed')}
      {label('2011', [256, 10, 33, 14], undefined, 'condensed')}
      {run('P' + p.serial.slice(0, 3), [11, 39, 134, 71], 'narrow', 3)}
      {dot(165, 76, 15, '#d6cd9b')}
      {divider('M153 82L165 62L177 82Z', 1.8, '#366954')}
      {run(p.serial.slice(3), [183, 39, 111, 71], 'narrow', 3)}
      {label('CENTRO AMERICA', [76, 127, 153, 13], undefined, 'regular', 8)}
    </>,
  });
export const centralAmerica = [
  region('BZ', belize), region('GT', guatemala), region('HN', honduras), region('NI', nicaragua), region('PA', panama), region('SV', elSalvador),
];
