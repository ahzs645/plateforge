import type { StudyWord } from '../../templates/study';
import { label, panel, run, white, word } from './model';
import { seriesStudy } from './series';

const abuDhabi = seriesStudy('AE-AZ2', 'Abu Dhabi · red 6', '6 #####', '19000',
  'The photographed plate has a single 6 in the red panel and U.A.E. A.D. beneath the Arabic lettering. The plate is seen at an angle. This is separate from the illustrated red 20 panel.', {
    id: 'abu-dhabi-6', height: 136, border: 4,
    draw: ({ parts: p }) => <>
      {panel([5, 5, 84, 126], '#bd161c', 3)}
      {run('6', [20, 24, 50, 85], 'narrow', 4, white)}
      {word('الإمارات', [100, 15, 98, 31])}
      {word('أبوظبي', [100, 53, 98, 33])}
      {label('U.A.E. A.D.', [96, 94, 106, 24], undefined, 'condensed')}
      {run(p.serial, [215, 21, 281, 93], 'narrow', 7)}
    </>,
  });
const abuDhabiDiagram = seriesStudy('AE-AZ', 'Abu Dhabi · red 20', '20 #####', '10234',
  'The reference graphic places both Western category figures on red. It shows a five-figure allocation to the right of the small Arabic and Latin block. The layout is a diagram.', {
    id: 'abu-dhabi-20', height: 112, border: 4, radius: 10,
    draw: ({ parts: p }) => <>
      {panel([4, 4, 104, 104], '#ca1116', 4)}
      {run('20', [18, 25, 76, 62], 'narrow', 3, white)}
      {word('الإمارات', [119, 14, 110, 26])}
      {word('أبوظبي', [119, 41, 110, 25])}
      {label('U.A.E A.D', [122, 72, 103, 21], undefined, 'regular')}
      {run(p.serial, [249, 21, 251, 72], 'standard')}
    </>,
  });
const sharjah = seriesStudy('AE-SH', 'Sharjah · 2 panel', '2 #####', '14567',
  'The guide labels the file as a photograph, but it appears to be a flat illustration. Sharjah appears in both scripts between 2 and the serial. The small Arabic UAE abbreviation is omitted.', {
    id: 'sharjah', border: 6, radius: 4,
    draw: ({ parts: p }) => <>
      {run('2', [31, 24, 36, 60], 'standard')}
      {word('الشارقة', [82, 17, 151, 34])}
      {label('U.A.E', [119, 56, 71, 14])}
      {label('SHARJAH', [97, 78, 113, 16])}
      {run(p.serial, [260, 21, 230, 70], 'standard')}
    </>,
  });
const ajman = seriesStudy('AE-AJ', 'Ajman · B', 'B #####', '12345',
  'The illustrated Ajman design has a compact three-row centre panel with English between the Arabic legends. B is the shown series letter.', {
    id: 'ajman', radius: 9, border: 4,
    draw: ({ parts: p }) => <>
      {run('B', [22, 16, 63, 78], 'standard')}
      {word('الإمارات', [91, 12, 105, 32])}
      {label('UAE.AJMAN', [94, 48, 100, 16])}
      {word('عجمان', [91, 68, 105, 31])}
      {run(p.serial, [231, 20, 266, 76], 'standard')}
    </>,
  });
const rasAlKhaimah = seriesStudy('AE-RK', 'Ras Al Khaimah · B', 'B #####', '10234',
  'A two-line Arabic legend sits over UAE.RAK. The diagram gives the name block more width than the corresponding Ajman design. Only the five-digit B series is represented.', {
    id: 'ras-al-khaimah', border: 4, radius: 10,
    draw: ({ parts: p }) => <>
      {run('B', [25, 17, 59, 76], 'standard')}
      {word('الإمارات', [101, 13, 129, 24])}
      {word('رأس الخيمة', [101, 41, 129, 26])}
      {label('UAE.RAK', [110, 74, 111, 18], undefined, 'regular')}
      {run(p.serial, [251, 21, 245, 69], 'standard')}
    </>,
  });
function easternName(name: StudyWord, serial: string) {
  return <>
    {run('B', [29, 19, 58, 72], 'standard')}
    {label('U.A.E', [105, 18, 113, 29])}
    {word(name, [99, 56, 126, 36])}
    {run(serial, [247, 21, 227, 68], 'narrow', 3)}
  </>;
}
const fujairah = seriesStudy('AE-FU', 'Fujairah · B', 'B #####', '12345',
  'The Arabic name الفجيرة sits below U.A.E. The guide uses a five-digit sample. Other serial lengths need separate evidence.', {
    id: 'fujairah', border: 4, radius: 7, draw: s => easternName('الفجيرة', s.parts.serial),
  });
const ummAlQuwain = seriesStudy('AE-UQ', 'Umm Al Quwain · B', 'B #####', '12345',
  'The distinguishing legend is the Arabic emirate name beneath U.A.E. The drawing uses standard spelling for the compact inscription in the guide.', {
    id: 'umm-al-quwain', border: 4, radius: 7, draw: s => easternName('أم القيوين', s.parts.serial),
  });
export const otherEmirates = [abuDhabi, abuDhabiDiagram, sharjah, ajman, rasAlKhaimah, fujairah, ummAlQuwain];
