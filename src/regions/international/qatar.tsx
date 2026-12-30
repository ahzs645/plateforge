import { digits, choices } from '../study';
import { Palm } from './gulf';
import { divider, example, num, region, run, vertical, word } from './model';

const qatarSources = [
  { title: 'Ministry of Interior · three-phase plan, Arabic', url: 'https://portal.moi.gov.qa/wps/portal/MOIInternet/departmentcommittees/gatraffic/!ut/p/z0/fY7RisIwEEW_po9hEmlr-1iWRdgFRdRV8yJjMpXRJtU4uH6-wQ_w7Ry4HC5Y2IGN-OATCo8Rh-x7Wx_mre5Mu9C_i3WX8Xv2t_kqm4luJ7DCdFh28AP28y6H-Hy72Q6sG6PQU2D378LAR8VZUyRRmAp9R-XpikkCRXFjCCxCVOgTRUo4oA8c-S7pfXDsM_Q9u0K3VV9pqp1CT40qjWlUo6dGTcuj96amikqE62W2fQGcFg5I/' },
  { title: 'The Peninsula · phase two timing, 25 March 2026', url: 'https://thepeninsulaqatar.com/article/25/03/2026/qatar-to-begin-phase-2-of-vehicle-number-plate-replacement-project' },
];
const qatarPrivate = example('QA-long', {
  id: 'briefing-private', label: 'Private · Q, T and R presentation', pattern: '999999 Q/T/R',
  fields: [digits('serial', 'Display digits', 6), choices('series', 'Announced letter', ['Q', 'T', 'R'])],
  sample: { serial: '000000', series: 'Q' }, text: p => p.serial + ' ' + p.series,
  references: qatarSources,
  note: 'The ministry display on 12 December 2025 shows three long plates, each with six placeholder zeros and Q, T or R on the right. New registrations were scheduled from 1 April 2026. Existing plates have a separate timetable. The zeros illustrate the layout. The maroon emblem is simplified.',
  sheet: {
    width: 520, height: 112, radius: 11, ink: '#18212a', border: 3, inset: 3,
    draw: ({ parts: p, ink }) => <>
      {vertical('QATAR', [13, 13, 18, 91], ink)}
      <g transform="translate(81,31)" fill="#8c143e" color="#8c143e" data-role="simplified-emblem">
        <path d="M-17 -12L-20 9L-6 9ZM-22 10L-3 10L-8 15H-18Z" />
        <g transform="translate(9 -10) scale(.94)"><Palm /></g>
        {divider('M-27 8Q0 29 19 42M27 8Q0 29 -19 42M-19 20H19M-13 23H13', 1.7)}
      </g>
      {word('قطر', [49, 76, 62, 20])}
      {run(p.serial, [144, 21, 259, 68], 'narrow', 6)}
      {run(p.series, [429, 27, 46, 56], 'regular')}
    </>,
  },
});
const qatarNumeric = example('QA', {
  id: 'numeric', label: '2012 series · numeric', pattern: '99 to 999999', fields: [num(6, 2)],
  sample: { serial: '381266' }, text: p => p.serial, references: qatarSources,
  note: 'Numeric private example with a maroon sawtooth panel and Arabic country name. The 2025 replacement announcement adds letters to private plates in phases. No universal end date is inferred for this series.',
  sheet: {
    width: 320, height: 150, radius: 9, bg: '#f3f4f2', border: 2,
    draw: ({ parts: p }) => <>
      <path fill="#821832" d={'M3 10Q3 3 10 3H51' + 'l-13 8 13 8'.repeat(9) + 'H10Q3 147 3 140Z'} />
      {vertical('QATAR', [10, 15, 24, 128])}
      {word('قطر', [110, 13, 120, 53])}
      {run(p.serial, [59, 81, 246, 59], 'regular', 4)}
    </>,
  },
});
export const qatar = region('QA', qatarPrivate, qatarNumeric);
