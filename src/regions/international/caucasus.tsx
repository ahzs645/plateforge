import { choices, digits, letters } from '../study';
import { band, black, divider, dot, euroBand, example, label, latin, num, panel, region, run, series, star, stripes, white } from './model';
import { seriesStudy } from './series';

const armenia = seriesStudy('AM', 'Private · RM series', '35 RM ###', '829',
  'The photographed plate shows 35 RM 829 with a national flag and AM at left. The two numbers and letter group remain separated. The narrow patterned strip is omitted. No regional meaning is assigned here to 35.', {
    box: [107, 16, 385, 77], face: 'standard', tracking: 7,
    decoration: () => <>
      {stripes([16, 17, 51, 24], ['#d92131', '#163d95', '#f29c24'])}
      {label('AM', [15, 61, 54, 30], black, 'regular')}
    </>,
  });
const azerbaijan = seriesStudy('AZ', 'Bərdə · 09', '09-BR-###', '763',
  'The long 09-BR-763 example uses a hyphen between each group and a separate flag and AZ panel. The guide associates 09 with Bərdə. This study keeps the BR series.', {
    box: [89, 14, 412, 82], border: 2, face: 'standard', tracking: 3,
    decoration: ({ ink }) => <>
      {stripes([23, 16, 44, 23], ['#1688b4', '#cc232f', '#139d65'])}
      {dot(42, 27.5, 3.4, white)}{dot(43, 27.5, 2.8, '#cc232f')}{star(47, 28, 2.4, white, 8)}
      {label('AZ', [21, 59, 49, 30], ink, 'regular')}
    </>,
  });
function GeorgiaFlag() {
  return <g>
    {panel([8, 18, 33, 23], white)}
    {divider('M24.5 18V41M8 29.5H41', 4, '#c32936')}
    {[16, 33].map(x => [23, 36].map(y => <path key={x + '-' + y}
      d={`M${x - 2.3} ${y}h4.6M${x} ${y - 2.3}v4.6`} stroke="#c32936" strokeWidth="1.4" />))}
  </g>;
}
const georgia = example('GE', {
  label: 'Passenger · two letter pairs', pattern: 'AA-999-AA',
  fields: [series(2, undefined, 'First pair'), num(3), letters('tail', 'Second pair', 2, latin)],
  sample: { series: 'AB', serial: '440', tail: 'BA' }, text: p => p.series + '-' + p.serial + '-' + p.tail,
  note: 'The flag panel distinguishes this layout from an EU band. Neither pair denotes a district. Letter input checks basic Latin shape only. The reference’s small marks at right are omitted.',
  sheet: {
    width: 520, height: 110,
    draw: ({ parts: p }) => <>
      {band('GE', 45, 110, '#16489b', <GeorgiaFlag />)}
      {run(p.series + '-' + p.serial + '-' + p.tail, [66, 17, 392, 77], 'narrow', 5)}
    </>,
  },
});

const cyprus = example('CY', {
  label: 'Passenger · date between groups', pattern: 'THN MM/YY 999',
  fields: [num(3), choices('month', 'Registration month', Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))),
    digits('year', 'Registration year · last two digits', 2)],
  sample: { serial: '234', month: '09', year: '25' }, text: p => 'THN ' + p.serial,
  note: 'The photographed THN 234 has two small rows reading 09 and 25. They refer to first registration and are excluded from the copied serial. The year field is a printed value and may precede the plate design. This study covers the Republic of Cyprus example.',
  sheet: {
    width: 520, height: 110,
    draw: ({ parts: p }) => <>
      {euroBand('CY', 47)}
      {run('THN', [90, 17, 160, 76], 'standard', 5)}
      {run(p.month, [257, 44, 36, 17], 'sans', 15)}
      {run(p.year, [257, 70, 36, 17], 'sans', 15)}
      {run(p.serial, [301, 17, 157, 76], 'standard', 5)}
    </>,
  },
});

export const caucasusAndCyprus = [
  region('AM', armenia), region('AZ', azerbaijan), region('GE', georgia), region('CY', cyprus),
];
