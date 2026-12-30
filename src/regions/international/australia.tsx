import local from '../../library/world/regional.json';
import { black, divider, dot, label, region, run, white, word } from './model';
import { seriesStudy } from './series';

/** The eight sampled general issues use the 372 × 134 proportions. State
 * guides are linked individually. Non-standard sizes remain separate. */
const state = (name: string) => {
  const guide = local.AU.find(x => x.name === name)!;
  return {
    width: 372, height: 134, border: 4, radius: 10,
    references: [{ title: name + ' · state or territory guide', url: guide.guide },
      { title: name + ' · World License Plates', url: guide.wlp }],
  };
};
function diamond(x: number, y: number, r = 5) {
  return <path d={`M${x} ${y - r * 1.45}l${r} ${r * 1.45}l-${r} ${r * 1.45}l-${r} -${r * 1.45}Z`} />;
}
const act = seriesStudy('AU-ACT', 'Australian Capital Territory · YOW', 'YOW-##V', '51',
  'The blue ACT registration is split by a lozenge. CANBERRA and THE BUSH CAPITAL occupy the lower margin. This sample fixes YOW and V.', {
    ...state('Australian Capital Territory'), id: 'act', ink: '#1e437f',
    draw: ({ parts: p }) => <>
      {label('ACT', [159, 10, 54, 15], undefined, 'sans', 26)}
      {run('YOW', [27, 31, 139, 72], 'condensed', 12)}{diamond(186, 66)}
      {run(p.serial + 'V', [203, 31, 139, 72], 'condensed', 12)}
      {label('CANBERRA - THE BUSH CAPITAL', [23, 110, 326, 14], undefined, 'sans', 13)}
    </>,
  });
const nsw = seriesStudy('AU-NSW', 'New South Wales · yellow', '@@-##-@@', '73',
  'Two letter pairs flank two digits. The photograph uses black on yellow with two diamond separators and the full state name beneath. Only the group shapes are checked.', {
    ...state('New South Wales'), id: 'nsw', letters: { sample: 'ATWU' }, bg: '#f1d922',
    draw: ({ parts: p }) => <>
      {run(p.series.slice(0, 2), [19, 20, 81, 78], 'heavy', 5)}{diamond(126, 59)}
      {run(p.serial, [143, 20, 86, 78], 'heavy', 8)}{diamond(245, 59)}
      {run(p.series.slice(2), [265, 20, 87, 78], 'heavy', 4)}
      {label('NEW SOUTH WALES', [52, 105, 268, 18], undefined, 'regular', 14)}
    </>,
  });
const nt = seriesStudy('AU-NT', 'Northern Territory · Outback Australia', 'CA-##-JH', '14',
  'An ochre CA and JH sample with two central figures, two small diamonds and the N.T. OUTBACK AUSTRALIA slogan.', {
    ...state('Northern Territory'), id: 'nt', ink: '#d76320',
    draw: ({ parts: p }) => <>
      {run('CA', [15, 18, 90, 79], 'narrow')}{diamond(127, 57)}
      {run(p.serial, [146, 18, 80, 79], 'narrow', 10)}{diamond(246, 57)}
      {run('JH', [263, 18, 91, 79], 'narrow')}
      {label('N.T. OUTBACK AUSTRALIA', [39, 105, 295, 17], undefined, 'sans', 15)}
    </>,
  });
const queensland = seriesStudy('AU', 'Queensland · Sunshine State', '###-GX#', '7254',
  'The maroon Queensland example places three digits before a diamond and GX plus a fourth digit after it. The digit input follows reading order. Other Queensland sequences have different letter positions.', {
    ...state('Queensland'), id: 'qld', ink: '#561c20',
    draw: ({ parts: p }) => <>
      {run(p.serial.slice(0, 3), [18, 18, 139, 78], 'condensed', 9)}
      {diamond(176, 58)}{run('GX' + p.serial.slice(-1), [195, 18, 151, 78], 'condensed', 10)}
      {label('QUEENSLAND - SUNSHINE STATE', [30, 104, 312, 15], undefined, 'slim', 18)}
    </>,
  });
const southAustralia = seriesStudy('AU-SA', 'South Australia · S prefix', 'S###-@@@', '320',
  'S is fixed at the start. Three figures and a final letter group are divided by a small lozenge. The black series uses SOUTH AUSTRALIA along the bottom.', {
    ...state('South Australia'), id: 'sa', letters: { sample: 'AWR', title: 'Serial letters' },
    draw: ({ parts: p }) => <>
      {run('S' + p.serial, [15, 24, 163, 74], 'condensed', 4)}
      {diamond(194, 61)}{run(p.series, [211, 24, 145, 74], 'heavy', 8)}
      {label('SOUTH AUSTRALIA', [79, 107, 214, 14], undefined, 'sans', 16)}
    </>,
  });
const tasmania = seriesStudy('AU-TAS', 'Tasmania · thylacine', 'A ## KX', '19',
  'The stylised animal mark separates A from the numeric pair. The handwritten slogan is represented with an outline candidate. KX remains fixed.', {
    ...state('Tasmania'), id: 'tas', ink: '#1150a2',
    draw: ({ parts: p }) => <>
      {run('A', [17, 21, 44, 76], 'heavy')}
      <g data-role="simplified-emblem">
        <path d="M68 84L66 58L79 64L71 45L92 57L110 52L129 40L122 60L136 57L128 79L106 90Z" fill="#ceb659" />
        <path d="M91 46L108 58L124 44L114 79L107 84L99 78Z" fill={white} />
        {divider('M85 39Q96 19 114 26M102 60L97 58M112 60L117 58M105 78H110', 3, black)}
        {divider('M69 87Q88 77 107 88T134 81', 5, '#4b6590')}
      </g>
      {run(p.serial, [150, 21, 78, 76], 'narrow', 4)}
      {run('KX', [257, 21, 94, 76], 'narrow', 9)}
      {word('Tasmania - Explore the possibilities', [32, 102, 308, 19], black)}
    </>,
  });
const victoria = seriesStudy('AU-VIC', 'Victoria · Education State', '#QQ-#LJ', '14',
  'The VIC triangle sits between two groups. Enter both digits in reading order. The sample has QQ and LJ with the education slogan beneath.', {
    ...state('Victoria'), id: 'vic', ink: '#1b4da4',
    draw: ({ parts: p }) => <>
      {run(p.serial.slice(0, 1) + 'QQ', [27, 22, 125, 78], 'condensed', 10)}
      <path d="M155 5H217L186 68Z" fill="#133772" />
      {label('VIC', [163, 24, 46, 16], white)}
      {run(p.serial.slice(1) + 'LJ', [218, 22, 126, 78], 'condensed', 10)}
      {label('VICTORIA - THE EDUCATION STATE', [26, 108, 320, 15], undefined, 'condensed', 11)}
    </>,
  });
const westernAustralia = seriesStudy('AU-WA', 'Western Australia · blue header', '1GOR-###', '024',
  'A four-character 1GOR block precedes a diamond and three digits. The top strip includes a rising sun. Leading zeroes are retained in the numeric group.', {
    ...state('Western Australia'), id: 'wa', ink: '#173d8e',
    draw: ({ parts: p }) => <>
      <path d="M4 31V9Q4 4 10 4H362Q368 4 368 9V31Z" fill="#1b3980" />
      {dot(186, 28, 19, '#e6a92f')}{dot(186, 28, 15, '#1b3980')}
      <path d="M169 31H203Q186 58 169 31Z" fill="#e6a92f" />
      {label('WESTERN', [74, 16, 78, 11], white, 'slim', 33)}
      {label('AUSTRALIA', [224, 16, 85, 11], white, 'slim', 22)}
      {run('1GOR', [24, 47, 168, 69], 'narrow', 7)}
      {diamond(210, 81)}{run(p.serial, [228, 47, 121, 69], 'narrow', 5)}
    </>,
  });
export const australia = [region('AU', act, nsw, nt, queensland, southAustralia, tasmania, victoria, westernAustralia)];
