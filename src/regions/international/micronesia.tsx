import { black, blue, divider, dot, example, label, namedCodes, num, panel, region, run, star, white } from './model';
import { seriesStudy } from './series';

const pohnpei = seriesStudy('FM', 'Pohnpei · Kaselehlie', 'C####', '1228',
  'Pohnpei has a state-specific design. The small C begins the serial. The lower PV and the validation label are separate. Chuuk, Kosrae and Yap use other plates.', {
    id: 'pohnpei', width: 305, height: 152, ink: '#175486', border: 2, radius: 9,
    draw: ({ parts: p }) => <>
      <path d="M4 114V98L16 83L32 92L42 77L68 90L72 103L98 114Z" fill="#165777" />
      {panel([5, 117, 295, 30], '#138667', 3)}
      {divider('M7 114H298', 2, '#d5b670')}
      {label('KASELEHLIE', [78, 15, 151, 14], '#2769a1', 'sans', 15)}
      {run('C', [94, 55, 23, 46], 'condensed')}
      {run(p.serial, [120, 40, 169, 68], 'narrow')}
      {label('STATE OF POHNPEI', [68, 123, 163, 16], white, 'condensed', 6)}
      {label('PV', [253, 124, 26, 14], '#064b51')}
    </>,
  });
const guam = example('GU', {
  label: 'Village code · latte stone and flowers', pattern: 'TO 9999',
  fields: [namedCodes('Village code · two-letter series', {
    AH: 'Agana Heights', AT: 'Agat', AN: 'Asan-Maina', BR: 'Barrigada', DE: 'Dededo', HG: 'Hagåtña',
    IN: 'Inarajan', ME: 'Maite', MN: 'Mangilao', MG: 'Mongmong', MZ: 'Merizo', OR: 'Ordot', PT: 'Piti',
    SJ: 'Sinajana', SR: 'Santa Rita', TL: 'Talofofo', TM: 'Tamuning', TO: 'Toto', TU: 'Tumon', UM: 'Umatac', YG: 'Yigo', YN: 'Yona',
  }), num(4)],
  sample: { area: 'TO', serial: '4537' }, text: p => p.area + ' ' + p.serial,
  uncertain: true,
  note: 'The image caption reads T04 537. The two-letter village table and the central flower design suggest TO for Toto with 4537. This editor uses that reading while preserving the ambiguity. DEC 23 is a validation sticker.',
  sheet: { width: 305, height: 152, radius: 10, border: 1, edge: '#a9aaaa', draw: ({ parts: p }) => <>
    {label('GUAM U.S.A.', [87, 12, 131, 16], undefined, 'regular')}
    <path d="M133 34H172Q171 60 159 64L167 118H138L145 64Q130 57 133 34Z" fill="#aab3b4" />
    {[[151, 78], [137, 103], [168, 99]].map(([x, y]) => <g key={x}>
      {dot(x - 6, y - 4, 8, '#ce4634')}{dot(x + 6, y - 4, 8, '#bb382b')}{dot(x, y + 6, 9, '#df513b')}
      {star(x, y, 6, white)}
    </g>)}
    {run(p.area + p.serial.slice(0, 1), [13, 43, 113, 74], 'slim', 5)}
    {run(p.serial.slice(1), [180, 43, 111, 74], 'slim', 5)}
    {label('TANO Y CHAMORRO', [79, 126, 147, 13], undefined, 'regular')}
  </> },
});
const kiribati = seriesStudy('KI', 'Betio · BTC', 'BTC####', '7755',
  'BTC is associated with Betio Town Council on South Tarawa. The dark plate has smaller letters and four larger numerals. Other islands have their own systems. The ruler in the photograph is excluded.', {
    width: 332, height: 145, radius: 8, ink: '#c6dddc', bg: '#242939', border: 0,
    draw: ({ parts: p }) => <>
      {run('BTC', [6, 50, 111, 44], 'sans')}
      {run(p.serial, [118, 41, 188, 62], 'heavy', 3)}
    </>,
  });
const marshall = seriesStudy('MH', 'Yokwe · scenic', '####', '6617',
  'The four yellow digits sit over a beach scene. The April 2019 validation marking is retained independently from the number. It does not date the introduction of this artwork.', {
    width: 305, height: 152, ink: '#f7dd64', bg: '#317eb2', edge: '#bbaf96', radius: 8, border: 3,
    draw: ({ parts: p, bg }) => <>
      {bg === '#317eb2' && <g>
        <path d="M5 84Q42 64 95 84T217 88Q255 66 300 92V146H5Z" fill="#9dbfc9" />
        <path d="M5 134Q96 114 137 129T300 135V148H5Z" fill="#d9c49d" />
        <path d="M12 143Q25 68 74 12Q50 48 26 145Z" fill="#47483c" />
        <path d="M71 17Q112 -2 135 38Q87 14 71 21Q104 25 112 65Q83 27 69 24Q26 29 7 60Q12 24 59 17Q24 10 10 14Q35 2 71 17Z" fill="#274e49" />
      </g>}
      {dot(46, 75, 25, '#ebddc7')}{dot(46, 75, 22, '#646267')}{star(46, 75, 20, '#ebddc7', 16)}
      {label('REPUBLIC OF THE', [95, 12, 115, 9], undefined, 'sans')}
      {label('MARSHALL ISLANDS', [80, 24, 145, 9], undefined, 'sans')}
      {panel([250, 18, 45, 43], '#4e5aa1', 3)}
      {label('2019', [254, 31, 37, 12], white)}{label('APRIL', [257, 49, 32, 6], white)}
      {run(p.serial, [76, 47, 155, 60], 'condensed', 4)}
      {label('YOKWE', [105, 119, 95, 19], undefined, 'serif')}
    </>,
  });
const marianas = seriesStudy('MP', 'Hafa Adai · ADK', 'ADK ###', '317',
  'The guide transcribes ADK 311. The right digit has a clear top bar and angled stroke beneath the reflection. This study reads it as 7. A central star and stone separate the groups. The small validation label is omitted.', {
    width: 305, height: 152, radius: 8, ink: '#20243a', edge: '#3b456b', border: 2, uncertain: true,
    draw: ({ parts: p }) => <>
      {label('HAFA ADAI', [92, 12, 121, 14], blue, 'regular', 21)}
      <circle cx="153" cy="74" r="39" stroke="#e8ad37" strokeWidth="5" strokeDasharray="4 3" fill="none" />
      <path d="M139 56Q153 51 167 56L161 67L170 115H136L145 67Z" fill="#338ac3" />
      {star(153, 82, 22, '#183386')}{star(153, 82, 17, white)}
      {run('ADK', [15, 39, 110, 76], 'condensed', 3)}
      {run(p.serial, [180, 39, 109, 76], 'condensed', 4)}
      {label('C.N.M.I.-U.S.A.', [77, 126, 151, 16], blue, 'regular', 7)}
    </>,
  });
const nauru = seriesStudy('NR', 'Two-letter TT specimen', 'TT ###', '628',
  'The photograph shows TT and three figures. Several general descriptions specify three letters on current ordinary plates. The date and class of this two-letter plate remain unresolved.', {
    width: 372, height: 134, radius: 8, box: [42, 41, 288, 76], face: 'narrow', tracking: 8, uncertain: true,
    decoration: () => label('NAURU', [121, 11, 130, 19], undefined, 'sans', 18),
  });
const palau = seriesStudy('PW', 'Aimeliik State · yellow', '#', '8',
  'A state-specific Palau example with a single figure between the names. The MAY and 2024 stickers are separate from the serial. Other states have different designs.', {
    id: 'aimeliik', width: 305, height: 152, ink: '#532c1c', bg: '#f5d548', border: 3, inset: 4, radius: 12,
    draw: ({ parts: p }) => <>
      {label('AIMELIIK STATE', [76, 14, 154, 16], undefined, 'heavy', 19)}
      {run(p.serial, [135, 52, 35, 49], 'condensed')}
      <path d="M230 129L263 109V89L279 65L297 91V141Z" fill="#89513c" />
      {divider('M257 92L279 70L296 92M266 103H295', 2.2, black)}
      {panel([20, 113, 47, 25], white)}{panel([239, 113, 46, 25], white)}
      {label('2024', [23, 118, 41, 16], '#bb372e', 'heavy')}{label('MAY', [243, 118, 38, 16], '#bb372e', 'heavy')}
      {label('REPUBLIC OF PALAU', [85, 123, 136, 13], undefined, 'condensed', 15)}
    </>,
  });
export const micronesia = [
  region('FM', pohnpei), region('GU', guam), region('KI', kiribati), region('MH', marshall),
  region('MP', marianas), region('NR', nauru), region('PW', palau),
];
