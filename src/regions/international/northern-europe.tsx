import type { Box } from '../../templates/study';
import { asciiDigits } from '../asia/plate-script';
import { band, black, blue, divider, dot, euroBand, label, panel, region, run, shield, star, white, word } from './model';
import { seriesStudy } from './series';

const red = '#cf2936';
function crossFlag([x, y, w, h]: Box, field: string, outer: string, inner: string) {
  return <g transform={`translate(${x} ${y}) scale(${w / 36} ${h / 24})`} data-role="flag">
    {panel([0, 0, 36, 24], field)}
    {divider('M0 12H36M13 0V24', 7, outer)}
    {divider('M0 12H36M13 0V24', 4, inner)}
  </g>;
}
const aland = seriesStudy('AX', 'Åland · ÅL series', 'ÅL #####', '10198',
  'Olav’s photograph shows a blue five-digit ÅL mark and a small upper legend. The archive identifies this as the series introduced in 2013. The flag and arms on the top line are schematic.', {
    width: 360, height: 118, ink: '#175f9e', border: 2.5, radius: 8,
    draw: ({ parts: p }) => <>
      {crossFlag([104, 10, 27, 18], blue, '#ffc536', red)}
      {word('ÅLAND', [144, 8, 72, 20])}
      {shield([228, 8, 17, 21], blue, star(15, 16, 9, '#f1bf3d'))}
      {word('ÅL', [33, 32, 71, 70])}
      {run(p.serial, [122, 39, 209, 63], 'condensed', 10)}
    </>,
  });
const faroe = seriesStudy('FO', 'Ordinary · BT series', 'BT ###', '981',
  'The blue identifier panel includes the Faroese flag and FO. BT is a series, with no island inferred. The black-on-white Danish design is separate.', {
    ink: '#234982', border: 3, inset: 4, box: [101, 17, 375, 77], face: 'heavy', tracking: 16,
    decoration: () => band('FO', 69, 110, '#159bd6', crossFlag([14, 17, 45, 30], white, '#21427d', red)),
  });
const iceland = seriesStudy('IS', 'Passenger · NN G', 'NN G##', '36',
  'The Icelandic flag and IS precede a five-character mark. The central inspection label shows 25 and 2025. Those values are displayed separately and do not date the plate.', {
    ink: '#163461', border: 3,
    draw: ({ parts: p }) => <>
      {crossFlag([15, 25, 42, 28], '#164590', white, red)}
      {label('IS', [18, 61, 36, 25], black)}
      {run('NN', [72, 20, 133, 71], 'regular', 5)}
      {panel([236, 23, 38, 63], '#71515b')}
      {label('25', [239, 35, 32, 25], white, 'narrow')}
      {panel([236, 71, 38, 15], '#f4d5ce')}
      {label('2025', [238, 73, 34, 10], black)}
      {run('G' + p.serial, [302, 20, 187, 71], 'regular', 3)}
    </>,
  });
const svalbard = seriesStudy('SJ', 'Svalbard · short ZN series', 'ZN ####', '3501',
  'The Norwegian road authority lists ZN and FH for Svalbard. This particular yellow-on-black example uses the shorter two-row format. Its vehicle class is unresolved. The entry covers Svalbard only.', {
    width: 220, height: 155, bg: '#11151a', ink: '#efde26', border: 0,
    references: [{ title: 'Statens vegvesen · number plate series', url: 'https://www.vegvesen.no/en/vehicles/own-and-maintain/number-plates/number-plate-series/' }],
    draw: ({ parts: p }) => <>
      {run('ZN', [63, 10, 94, 58], 'standard', 7)}
      {run(p.serial, [30, 85, 160, 60], 'condensed', 12)}
    </>,
  });

const estonia = seriesStudy('EE', 'A1 · three digits and letters', '### @@@', '622',
  'EST and the EU stars at left. The guide describes three digits and three letters. Letter input checks Latin capitals only. Special series and earlier office allocations are outside this example.', {
    letters: { sample: 'MHT' }, box: [95, 17, 384, 77], face: 'standard', tracking: 7,
    decoration: () => euroBand('EST', 60),
  });
const latvia = seriesStudy('LV', 'Passenger · LV band', '@@-####', '2323',
  'Two letters, a short dash and up to four digits. The series is national. This editor permits Latin capitals and unpadded numbers in the sampled arrangement.', {
    letters: { sample: 'NW' }, box: [80, 17, 421, 76], face: 'condensed', tracking: 12,
    minDigits: 1, validate: p => asciiDigits(p.serial).startsWith('0') ? 'Use a number from 1 to 9999.' : null,
    decoration: () => euroBand('LV', 48),
  });
const lithuania = seriesStudy('LT', 'Passenger · Vytis shield', '@@@ ###', '289',
  'The red shield to the right of the LT strip identifies the style the guide dates to October 2023. The rider is suggested by a few strokes. The letter field accepts the basic Latin alphabet.', {
    letters: { sample: 'NDU' }, box: [110, 17, 389, 78], face: 'condensed', tracking: 11,
    decoration: () => <>
      {euroBand('LT')}
      {shield([60, 33, 36, 42], '#da2834', <>
        {divider('M5 21L9 13L23 19L19 25M14 16L17 10L20 16M10 12L6 9', 2.5, white)}
        {dot(17, 8, 2.1, white)}
      </>)}
    </>,
  });
function lions() {
  return <g>{[8, 16, 24].map(y => <path key={y} d={`M8 ${y}h13m-9 -3l-3 3 4 3m4 -3l4 3`} stroke="#eba744" strokeWidth="2" fill="none" />)}</g>;
}
const guernsey = seriesStudy('GG', 'Guernsey · silver on black', '#####', '58393',
  'GBG in the separate crest panel is excluded from the copied number. The dark finish alone cannot date this registration. This study excludes Alderney’s AY series.', {
    bg: '#121b1c', ink: '#e5ece9', border: 0, face: 'sans', box: [98, 16, 335, 79], tracking: 7,
    decoration: () => <>
      {label('GUERNSEY', [8, 10, 57, 10], '#e7c18b')}
      {shield([12, 28, 47, 55], '#a42325', lions())}
      {label('GBG', [17, 89, 39, 13], '#e7c18b')}
    </>,
  });
const jersey = seriesStudy('JE', 'J series · rear', 'J#####', '98257',
  'The photograph shows the five-digit J series with a white GBJ crest panel and yellow rear field. The JSY arrangement and the island’s motorcycle formats are separate.', {
    bg: '#f0b525', border: 1.5, face: 'standard', box: [112, 17, 368, 76], tracking: 3,
    references: [{ title: 'Government of Jersey · registration plate guide from 2024', url: 'https://www.gov.je/SiteCollectionDocuments/Travel%20and%20transport/Guide%20to%20Jersey%20registration%20plates.pdf' }],
    decoration: () => <>
      {panel([2, 2, 65, 106], white, 3)}
      {label('JERSEY', [13, 10, 44, 10])}
      {shield([12, 24, 45, 55], '#bd1b36', lions(), black)}
      {label('GBJ', [13, 83, 43, 17])}
    </>,
  });
const man = seriesStudy('IM', 'Manx · CMN front', 'CMN-###-B', '819',
  'A white front plate with a red triskelion panel. Olav’s archive records this appearance from 2004 and explains that the final B does not indicate a year. Both hyphens are retained.', {
    border: 2, box: [85, 19, 408, 72], face: 'heavy', tracking: 5,
    decoration: () => <>
      {panel([8, 10, 61, 90], '#b01e2f', 4)}
      <g transform="translate(38 46)" stroke={white} strokeWidth="4.5" fill="none">
        {[0, 120, 240].map(a => <path key={a} d="M0 0L-7 -15L10 -19L11 -25" transform={`rotate(${a})`} />)}
      </g>
      {label('GBM', [14, 77, 49, 16], white)}
    </>,
  });
const gibraltar = seriesStudy('GI', 'G series · front', 'G #### F', '8401',
  'White front example G 8401 F with GBZ in the unstarred blue band. The archive dates this band to 2021. The suffix is held at F for this study.', {
    border: 1.5, box: [80, 17, 413, 77], face: 'heavy', tracking: 7,
    decoration: () => <>
      {panel([3, 3, 54, 104], blue, 3)}
      {label('GBZ', [8, 67, 44, 23], white)}
    </>,
  });
export const northernEurope = [
  region('AX', aland), region('FO', faroe), region('IS', iceland), region('SJ', svalbard),
  region('EE', estonia), region('LV', latvia), region('LT', lithuania), region('GG', guernsey),
  region('JE', jersey), region('IM', man), region('GI', gibraltar),
];
