import { band, blue, divider, dot, euroBand, example, label, namedCodes, num, panel, region, run, series, shield, star, stripes, white } from './model';
import { seriesStudy } from './series';

/** Country article tables linked from the examples. Use visual Latin equivalents for shared glyphs.
 * Keep these controlled lists independent from the collector’s external code index. */
const belarus = example('BY', {
  label: 'Passenger · regional suffix', pattern: '9999 AA-9',
  fields: [num(4), series(2, 'AEIOBCHKPTX', 'Series · shared letter shapes'),
    namedCodes('Region', {
      1: 'Brest', 2: 'Viciebsk', 3: 'Homieĺ', 4: 'Hrodna', 5: 'Minsk region', 6: 'Mahilioŭ', 7: 'Minsk city',
    })],
  sample: { serial: '1687', series: 'AA', area: '7' }, text: p => p.serial + ' ' + p.series + '-' + p.area,
  note: 'The BY flag precedes the mark, with the region after a dash. The seven earlier region numbers are selectable. Minsk’s additional code 8 and special use suffixes remain outside this sample.',
  sheet: {
    width: 520, height: 110, border: 4,
    draw: ({ parts: p }) => <>
      {panel([18, 20, 48, 24], '#cc1120')}
      {panel([18, 36, 48, 8], '#0d8b63')}
      {panel([18, 20, 5, 24], '#f2cdbc')}
      {label('BY', [21, 66, 40, 25], undefined, 'regular')}
      {run(p.serial + ' ' + p.series + '-' + p.area, [83, 17, 414, 76], 'condensed', 6)}
    </>,
  },
});
const shared = 'ABEKMHOPCTYX';
const bulgaria = example('BG', {
  label: 'Passenger · province code', pattern: 'B 9999 AA',
  fields: [namedCodes('Province', {
    A: 'Burgas', B: 'Varna', BH: 'Vidin', BP: 'Vratsa', BT: 'Veliko Tarnovo', E: 'Blagoevgrad', EB: 'Gabrovo',
    EH: 'Pleven', K: 'Kardzhali', KH: 'Kyustendil', M: 'Montana', H: 'Shumen', OB: 'Lovech', P: 'Ruse',
    PA: 'Pazardzhik', PB: 'Plovdiv', PK: 'Pernik', PP: 'Razgrad', C: 'Sofia city', CA: 'Sofia city', CB: 'Sofia city',
    CH: 'Sliven', CM: 'Smolyan', CO: 'Sofia province', CC: 'Silistra', CT: 'Stara Zagora', T: 'Targovishte',
    TX: 'Dobrich', Y: 'Yambol', X: 'Haskovo',
  }), num(4), series(2, shared, 'Series · shared letter shapes')],
  sample: { area: 'B', serial: '0756', series: 'PM' }, text: p => [p.area, p.serial, p.series].join(' '),
  note: 'In the B 0756 PM example, B is Varna. Thirty code forms cover 28 provinces, including three Sofia city forms. The two-letter input checks the shared alphabet only. Particular provincial series may be restricted.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {euroBand('BG')}
    {run([p.area, p.serial, p.series].join(' '), [66, 18, 433, 74], 'condensed', 9)}
  </> },
});
const moldova = seriesStudy('MD', 'Passenger · national OCC', 'OCC ###', '020',
  'The Public Services Agency dates use of SM 122:2014 to April 2015. OCC is kept as a national sequence. The flag is simplified and space is left between letters and digits.', {
    references: [{ title: 'Agenția Servicii Publice · new standard and requested combinations', url: 'https://www.asp.gov.md/ro/media/2018-06-12' }],
    decoration: () => band('MD', 66, 110, '#194494', <>
      {stripes([9, 18, 52, 30], ['#244888', '#f7c826', '#cf1825'], true)}
      {star(35, 33, 7, '#7f4b24')}
    </>),
    draw: ({ parts: p }) => <>
      {run('OCC', [85, 19, 151, 72], 'standard', 5)}
      {run(p.serial, [316, 19, 155, 72], 'standard', 5)}
    </>,
  });
const romania = example('RO', {
  label: 'Passenger · two-digit county series', pattern: 'CJ 99 UJM',
  fields: [namedCodes('County or capital', {
    B: 'Bucharest', AB: 'Alba', AG: 'Argeș', AR: 'Arad', BC: 'Bacău', BH: 'Bihor', BN: 'Bistrița-Năsăud', BR: 'Brăila',
    BT: 'Botoșani', BV: 'Brașov', BZ: 'Buzău', CJ: 'Cluj', CL: 'Călărași', CS: 'Caraș-Severin', CT: 'Constanța',
    CV: 'Covasna', DB: 'Dâmbovița', DJ: 'Dolj', GJ: 'Gorj', GL: 'Galați', GR: 'Giurgiu', HD: 'Hunedoara', HR: 'Harghita',
    IF: 'Ilfov', IL: 'Ialomița', IS: 'Iași', MH: 'Mehedinți', MM: 'Maramureș', MS: 'Mureș', NT: 'Neamț', OT: 'Olt',
    PH: 'Prahova', SB: 'Sibiu', SJ: 'Sălaj', SM: 'Satu Mare', SV: 'Suceava', TL: 'Tulcea', TM: 'Timiș',
    TR: 'Teleorman', VL: 'Vâlcea', VN: 'Vrancea', VS: 'Vaslui',
  }), num(2)],
  sample: { area: 'CJ', serial: '27' }, text: p => p.area + ' ' + p.serial + ' UJM',
  note: 'CJ identifies Cluj. This editor keeps UJM and the two-digit arrangement, including the older Bucharest length. Bucharest also has a three-digit arrangement. County codes come from the linked county table.',
  sheet: { width: 520, height: 110, draw: ({ parts: p }) => <>
    {euroBand('RO', 44)}
    {run(p.area + ' ' + p.serial + ' UJM', [57, 17, 444, 76], 'regular', 3)}
  </> },
});
const russia = example('RU', {
  label: 'Saint Petersburg · passenger', pattern: 'A999AA 178',
  fields: [series(3, shared, 'First letter and final pair'), num(3),
    namedCodes('Saint Petersburg code', { 78: 'Two digits', 98: 'Two digits', 178: 'Three digits', 198: 'Three digits' })],
  sample: { series: 'XHP', serial: '590', area: '178' },
  text: p => p.series.slice(0, 1) + p.serial + p.series.slice(1) + ' ' + p.area,
  note: 'The example caption reads X590HP 178. Cyrillic characters are entered by their identical Latin shapes. The smaller right block holds the code and RUS. The photograph is oblique, so the exact lettering and flag details are unresolved.',
  sheet: { width: 520, height: 112, border: 3, draw: ({ parts: p }) => <>
    {run(p.series.slice(0, 1), [22, 36, 45, 57], 'condensed')}
    {run(p.serial, [80, 17, 159, 76], 'condensed', 11)}
    {run(p.series.slice(1), [250, 36, 93, 57], 'condensed', 7)}
    {divider('M356 4V108', 2.5)}
    {run(p.area, [371, 12, 131, 55], 'condensed', 7)}
    {label('RUS', [368, 78, 71, 21], undefined, 'regular')}
    {stripes([450, 74, 48, 25], [white, blue, '#c82a31'])}
    <rect x="450" y="74" width="48" height="25" fill="none" stroke="currentColor" strokeWidth="1" />
  </> },
});
const slovakia = seriesStudy('SK', 'National · AA series', 'AA ### @@', '328',
  'AA is the start of the nationwide sequence introduced in 2023. The same shield position on an older plate would not by itself establish the newer series. The two final letters accept Latin capitals.', {
    letters: { sample: 'AD', title: 'Suffix' },
    draw: ({ parts: p }) => <>
      {euroBand('SK')}
      {run('AA', [74, 19, 100, 71], 'standard', 9)}
      {shield([188, 36, 28, 34], '#d02b30', <>
        {divider('M15 5V24M9 10H21M6 16H24', 2.5, white)}
        <path fill={blue} d="M4 25Q6 20 10 22Q15 15 20 22Q24 20 26 25Q21 33 15 35Q10 33 4 25Z" />
      </>)}
      {run(p.serial + p.series, [227, 19, 263, 71], 'standard', 10)}
    </>,
  });
const ukraine = example('UA', {
  label: 'Passenger · regional pair', pattern: 'BC 9999 AA',
  fields: [namedCodes('Region · 2004 prefix table', {
    AA: 'Kyiv city', AB: 'Vinnytsia', AC: 'Volyn', AE: 'Dnipropetrovsk', AH: 'Donetsk', AI: 'Kyiv region',
    AK: 'Crimea', AM: 'Zhytomyr', AO: 'Zakarpattia', AP: 'Zaporizhzhia', AT: 'Ivano-Frankivsk', AX: 'Kharkiv',
    BA: 'Kirovohrad', BB: 'Luhansk', BC: 'Lviv', BE: 'Mykolaiv', BH: 'Odesa', BI: 'Poltava', BK: 'Rivne',
    BM: 'Sumy', BO: 'Ternopil', BT: 'Kherson', BX: 'Khmelnytskyi', CA: 'Cherkasy', CB: 'Chernihiv',
    CE: 'Chernivtsi', CH: 'Sevastopol city',
  }), num(4), series(2, 'ABEIKMHOPCTX', 'Suffix · shared letter shapes')],
  sample: { area: 'BC', serial: '2994', series: 'EP' }, text: p => [p.area, p.serial, p.series].join(' '),
  note: 'BC identifies Lviv in the 2004 prefix table. The photographed blue UA panel has the flag above the letters. The table supplies 27 geographic pairs. It makes no claim of present-day availability. Later prefix sets are separate.',
  sheet: { width: 520, height: 112, draw: ({ parts: p }) => <>
    {band('UA', 47, 112, '#1281cc', stripes([10, 21, 32, 19], ['#36a7e7', '#f7d82c']))}
    {run([p.area, p.serial, p.series].join(' '), [65, 21, 432, 70], 'regular', 1)}
  </> },
});
const hungary = seriesStudy('HU', 'Passenger · four-letter format', 'AA BP-###', '022',
  'The July 2022 design places the national arms between the pairs. The sampled AA and BP are fixed. A small gap and dash precede the three digits. The letter groups carry no locality meaning.', {
    draw: ({ parts: p }) => <>
      {euroBand('H', 50)}
      {run('AA', [70, 18, 100, 75], 'standard', 7)}
      {shield([182, 35, 28, 40], '#bc2126', <>
        {divider('M2 9H15M2 16H15M3 23H15M22 6V23M18 11H26M17 17H27', 2, white)}
        {dot(21, 26, 4, '#2d893c')}
      </>, '#815219')}
      {run('BP-' + p.serial, [222, 18, 276, 75], 'standard', 5)}
    </>,
  });
export const easternEurope = [
  region('BY', belarus), region('BG', bulgaria), region('MD', moldova), region('RO', romania),
  region('RU', russia), region('SK', slovakia), region('UA', ukraine), region('HU', hungary),
];
