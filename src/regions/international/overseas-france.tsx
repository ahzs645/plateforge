import { asciiDigits } from '../asia/plate-script';
import { generateSiv, sivReferences, validSiv } from '../europe/siv';
import { blue, divider, euroBand, example, label, panel, region, run, shield, star, stripes, white, word } from './model';
import { seriesStudy } from './series';

const territorial = {
  GP: ['Guadeloupe', '971', 'DJ-875-CT'],
  MQ: ['Martinique', '972', 'EF-002-NP'],
  GF: ['French Guiana', '973', 'AF-164-PW'],
  RE: ['Réunion', '974', 'DE-890-ZH'],
} as const;
function departmentBadge(dept: string) {
  return <g>
    {panel([471, 2, 47, 106], blue, 3)}
    {panel([475, 9, 39, 37], white)}
    {dept === '971' ? <>
      {panel([479, 15, 29, 11], '#99c4db')}
      {divider('M479 29L493 21L509 30', 4, '#639738')}
    </> : dept === '972' ? <>
      <circle cx="494" cy="27" r="12" fill="none" stroke={blue} strokeWidth="2" />
      {star(494, 27, 8, blue)}
    </> : dept === '973' ? <>
      {stripes([480, 18, 29, 17], ['#72bad6', '#f5c331', '#4fa66e'])}
      {star(499, 20, 5, '#c53530')}
    </> : <>
      <path d="M478 34L500 21L510 34Z" fill={blue} />
      {divider('M480 37H510', 2, '#6abbcc')}
    </>}
    {dept === '972' ? label(dept, [474, 60, 40, 25], white, 'condensed') : <>
      {label('9', [476, 52, 13, 19], white, 'condensed')}
      {label('7', [476, 76, 13, 19], white, 'condensed')}
      {label(dept[2], [493, 54, 20, 40], white, 'condensed')}
    </>}
  </g>;
}
function siv(key: keyof typeof territorial) {
  const [name, dept, serial] = territorial[key];
  return example(key, {
    id: 'siv', label: name + ' · SIV ' + dept, pattern: 'AA-999-AA',
    fields: [{ field: { key: 'serial', label: 'French SIV serial', maxLength: 9 }, generate: generateSiv, accepts: s => validSiv(asciiDigits(s)) }],
    sample: { serial }, text: p => p.serial,
    note: name + ' appears through the ' + dept + ' territorial panel at right. This mark is chosen separately and cannot locate the vehicle or its owner. The editor uses the ordinary French SIV sequence. The regional logo is schematic.',
    references: [...sivReferences, ...(key === 'GP' ? [{
      title: 'Préfecture de la Guadeloupe · SIV', url: 'https://www.guadeloupe.gouv.fr/Actions-de-l-Etat/Transports-et-deplacements/Immatriculation-des-vehicules-SIV',
    }] : [])],
    sheet: { width: 520, height: 110, border: 1.8, draw: ({ parts: p }) => <>
      {euroBand('F')}
      {run(p.serial, [54, 18, 409, 74], 'condensed', 4)}
      {departmentBadge(dept)}
    </> },
  });
}
const barts = seriesStudy('BL', 'Local · single suffix', '### G', '241',
  'The local 241 G example has a wide heraldic panel at left. The local numbers are independent from French SIV. The later two-letter suffix is outside this example.', {
    width: 520, height: 105, border: 4, radius: 2, box: [207, 18, 234, 69], face: 'standard', tracking: 10,
    decoration: () => <>
      {shield([44, 19, 59, 72], blue, <>
        {panel([1, 12, 28, 10], '#c5293d')}{star(15, 17, 5, white, 8)}
        {[6, 15, 24].map(x => <g key={x}>{star(x, 7, 4, '#ecca5a')}</g>)}
      </>)}
      {divider('M48 17H99', 6, '#d6a345')}
      {divider('M24 30Q11 58 48 77M121 30Q136 58 99 77', 8, '#979892')}
    </>,
  });
const saintMartin = seriesStudy('MF', 'Local · AAB', '####-AAB', '7211',
  'Four digits precede the AAB group. F and the territorial panel are separate, along with the Collectivité de Saint-Martin legend. This is the French side of the island.', {
    width: 480, height: 122, border: 2, box: [100, 14, 302, 80], face: 'condensed', tracking: 8,
    decoration: () => <>
      {euroBand('F', 45, 122)}{panel([435, 3, 42, 116], blue, 2)}
      {panel([440, 9, 32, 40], white)}
      {divider('M444 37Q458 10 468 34', 3, '#6495c5')}
      {panel([45, 102, 390, 17], '#343d44')}
      {label('COLLECTIVITE DE SAINT-MARTIN', [87, 104, 306, 13], white, 'sans', 13)}
    </>,
  });
const stPierre = seriesStudy('PM', 'SPM · two rows', 'SPM ### H', '165',
  'SPM appears above 165 H with F and 975 side badges. The August 2023 date is the archive’s observation date. The local sequence and the SIV series use different structures.', {
    width: 305, height: 152, border: 1.3, edge: '#ada99a', radius: 11,
    draw: ({ parts: p }) => <>
      {euroBand('F', 35, 79)}
      {panel([266, 5, 34, 72], '#0a6396')}
      {shield([275, 13, 17, 19], '#f1c349', panel([4, 9, 22, 7], blue))}
      {label('9', [269, 43, 10, 13], white, 'condensed')}
      {label('7', [269, 58, 10, 13], white, 'condensed')}
      {label('5', [281, 43, 16, 28], white, 'condensed')}
      {run('SPM', [74, 17, 156, 47], 'sans', 8)}
      {run(p.serial + ' H', [72, 77, 158, 48], 'sans', 4)}
      {word('Saint Pierre & Miquelon', [82, 134, 141, 12])}
    </>,
  });
const mayotte = seriesStudy('YT', 'Earlier FNI · Mayotte', '### H 976', '234',
  'The older photographed 234 H 976 has white lettering on black and a red Mayotte panel. Here 976 is part of the mark. A November 2009 prefecture notice documents the change to the SIV system. It does not establish this specimen’s year.', {
    id: 'fni', bg: '#131519', ink: white, border: 2, box: [66, 17, 409, 76], face: 'condensed', tracking: 9,
    references: [{ title: 'Préfecture de Mayotte · SIV notice, 25 November 2009', url: 'https://www.mayotte.gouv.fr/content/download/1029/6975/file/Systeme_d_immatriculation_des_vehicules_25112009.pdf' }],
    decoration: () => <>
      {panel([16, 5, 39, 100], '#c8192a')}
      {label('C', [20, 60, 12, 22], white, 'condensed')}
      {[...'MAYOTTE'].map((c, i) => <g key={i}>{label(c, [20 + 3 * i, 8 + i * 13, 12, 11], white)}</g>)}
      {star(44, 13, 5, '#ffda4b', 8)}{star(23, 94, 5, '#ffda4b', 8)}
    </>,
  });
const wallis = seriesStudy('WF', 'Local · WF', '#### WF', '1006',
  'The photographed WF example uses white characters on black with a fine inner border. The territorial letters follow the four digits. This is a local series.', {
    width: 440, height: 120, bg: '#1e211d', ink: white, border: 2, inset: 10, radius: 15,
    box: [60, 27, 320, 65], face: 'condensed', tracking: 17,
  });
export const overseasFrance = [
  region('BL', barts), region('GF', siv('GF')), region('GP', siv('GP')), region('MQ', siv('MQ')),
  region('RE', siv('RE')), region('MF', saintMartin), region('PM', stPierre), region('YT', mayotte), region('WF', wallis),
];
