import { black, divider, dot, label, panel, region, run, star, stripes, white, word, yellow } from './model';
import { seriesStudy } from './series';

const mongolia = seriesStudy('MN', 'Ulaanbaatar · УБО', '#### УБО', '2870',
  'The Cyrillic УБ suffix identifies Ulaanbaatar. The final О remains in the example series. A printed oval sits between the digits and letters. The red Soyombo is schematic.', {
    draw: ({ parts: p }) => <>
      <g data-role="simplified-soyombo" fill="#a92c29">
        {dot(43, 28, 6)}{dot(43, 67, 10)}
        <path d="M43 9L39 18H47ZM32 37Q43 49 54 37Q43 56 32 37M25 54H31V94H25ZM55 54H61V94H55ZM34 49H52L43 55ZM34 82H52L43 91Z" />
        {divider('M43 57C28 67 57 67 43 77', 1.3, white)}
      </g>
      {run(p.serial, [81, 16, 191, 77], 'standard', 2)}
      <ellipse cx="310" cy="55" rx="28" ry="19" fill="none" stroke="currentColor" strokeWidth="2" />
      {label('MNG', [288, 47, 44, 17])}
      {word('УБО', [349, 18, 147, 74])}
    </>,
  });
const turkmenistan = seriesStudy('TM', 'Ashgabat · AG', 'BJ ## ## AG', '3891',
  'The example groups four digits in two pairs between BJ and the Ashgabat identifier AG. The small Turkmen flag uses a simplified red stripe at left.', {
    box: [84, 16, 410, 79], tracking: 3,
    decoration: () => <>
      {panel([18, 17, 47, 30], '#0c8152')}
      {panel([24, 17, 7, 30], '#a02e2f')}
      {dot(41, 27, 5.2, white)}{dot(42, 25, 5, '#0c8152')}
      {label('TM', [15, 63, 53, 28], undefined, 'regular')}
    </>,
  });
const uzbekistan = seriesStudy('UZ', 'Tashkent city · 01', '01 V ### EA', '067',
  'The smaller 01 is separated from the V, three digits and EA. The national flag and UZ move to the right edge. Leading zero retained in the photographed sequence.', {
    draw: ({ parts: p }) => <>
      {run('01', [23, 29, 74, 56], 'standard')}
      {divider('M108 3V107', 3)}
      {run('V' + p.serial + 'EA', [120, 19, 336, 73], 'standard', 8)}
      {stripes([466, 17, 37, 24], ['#159ebc', white, '#529e39'])}
      {label('UZ', [464, 68, 41, 22], '#177c9e', 'regular')}
    </>,
  });
const tajikistan = seriesStudy('TJ', 'Sughd · 02', '#### KK 02', '3247',
  'The final 02 identifies Sughd. The two central letters are read as visual K forms, which are shared by Cyrillic and Latin writing. The small flag and TJ occupy the left panel.', {
    width: 520, height: 97, radius: 3, tracking: 0, box: [85, 13, 416, 70], face: 'regular',
    decoration: () => <>
      {stripes([12, 13, 61, 28], ['#bd292d', white, '#4d9b53'])}
      {label('TJ', [22, 55, 43, 22], undefined, 'regular', 21)}
    </>,
  });
const kyrgyzstan = seriesStudy('KG', 'Bishkek · 01', '01 ### AAG', '087',
  'The Bishkek code appears in a tall box above the flag and KG. Three larger digits precede the smaller AAG letter group. The initial zero in 087 is part of the serial.', {
    draw: ({ parts: p }) => <>
      {divider('M138 3V107', 2.5)}
      {run('01', [33, 14, 73, 47], 'standard')}
      {panel([31, 71, 42, 25], '#ce3331')}
      {dot(52, 83, 7, '#e7c32d')}
      {label('KG', [81, 72, 33, 23], undefined, 'regular')}
      {run(p.serial, [171, 20, 148, 71], 'standard')}
      {run('AAG', [348, 30, 142, 60], 'regular')}
    </>,
  });
const kazakhstan = seriesStudy('KZ', 'Aqmola · 03', '### LDA 03', '236',
  'The sampled passenger plate groups three digits with smaller LDA letters. A separate right cell carries 03 for Aqmola, distinct from Astana. The turquoise flag is reduced to its main colour and sun.', {
    width: 520, height: 101, radius: 3, border: 2,
    draw: ({ parts: p }) => <>
      {panel([14, 15, 53, 30], '#36b6cc')}
      {dot(41, 29, 7, '#f3cf3a')}
      {label('KZ', [13, 61, 57, 24], undefined, 'regular')}
      {run(p.serial, [81, 17, 144, 69], 'standard')}
      {run('LDA', [233, 33, 149, 53], 'regular', 8)}
      {divider('M397 3V98', 2.5)}
      {run('03', [411, 16, 92, 70], 'standard')}
    </>,
  });
const pyongyang = seriesStudy('KP', 'Pyongyang · private', '평양 72-####', '1925',
  'The linked yellow example has the city name in Korean followed by 72 and a four-digit group. The guide classifies it as private. No issue period or broader prefix assignment is inferred.', {
    width: 398, height: 112, bg: '#efb82c', border: 1.4, radius: 3, uncertain: true,
    draw: ({ parts: p }) => <>
      {word('평양', [22, 24, 86, 64])}
      {run('72-' + p.serial, [119, 20, 257, 70], 'narrow', 9)}
    </>,
  });
const timor = seriesStudy('TL', 'National · TL', '##-###', '23695',
  'Two digits and three digits form one serial. The lower legend reads TL. A small flag at the upper right is drawn flat. The source’s stylised numerals use a candidate sans here.', {
    width: 372, height: 128, border: 2.5, face: 'sans', box: [31, 25, 278, 58],
    decoration: () => <>
      {divider('M4 95H368', 2.5)}
      {label('TL', [155, 101, 62, 17], undefined, 'regular', 12)}
      {panel([323, 29, 32, 18], '#c93227')}
      <path d="M323 29L342 38L323 47Z" fill={yellow} />
      <path d="M323 29L337 38L323 47Z" fill={black} />{star(328, 38, 3, white)}
    </>,
  });
export const centralAsiaAndOthers = [
  region('MN', mongolia), region('TM', turkmenistan), region('UZ', uzbekistan), region('TJ', tajikistan),
  region('KG', kyrgyzstan), region('KZ', kazakhstan), region('KP', pyongyang), region('TL', timor),
];
