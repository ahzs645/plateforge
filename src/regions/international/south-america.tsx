import { asciiDigits } from '../asia/plate-script';
import { black, blue, dot, example, label, namedCodes, num, panel, region, run, series, star, stripes, white } from './model';
import { seriesStudy } from './series';

const bolivia = example('BO', {
  label: 'Private · departmental badge', pattern: '9999AAA',
  fields: [num(4), series(3), namedCodes('Department badge', {
    B: 'Beni', C: 'Cochabamba', H: 'Chuquisaca', L: 'La Paz', N: 'Pando',
    O: 'Oruro', P: 'Potosí', S: 'Santa Cruz', T: 'Tarija',
  })],
  sample: { serial: '3615', series: 'XHI', area: 'P' }, text: p => p.serial + p.series,
  note: 'The small P in the upper-right box signifies Potosí. Department marks are separate from the large serial letters. All nine department codes are selectable. The serial input checks the four-digit example and Latin letter shapes.',
  sheet: { width: 305, height: 152, ink: '#143689', border: 4, radius: 12, draw: ({ parts: p }) => <>
    {label('BOLIVIA', [77, 20, 151, 18], undefined, 'sans', 26)}
    {panel([249, 16, 41, 30], white)}
    {label(p.area, [255, 17, 29, 20], '#156aa0', 'serif')}
    {run(p.serial + p.series, [21, 54, 263, 75], 'narrow', 4)}
  </> },
});
const chile = seriesStudy('CL', 'Passenger · four consonants', '@@ @@ ##', '83',
  'Two letter pairs are separated by a dot. The star before the two digits is schematic. The linked overview describes the 18 consonants in the 2007 format. This study covers endings 10 through 99.', {
    letters: { sample: 'BKXZ', alphabet: 'BCDFGHJKLPRSTVWXYZ', title: 'Both consonant pairs' },
    validate: p => asciiDigits(p.serial).startsWith('0') ? 'Use an ending from 10 to 99.' : null,
    width: 360, height: 130, border: 3,
    draw: ({ parts: p }) => <>
      {run(p.series.slice(0, 2), [14, 14, 81, 70], 'heavy')}
      {dot(118, 47, 3.7)}
      {run(p.series.slice(2), [139, 14, 88, 70], 'heavy')}
      {star(244, 47, 11, '#35415c', 8)}{star(244, 47, 6, white)}
      {run(p.serial, [260, 14, 86, 70], 'condensed')}
      {label('CHILE', [124, 104, 112, 14], black, 'regular', 37)}
    </>,
  });
const colombia = seriesStudy('CO', 'Bogotá D.C. · yellow', 'HTN ###', '725',
  'The municipality is printed below the serial. HTN and three digits are separated by a central device. This private design is distinct from the white public-service plates.', {
    width: 330, height: 160, border: 2, inset: 5, radius: 13, bg: '#edb321',
    draw: ({ parts: p }) => <>
      {run('HTN', [15, 30, 132, 79], 'heavy', 5)}
      {dot(162, 70, 4)}
      {run(p.serial, [176, 30, 136, 79], 'heavy', 7)}
      {label('BOGOTA D.C.', [84, 121, 162, 22], undefined, 'condensed', 15)}
    </>,
  });
const ecuador = example('EC', {
  label: 'Private · provincial initial', pattern: 'PCP-9999',
  fields: [namedCodes('Province', {
    A: 'Azuay', B: 'Bolívar', C: 'Carchi', E: 'Esmeraldas', G: 'Guayas', H: 'Chimborazo', I: 'Imbabura',
    J: 'Santo Domingo de los Tsáchilas', K: 'Sucumbíos', L: 'Loja', M: 'Manabí', N: 'Napo', O: 'El Oro',
    P: 'Pichincha', Q: 'Orellana', R: 'Los Ríos', S: 'Pastaza', T: 'Tungurahua', U: 'Cañar',
    V: 'Morona Santiago', W: 'Galápagos', X: 'Cotopaxi', Y: 'Santa Elena', Z: 'Zamora Chinchipe',
  }), num(4)],
  sample: { area: 'P', serial: '6521' }, text: p => p.area + 'CP-' + p.serial,
  note: 'P stands for Pichincha. The 24 provincial initials are selectable. This example keeps CP together and uses four digits. The ANT emblem is simplified.',
  sheet: { width: 404, height: 154, border: 3, radius: 9, draw: ({ parts: p }) => <>
    {stripes([34, 14, 19, 15], ['#efbd25', blue, '#c72b36'])}
    {label('ANT', [34, 31, 19, 7])}
    {label('ECUADOR', [123, 14, 158, 22], undefined, 'slim', 15)}
    {run(p.area + 'CP-' + p.serial, [20, 54, 364, 73], 'standard', 3)}
  </> },
});
const falklands = seriesStudy('FK', 'F series · compact rear', 'F ###E', '391',
  'The yellow rear example has the letter F centred on the first row, then three figures and E. The small dealer inscription and fasteners are omitted.', {
    width: 280, height: 195, bg: '#eab820', border: 0, radius: 9,
    draw: ({ parts: p }) => <>
      {run('F', [111, 14, 58, 76], 'heavy')}
      {run(p.serial + 'E', [39, 100, 202, 79], 'heavy', 5)}
    </>,
  });
const guyana = seriesStudy('GY', 'Private · PNN', 'PNN ####', '3625',
  'The upper P indicates a private vehicle. NN is the sampled series, independent of geography. The Revenue Authority publishes a changing list of issued series. This study does not track live availability.', {
    width: 305, height: 152, bg: '#131519', ink: white, border: 0,
    references: [{ title: 'Guyana Revenue Authority · licence plate series', url: 'https://gra.gov.gy/licence-plate-series/' }],
    draw: ({ parts: p }) => <>
      {run('PNN', [69, 11, 167, 56], 'sans', 4)}
      {run(p.serial, [49, 82, 207, 57], 'sans', 5)}
    </>,
  });
const peru = example('PE', {
  label: 'Private · registration area', pattern: 'B9M-999',
  fields: [namedCodes('First character · registration area', {
    A: 'Lima', B: 'Lima and Callao', C: 'Lima', D: 'Lima', F: 'Lima', H: 'Áncash',
    K: 'Amazonas, Cajamarca and Lambayeque', L: 'Loreto', M: 'Amazonas, Cajamarca and Lambayeque',
    P: 'Piura and Tumbes', S: 'San Martín', T: 'La Libertad', U: 'Ucayali', V: 'Arequipa',
    W: 'Huánuco, Junín and Pasco', X: 'Apurímac, Cusco and Madre de Dios', Y: 'Ayacucho, Huancavelica and Ica',
    Z: 'Moquegua, Puno and Tacna',
  }), num(3)],
  sample: { area: 'B', serial: '054' }, text: p => p.area + '9M-' + p.serial,
  note: 'The initial B is associated with Lima and Callao. This editor lists the geographic letters in the 2010 table and holds 9M fixed. Availability of that combination within every district is unverified.',
  sheet: { width: 305, height: 152, border: 3, inset: 4, radius: 12, draw: ({ parts: p }) => <>
    {stripes([17, 15, 43, 23], ['#dc3022', white, '#dc3022'], true)}
    {label('PERU', [100, 12, 105, 23], undefined, 'regular', 11)}
    {run(p.area + '9M-' + p.serial, [17, 48, 271, 78], 'narrow', 3)}
  </> },
});
const suriname = seriesStudy('SR', 'Private · PG', 'PG-##-##', '6841',
  'The private P series has a second letter and two hyphenated pairs of digits. The flag and SURINAME sit along the lower edge. The photographed angle makes margins approximate.', {
    width: 320, height: 145, bg: '#e9b725', border: 3, radius: 9, inset: 4, box: [21, 37, 278, 68], face: 'condensed', tracking: 5,
    decoration: () => <>
      {stripes([39, 111, 32, 17], ['#287340', white, '#c52336', white, '#287340'])}
      {star(55, 119, 3, '#efc63d')}
      {label('SURINAME', [100, 112, 120, 15])}
    </>,
  });
const venezuelaNames: Record<string, string> = {
  A: 'Distrito Capital', B: 'Anzoátegui', C: 'Apure', D: 'Aragua', E: 'Barinas', F: 'Bolívar',
  G: 'Carabobo', H: 'Cojedes', I: 'Falcón', J: 'Guárico', K: 'Lara', L: 'Mérida', M: 'Miranda',
  N: 'Monagas', O: 'Nueva Esparta', P: 'Portuguesa', R: 'Sucre', S: 'Táchira', T: 'Trujillo',
  U: 'Yaracuy', V: 'Zulia', W: 'Vargas', X: 'Amazonas', Y: 'Delta Amacuro',
};
const venezuela = example('VE', {
  label: 'Private · flag design', pattern: 'AA999XO',
  fields: [num(3), namedCodes('Final letter · federal entity', venezuelaNames)],
  sample: { area: 'O', serial: '670' }, text: p => 'AA' + p.serial + 'X' + p.area,
  note: 'The reference ends with 0XO, a zero followed by X and the letter O for Nueva Esparta. Changing the last letter updates the lower legend. The 24-entry table preserves the historical name Vargas. AA and X remain fixed.',
  sheet: { width: 300, height: 150, bg: '#f9ebbb', border: 3, radius: 10, draw: ({ parts: p }) => <>
    <path fill="#6190bc" opacity=".8" d="M4 98Q65 58 146 82Q216 62 296 78V125Q245 101 147 117Q88 97 4 132Z" />
    <path fill="#d6513a" opacity=".84" d="M4 132Q88 97 147 117Q245 101 296 125V146H4Z" />
    {Array.from({ length: 8 }, (_, i) => <g key={i}>{star(78 + i * 20, 99 - 4 * Math.sin(i * Math.PI / 7), 5, white)}</g>)}
    {label('REPUBLICA BOLIVARIANA DE VENEZUELA', [32, 16, 236, 12], '#144988', 'condensed', 11)}
    {run('AA' + p.serial + 'X' + p.area, [21, 39, 258, 72], 'slim', 4)}
    {label((venezuelaNames[p.area] ?? '').toUpperCase(), [53, 118, 194, 17], black, 'condensed', 10)}
  </> },
});
export const southAmerica = [
  region('BO', bolivia), region('CL', chile), region('CO', colombia), region('EC', ecuador), region('FK', falklands),
  region('GY', guyana), region('PE', peru), region('SR', suriname), region('VE', venezuela),
];
