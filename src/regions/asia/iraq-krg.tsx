/**
 * Regional instructions, kept separate from the earlier illustration presets.
 * For exact locators, dates and scan digests see docs/research/international/iraq-krg.json.
 */
import type { Parts, PlateFormat } from '../../core/types';
import { PlateRun, type StudySheet } from '../../templates/study';
import { choices, digits, letters, studyFormat } from '../study';
import { IRAQ_CODE_EVIDENCE, IRAQ_GOVERNORATES } from './iraq-data';
import krg from './iraq-krg-sources.json';
import { KRG_SERIES, KRG_TRANSITION_SOURCES } from './iraq-transition';
import { asciiDigits } from './plate-script';
import { album, photo } from './photo-reference';

export const KRG_FAMILY = {
  id: 'krg-instructions', label: 'KRG · ministry instructions',
  summary: 'The years identify the instructions and amendments. Dimensions come from ministry drawings. Character outlines, colour shades and serials are illustrative.',
};
const family = KRG_FAMILY.id;
const ordinary = { ...krg.ordinary, url: krg.ordinary.url + '#page=2' };
const province = choices('governorate', 'Governorate', IRAQ_GOVERNORATES.filter(g => g.kr)
  .map(g => ({ value: g.code, label: `${g.code} · ${g.name} · ${g.arabic}` })));
const series = choices('letter', 'Series letter', [...KRG_SERIES]);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const white = '#fafaf7', red = '#c52530', blue = '#2066b4', yellow = '#f4ca26', green = '#258352';
const sizes = { long: [520.8, 112.6], short: [320, 160], motorcycle: [200, 120] } as const;
type Size = keyof typeof sizes;
const warning = 'The editor checks the displayed structure. Letter shapes, issued numbers, seals and the exact paint specification remain outside this study.';

function Band({ size, strip, ink }: { size: Size; strip: string; ink: string }) {
  const [, height] = sizes[size];
  const bike = size === 'motorcycle', long = size === 'long';
  const band = bike ? 32 : 40;
  const letters = long ? [10.8, 34.9, 59] : bike ? [11.1, 38, 64.9] : [15.75, 48.65, 81.55];
  const cap = long ? 19.6 : bike ? 20.9 : 23.9;
  return <g data-role="irq-kr">
    <rect x="3" y="3" width={band - 3} height={height - 6} rx="4" fill={strip} />
    {!bike && <path d={`M${band} 4V${height - 4}`} fill="none" stroke={ink} strokeWidth="3.6" />}
    <rect data-role="country" data-value="I" x={band / 2 - 1} y={letters[0]} width={long ? 4 : 5} height={cap} />
    {letters.slice(1).map((top, index) => <PlateRun key={top} face="standard" role="country" value={'RQ'[index]} box={[5, top, band - 8, cap]} />)}
    <PlateRun role="region" face="standard" value="KR" box={[7, height - (long ? 25 : bike ? 26 : 34), band - 12, long ? 18 : bike ? 16 : 23.3]} />
  </g>;
}

const uses = [
  ['private', 'Private', white], ['hire', 'Taxi / hire', red], ['goods', 'Goods', yellow],
  ['agricultural', 'Agricultural / construction', green], ['motorcycle', 'Motorcycle', white],
] as const;
type Use = typeof uses[number][0];

function example(id: Use, size: Size) {
  if (id === 'private') return size === 'long'
    ? photo('IQ252', '21 A 11111', { governorate: '21', letter: 'A', serial: '11111', mark: 'none' })
    : photo('IQ254', '22 G / 68810', { governorate: '22', letter: 'G', serial: '68810', mark: 'none' });
  if (size === 'long' && id === 'goods') return photo('IQ303', '24 A 58984', { governorate: '24', letter: 'A', serial: '58984', mark: 'none' });
  if (size === 'long' && id === 'hire') return photo('IQ304', '22 A 43406', { governorate: '22', letter: 'A', serial: '43406', mark: 'none' });
}

function vehicle([id, label, strip]: typeof uses[number], size: Size): PlateFormat {
  const [width, height] = sizes[size];
  const bike = size === 'motorcycle', long = size === 'long';
  const fields = [province, series, digits('serial', 'Five-digit serial', 5)];
  const mark = ({ hire: 'circle', goods: 'triangle', agricultural: 'square' } as Partial<Record<Use, string>>)[id];
  // 2/2026 defines black marks. Keep them optional so 2022 studies open without later additions.
  const marks = [
    { value: 'none', label: 'Original study' },
    ...(mark ? [{ value: mark, label: `2026 · ${mark}` }] : []),
    ...(!bike ? [{ value: 'electric', label: '2026 · fully electric' }] : []),
  ];
  const status = choices('mark', 'Vehicle mark', marks);
  const layoutReference = example(id, size);
  const sheet: StudySheet = {
    width, height, radius: bike ? 9 : 10, border: bike ? 3 : 4, inset: 1,
    draw({ parts: p, ink }) {
      const code = asciiDigits(p.governorate), serial = asciiDigits(p.serial);
      return <>
        <Band size={size} strip={strip} ink={ink} />
        {long ? <>
          <PlateRun value={code} box={[60.4, 14.8, 98, 83]} role="governorate" tracking={8} />
          <PlateRun value={p.letter ?? ''} box={[188.4, 14.8, 49, 83]} role="series" />
          <PlateRun value={serial} box={[251.4, 14.8, 248, 83]} tracking={6} />
        </> : <>
          <PlateRun value={code} box={bike ? [38.9, 9.8, 59.4, 43] : [58.1, 13, 112, 63]} role="governorate" tracking={8} />
          <PlateRun value={p.letter ?? ''} box={bike ? [129.1, 9.8, 62.6, 43] : [208, 13, 77.6, 63]} role="series" />
          <PlateRun value={serial} box={bike ? [41.5, 67.2, 148.5, 43] : [58.1, 84, 227.5, 63]} tracking={11} />
        </>}
        {!bike && p.mark && p.mark !== 'none' && <g data-role="class-symbol" transform={long ? 'translate(173 30)' : 'translate(191 22)'}>
          {p.mark === 'electric' && <path d="M0 -10L-7 2H-1L-4 11L8 -3H2L6 -10Z" />}
          {p.mark === 'circle' && <circle r="6" />}
          {p.mark === 'triangle' && <path d="M0 -7L7 6H-7Z" />}
          {p.mark === 'square' && <rect x="-6" y="-6" width="12" height="12" />}
        </g>}
      </>;
    },
  };
  return studyFormat({
    id: `krg-2022-${id}${bike ? '' : '-' + size}`,
    label: `${label} · ${bike ? '200 × 120' : long ? 'long' : 'short'}`, family, period: [2022, 2022],
    description: `Instruction 2/2022, arts. 3–9, annex ${bike ? 4 : long ? 3 : 2}. ${width} × ${height} mm. One series letter and five figures. Generation uses the reported conversion alphabet as a subset. ${bike ? '' : 'Optional 2026 marks illustrate a later rule. Their position is approximate. '}Halabja code 23 is specified in 2022, with a first presentation reported in 2024. ${warning}`,
    pattern: 'GG L 99999 · IRQ/KR', references: [ordinary, { ...krg.ordinary, title: 'Dimensioned plate drawing', url: krg.ordinary.url + '#page=' + (bike ? 11 : long ? 10 : 9) },
      ...(layoutReference ? [album(layoutReference.id, label)] : []),
      IRAQ_CODE_EVIDENCE.erbil, IRAQ_CODE_EVIDENCE.halabja, ...KRG_TRANSITION_SOURCES.slice(1), ...(!bike ? [krg.identification, IRAQ_CODE_EVIDENCE.evMark] : [])],
    sheet, layoutReference, fields: bike ? fields : [...fields, { ...status, generate: () => 'none', field: { ...status.field, preserveOnGenerate: true } }],
    text: p => `${asciiDigits(p.governorate)} ${p.letter ?? ''} ${asciiDigits(p.serial)} · IRQ/KR${p.mark && p.mark !== 'none' ? ' · ' + p.mark : ''}`,
  });
}

function borderIssue(type: 'original' | 'amended' | 'export'): PlateFormat {
  const original = type === 'original', exporting = type === 'export';
  const year = original ? 2022 : 2026;
  const code = choices('year', 'Year of issue', (original ? ['22', '23', '24', '25'] : ['26']).map(v => ({ value: v, label: '20' + v })));
  const sequence = original ? digits('serial', 'Annual sequence', 5, 1, true) : digits('serial', 'Three figures', 3);
  const suffix = { ...letters('suffix', 'Two letters (EX observed)', 2, alphabet), generate: () => 'EX' };
  const fields = [province, code, ...(!original && !exporting ? [letters('prefix', 'Two series letters', 2, alphabet)] : []),
    sequence, ...(exporting ? [suffix] : [])];
  const lower = (p: Parts) => (original || exporting ? '' : p.prefix ?? '') + asciiDigits(p.serial) + (exporting ? p.suffix ?? '' : '');
  return studyFormat({
    id: `krg-${year}-${exporting ? 'export' : 'temporary'}`, family, period: [year, year], status: 'uncertain',
    label: `${exporting ? 'Export' : 'Temporary entry'} · ${year}`,
    pattern: `GG-YY / ${original ? '1–5 figures' : exporting ? '999LL' : 'LL999'}`,
    description: `${original ? 'Instruction 2/2022, art. 7 and annex 1. Annual numerical sequence. The Erbil photograph shows 22-23 above 52819.' : exporting
      ? 'Instruction 4/2026, p. 2, item 6. Three figures at lower left, two letters at lower right. The Erbil photograph reads 22-26 above 123EX. EX is the observed pair. Other pairs are speculative. The temporary size is assumed.'
      : 'Instruction 13/2025, effective 1 January 2026. Two letters and three digits on white. Their order is provisional pending an entry plate photograph.'} The top line gives the governorate and two-digit issue year. ${warning}`,
    references: [ordinary, ...(original ? [album('IQ318', 'Temporary entry')] : [krg.temporary]),
      ...(exporting ? [krg.export, album('IQ310', 'Erbil export plate and installed view')] : [])],
    layoutReference: original ? photo('IQ318', '22-23 / 52819', { governorate: '22', year: '23', serial: '52819' })
      : exporting ? photo('IQ310', '22-26 / 123EX', { governorate: '22', year: '26', serial: '123', suffix: 'EX' }) : undefined,
    fields,
    text: p => `${asciiDigits(p.governorate)}-${asciiDigits(p.year)} / ${lower(p)} · IRQ/KR`,
    sheet: {
      width: 320, height: 160, bg: exporting ? '#f6cc25' : white, ink: '#b1202c', border: 4, inset: 1, radius: 10,
      draw: ({ parts: p, ink, bg }) => <>
        <Band size="short" strip={bg} ink={ink}/>
        <PlateRun value={`${asciiDigits(p.governorate)}-${asciiDigits(p.year)}`} box={[58.1, 13, 227.5, 63]} role="governorate-year" tracking={9}/>
        <PlateRun value={lower(p)} box={[58.1, 84, 227.5, 63]} tracking={12}/>
      </>,
    },
  });
}

function mission(kind: 'CD' | 'UN' | 'RC'): PlateFormat {
  const hasCode = kind !== 'RC';
  const title = kind === 'CD' ? 'Diplomatic corps' : kind === 'UN' ? 'United Nations' : 'Red Cross';
  return studyFormat({
    id: 'krg-2023-' + kind.toLowerCase(), label: title + ' · short', family, period: [2023, 2023], status: 'uncertain',
    pattern: kind + (hasCode ? ' 99' : '') + ' / 9999',
    description: `Instruction 4/2023, arts. 3–5. White 320 × 160 mm field. ${hasCode ? 'The code is an illustrative two-digit value. No mission identity is assigned.' : 'The RC arrangement has no mission code.'} Four serial places follow the lower group length of the separate example on PDF page 4. That example has a different arrangement. Exact serial length remains uncertain. ${warning}`,
    references: [krg.mission, { ...krg.mission, title: 'Instruction text, PDF p. 2', url: krg.mission.url + '#page=2' }],
    fields: [...(hasCode ? [digits('code', 'Two-digit code', 2)] : []), digits('serial', 'Four sample figures', 4)],
    text: p => `${kind} ${hasCode ? asciiDigits(p.code) + ' ' : ''}${asciiDigits(p.serial)} · IRQ/KR`,
    sheet: {
      width: 320, height: 160, ink: kind === 'UN' ? '#288ec4' : '#c6283c', border: 4, inset: 1, radius: 10,
      draw: ({ parts: p, ink, bg }) => <>
        <Band size="short" strip={bg} ink={ink}/>
        <PlateRun value={kind} box={hasCode ? [68, 13, 85, 63] : [96, 13, 148, 63]} role="mission"/>
        {hasCode && <PlateRun value={asciiDigits(p.code)} box={[201, 13, 84, 63]} role="code"/>}
        <PlateRun value={asciiDigits(p.serial)} box={[58.1, 84, 227.5, 63]} tracking={15}/>
      </>,
    },
  });
}

function government(size: 'long' | 'short'): PlateFormat {
  const [width, height] = sizes[size];
  return studyFormat({
    id: 'krg-2025-government-' + size, label: 'Government · ' + size, family, period: [2025, 2025], status: 'uncertain',
    pattern: 'LL-G · LL9999',
    description: `Instruction 6/2025, arts. 1 and 3–6. Blue band, two-letter agency code, G and a six-position group, ${width} × ${height} mm. The allocation list and a legible installation photograph are missing. Letter combinations and their internal spacing illustrate a possible reading of the text. ${warning}`,
    references: [krg.government, krg.identification],
    fields: [letters('agency', 'Agency initials (illustrative)', 2, alphabet), letters('prefix', 'Series letters', 2, alphabet), digits('serial', 'Four figures', 4)],
    text: p => `${p.agency ?? ''}-G ${p.prefix ?? ''}${asciiDigits(p.serial)} · IRQ/KR`,
    sheet: {
      width, height, border: 4, inset: 1, radius: 10,
      draw: ({ parts: p, ink }) => <>
        <Band size={size} strip={blue} ink={ink}/>
        <PlateRun value={`${p.agency ?? ''}-G`} box={size === 'long' ? [54, 14, 148, 83] : [58.1, 13, 227.5, 63]} role="agency"/>
        <PlateRun value={(p.prefix ?? '') + asciiDigits(p.serial)} box={size === 'long' ? [222, 14, 280, 83] : [58.1, 84, 227.5, 63]} tracking={5}/>
      </>,
    },
  });
}

export const KRG_FORMATS: PlateFormat[] = [
  ...uses.flatMap(use => use[0] === 'motorcycle' ? [vehicle(use, 'motorcycle')] : [vehicle(use, 'long'), vehicle(use, 'short')]),
  borderIssue('original'), mission('CD'), mission('UN'), mission('RC'),
  government('long'), government('short'), borderIssue('amended'), borderIssue('export'),
];
