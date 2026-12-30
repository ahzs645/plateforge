import type { PlateFormat } from '../../core/types';
import { Legend, PlateRun, type Box, type StudySheet, type StudyWord } from '../../templates/study';
import { digits, studyFormat } from '../study';
import { asciiDigits, displayDigits } from './plate-script';

const archive = { title: 'World License Plates · Iraq, catalogue and credits', url: 'http://www.worldlicenseplates.com/world/AS_IRAQ.html' };
const press = { title: 'Alsumaria · retrospective and earlier panel versions, 15 June 2024', url: 'https://www.alsumaria.tv/news/car-section/491277/بين-الماضي-والحاضر-تاريخ-ارقام-السيارات-في-العراق-وارتباطها-بالتغيرات' };
const regulation = { title: 'Regulation 17 of 1970 · Arabic transcription, article 1', url: 'https://wiki.dorar-aliraq.net/iraqilaws/law/6283.html' };
const family = 'archive';
export const ARCHIVE_FAMILY = {
  id: family, label: 'Archive · passenger and special uses',
  summary: 'Photographed examples from the Iraq catalogue. The dates are catalogue attributions. The source ledger records the exact panel, alternative readings, omissions and duplicate publications.',
};
export const IQ_ARCHIVE_ERAS = [
  { id: 'earlier', family, label: 'Early city marks', period: [1940, 1961] as const },
  { id: 'mixed', family, label: 'Bilingual and special uses', period: [1960, 1980] as const },
  { id: 'institutions', family, label: 'Ministries, missions and border use', period: [1980, 2000] as const },
  { id: 'side-legends', family, label: 'Side legends and class colours', period: [2001, 2009] as const },
];
const paper = '#f5f3e9', black = '#191919', red = '#b82924';
const ar = (value = '') => displayDigits(value, 'arabic');
const numeral = (value: string, box: Box, fill?: string) =>
  <PlateRun value={ar(value)} face="arabic" box={box} tracking={9} fill={fill} />;
const western = (value: string, box: Box) =>
  <PlateRun value={asciiDigits(value)} face="sans" box={box} role="western-serial" />;
const label = (value: string, box: Box) => <PlateRun face="sans" role="legend" value={value} box={box}/>;

interface Example {
  id: string;
  name: string;
  panel: string;
  locator: string;
  year?: number | [number, number];
  length: number;
  min?: number;
  note: string;
  text: (s: string) => string;
  sheet: StudySheet;
  pattern?: string;
  uncertain?: boolean;
  bilingual?: boolean;
  second?: number;
}
function example({ id, name, panel, locator, year, length, min, note, text, sheet, pattern, uncertain, bilingual, second }: Example): PlateFormat {
  const period = typeof year === 'number' ? [year, year] as const : year;
  const useLaw = id === 'baghdad-1973' || id === 'baghdad-1980';
  return studyFormat({
    id: 'archive-' + id, label: name, family, period,
    era: !period ? undefined : period[0] < 1960 || id === 'baghdad-1961' ? 'earlier' : period[0] < 1980 || id === 'baghdad-1980' ? 'mixed' : period[0] < 2000 ? 'institutions' : 'side-legends',
    status: uncertain ? 'uncertain' : 'reproduction',
    pattern: pattern ?? (min ? `${min}–${length} figures` : '9'.repeat(length)) + (bilingual ? ' · repeated in both scripts' : ' · Arabic-Indic'),
    references: [archive, { title: 'Specimen panel · ' + locator, url: `http://www.worldlicenseplates.com/jpglps/AS_IRAQ_${panel}.jpg` }, ...(useLaw ? [regulation] : []), press],
    fields: [digits('serial', 'Serial (Western, Arabic or Persian digits)', length, min), ...(second ? [digits('other', 'Second group', second)] : [])],
    text: p => text(asciiDigits(p.serial)) + (second ? '-' + asciiDigits(p.other) : ''),
    description: `${locator}. ${note} ${period ? 'The period follows the collector caption.' : 'The source supplies no reliable year.'} The stencil, colours and aspect ratio are estimates. Seals and mounting hardware are omitted. Generation follows the pictured group lengths only.`,
    sheet,
  });
}

function early(commercial: boolean): PlateFormat {
  return example({
    id: commercial ? 'baghdad-commercial' : 'baghdad-red', year: [1940, 1961], length: 5, min: commercial ? 4 : undefined,
    name: commercial ? 'Baghdad · early commercial' : 'Baghdad · early red passenger', panel: commercial ? 'OT-C' : 'GI',
    locator: commercial ? 'Commercial, two left examples' : 'Passenger, upper left',
    text: s => 'ب د · ' + ar(s), uncertain: true,
    note: 'The city abbreviation appears as two overlapping Arabic forms. The red and black examples are classified by panel. A retrospective describes an earlier black bilingual series.',
    sheet: {
      width: 320, height: 134, radius: 5, bg: commercial ? '#1f2429' : red, ink: paper, border: 4,
      draw: ({ parts: p }) => <>
        <PlateRun face="arabic" value="د" role="city-initial" box={[18, 10, 66, 49]} />
        <PlateRun face="arabic" value="ب" role="city-initial" box={[13, 55, 66, 66]} />
        {numeral(p.serial, [89, 13, 216, 108])}
      </>,
    },
  });
}

function baghdadBilingual(year: 1973 | 1980) {
  const irq = year === 1973;
  return example({
    id: 'baghdad-' + year, name: `Baghdad · ${irq ? 'IRQ in upper corner' : 'open disc space'}`,
    panel: 'GI', locator: irq ? 'Passenger, middle left' : 'Passenger, middle centre', year, length: 5, bilingual: true,
    text: s => `${irq ? 'IRQ ' : ''}${ar(s)} / ${s} · بغداد`,
    note: (irq ? 'Visible IRQ at upper left.' : 'No IRQ visible. A clear space is retained for the disc.') +
      ' The 1970 transcription describes the opposing number fields. Its 24 × 18 cm proportions differ from this picture, and the word in the upper corner is missing from the transcription.',
    sheet: {
      width: 320, height: 168, bg: paper, radius: 8, border: 4,
      draw: ({ parts: p }) => <>
        {irq && <PlateRun role="country" value="IRQ" box={[19, 18, 74, 48]} />}
        {numeral(p.serial, irq ? [108, 12, 194, 77] : [43, 10, 259, 80])}
        {western(p.serial, [12, 100, 164, 53])}
        <Legend word="بغداد" box={[189, 90, 110, 64]}/>
      </>,
    },
  });
}

const agencies = [
  ['health', 'Ministry of Health', 'صحة', '4732', '#2281bd', 1982, 'upper left'],
  ['housing', 'Housing · short legend', 'اسكان', '17027', '#208ec1', 1982, 'upper centre'],
  ['interior', 'Ministry of Interior', 'الداخلية', '1572', '#27458c', 2001, 'middle left'],
  ['housing-2001', 'Housing · full legend', 'الإسكان', '88', '#275c7e', 2001, 'middle centre'],
  ['transport', 'Ministry of Transport', 'المواصلات', '2904', '#203e6e', 2001, 'middle right'],
  ['police', 'Police · side legend', 'الشرطة', '601', '#184e87', 2009, 'lower left'],
] as const;
function agency([id, name, word, number, bg, year, position]: typeof agencies[number]) {
  const split = year === 1982;
  return example({
    id, name, year, length: number.length, panel: 'OT-G', locator: 'Government, ' + position,
    note: split ? 'The agency compartment is ruled off from the serial.' : 'A single Arabic legend replaces the stacked country and province. The circular area above it is deliberately empty.',
    text: s => `${word} · ${ar(s)}`,
    sheet: {
      width: 360, height: 128, bg, ink: '#f5f4e9', border: 2, radius: 6,
      draw: ({ parts: p, ink }) => <>
        {split && <path d="M137 3V125" stroke={ink} strokeWidth="3"/>}
        <Legend word={word} box={split ? [12, 24, 113, 80] : [14, 47, 147, 62]}/>
        {numeral(p.serial, split ? [147, 20, 198, 88] : [177, 19, 169, 88])}
      </>,
    },
  });
}

function side(id: string, city: StudyWord, name: string, colour: string, length: number, min?: number) {
  const hire = id === 'baghdad-taxi';
  return example({
    id, name, year: 2001, length, min, panel: hire ? 'OT-TB' : 'OT-C',
    locator: hire ? 'Taxi and bus, centre and right' : id === 'basra-goods' ? 'Commercial, upper right' : 'Commercial, lower right pair',
    note: 'Stacked country and province at left. The examples differ in digit style and disc position. Class colours are approximate.',
    text: s => `${ar(s)} · ${city} · العراق`,
    sheet: {
      width: 384, height: 134, bg: colour, ink: hire ? '#fff9ec' : black, radius: 8,
      draw: ({ parts: p }) => <>
        <Legend word="العراق" box={[15, 9, 121, 48]}/>
        <Legend word={city} box={[15, 78, 121, 46]}/>
        {numeral(p.serial, [165, 16, 204, 100])}
      </>,
    },
  });
}

function diplomatic(older: boolean) {
  return example({
    id: older ? 'cd-1960s' : 'cd-baghdad', name: older ? 'Diplomatic · Baghdad footer' : 'Diplomatic · Baghdad at lower left',
    panel: 'OT-CD', locator: 'Diplomatic, ' + (older ? 'top left' : 'top centre'), year: [1960, 1969],
    length: 2, second: 2, text: s => 'Baghdad CD ' + s, pattern: 'CD 99-99 · mirrored groups', uncertain: true,
    note: 'The Arabic legend and number order are provisional readings. Both parts use synthetic figures and carry no country assignment.',
    sheet: {
      width: 340, height: 151, bg: paper, border: older ? 3 : 0,
      draw({ parts: p }) {
        const left = asciiDigits(p.serial), right = asciiDigits(p.other);
        const mirrored = ar(right) + '-' + ar(left);
        return older ? <>
          <Legend word="هيئة سياسية" box={[92, 8, 155, 42]}/>
          <PlateRun value={left + '-' + right + ' CD'} box={[11, 53, 170, 48]}/>
          <PlateRun face="arabic" value={mirrored} box={[186, 52, 141, 50]}/>
          {label('BAGHDAD', [13, 109, 163, 28])}<Legend word="بغداد" box={[185, 104, 137, 39]}/>
        </> : <>
          <Legend word="هيئة سياسية" box={[65, 3, 135, 39]}/>
          <Legend word="بغداد" box={[14, 42, 107, 42]}/>
          {label('C.D', [126, 43, 80, 37])}
          <PlateRun face="arabic" value={mirrored} box={[211, 13, 119, 73]} />
          <PlateRun value="BAGHDAD" role="city" box={[6, 97, 166, 40]}/>
          <PlateRun value={left + '-' + right} box={[178, 90, 155, 57]}/>
        </>;
      },
    },
  });
}

function stackedMission(un: boolean) {
  const code = un ? '6' : '16';
  return example({
    id: un ? 'un-djibouti' : 'cd-egypt', name: un ? 'UN · Djibouti' : 'Diplomatic · Egypt',
    year: un ? 2002 : [2000, 2009], length: un ? 3 : 2, panel: un ? 'UN' : 'OT-CD',
    locator: un ? 'United Nations, lower centre' : 'Diplomatic, lower centre',
    note: `Only the pictured code ${code} is represented. The country attribution follows the collector. The central insignia is omitted.`,
    pattern: (un ? '999' : '99') + ' / ' + code, text: s => `${un ? 'IRAQ-U.N' : 'IRAQ C.D'} ${s}/${code}`,
    sheet: {
      width: 364, height: 154, bg: '#f3f2ee', border: 2, radius: 3,
      draw: ({ parts: p, ink }) => <>
        <rect x="4" y="4" width="113" height="146" fill={un ? '#76c4e6' : '#ce2632'}/>
        {western(p.serial, [16, 13, 90, 39])}
        <path d="M18 61H100" stroke={ink} strokeWidth="2"/>
        {western(code, [18, 68, 85, 38])}
        <PlateRun role="country" face="sans" value={un ? 'IRAQ-U.N' : 'IRAQ C.D'} box={[11, 114, 99, 27]} />
        {numeral(code, [125, 13, 70, 65])}
        {numeral(p.serial, [221, 13, 129, 65])}
        {!un && <path d="M203 52H216" stroke={ink} strokeWidth="4"/>}
        {un && <PlateRun face="sans" role="class" value="C.D" box={[172, 83, 66, 27]} fill={red}/>}
        <Legend word="العراق" box={[128, 110, 83, 33]}/>
        {un ? <Legend word="الأمم المتحدة" box={[220, 110, 131, 33]}/>
          : <PlateRun value="هـ د" role="class" face="arabic" box={[281, 114, 68, 28]}/>}
      </>,
    },
  });
}

export const IQ_ARCHIVE_FORMATS = [
  early(false), early(true),
  example({
    id: 'baghdad-405', name: 'Baghdad · bilingual 405 example', panel: 'OT', locator: 'Miscellaneous, lower right',
    length: 3, text: s => `BAGHDAD ${s} · بغداد ${ar(s)}`, bilingual: true, uncertain: true,
    note: 'The catalogue questions both its age (possibly the 1940s or 1950s) and private classification. It stays undated in the editor.',
    sheet: {
      width: 384, height: 105, bg: paper, border: 5,
      draw: ({ parts: p }) => <>
        {label('BAGHDAD', [11, 12, 162, 28])}
        {western(p.serial, [26, 45, 140, 47])}
        <Legend word="بغداد" box={[179, 12, 88, 48]}/>
        {numeral(p.serial, [269, 32, 101, 61])}
      </>,
    },
  }),
  example({
    id: 'baghdad-1961', name: 'Baghdad · diagonal divisions', panel: 'GI', locator: 'Passenger, upper right',
    year: 1961, length: 3, text: s => `بغداد · غ · ${ar(s)}`, uncertain: true,
    note: 'A single letter appears in a narrow sloping panel. The reading غ remains provisional.',
    sheet: {
      width: 360, height: 126, ink: paper, bg: '#1b1c20', radius: 3,
      draw: ({ parts: p, ink }) => <>
        <Legend word="بغداد" box={[12, 24, 110, 73]} />
        <path d="M161 4L123 122M223 4L185 122" stroke={ink} strokeWidth="5"/>
        <PlateRun value="غ" role="series" face="arabic" box={[153, 37, 39, 58]}/>
        {numeral(p.serial, [233, 22, 110, 79])}
      </>,
    },
  }),
  baghdadBilingual(1973), baghdadBilingual(1980),
  side('basra-goods', 'البصرة', 'Basra · commercial', '#ec991a', 4),
  side('baghdad-goods', 'بغداد', 'Baghdad · commercial', '#f6cb44', 5, 4),
  side('baghdad-taxi', 'بغداد', 'Baghdad · taxi and bus', red, 6, 5),
  ...agencies.map(agency),
  diplomatic(true), diplomatic(false),
  example({
    id: 'cd-divided', name: 'Diplomatic · divided cells', panel: 'OT-CD', locator: 'Diplomatic, bottom left',
    year: [1980, 1989], length: 2, second: 1, pattern: 'CD 99/9', text: s => 'CD ' + s,
    note: 'One two-figure group and one single figure, with reversed group order at lower right. Neither number is a verified mission lookup.',
    sheet: {
      width: 320, height: 151, border: 4, radius: 5,
      draw: ({ parts: p, ink }) => <>
        <path d="M4 75H316M112 4V75M164 75V147" fill="none" stroke={ink} strokeWidth="3"/>
        <PlateRun role="class" value="C.D" face="regular" box={[13, 14, 86, 52]}/>
        <Legend word="هيئة سياسية" box={[121, 10, 182, 54]}/>
        {western(asciiDigits(p.serial) + '/' + asciiDigits(p.other), [13, 83, 137, 55])}
        {numeral(p.other, [176, 83, 32, 55])}
        <path d="M214 138L236 82" stroke={ink} strokeWidth="5"/>
        {numeral(p.serial, [240, 83, 68, 55])}
      </>,
    },
  }),
  stackedMission(false), stackedMission(true),
  example({
    id: 'customs', name: 'Temporary · customs', panel: 'OT-TT', locator: 'Temporary, top left',
    year: [1960, 1969], length: 4, text: s => `إدخال كمركي مؤقت · ${s} / ${ar(s)}`, bilingual: true, uncertain: true,
    note: 'The Arabic customs legend is a normalized reading. The small western digits are darker than the larger Arabic-Indic figures.',
    sheet: {
      width: 300, height: 177, bg: '#226592', ink: paper, border: 0, radius: 1,
      draw: ({ parts: p }) => <>
        <Legend word="إدخال كمركي مؤقت" box={[16, 11, 268, 64]}/>
        <PlateRun value={asciiDigits(p.serial)} face="sans" role="western-serial" fill={black} tracking={25} box={[87, 78, 126, 26]}/>
        {numeral(p.serial, [74, 108, 152, 59])}
      </>,
    },
  }),
  example({
    id: 'baghdad-temporary', name: 'Baghdad · temporary', panel: 'OT-TT', locator: 'Temporary, top centre',
    year: 1982, length: 5, text: s => `${s} BAGHDAD / ${ar(s)} بغداد`, bilingual: true,
    note: 'The source limits this orange parallel arrangement to Baghdad.',
    sheet: {
      width: 320, height: 185, bg: '#ed621b',
      draw: ({ parts: p }) => <>
        <PlateRun face="narrow" value={asciiDigits(p.serial)} box={[13, 26, 119, 50]}/>
        <PlateRun face="narrow" value="BAGHDAD" box={[141, 26, 166, 50]} role="city"/>
        {numeral(p.serial, [15, 95, 124, 64])}
        <Legend word="بغداد" box={[154, 95, 148, 65]}/>
      </>,
    },
  }),
  example({
    id: 'export', name: 'Export · IRQ 90', panel: 'OT-TT', locator: 'Temporary, top right',
    year: 1990, length: 3, pattern: 'IRQ 90 / 999', text: s => `IRQ 90 · تصدير · ${s}`,
    note: 'The upper-left country lettering is partly abraded. The year-style 90 remains fixed to the example.',
    sheet: {
      width: 320, height: 175, bg: paper, ink: '#245e50', border: 0, radius: 2,
      draw: ({ parts: p }) => <>
        <PlateRun value="IRQ" role="country" box={[12, 17, 68, 34]}/>
        <PlateRun value="90" role="year" box={[259, 17, 46, 34]}/>
        <Legend word="تصدير" box={[59, 56, 202, 63]}/>
        <PlateRun value={asciiDigits(p.serial)} box={[112, 130, 96, 34]}/>
      </>,
    },
  }),
  example({
    id: 'anbar-import', name: 'Anbar · import awaiting registration', panel: 'OT-TT', locator: 'Temporary, bottom left',
    year: 2003, length: 5, text: s => `مؤقت · الأنبار ${ar(s)}`, uncertain: true,
    note: 'The first word in the upper-left legend is difficult to read. This study uses the temporary reading only.',
    sheet: {
      width: 355, height: 160, bg: black, ink: paper, radius: 15,
      draw: ({ parts: p }) => <>
        <Legend word="مؤقت" box={[13, 15, 112, 59]}/>
        <Legend word="الأنبار" box={[13, 85, 112, 59]}/>
        {numeral(p.serial, [144, 34, 194, 89])}
      </>,
    },
  }),
  example({
    id: 'unscom', name: 'UN Special Commission', panel: 'UN', locator: 'United Nations, upper right',
    year: [1991, 2002], length: 2, pattern: 'UNSCOM-99', text: s => 'UNSCOM-' + s,
    note: 'The date span is a catalogue association with the mission, separate from the year the pictured object was made.',
    sheet: { width: 420, height: 92, border: 3,
      draw: ({ parts: p }) => <PlateRun face="regular" role="serial" value={'UNSCOM-' + asciiDigits(p.serial)} box={[16, 16, 388, 60]}/>,
    },
  }),
  example({
    id: 'nineveh', name: 'Nineveh · out-of-state', panel: 'OT', locator: 'Miscellaneous, upper centre', uncertain: true,
    year: [1990, 1999], length: 4, pattern: '9999 TC / NINEVEH', text: s => `${s} TC · NINEVEH`,
    note: 'The source shows 1993 TC. It is unclear whether 1993 denotes a serial or year. The example uses plain outline letters in place of a broken stencil.',
    sheet: { width: 313, height: 169, bg: '#e17d6e', border: 0,
      draw: ({ parts: p }) => <>
        <PlateRun value={asciiDigits(p.serial)} box={[15, 9, 161, 65]} tracking={11}/>
        <PlateRun value="TC" role="legend" box={[212, 9, 86, 65]}/>
        <PlateRun value="NINEVEH" role="city" face="standard" tracking={12} box={[12, 87, 289, 71]}/>
      </>,
    },
  }),
  example({
    id: 'erbil-border', name: 'Erbil · border traffic front', panel: 'OT', locator: 'Miscellaneous, upper right',
    length: 6, pattern: '999999 / IRAQ - ERBIL', text: s => `${s} · IRAQ - ERBIL`,
    note: 'The photograph shows a separate lower IRAQ - ERBIL line. No link to the later EBL suffix system has been established.',
    sheet: { width: 330, height: 167, border: 0, radius: 2, bg: paper,
      draw: ({ parts: p }) => <>
        <PlateRun value={asciiDigits(p.serial)} face="standard" box={[18, 14, 294, 80]}/>
        {label('IRAQ - ERBIL', [27, 111, 276, 41])}
      </>,
    },
  }),
];
