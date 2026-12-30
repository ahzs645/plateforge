import { choices, digits } from '../study';
import { black, divider, dot, example, label, panel, region, run, shield, star, white } from './model';
import { mexicanSeries, mexicanStates, mexicoRefs, type MexicanState } from './mexican-series';
import states from './mexico.json';

type Face = 'F' | 'T';
type Trim = {
  side: Face;
  accent: string;
  ink?: string;
  bg?: string;
  top?: string;
  bottom?: string;
  lowerName?: boolean;
  motto?: string;
  name?: string;
};
const burgundy = '#8d1338', sand = '#d4a268', navy = '#143a6b';
const styles: Record<MexicanState, Trim> = {
  AGS: { side: 'T', accent: '#1150a1', motto: 'EL GIGANTE DE MÉXICO' },
  BCN: { side: 'T', accent: burgundy, ink: '#593238', top: '#a4425b', bottom: '#a4425b', motto: '02 BAJA CALIFORNIA MÉXICO' },
  BCS: { side: 'T', accent: '#11472e', top: '#11472e' },
  CAM: { side: 'T', accent: '#b51e61', motto: 'PURO AMOR' },
  CHP: { side: 'F', accent: '#b71940', motto: 'HUMANISMO QUE TRANSFORMA' },
  CHH: { side: 'T', accent: '#11a1c9', ink: '#067f95' },
  CMX: { side: 'T', accent: '#893b40', lowerName: true, name: '09 CIUDAD DE MÉXICO' },
  COA: { side: 'F', accent: '#1d3432', motto: 'PA DELANTE' },
  COL: { side: 'T', accent: '#95274b', lowerName: true, bg: '#ebe5dd' },
  DUR: { side: 'T', accent: '#db6431', name: 'DGO', motto: 'DURANGO' },
  GUA: { side: 'T', accent: '#134d8d', bottom: '#2148b0', ink: '#183050', motto: 'GRANDEZA DE MÉXICO' },
  GRO: { side: 'T', accent: '#852442', ink: white, bg: '#842543', top: white, bottom: white },
  HID: { side: 'T', accent: '#860927', bottom: '#810722', motto: 'HIDALGO' },
  JAL: { side: 'T', accent: '#626260', ink: '#293347', lowerName: true },
  MEX: { side: 'F', accent: '#79132b', bottom: '#940c23', motto: 'EL PODER DE SERVIR' },
  MIC: { side: 'F', accent: '#7f144e', top: '#861951', lowerName: true },
  MOR: { side: 'T', accent: '#722343', bg: '#471c21', top: white, bottom: white, ink: white, motto: 'ANFITRIÓN DEL MUNDO' },
  NAY: { side: 'F', accent: '#842540', ink: '#49232c', motto: 'NAYARIT' },
  NLE: { side: 'T', accent: '#926a0f', lowerName: true },
  OAX: { side: 'T', accent: '#b51c6a' },
  PUE: { side: 'T', accent: '#8b1634', bottom: '#a01939', name: 'GOBIERNO DE PUEBLA', motto: 'PUEBLA' },
  QUE: { side: 'F', accent: '#066db2', lowerName: true },
  ROO: { side: 'T', accent: '#7a3a4a', ink: '#7c4223' },
  SLP: { side: 'T', accent: '#7a9722', motto: 'HUASTECA POTOSINA' },
  SIN: { side: 'T', accent: '#9c122b', motto: 'SINALOA MÉXICO' },
  SON: { side: 'T', accent: '#223571' },
  TAB: { side: 'T', accent: '#870038', bottom: '#a71956', ink: '#7f0c37', motto: 'GOBIERNO DEL PUEBLO' },
  TAM: { side: 'T', accent: '#c6212a', bottom: '#bc1e2a' },
  TLA: { side: 'T', accent: '#261987', bottom: '#261987', motto: 'TLAXCALA' },
  VER: { side: 'F', accent: '#20211e', bg: '#f1ece6', motto: 'VERACRUZ' },
  YUC: { side: 'T', accent: '#66181a' },
  ZAC: { side: 'T', accent: '#bc374f', ink: '#691a2c' },
};
const side = choices('side', 'Printed position marker', [{ value: 'F', label: 'F · frontal' }, { value: 'T', label: 'T · trasera' }]);
const pale = '#f4f2ed';
function motifs(key: MexicanState) {
  switch (key) {
    case 'AGS':
      return [12, 53, 206, 247].map(x => <g key={x}>
        <path d={`M${x} 119l19 19 19 -19h-12l-7 7 -7 -7Z`} fill={x % 2 ? '#ffce27' : '#e82559'} />
        <path d={`M${x} 146l19 -19 19 19Z`} fill="#2d5f9e" />
      </g>);
    case 'BCS':
      return <>{panel([77, 3, 146, 32], '#1a2c26')}{panel([4, 35, 292, 3], burgundy)}
        {shield([267, 130, 14, 15], sand, divider('M16 3V29', 4, navy))}</>;
    case 'CAM':
      return <path fill={burgundy} d="M4 135Q49 129 88 133T154 122Q180 142 228 132T296 135V144H4Z" />;
    case 'CHP':
      return divider('M64 125L84 114L95 124L106 114L126 125M64 125L84 134M126 125L106 134', 3, '#086552');
    case 'CHH':
      return <>{panel([57, 26, 86, 4], '#b79fc1')}{panel([150, 26, 89, 4], '#30b2d2')}
        {panel([64, 116, 166, 11], '#1c43a3')}</>;
    case 'CMX':
      return [38, 61, 84, 107, 130].map((y, i) => <g key={y}>{star(21, y, 10, i % 2 ? '#f0a2b2' : '#dfc37a', 7)}</g>);
    case 'COL':
      return <>{divider('M80 21H218', 2, sand)}{star(150, 21, 10, burgundy, 7)}</>;
    case 'DUR': case 'OAX': case 'NAY': case 'VER':
      return ['#158e94', '#f1b323', '#de4250', '#0c9e72'].map((c, i) => <g key={i}>
        {star(20 + i * 17, 129 + i % 2 * 5, 9, c, 8)}{star(230 + i * 15, 129 + i % 2 * 5, 9, c, 8)}
      </g>);
    case 'GRO':
      return <>{divider('M3 32H297M3 116H297', 3, sand)}{star(101, 18, 11, sand, 8)}</>;
    case 'JAL':
      return ['#328897', '#cf8e56', '#147495'].map((c, i) => <g key={i}>
        {shield([104 + 34 * i, 7, 23, 25], c, divider('M5 22L25 9', 3, white))}
      </g>);
    case 'MEX':
      return [77, 93, 109, 125, 141, 157, 173, 189, 205, 221].map(x => <g key={x}>{star(x, 122, 7, sand, 6)}</g>);
    case 'NLE':
      return shield([137, 5, 26, 29], '#ebcc2a', divider('M8 8H18L22 16L13 26', 2, white));
    case 'QUE':
      return <path d="M4 10H94L65 30H4ZM278 145H18L35 133H204L217 118H296V135Q295 145 278 145Z" fill="#13276f" />;
    case 'ROO':
      return <><path d="M246 33L282 5H295V33ZM4 117H75L35 146H4Z" fill="#8f475d" />
        {divider('M5 33H295M5 116H295', 1.8, '#705453')}</>;
    case 'SLP': case 'SON': case 'ZAC':
      return <g>
        {dot(245, 128, 7, '#df6930')}
        <path d="M9 144L46 140L84 119L110 136L154 121L190 138L220 128L292 144Z" fill={styles[key].accent} opacity=".72" />
      </g>;
    case 'TLA':
      return <path d="M4 141L105 114L271 142L295 117V145H4Z" fill="#b80949" />;
    case 'YUC':
      return <>{panel([80, 5, 141, 29], '#611616', 9)}{panel([48, 132, 205, 12], '#ad8236', 3)}</>;
    default: return null;
  }
}
function mxFace(key: MexicanState, marker: string, serial: string, previous: boolean) {
  const style = styles[key];
  const { accent, top, bottom, motto, lowerName } = style;
  const upper = top && top !== white ? pale : accent;
  const lower = bottom && bottom !== white ? white : accent;
  const title = style.name ?? states[key].name.toUpperCase();
  if (previous) return <>
    {panel([3, 3, 294, 33], '#182f92', 7)}
    {panel([3, 33, 294, 4], '#dd502c')}
    {label('BAJA CALIFORNIA SUR', [86, 7, 127, 13], white, 'condensed')}
    {label('TRANSPORTE PRIVADO AUTOMÓVIL', [98, 22, 104, 6], white, 'condensed')}
    {label(marker, [14, 10, 10, 13], white)}
    {run(serial, [13, 42, 274, 60], 'slim', 0)}
    {dot(147, 124, 12, '#e89266')}
    <path d="M111 133L125 115L144 130L174 119L193 132Z" fill="#368982" />
  </>;
  return <>
    {top && panel([4, 4, 292, key === 'MIC' ? 40 : 32], top, 6)}
    {bottom && panel([4, 114, 292, 32], bottom, 6)}
    {motifs(key)}
    {label(marker, [13, 10, 11, 15], key === 'QUE' ? white : upper, 'condensed')}
    {lowerName
      ? label(title, [66, 115, 168, 15], lower, 'heavy', 7)
      : label(title, [72, 9, 156, 14], key === 'YUC' ? white : upper, 'heavy', 6)}
    {key === 'MIC' && label('GOBIERNO DE MICHOACÁN', [81, 14, 138, 13], white, 'condensed')}
    {key === 'MEX' && label('EL PODER DE SERVIR', [100, 24, 100, 8], black, 'condensed')}
    {motto && key !== 'MEX' && label(motto, key === 'AGS' ? [93, 117, 112, 14] : key === 'SLP' ? [209, 115, 75, 9]
      : key === 'CAM' ? [79, 24, 142, 9] : [key === 'CHP' ? 132 : 67, 117, key === 'CHP' ? 106 : 166, 14], lower, 'heavy', 6)}
    {key === 'BCS'
      ? label('TRANSPORTE PRIVADO AUTOMÓVIL', [91, 24, 118, 6], white, 'condensed', 8)
      : key === 'CHH' ? label('TRANSPORTE PRIVADO AUTOMÓVIL', [78, 118, 138, 7], white, 'condensed', 7)
        : label('TRANSPORTE PRIVADO AUTOMÓVIL', [84, 135, 132, 6],
          (bottom && bottom !== white) || key === 'QUE' || key === 'CAM' ? white : black, 'condensed', 9)}
    {run(serial, key === 'CMX' ? [47, 42, 211, 60] : [14, key === 'MIC' ? 51 : 42, 272, key === 'MIC' ? 57 : 60],
      key === 'GRO' || key === 'MOR' ? 'condensed' : 'slim', 0)}
  </>;
}

function stateFormat(key: MexicanState, previous = false) {
  const state = states[key], style = styles[key];
  const series = key === 'CMX' ? 'A01-AAA to Z99-ZZZ'
    : state.first + '-001-A to ' + state.last + '-999-Z';
  const paired = key === 'BCS';
  const prefix = previous ? 'CZU' : 'DAJ';
  const view = key === 'BCS' ? previous ? 'MX-BCS17' : 'MX' : `MX-${key}` as const;
  const text = ({ serial }: { serial: string }) => paired ? prefix + '-' + serial.slice(0, 2) + '-' + serial.slice(2) : serial;
  return example(view, {
    id: key.toLowerCase() + (previous ? '-2017' : ''), label: state.name + (previous ? ' · 2017 design' : ''),
    pattern: paired ? prefix + '-99-99' : series,
    fields: [paired ? digits('serial', 'Two digit pairs', 4, 4, true) : mexicanSeries(key), side],
    sample: { serial: previous ? '1731' : paired ? '7377' : state.serial, side: style.side }, text,
    uncertain: paired,
    note: (paired
      ? 'The state guide describes the newer ABC-123-D notation but shows DAJ-73-77 and CZU-17-31. This study preserves the visible pairs. The newer rule is not applied to these older-style serials.'
      : 'Appendix C of the 2016 standard lists ' + series + ' for private cars in ' + state.name + '. The editor excludes I, Ñ, O and Q. The range does not establish which combinations have been issued.') +
      ' The 300 × 150 shell and F/T marker follow sections 5.1.1 and 5.3.5. The illustrated trim uses simplified motifs and legends.',
    references: [{ title: 'Global License Plates · ' + state.name, url: state.guide }, ...mexicoRefs],
    sheet: {
      width: 300, height: 150, radius: 14, bg: style.bg, ink: style.ink, border: 1.7, edge: '#9b9b96',
      draw: ({ parts: p }) => mxFace(key, p.side, text({ serial: p.serial }), previous),
    },
  });
}
export const mexico = region('MX', ...mexicanStates.flatMap(key =>
  key === 'BCS' ? [stateFormat(key), stateFormat(key, true)] : [stateFormat(key)]));
