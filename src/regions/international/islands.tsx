import { blue, divider, dot, example, label, namedCodes, num, panel, region, run, shield, star, stripes, vertical, white, word } from './model';
import { seriesStudy } from './series';

const aruba = seriesStudy('AW', 'A series · 2020 graphic', 'A #####', '12345',
  'The diagram shows 2020 in the red panel and repeats the five digits above the A. Both number runs update together. The diagram’s year is a printed mark, with no conclusion about the individual plate’s issue date.', {
    width: 305, height: 152, ink: '#dc1425', border: 3, radius: 12,
    draw: ({ parts: p, ink }) => <>
      {panel([4, 4, 76, 144], '#dc1425', 6)}
      {label(p.serial, [12, 23, 59, 13], white, 'condensed', 12)}
      {run('A', [15, 48, 54, 49], 'regular', 3, white)}
      {label('2020', [14, 107, 55, 15], white, 'condensed', 20)}
      {star(92, 76, 11, ink, 4)}
      {run(p.serial, [107, 45, 183, 62], 'standard', 3)}
      {label('ARUBA.COM', [94, 11, 117, 18], ink, 'condensed', 16)}
      {label('ONE HAPPY ISLAND', [85, 125, 159, 16], ink, 'condensed', 9)}
    </>,
  });
const sintEustatius = seriesStudy('BQ', 'Sint Eustatius · E series', 'E ##', '30',
  'The source file labels this illustration 2007. The E series and Historic Gem slogan describe Sint Eustatius only. Bonaire and Saba have separate island issues. The underwater scene is simplified.', {
    width: 305, height: 152, bg: '#163c79', ink: white, edge: '#d0d6d6', border: 3, radius: 11,
    draw: ({ parts: p }) => <>
      <path d="M6 8H298V47Q204 21 141 49Q47 69 6 51Z" fill="#87bad3" opacity=".65" />
      <path d="M6 113L27 95L37 62L35 92L53 70L39 103L52 97L42 120L53 147H6Z" fill="#0f2446" />
      {label('ST. EUSTATIUS', [80, 12, 145, 13], white, 'serif')}
      {run('E', [66, 39, 45, 73], 'condensed')}
      {shield([132, 48, 40, 53], '#e1cc89', <>
        {stripes([3, 7, 24, 20], ['#a43726', '#efebdc', '#36734e'])}
        {star(15, 15, 6, '#dbaf39')}
      </>, '#5b302c')}
      {run(p.serial, [193, 38, 86, 76], 'condensed')}
      {label('THE HISTORIC GEM', [71, 128, 162, 13], white, 'serif', 7)}
    </>,
  });
const cuba = seriesStudy('CU', 'Private · P', 'P######', '025293',
  'The P prefix identifies the private series. The six digits include the leading zero. CUBA is printed vertically and does not form part of the serial. The guide dates this design to 2013.', {
    width: 420, height: 110, border: 2.5, box: [57, 19, 343, 72], face: 'standard', tracking: 6,
    decoration: ({ ink }) => <>
      {vertical('CUBA', [22, 21, 14, 74], ink)}{divider('M49 6V104', 1, '#9e9e9a')}
    </>,
  });
const curacao = seriesStudy('CW', 'Bridge · N series', 'N##-##', '3851',
  'The source associates this bridge design with 2026. The CW panel and the two stars identify Curaçao. The N sequence is split into two pairs of figures. The bridge is a schematic rendering.', {
    width: 305, height: 152, border: 3, radius: 10,
    draw: (_, line) => <>
      {panel([4, 4, 50, 144], '#1f3361', 4)}
      {star(21, 40, 8, white)}{star(35, 55, 11, white)}
      {label('CW', [10, 80, 36, 28], white, 'condensed')}
      {run(line, [62, 21, 226, 71], 'narrow', 4)}
      <path d="M54 116Q90 106 123 99L182 119L246 111L301 119V148H54Z" fill="#347fb2" />
      <path d="M54 118L121 100L164 126L223 118L301 134V148H54Z" fill="#195890" opacity=".53" />
      {divider('M55 115Q177 93 300 115M120 106V119M143 105V122M183 104V122M218 105V120M256 109V118', 1.6, '#5aa4c5')}
      {word('CURAÇAO', [61, 128, 72, 14], white)}
      {star(141, 135, 7, '#ffdf69', 9)}
      {label('FEEL IT FOR YOURSELF', [154, 131, 136, 9], white, 'regular', 8)}
    </>,
  });
const dominicanRepublic = seriesStudy('DO', 'Automobile · A', 'A######', '606802',
  'This single A and six digits identify the photographed automobile series. REP. DOMINICANA appears above the number. The later two-letter prefixes and special classes are outside this example.', {
    width: 305, height: 152, radius: 12, border: 2, inset: 5,
    references: [{ title: 'DGII · vehicle plate categories', url: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/registrados/vehiculosMotor/Documents/Brochure%20Tipos%20de%20Placas%20VHM.pdf' }],
    box: [18, 54, 269, 61], face: 'narrow', tracking: 8,
    decoration: () => <>
      {panel([8, 8, 289, 37], '#e8e2a2', 6)}
      <path d="M17 44V26H28V19H51V25H64V44H47V34Q40 25 33 34V44Z" fill="#996953" />
      {label('REP. DOMINICANA', [73, 12, 166, 12])}
    </>,
  });
const greenland = seriesStudy('GL', 'GL · five digits', 'GL ## ###', '22417',
  'The guide dates this GL series to 2016. The five digits are printed as groups of two and three. The thin red frame and lack of a blue band distinguish the pictured shell.', {
    width: 460, height: 110, border: 3.5, edge: '#ba2931', radius: 9, box: [34, 20, 393, 70], face: 'standard', tracking: 4,
  });
const haiti = seriesStudy('HT', 'Privé · AA', 'AA-#####', '14146',
  'The sampled AA sits before five digits. The class label Privé appears under the serial. The small vertical HAÏTI legend retains the diaeresis. A schematic island silhouette sits behind the mark.', {
    width: 305, height: 152, bg: '#acc3ce', border: 2, edge: '#627683', radius: 9, box: [30, 42, 257, 64], face: 'narrow', tracking: 4,
    decoration: () => <>
      <path d="M4 107Q130 116 300 102V148H4Z" fill="#506d80" opacity=".85" />
      <path d="M95 79L121 66L163 70L174 60L196 68L183 96L197 110L173 128L117 120L88 105L146 109L159 90Z" fill="#edf3f5" />
      {vertical('HAITI', [9, 32, 14, 95], '#14273e')}
      {dot(13, 69, 1.4, '#14273e')}{dot(19, 69, 1.4, '#14273e')}
      {word('Privé', [128, 109, 52, 16])}
      {word('La perle des Antilles', [84, 130, 140, 13], white)}
    </>,
  });
const sintMaarten = seriesStudy('SX', 'The Friendly Island · P', 'P ####', '5517',
  'An example of the passenger P series on the 2023 design. The island scene stays left of the P and the crest divides the letter from the four digits. This is the Dutch side.', {
    width: 305, height: 152, bg: '#dbe2f4', border: 2, edge: '#97a8bc', radius: 10,
    draw: ({ parts: p }) => <>
      <path d="M6 6H299V29Q150 46 6 32Z" fill="#859ecc" />
      <path d="M6 122Q149 107 299 122V146H6Z" fill="#f9dbb1" />
      {label('SINT MAARTEN', [77, 13, 149, 15], white)}
      {dot(59, 71, 18, '#f0b543')}{dot(57, 72, 10, '#df5530')}
      {divider('M12 80H79L65 87H25L12 93H76', 4, '#366792')}
      {run('P', [90, 44, 31, 60], 'condensed')}
      {shield([136, 59, 27, 32], '#e4b99a', star(15, 16, 9, white), blue)}
      {run(p.serial, [176, 44, 115, 60], 'condensed', 6)}
      {label('THE FRIENDLY ISLAND', [81, 130, 153, 11], '#132142')}
    </>,
  });
const virginIslands = example('VI', {
  label: 'Emancipation anniversary · private', pattern: 'CHE 999',
  fields: [namedCodes('Island', { C: 'St Croix', T: 'St Thomas', J: 'St John' }), num(3)],
  sample: { area: 'C', serial: '028' }, text: p => p.area + 'HE ' + p.serial,
  note: 'The C on CHE 028 refers to St Croix. The three island initials are selectable. The HE series stays fixed. The central 175 marks the emancipation anniversary, outside the serial. The seal and central artwork are simplified.',
  sheet: { width: 305, height: 152, border: 1.5, edge: '#99836d', radius: 10, draw: ({ parts: p }) => <>
    {panel([4, 4, 297, 34], '#359fae', 6)}
    {panel([4, 120, 297, 28], '#ed9c34', 6)}
    {star(30, 20, 14, '#e6d162', 7)}
    {dot(276, 21, 12, blue)}{star(276, 21, 7, '#e4c862')}
    {label('VIRGIN ISLANDS', [69, 10, 168, 15], white)}
    {label('OF THE UNITED STATES', [83, 28, 143, 6], white, 'sans', 26)}
    {run(p.area + 'HE', [21, 46, 107, 63], 'narrow', 6)}
    {label('175', [131, 66, 44, 23], '#ec6f38')}
    {divider('M137 91Q152 101 171 87', 3, blue)}
    {run(p.serial, [181, 46, 104, 63], 'narrow', 6)}
    {label('175TH EMANCIPATION', [63, 128, 179, 14], white)}
  </> },
});
export const islands = [
  region('AW', aruba), region('BQ', sintEustatius), region('CU', cuba), region('CW', curacao), region('DO', dominicanRepublic),
  region('GL', greenland), region('HT', haiti), region('SX', sintMaarten), region('VI', virginIslands),
];
