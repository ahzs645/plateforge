import { black, example, label, latin, namedCodes, num, region, run, shield, star, stripes, white, word } from './model';
import { seriesStudy } from './series';

const dark = { bg: '#151617', ink: '#faf9f5', border: 0, face: 'heavy' as const };
const yellow = '#f3cf36';
const antigua = (taxi = false) => seriesStudy(taxi ? 'AG' : 'AG-auto', taxi ? 'Taxi · TX' : 'Private · A',
  taxi ? 'TX ###' : 'A ####', taxi ? '999' : '2432',
  taxi ? 'TX is the taxi series. This example has a yellow face with the national names divided by a small coat of arms.' :
    'The private A series uses black on white. This rendering holds the number to four digits as in the example. A miniature device marks the location of the arms.', {
    id: taxi ? 'taxi' : 'passenger', width: 305, height: 152, border: 3, radius: 11,
    bg: taxi ? '#f4e719' : white, box: [28, 42, 249, 64], face: 'condensed', tracking: 13,
    decoration: () => <>
      {label('ANTIGUA', [32, 17, 94, 16], undefined, 'regular')}
      {shield([139, 13, 23, 24], black, star(15, 14, 8, white, 8))}
      {label('BARBUDA', [175, 17, 101, 16], undefined, 'regular')}
      {label('LAND OF SEA AND SUN', [59, 119, 187, 13], undefined, 'regular')}
    </>,
  });
const anguilla = seriesStudy('AI', 'A series · black', 'A ####', '5938',
  'The small crop shows A 5938 in light characters on black. The full border and use class are uncertain. Later graphic designs are outside this study.', {
    ...dark, width: 355, height: 118, uncertain: true, tracking: 5,
  });
const barbados = example('BB-auto', {
  label: 'Private · parish code', pattern: 'O 9999',
  fields: [namedCodes('Parish', {
    A: 'St Andrew', E: 'St Peter', G: 'St George', J: 'St John', L: 'St Lucy', M: 'St Michael', O: 'St Joseph',
    P: 'St Philip', S: 'St James', T: 'St Thomas', X: 'Christ Church',
  }), num(4)],
  sample: { area: 'O', serial: '1505' }, text: p => p.area + ' ' + p.serial,
  note: 'O is the letter for St Joseph. All eleven parishes are listed. The photograph shows a tapered mounting recess. This study retains a rectangular border and the four-digit length.',
  sheet: { width: 360, height: 130, bg: dark.bg, ink: white, border: 2, inset: 5, radius: 16,
    draw: ({ parts: p }) => run(p.area + ' ' + p.serial, [66, 33, 229, 64], 'sans', 7),
  },
});
const taxiVan = seriesStudy('BB', 'Taxi van · ZM', 'ZM ###', '471',
  'ZM is a vehicle-class prefix. It sits on a white field with blue lettering. The small device at the right is simplified.', {
    id: 'taxi-van', width: 340, height: 126, ink: '#0f50b0', radius: 12, inset: 4, border: 2,
    box: [20, 32, 242, 64], face: 'sans', tracking: 3,
    decoration: () => <circle cx="291" cy="63" r="24" stroke="currentColor" fill="none" strokeWidth="2" />,
  });
const bermuda = seriesStudy('BM', 'Private · five digits', '#####', '43144',
  'One five-digit group in black on reflective white. The Transport Control Department describes this appearance and gives separate rules for loaners and rental vehicles. The number contains no year field.', {
    width: 350, height: 95, face: 'heavy', border: 1.2, edge: '#adafaf', tracking: 9, box: [60, 14, 230, 67],
    references: [{ title: 'Transport Control Department · plate regulations', url: 'https://www.gov.bm/articles/tcd-reminds-licence-plate-regulations' }],
  });
function bahamasFlag(x: number) {
  return <g transform={`translate(${x} 128)`}>
    {stripes([0, 0, 27, 14], ['#21b5c6', '#f7d542', '#21b5c6'])}
    <path d="M0 0L12 7L0 14Z" fill={black} />
  </g>;
}
const bahamas = seriesStudy('BS', 'New Providence · AJ', 'AJ####', '6766',
  'The island label appears above the registration. The Road Traffic Department describes two letters followed by four digits for this series. The editor holds AJ fixed. The bar code is omitted.', {
    width: 305, height: 152, bg: '#28adcd', border: 2.5, inset: 5, radius: 13, face: 'condensed', tracking: 5,
    box: [31, 44, 243, 65],
    references: [{ title: 'Road Traffic Department · new licence plates', url: 'https://www.roadtraffic.gov.bs/new-license-plates/' }],
    decoration: () => <>
      {label('NEW PROVIDENCE', [64, 14, 177, 13])}
      {bahamasFlag(71)}{bahamasFlag(204)}
      {label('BAHAMAS', [102, 128, 98, 14])}
    </>,
  });
const dominica = seriesStudy('DM', 'Private · PA to PZ', 'P@###', '809',
  'Dominica’s 2010 S.R.O. 13 assigns PA to PZ to private vehicles. This editor varies the second letter and the three photographed digit positions. The dark shell belongs to this example.', {
    ...dark, width: 360, height: 118, radius: 16, box: [32, 18, 296, 82], tracking: 14,
    letters: { sample: 'F', alphabet: latin, title: 'Second letter · private series' },
    references: [{ title: 'Commonwealth of Dominica · S.R.O. 13 of 2010, section 3', url: 'https://www.dominica.gov.dm/laws/2010/sro13-2010.pdf' }],
  });
const grenada = seriesStudy('GD', 'Private · PAD', 'PAD###', '731',
  'PAD is an extended private series. This yellow example has a single group in dark lettering. The manufacturer’s line and fasteners are omitted.', {
    width: 360, height: 114, bg: '#f7da15', ink: '#111936', border: 0, face: 'heavy', box: [33, 20, 294, 75], tracking: 4,
  });
const jamaica = seriesStudy('JM', 'Private · HU', '#### HU', '0048',
  'Four digits precede the pair HU. Both initial zeros are part of the mark. The archive dates the photograph to May 2018. The date is independent of issue and manufacture.', {
    width: 305, height: 152, border: 4, radius: 9, ink: '#173586', box: [19, 42, 267, 70], face: 'condensed', tracking: 12,
  });
const stKitts = seriesStudy('KN', 'Saint Kitts · PA', 'PA ####', '2489',
  'The white-on-black photograph has a thin inner white rule. PA is a private series in Saint Kitts. The Nevis register and shorter P series are outside this study.', {
    ...dark, width: 320, height: 152, border: 3, inset: 9, radius: 17, box: [24, 31, 276, 85], tracking: 5,
  });
const cayman = seriesStudy('KY', 'Numeric · yellow', '## ###', '63382',
  'The five-digit 63 382 example separates the first two digits with a gap and spells out CAYMAN ISLANDS underneath. The small photograph does not establish an issue date.', {
    width: 305, height: 146, border: 2, bg: yellow, box: [34, 29, 237, 71], face: 'narrow', tracking: 5,
    decoration: () => label('CAYMAN ISLANDS', [39, 110, 226, 15], undefined, 'regular', 12),
  });
const lucia = seriesStudy('LC', 'Private · PA', 'PA ####', '4889',
  'The St Lucia example reads PA 4889 with light lettering against black. The cropped image provides little evidence for the outer shell, so its size is illustrative.', {
    ...dark, width: 360, height: 145, box: [43, 34, 274, 74], face: 'condensed', tracking: 8,
  });
const montserrat = seriesStudy('MS', 'Private · The Rock', 'M####', '2036',
  'A private M-series example with decorative lettering and The Rock below the mark. A heavy serif candidate stands in for the ornamented numerals. The photograph does not identify the lettering supplier.', {
    ...dark, width: 300, height: 170, border: 5, box: [20, 35, 260, 71], face: 'serif', tracking: 2,
    decoration: () => word('The Rock', [81, 115, 138, 25], white),
  });
const trinidad = seriesStudy('TT', 'Private · PCR', 'PCR ####', '9586',
  'PCR 9586 uses a P-led private series and white characters on a long black plate. The two serial letters and the four-digit length are held to the photographed arrangement.', {
    ...dark, border: 2, width: 480, height: 112, box: [19, 17, 441, 77], face: 'standard', tracking: 12,
  });
const vincent = seriesStudy('VC', 'Private · P', 'P ####', '2401',
  'The weathered P 2401 photograph shows one letter separated from four digits. P marks the vehicle class. The pale characters and dark ground are shown without imitating wear.', {
    ...dark, width: 420, height: 106, ink: '#efe8d7', bg: '#1c1a19', box: [43, 18, 334, 70], face: 'sans', tracking: 12,
  });
const provo = seriesStudy('TC', 'Providenciales · beach panel', '#####', '19532',
  'The island name is below the left-hand beach vignette. The main registration is the number alone. Other island illustrations and use classes require their own references.', {
    width: 305, height: 152, border: 1, edge: '#868077', radius: 10, box: [101, 45, 190, 60], face: 'standard', tracking: 5,
    decoration: () => <>
      {label('BEAUTIFUL BY NATURE', [57, 19, 191, 14])}
      {stripes([13, 45, 68, 56], ['#419ed3', '#3387bf', '#51b8c1', '#e1ddbd'])}
      {word('Providenciales', [15, 99, 63, 10], '#216b8e')}
      {word('Turks & Caicos Islands', [45, 115, 219, 20])}
    </>,
  });
const britishVirgin = seriesStudy('VG', 'PA series · yellow edges', 'PA-###', '123',
  'The source is a diagram with a central island motif, white centre and yellow margins. The value 123 is illustrative. The diagram does not establish an issue date.', {
    width: 305, height: 152, radius: 11, border: 3, box: [33, 42, 239, 70], face: 'narrow', tracking: 13, uncertain: true,
    decoration: () => <>
      {stripes([5, 5, 295, 32], ['#fbf637', '#fbfc74', '#fcfcc2'])}
      {stripes([5, 117, 295, 30], ['#fcfcc2', '#fbfc74', '#fbf637'])}
      <path fill="#fad654" d="M81 112L101 94L112 96L139 83L160 84L189 73L215 65L207 77L158 91L136 88L118 104Z" />
      {label('VIRGIN ISLANDS', [80, 10, 145, 13], black, 'serif')}
      {label('NATURES LITTLE SECRETS', [63, 133, 180, 9], black, 'serif', 6)}
    </>,
  });
export const caribbean = [
  region('AG', antigua(), antigua(true)), region('AI', anguilla), region('BB', barbados, taxiVan), region('BM', bermuda),
  region('BS', bahamas), region('DM', dominica), region('GD', grenada), region('JM', jamaica), region('KN', stKitts),
  region('KY', cayman), region('LC', lucia), region('MS', montserrat), region('TC', provo), region('TT', trinidad),
  region('VC', vincent), region('VG', britishVirgin),
];
