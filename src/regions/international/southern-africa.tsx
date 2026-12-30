import { black, divider, dot, example, label, namedCodes, num, panel, region, run, series, shield, star, stripes, white, yellow } from './model';
import { seriesStudy } from './series';

const botswana = seriesStudy('BW', 'Front · B series', 'B ### @@@', '125',
  'B begins the ordinary national series. The three letters after the number are part of the serial. Geographic prefixes on the previous district-coded family have a different meaning.', {
    letters: { sample: 'AFS', title: 'Serial letters' }, width: 450, height: 121, inset: 4, radius: 10, border: 3,
    box: [20, 18, 410, 85], face: 'sans', tracking: 2,
  });
const lesotho = seriesStudy('LS', 'Private · blue A series', 'A ### @@@', '433',
  'Blue characters follow a mokorotlo hat and LESOTHO at the left. A is the prefix seen on the newer specimen. Older A codes for Maseru do not establish the allocation rules for this series.', {
    letters: { sample: 'BGC', title: 'Serial suffix' }, height: 112, ink: '#171f50', box: [94, 19, 403, 76], face: 'condensed', tracking: 11,
    decoration: () => <>
      {divider('M77 4V108', 1, '#b5b3ad')}
      <path d="M41 20L65 47Q50 58 17 47Z" fill="#1d2e5e" />
      {divider('M35 28C25 4 55 4 47 28', 3)}
      {divider('M24 43Q41 50 58 43', 2, white)}
      {label('LESOTHO', [18, 62, 45, 9], undefined, 'regular')}
    </>,
  });
const malawi = seriesStudy('MW', 'Nkhata Bay · NB', 'NB ###', '731',
  'The NB registration prefix identifies Nkhata Bay. The flag, national name and device share the left panel. The background is yellow with dark serial characters.', {
    width: 445, height: 124, bg: '#f7d817', ink: '#172437', border: 4, radius: 9,
    draw: ({ parts: p }) => <>
      {divider('M57 5V119', 2)}
      {stripes([11, 16, 39, 23], [black, '#d32635', '#228540'])}
      {label('MALAWI', [11, 45, 39, 10], undefined, 'heavy')}
      {dot(30, 69, 9, '#825924')}
      {run('NB', [106, 24, 91, 77], 'heavy')}
      {run(p.serial, [249, 24, 133, 77], 'heavy', 9)}
    </>,
  });
const mozambique = example('MZ-auto', {
  label: 'Compact · province at lower right', pattern: 'ABE 999 MP',
  fields: [num(3), namedCodes('Province or city', {
    CD: 'Cabo Delgado', GZ: 'Gaza', IB: 'Inhambane', MC: 'Maputo City', MN: 'Manica', MP: 'Maputo Province',
    NP: 'Nampula', NS: 'Niassa', SF: 'Sofala', TT: 'Tete', ZB: 'Zambézia',
  })],
  sample: { serial: '263', area: 'MP' }, text: p => 'ABE ' + p.serial + ' ' + p.area,
  note: 'MP denotes Maputo Province. MC identifies Maputo City. The 11 province and city labels come from the linked area-code index. This compact example keeps ABE on the top line.',
  sheet: { width: 300, height: 160, radius: 9, bg: '#e8efee', inset: 3, border: 2,
    draw: ({ parts: p, bg }) => <>
      {bg === '#e8efee' && <path fill="#aad6df" d="M6 99Q140 84 294 94V154H6Z" />}
      {run('ABE', [22, 17, 132, 59], 'standard')}
      {dot(235, 39, 21, '#276744')}{dot(235, 39, 17, yellow)}
      {star(235, 37, 19, '#c83626')}{dot(235, 43, 8, black)}
      {run(p.serial, [21, 87, 131, 58], 'standard', 8)}
      {run(p.area, [205, 87, 82, 58], 'standard')}
    </>,
  },
});
const namibia = seriesStudy('NA-auto', 'Windhoek · yellow N series', 'N ##### W', '22529',
  'N opens the national series and the W suffix identifies Windhoek. The long example has five figures and an inset dark frame. Government GRN numbers belong to a different family.', {
    width: 440, height: 121, bg: '#edbb1c', radius: 12, border: 4, inset: 5, face: 'heavy', box: [14, 21, 412, 79], tracking: 5,
  });
const eswatini = seriesStudy('SZ', 'Manzini · landscape', 'ISD ### BM', '482',
  'SD is inside the opening group. The final M identifies Manzini. The 2016 sticker is a separate marking and is omitted. The illustrated hills and traditional buildings are schematic.', {
    width: 440, height: 122, bg: '#cce3eb', border: 3, radius: 8,
    draw: ({ parts: p, bg }) => <>
      {bg === '#cce3eb' && <g>
        <path d="M5 77Q102 51 225 74T435 54V116H5Z" fill="#d6c660" />
        <path d="M5 68Q107 88 229 92T435 74V116H5Z" fill="#8cbb4b" />
        <path d="M5 105Q105 71 257 115H5Z" fill="#35935b" />
        {dot(310, 66, 22, '#c3a03d')}{panel([287, 66, 46, 16], '#966937')}
        {dot(319, 78, 5, '#413a26')}
      </g>}
      {run('ISD' + p.serial, [16, 21, 262, 82], 'condensed', 11)}
      {run('BM', [339, 21, 89, 82], 'condensed', 10)}
    </>,
  });
const zambia = example('ZM-auto', {
  label: 'AB series · centre prefix', pattern: 'ABD 9999',
  fields: [series(1, undefined, 'Third serial letter'), num(4)],
  sample: { series: 'D', serial: '7712' }, text: p => 'AB' + p.series + ' ' + p.serial,
  note: 'The guide attributes AB to the Lusaka Rural or Feira centre. D continues the serial letters. Manufacturer text and validation details have been left out.',
  sheet: { width: 460, height: 120, radius: 9, border: 3, inset: 3, draw: ({ parts: p }) => <>
    {label('ZAMBIA', [14, 41, 43, 9], '#192849', 'heavy')}
    {shield([23, 56, 25, 35], '#13613c', divider('M6 12L12 21L17 10L24 20', 3, white), '#a54e22')}
    {run('AB' + p.series + ' ' + p.serial, [66, 19, 359, 81], 'narrow', 5)}
  </> },
});
const zimbabwe = seriesStudy('ZW-auto', 'Rear · ACB', 'ACB ####', '4252',
  'The yellow plate has the national arms between the groups and a separate validation area. ACB is held fixed. Earlier numeric public-service registrations follow a different arrangement.', {
    width: 455, height: 118, bg: '#f4c122', radius: 10, border: 3,
    draw: ({ parts: p }) => <>
      {run('ACB', [20, 19, 141, 80], 'narrow', 4)}
      {shield([181, 32, 35, 31], '#186345', star(15, 15, 9, yellow), '#ad4e2b')}
      {label('ZIMBABWE', [178, 65, 41, 7], undefined, 'condensed')}
      {run(p.serial, [230, 19, 190, 80], 'narrow', 5)}
    </>,
  });

export const southernAfrica = [
  region('BW', botswana), region('LS', lesotho), region('MW', malawi), region('MZ', mozambique), region('NA', namibia),
  region('SZ', eswatini), region('ZM', zambia), region('ZW', zimbabwe),
];
