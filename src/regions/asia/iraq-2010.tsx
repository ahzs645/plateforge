/**
 * Federal instruction published in August 2010, compared with Francoplaque photographs.
 * Keep document dates separate from rollout and the years in album names.
 * The available transcription loses some table cells and all English codes.
 */
import type { Parts, PlateFormat } from '../../core/types';
import { Legend, PlateRun, type StudyWord } from '../../templates/study';
import { choices, digits, studyFormat } from '../study';
import { IRAQ_CODE_EVIDENCE, IRAQ_GOVERNORATES } from './iraq-data';
import { album, photo } from './photo-reference';
import { asciiDigits, displayDigits } from './plate-script';

export const FEDERAL_2010_FAMILY = {
  id: 'federal-instructions', label: 'Federal · 2010 publication',
  summary: 'Qanun IQ indexes Instruction 2 under 2009 and dates publication to 2010. It describes the 320 × 160 mm and 200 × 120 mm plates. The date of first use for each class remains open.',
};
const sources = [IRAQ_CODE_EVIDENCE.federal2010, IRAQ_CODE_EVIDENCE.federalIndex];
export const FEDERAL_2010_ERA = {
  id: 'federal-2010', family: FEDERAL_2010_FAMILY.id, period: [2010, 2010] as const,
  label: 'Instruction 2 · published 30 August 2010', summary: FEDERAL_2010_FAMILY.summary,
};
const source = {
  family: FEDERAL_2010_FAMILY.id, era: FEDERAL_2010_ERA.id, period: FEDERAL_2010_ERA.period,
};
const note = 'The typefaces and shades are estimates. Seals, finish and hardware are omitted. Number checks describe the layout only.';
const ar = (n: string) => displayDigits(n, 'arabic');
const series = {
  A: 'ا', B: 'ب', J: 'ج', D: 'د', R: 'ر', S: 'س', T: 'ط', F: 'ف', K: 'ك', M: 'م', N: 'ن', H: 'هـ', W: 'و', E: 'ي',
} as const satisfies Record<string, StudyWord>;
const letter = choices('letter', 'Series letter', Object.entries(series).map(([value, a]) => ({ value, label: `${value} · ${a}` })));
const serial = {
  ...digits('serial', 'Serial from 1 to 99999', 5, 1, true),
  accepts: (s: string) => /^[1-9]\d{0,4}$/.test(asciiDigits(s)),
};
const governors = IRAQ_GOVERNORATES.filter(g => !g.kr);
const province = choices('province', 'Governorate', governors.map(g => ({ value: g.name, label: `${g.name} · ${g.arabic}` })));
const localName = (name: string) => governors.find(g => g.name === name)?.arabic as StudyWord | undefined;
const pairNote = 'Article 8 lists 14 Arabic letters. Its English list is missing from the transcription. The pairings use the working bilingual table, including provisional E for ي. A follows the photographed plain alif. Article 13 centres shorter numbers while the letter stays fixed.';
const classInfo = [
  ['private', 'Private', 'خصوصي', '#f8f8f5', true],
  ['hire', 'Taxi / hire', 'أجرة', '#c62030', true],
  ['goods', 'Goods', 'حمل', '#f8c624', true],
  ['specialist', 'Specialist', 'تخصصية', '#24814e', true],
  ['agricultural', 'Agricultural', 'زراعية', '#24814e', true],
  ['construction', 'Construction', 'إنشائية', '#24814e', true],
  ['government', 'Government', 'حكومية', '#2274b6', false],
  ['organisations', 'National organisations', 'منظمات وطنية', '#2274b6', false],
  ['companies', 'Companies', 'شركات', '#2274b6', false],
  ['customs', 'Temporary customs admission', 'إدخال كمركي مؤقت', '#ef841d', false],
] as const;

const examples: Record<string, ReturnType<typeof photo>> = {
  private: photo('IQ328', 'A 344 · Karbala', { letter: 'A', serial: '344', province: 'Karbala' }),
  hire: photo('IQ341', 'A 91041 · Dhi Qar', { letter: 'A', serial: '91041', province: 'Dhi Qar' }),
  goods: photo('IQ354', 'F 6163 · Baghdad', { letter: 'F', serial: '6163', province: 'Baghdad' }),
  government: photo('IQ349', 'A 2025', { letter: 'A', serial: '2025' }),
  inspection: photo('IQ363', 'ي 13920', { letter: 'E', serial: '13920' }),
};

function NumberRows({ parts: p, small }: { parts: Parts; small?: boolean }) {
  const digits = asciiDigits(p.serial), initial = series[p.letter as keyof typeof series];
  const count = digits.length;
  const gap = small ? 26.5 : 39;
  const x = small ? 118 : 189;
  // The small English mirror sits under the corresponding Arabic-Indic figures.
  return <>
    {initial && <g data-role="arabic-series">
      <Legend word={initial} box={small ? [9, 12, 31, 43] : [48, 14, 36, 49]}/>
    </g>}
    {!small && <PlateRun role="latin-series" value={p.letter ?? ''} box={[56, 78, 20, 20]}/>}
    <g data-role="arabic-number" data-value={ar(digits)}>
      {[...digits].map((v, i) => {
        const cx = x + (i - (count - 1) / 2) * gap;
        return <PlateRun key={i} face="arabic" value={ar(v)} box={small ? [cx - 12.5, 11, 25, 45] : [cx - 18, 12, 36, 54]}/>;
      })}
    </g>
    {!small && <g data-role="latin-number" data-value={digits}>
      {[...digits].map((v, i) => <PlateRun key={i} value={v} face="slim"
        box={[x + (i - (count - 1) / 2) * gap - 10, 78, 20, 20]} />)}
    </g>}
  </>;
}

function vehicle([key, label, legend, strip, local]: typeof classInfo[number]): PlateFormat {
  const ref = examples[key];
  const secondary = ['construction', 'organisations', 'companies'].includes(key);
  return studyFormat({
    ...source, id: 'instruction-2010-' + key, label: label + ' · bilingual',
    status: ref ? 'reproduction' : 'uncertain', layoutReference: ref,
    pattern: `L 1–99999 · Arabic and English · ${legend}${local ? ' + governorate' : ''}`,
    references: [...sources, ...(ref ? [album(ref.id, label)] : []), album('IQ328', 'One to four figures'),
      album('IQ341', 'Five figures')].filter((link, i, links) => links.findIndex(r => r.url === link.url) === i),
    description: `Articles 2, 8 and 13. The white field has three rows. ${local ? 'The governorate is on the right.' : 'The class alone occupies the bottom row.'} ${secondary ? 'The colour is provisional because merged table cells are unclear in the transcription. ' : ''}${pairNote} ${note}`,
    fields: [letter, serial, ...(local ? [province] : [])],
    text: p => `${p.letter} ${asciiDigits(p.serial)} · ${legend}${local ? ' · ' + p.province : ''}`,
    sheet: {
      width: 320, height: 160, radius: 8, bg: '#f8f8f5', border: 3,
      draw({ parts: p, ink, bg }) {
        const name = localName(p.province);
        return <>
          <rect x="4" y="4" width="35" height="152" rx="3" fill={key === 'private' ? bg : strip}/>
          <path d="M39 4V156M39 105H316" fill="none" stroke={ink} strokeWidth="2.5"/>
          {[...'IRAQ'].map((letter, index) => <PlateRun key={letter} value={letter} face="narrow"
            role="country" box={[11, 13 + index * 26, 20, 21]}/>)}
          <NumberRows parts={p}/>
          <Legend word={legend} box={local ? [50, 112, 114, 36] : [56, 112, 239, 36]}/>
          {local && name && <Legend word={name} box={[176, 111, 126, 38]}/>}
        </>;
      },
    },
  });
}

function small(motorcycle: boolean) {
  const ref = motorcycle ? undefined : examples.inspection;
  return studyFormat({
    ...source, id: 'instruction-2010-' + (motorcycle ? 'motorcycle' : 'inspection'),
    label: motorcycle ? 'Motorcycle · two rows' : 'Temporary inspection · two rows',
    pattern: 'Arabic series + 1–99999 / ' + (motorcycle ? 'governorate and دراجة' : 'فحص مؤقت'),
    status: motorcycle ? 'uncertain' : 'reproduction', layoutReference: ref,
    references: [...sources, ...(ref ? [album(ref.id, 'Temporary inspection')] : [])],
    description: `Articles 2, 9 and 13. The small white plate carries a single Arabic number row. The series selector uses the same letters as the bilingual plates. ${pairNote} ${note}`,
    fields: [letter, serial, ...(motorcycle ? [province] : [])],
    text: p => `${series[p.letter as keyof typeof series]} ${ar(p.serial)} · ${motorcycle ? 'دراجة · ' + p.province : 'فحص مؤقت'}`,
    sheet: {
      width: 200, height: 120, radius: 7, border: 2.5,
      draw({ parts: p, ink }) {
        const name = localName(p.province);
        return <>
          <path d="M3 65H197" stroke={ink} strokeWidth="2.5"/>
          <NumberRows parts={p} small/>
          {motorcycle ? <>
            <Legend word="دراجة" box={[11, 72, 72, 36]}/>
            {name && <Legend word={name} box={[92, 72, 96, 36]}/>}
          </> : <Legend word="فحص مؤقت" box={[12, 72, 176, 36]}/>}
        </>;
      },
    },
  });
}

function mission(kind: 'CD' | 'UN'): PlateFormat {
  const un = kind === 'UN';
  const ref = un ? photo('IQ379', '307 / 1', { code: '307', serial: '1' }) : photo('IQ378', '77 / 15', { code: '77', serial: '15' });
  return studyFormat({
    ...source, id: 'instruction-2010-' + kind.toLowerCase(),
    label: (un ? 'United Nations' : 'Diplomatic corps') + ' · central IRQ band',
    pattern: (un ? '999 / 9' : '99 / 99') + ' · ' + kind + ' · both numeral scripts',
    description: `Articles 2 and 10 specify a 90 mm centre band with equal side fields. Each side repeats the organisation code above the vehicle number. The ${kind} legend, vertical IRQ and band colour follow the photograph in the 2024 album. Its year does not establish first use. Group lengths follow this example. No organisation is assigned to a generated number. ${note}`,
    fields: [digits('code', 'Organisation code', un ? 3 : 2, undefined, true), digits('serial', 'Vehicle sequence', un ? 1 : 2, undefined, true)],
    references: [...sources, album(ref.id, kind + ' · 2024 album')], layoutReference: ref,
    text: p => `${asciiDigits(p.code)} / ${asciiDigits(p.serial)} · IRQ ${kind}`,
    sheet: {
      width: 320, height: 160, radius: 8, border: 3,
      draw: ({ parts: p, ink }) => <>
        <rect x="115" y="3" width="90" height="154" fill={un ? '#0279cc' : '#c92734'}/>
        <path d="M115 3V157M205 3V157M3 80H115M205 80H317" fill="none" stroke={ink} strokeWidth="2.5"/>
        {[p.code, p.serial].map((v, i) => <g key={i} data-role={i ? 'vehicle' : 'organisation'}>
          <PlateRun value={asciiDigits(v)} box={[10, 15 + i * 80, 96, 49]} tracking={10} face="slim"/>
          <PlateRun value={ar(v)} box={[213, 15 + i * 80, 97, 49]} tracking={10} face="arabic"/>
        </g>)}
        <Legend word={un ? 'م' : 'د'} box={[136, 12, 15, 21]}/>
        <Legend word={un ? 'أ' : 'هـ'} box={[176, 12, 15, 21]}/>
        {[...'IRQ'].map((v, i) => <PlateRun key={v} value={v} box={[152, 42 + i * 20, 16, 17]} face="heavy" fill="#ffffff" role="country"/>)}
        {[...kind].map((v, i) => <PlateRun key={v} value={v} box={[134 + 34 * i, 126, 19, 20]} face="regular" role="class"/>)}
      </>,
    },
  });
}

export const FEDERAL_2010_FORMATS = [...classInfo.map(vehicle), small(true), small(false), mission('CD'), mission('UN')];
