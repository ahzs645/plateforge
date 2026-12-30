import { choices, digits } from '../study';
import { black, blue, divider, dot, example, label, namedCodes, num, panel, region, run, series, star, stripes, vertical, white, yellow } from './model';
import { seriesStudy } from './series';

const red = '#d93932', green = '#098254';
const burkinaFaso = seriesStudy('BF', 'Bougouriba · D1', '#### D1 03', '3706',
  'The 1 beside D is smaller than the serial digits. 03 at the right stands for Bougouriba in this province-suffix series. Earlier issues use a different group order.', {
    height: 112, bg: '#f9d938',
    draw: ({ parts: p }) => <>
      <path d="M15 38L24 29L41 17L53 33L48 44L31 40L20 47Z" fill={red} />
      <path d="M15 38L47 32L48 44L31 40L20 47Z" fill={green} />
      {star(34, 33, 6, yellow)}{label('BF', [20, 60, 34, 25], black, 'regular')}
      {run(p.serial, [67, 16, 166, 76], 'condensed')}
      {run('D', [283, 16, 40, 76], 'condensed')}{run('1', [330, 56, 17, 36], 'condensed')}
      {run('03', [385, 16, 85, 76], 'condensed')}
    </>,
  });
const benin = seriesStudy('BJ', 'Private · single-letter Y', 'Y ####', '4207',
  'Ronald Reiss’s example was recorded in 2008. The Y is a serial letter. A rectangular validation area precedes the RB country panel. Later two-letter allocations are separate.', {
    height: 116, box: [54, 19, 316, 78], face: 'standard', tracking: 13,
    decoration: () => <>
      {panel([396, 43, 43, 30], '#282727', 2)}
      <path d="M482 24L493 15L503 24L496 48L489 60L483 49Z" fill="#99bda9" />
      {label('RB', [475, 68, 34, 30], undefined, 'condensed')}
    </>,
  });
const ivoryCoast = seriesStudy('CI', 'Abidjan launch · national identifier', '@@-###-@@', '059',
  'The ministry’s 1 June 2023 launch used a SOTRA bus. Its seven-character identifier excludes the side panel CI over 01. The left-hand validation area is reserved and left blank.', {
    id: 'national', letters: { sample: 'AAAA' }, width: 520, height: 122, border: 2,
    references: [
      { title: 'Ministère des Transports · launch event, 1 June 2023', url: 'https://www.transports.gouv.ci/actualites/fluidite-et-securite-routiere-la-pose-des-nouvelles-plaques-dimmatriculation-lancee' },
      { title: 'Ministère des Transports · seven-character identifier', url: 'https://transports.gouv.ci/actualites/nouveau-systeme-dimmatriculation-la-cote-divoire-se-dote-dun-identifiant-unique-pour-les' },
    ],
    draw: (_s, line) => <>
      {panel([6, 7, 55, 108], '#dadbd9', 3)}
      {run(line, [72, 16, 394, 91], 'narrow', 1)}
      {divider('M474 4V118', 2)}
      {panel([476, 7, 37, 48], black)}
      {label('CI', [482, 15, 25, 31], white, 'condensed')}{label('01', [482, 72, 25, 28], undefined, 'condensed')}
    </>,
  });
const ivoryOld = seriesStudy('CI-auto', 'Abidjan · blue district series', '#### @@ 01', '2510',
  'Older blue design with four digits, two letters and district 01 for Abidjan. The orange CI panel is independent of the serial and district.', {
    id: 'blue-district', letters: { sample: 'JC', title: 'Serial pair' }, width: 500, height: 107, ink: white, bg: '#173c9a',
    references: [{ title: 'Service public · changing registration district', url: 'https://servicepublic.gouv.ci/accueil/detaildemarcheparticulier/1/155/24' }],
    draw: ({ parts: p }) => <>
      {run(p.serial + p.series + '01', [38, 15, 354, 76], 'narrow', 5)}
      {panel([432, 4, 64, 99], '#df631a', 3)}
      {dot(464, 36, 25, white)}{dot(464, 36, 20, '#df631a')}
      {label('CI', [444, 66, 41, 22])}
    </>,
  });
const capeVerde = example('CV', {
  label: 'Island prefix · black', pattern: 'SV-99-AA',
  fields: [namedCodes('Island', {
    BR: 'Brava', BV: 'Boa Vista', FG: 'Fogo', MA: 'Maio', SA: 'Santo Antão', SL: 'Sal', SN: 'São Nicolau', ST: 'Santiago', SV: 'São Vicente',
  }), num(2), series(2, undefined, 'Final letters')],
  sample: { serial: '73', series: 'AK', area: 'SV' }, text: p => [p.area, p.serial, p.series].join('-'),
  note: 'The first two letters identify one of the nine inhabited islands. The image shows São Vicente with a vertical flag at the left. The last two letters form a serial pair.',
  sheet: { width: 510, height: 112, ink: white, bg: '#111213', border: 3, draw: ({ parts: p }) => <>
    {panel([7, 7, 43, 98], '#162774', 3)}
    {stripes([7, 61, 43, 14], [white, red, white])}
    {Array.from({ length: 10 }, (_, i) => <g key={i}>{star(28 + 14 * Math.sin(i * .6283), 68 + 15 * Math.cos(i * .6283), 3.8, yellow)}</g>)}
    {run([p.area, p.serial, p.series].join('-'), [57, 17, 434, 78], 'standard', 5)}
  </> },
});
const ghana = seriesStudy('GH', 'Greater Accra · GM and year', 'GM ####-16', '2152',
  '16 records registration in 2016. GM is one Greater Accra allocation. A July 2026 DVLA announcement describes a replacement system that removes the year. This example keeps the earlier format intact.', {
    references: [{ title: 'Ghana News Agency · DVLA rollout statement, 11 July 2026', url: 'https://gna.org.gh/2026/07/dvla-appeals-for-public-support-as-it-rolls-out-rfid-enabled-number-plates/' }],
    draw: (_, line) => <>
      {run('GM', [35, 21, 83, 68], 'heavy')}
      {dot(139, 55, 16, '#b89741')}{dot(139, 55, 12, '#f5e7b4')}
      {run(line.slice(3), [161, 21, 282, 68], 'heavy')}
      {stripes([468, 14, 39, 27], [red, yellow, green])}{star(487, 27, 5, black)}
      {label('GH', [466, 52, 42, 28])}
    </>,
  });
const gambia = seriesStudy('GM', 'Banjul · white GPF', 'BJL #### @', '6297',
  'BJL identifies Banjul and GPF identifies the police authority. The last letter is part of the serial. Yellow commercial plates are a separate colour class.', {
    letters: { sample: 'S', title: 'Serial suffix' }, box: [74, 18, 399, 74], face: 'heavy', tracking: 4,
    decoration: () => <>
      {stripes([17, 17, 40, 27], [red, white, blue, white, green])}
      {label('GPF', [17, 65, 40, 23], undefined, 'condensed')}
    </>,
  });
const guinea = seriesStudy('GN', 'Conakry · blue on white', '@@ #### 02', '0395',
  'The smaller 02 at the right identifies Conakry. The first zero in 0395 is retained. RG below the flag-coloured device distinguishes Guinea from Guinea-Bissau.', {
    letters: { sample: 'AC', title: 'Opening pair' }, ink: '#1b398d', edge: '#242727',
    draw: ({ parts: p }) => <>
      {stripes([19, 18, 44, 28], [red, yellow, green], true)}
      {label('RG', [24, 71, 36, 18], black, 'regular')}
      {run(p.series, [79, 19, 91, 73], 'narrow')}
      {run(p.serial, [242, 19, 185, 73], 'narrow', 7)}
      {run('02', [462, 41, 37, 23], 'regular', 7, black)}
    </>,
  });
const bissau = example('GW-auto', {
  label: 'Bissau · CJ and date panel', pattern: '9999 CJ',
  fields: [num(4), digits('year', 'Registration year · two digits', 2), choices('month', 'Registration month',
    Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')))],
  sample: { serial: '7868', year: '24', month: '11' }, text: p => p.serial + ' CJ',
  note: 'The right column 24 above 11 represents November 2024 according to the guide. It is separate from the four digits and CJ. The left country identifier is RGB.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {panel([6, 6, 51, 98], '#c3c7c9')}{label('RGB', [12, 14, 39, 25], undefined, 'heavy')}
    {stripes([12, 70, 38, 20], [yellow, green])}{panel([12, 70, 13, 20], red)}{star(18, 80, 5, black)}
    {run(p.serial + ' CJ', [103, 16, 327, 78], 'slim', 9)}
    {label(p.year, [465, 24, 37, 26], undefined, 'condensed', 11)}
    {label(p.month, [465, 60, 37, 26], undefined, 'condensed', 11)}
  </> },
});
const liberia = seriesStudy('LR', 'Montserrado · private A', 'A#####', '31098',
  'The orange passenger example has the Liberian flag and a county panel at the left. JAN and 23 are validation stickers. Neither establishes the plate’s manufacture date.', {
    width: 305, height: 152, bg: '#ea701a', edge: '#8e411e', radius: 10, border: 2, inset: 5,
    draw: (_, line) => <>
      {panel([3, 4, 48, 144], '#f1efec', 5)}
      {stripes([13, 13, 31, 21], Array.from({ length: 11 }, (_, i) => i % 2 ? white : red))}
      {panel([13, 13, 11, 11], blue)}{star(18.5, 18.5, 4, white)}
      <ellipse cx="27" cy="79" rx="16" ry="12" fill="none" stroke={black} />
      {label('LB', [16, 73, 22, 12])}
      {stripes([12, 120, 34, 21], ['#183272', '#a61c37'])}{dot(29, 130, 5, '#47a38a')}
      {label('LIBERIA', [76, 10, 158, 20], undefined, 'serif', 18)}
      {run(line, [71, 40, 205, 72], 'condensed', 2)}
      {panel([260, 11, 33, 20], green, 2)}{label('JAN', [264, 16, 25, 11], white, 'heavy')}
      {panel([259, 120, 34, 21], green, 2)}{label('23', [263, 123, 26, 15], white, 'heavy')}
    </>,
  });
const mali = seriesStudy('ML-auto', 'Bamako · MD suffix', 'AG #### MD', '7758',
  'MD identifies the capital district. The wider gap before MD is reserved for the device in the source. AG is the sampled serial prefix.', {
    height: 114,
    draw: ({ parts: p }) => <>
      {run('AG ' + p.serial, [24, 18, 308, 78], 'heavy')}
      {run('MD', [397, 18, 103, 78], 'heavy')}
    </>,
  });
const mauritania = seriesStudy('MR-auto', 'Nouakchott · region 00', '#### @@ 00', '4114',
  'The final 00 identifies Nouakchott. The two letters belong to the serial. The right-hand RIM badge sits outside the registration. The small Arabic abbreviation is indistinct and omitted.', {
    letters: { sample: 'AR', title: 'Serial letters' }, ink: '#0a4b82', border: 0,
    draw: ({ parts: p }) => <>
      {run(p.serial + p.series + '00', [32, 15, 408, 80], 'standard', 7)}
      {divider('M455 6Q470 55 450 104M498 6Q515 55 495 104', 2, '#468ec5')}
      {dot(480, 36, 15, '#2277b5')}{star(480, 36, 8, white)}
      {label('RIM', [460, 76, 33, 21], '#1570a7', 'condensed')}
    </>,
  });
const niger = example('NE-auto', {
  label: 'AH series · regional panel', pattern: 'AH-9999 AZ',
  fields: [num(4), namedCodes('Regional code', {
    AZ: 'Agadez', DF: 'Diffa', DS: 'Dosso', MI: 'Maradi', NY: 'Niamey', TA: 'Tahoua', TI: 'Tillabéri', ZR: 'Zinder',
  })],
  sample: { serial: '1044', area: 'AZ' }, text: p => 'AH-' + p.serial + ' ' + p.area,
  note: 'The left panel reads RN. The smaller AZ in the right panel identifies Agadez. This uses the eight two-letter allocations and excludes the earlier numeric regional scheme.',
  sheet: { width: 520, height: 113, ink: '#184432', draw: ({ parts: p }) => <>
    {panel([6, 7, 47, 99], '#e4e4e1')}{panel([466, 7, 47, 99], '#d9d9e0')}
    <path d="M11 27L31 19L45 12L47 25L39 36L20 32Z" fill="#ee613c" />
    {label('RN', [13, 45, 35, 31], '#ee613c', 'condensed')}
    {run('AH-' + p.serial, [101, 17, 302, 79], 'narrow', 1)}
    {run(p.area, [470, 64, 39, 30], 'heavy')}
  </> },
});
const nigeria = seriesStudy('NG-auto', 'Kano · local government first', 'KMC-###@@', '123',
  'This Kano illustration begins KMC and ends with two serial letters. The state and its slogan occupy the header. The pale national outline is schematic. The older Abuja example reverses these groups.', {
    letters: { sample: 'AB', title: 'Serial suffix' }, width: 305, height: 151, ink: '#122358', edge: '#969b9d', radius: 10, border: 2,
    draw: (_, line) => <>
      <path d="M79 49L104 29L132 49L160 40L196 43L213 29L240 48L217 62L203 107L162 113L145 134L99 119L66 104L69 71Z" fill="#d8ece3" />
      <path d="M4 134Q29 112 60 132L65 129L82 148H8ZM223 148L232 132L242 140L252 119L275 141L301 129V146Z" fill="#41956c" />
      {stripes([17, 10, 34, 19], [green, white, green], true)}
      {label('KANO', [103, 11, 107, 14], black, 'serif', 20)}
      {label('CENTRE OF COMMERCE', [90, 27, 132, 8], black)}
      {run(line, [14, 46, 277, 69], 'condensed', 2)}
      {label('FEDERAL REPUBLIC OF NIGERIA', [83, 134, 139, 7], '#126744', 'slim')}
    </>,
  });
const abuja = seriesStudy('NG', 'Abuja · commercial', 'XB###-RSH', '398',
  'Older commercial allocation with red serial characters and the local-government block at the end. The centre header and slogan are separate from the registration.', {
    id: 'commercial', width: 305, height: 145, ink: '#ba1627', edge: '#92978e', border: 2, radius: 13,
    draw: (_, line) => <>
      {stripes([15, 10, 36, 25], [green, white, green], true)}
      {label('ABUJA', [86, 8, 132, 17], black, 'serif', 11)}
      {label('CENTRE OF UNITY', [90, 26, 124, 9], black)}
      {run(line, [20, 41, 265, 72], 'condensed', 1)}
      {label('FEDERAL REPUBLIC OF NIGERIA', [79, 124, 147, 9], black, 'condensed')}
    </>,
  });
const saintHelena = seriesStudy('SH', 'Saint Helena · numeric', '####', '3998',
  'The photographed island registration is entirely numeric. The date 14 March 2018 describes the sighting. Ascension and Tristan da Cunha use their own designs.', {
    width: 395, height: 102, box: [93, 13, 209, 72], face: 'sans', tracking: 12, border: 2,
  });
const ascension = seriesStudy('SH-AC', 'Ascension · A prefix', 'A ###', '499',
  'Ascension uses an A prefix, distinct from Saint Helena’s numeric series. This older dark specimen shows three digits. The administrative grouping does not imply a shared registration sequence.', {
    id: 'ascension', width: 520, height: 114, bg: black, ink: white, border: 0, box: [92, 17, 324, 79], face: 'sans', tracking: 7,
  });
const tristan = seriesStudy('SH-TDC', 'Tristan da Cunha · TDC', 'TDC - ##', '29',
  'A Jeep photographed in 2013 carries the TDC prefix, two digits and two small geographic lines. The observation does not establish first use of this design.', {
    id: 'tristan', width: 460, height: 123, bg: black, ink: white, border: 3, inset: 6, radius: 9,
    box: [37, 16, 386, 56], face: 'sans', tracking: 4, decoration: () => <>
      {label('TRISTAN DA CUNHA', [132, 80, 196, 12])}
      {label('SOUTH ATLANTIC', [145, 95, 170, 12])}
    </>,
  });
const sierraLeone = seriesStudy('SL-auto', 'Private · PRV panel', 'AIB ###', '960',
  'PRV is stacked in a separate dark box at the right. The national flag is at the left. The study follows the newer example and fixes the AIB group, leaving earlier PR and COM panels separate.', {
    width: 520, height: 111, box: [94, 17, 347, 77], tracking: 8,
    decoration: () => <>
      {stripes([18, 19, 52, 34], [green, white, blue])}
      {panel([481, 6, 32, 99], black, 2)}
      {vertical('PRV', [488, 17, 18, 82], white, 'regular')}
    </>,
  });
const senegal = seriesStudy('SN-auto', 'Dakar · DK and 01 panel', '@@-###-@@', '999',
  'The left band carries SN. The smaller DK over 01 at the right gives the Dakar geographic panel. Neither is part of the central serial. This study follows the newer white family.', {
    letters: { sample: 'AAJE' }, width: 520, height: 111, border: 2, box: [66, 18, 366, 75], tracking: 2, face: 'condensed',
    decoration: () => <>
      {panel([4, 4, 34, 103], '#064da7', 2)}
      {stripes([8, 18, 26, 22], [green, yellow, red], true)}{star(21, 29, 5, green)}
      {label('SN', [7, 74, 28, 23], white, 'condensed')}
      {label('DK', [457, 15, 34, 23], undefined, 'slim')}
      {label('01', [457, 74, 34, 23], undefined, 'slim')}
    </>,
  });
const togo = seriesStudy('TG-auto', 'National · digits first', '#### @@', '7365',
  'The four digits and serial pair are the large registration on this long plate. The country flag and TG sit in their own column. Some compact examples place the letters above the digits.', {
    letters: { sample: 'AR', title: 'Serial pair' }, height: 115,
    draw: ({ parts: p }) => <>
      {stripes([25, 18, 49, 34], [green, yellow, green, yellow, green])}
      {panel([25, 18, 21, 21], red)}{star(35, 28, 8, white)}
      {label('TG', [33, 68, 37, 24])}
      {run(p.serial, [95, 19, 225, 77], 'sans', 3)}
      {run(p.series, [375, 19, 120, 77], 'condensed', 4)}
    </>,
  });
export const westAfrica = [
  region('BF', burkinaFaso), region('BJ', benin), region('CI', ivoryCoast, ivoryOld), region('CV', capeVerde),
  region('GH', ghana), region('GM', gambia), region('GN', guinea), region('GW', bissau), region('LR', liberia),
  region('ML', mali), region('MR', mauritania), region('NE', niger), region('NG', nigeria, abuja),
  region('SH', saintHelena, ascension, tristan), region('SL', sierraLeone), region('SN', senegal), region('TG', togo),
];
