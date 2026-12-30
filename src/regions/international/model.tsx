/** Narrow, source-bound examples. A serial shape is never an allocation rule for a whole country. */
import type { ReactNode } from 'react';
import type { Parts, PlateFormat, Region } from '../../core/types';
import { Legend, PlateRun, type Box, type StudyFace, type StudySheet, type StudyWord } from '../../templates/study';
import { asciiDigits } from '../asia/plate-script';
import { choices, digits, letters, studyFormat, type StudyField } from '../study';
import type { AreaKey, Area } from '../../library/world';
import directory from '../../library/world/directory.json';
import views from './views.json';

export type ViewId = keyof typeof views;
type Image = { image: string; kind: string; source?: string; credit?: string };
type Rule = {
  id?: string;
  label: string;
  note: string;
  fields: StudyField[];
  pattern: string;
  sample: Parts;
  /** Plain text follows physical serial order. The drawing can duplicate or transliterate it. */
  text(p: Parts): string;
  sheet: StudySheet;
  period?: readonly [number, number];
  uncertain?: boolean;
  references?: { title: string; url: string }[];
  validate?: PlateFormat['validate'];
};
export const white = '#fafaf7', black = '#121417', blue = '#11469c', yellow = '#f6cc27';
export const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const num = (n: number, min = n, title = 'Serial number') => digits('serial', title, n, min, true);
export const series = (n: number, alphabet = latin, title = 'Series') => letters('series', title, n, alphabet);
export function namedCodes(label: string, table: Record<string, string>) {
  return choices('area', label, Object.entries(table).map(([value, name]) => ({ value, label: value + ' · ' + name })));
}
const standardise = (p: Parts): Parts => ({
  serial: '', series: '', ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, asciiDigits(v)])),
});

export function example(view: ViewId, rule: Rule): PlateFormat {
  const area = view.split('-')[0] as AreaKey;
  const info: Area = directory[area] as Area;
  const { image, kind, source, credit }: Image = views[view];
  const { note, fields, label, text, sample, sheet, period, pattern, validate } = rule;
  const reference = source ?? info.links.guide!;
  const provider = credit ?? 'Global License Plates';
  const linked = [
    ...(rule.references ?? []),
    { title: provider + ' · context', url: reference },
    { title: provider + ' · ' + kind + ' · ' + text(sample), url: image },
    ...(info.links.wiki ? [{ title: 'Wikipedia · related registration systems', url: info.links.wiki }] : []),
    ...(info.links.wlp ? [{ title: 'World License Plates · archive', url: info.links.wlp }] : []),
  ];
  const references = linked.filter((ref, i) => linked.findIndex(r => r.url === ref.url) === i);
  return studyFormat({
    id: rule.id ?? 'passenger', label, fields, pattern, period, references, validate,
    status: rule.uncertain ? 'uncertain' : 'reproduction',
    text: parts => text(standardise(parts)),
    layoutReference: {
      id: view, image, kind: kind === 'photograph' || kind === 'illustration' ? kind : 'reference',
      serial: text(sample), parts: sample,
    },
    sheet: { ...sheet, draw: surface => sheet.draw({ ...surface, parts: standardise(surface.parts) }) },
    description: note + ' This study checks the example’s structure only. Lettering, spacing, colours and any symbols are approximate. Serial assignments and security features are outside its scope.',
  });
}

export function region(key: AreaKey, ...formats: PlateFormat[]): Region {
  const { name, group } = directory[key];
  const flag = String.fromCodePoint(...[...key].map(c => c.charCodeAt(0) + 0x1f1e6 - 65));
  return { id: key.toLowerCase(), flag, name, code: key, group, template: 'study', design: {}, formats };
}

export function run(value: string, box: Box, face: StudyFace = 'narrow', tracking = 4, fill?: string) {
  return <PlateRun value={value ?? ''} box={box} face={face} tracking={tracking} fill={fill} />;
}
export function label(value: string, box: Box, fill?: string, face: StudyFace = 'sans', tracking = 3) {
  return <PlateRun role="legend" value={value} box={box} face={face} tracking={tracking} fill={fill} />;
}
export function word(value: StudyWord, box: Box, fill?: string) {
  return <Legend word={value} box={box} fill={fill} />;
}
export function panel([x, y, width, height]: Box, fill: string, radius = 0) {
  return <rect x={x} y={y} width={width} height={height} fill={fill} rx={radius} />;
}
export function divider(d: string, weight = 2, ink = 'currentColor') {
  return <path d={d} fill="none" stroke={ink} strokeWidth={weight} />;
}
export function dot(cx: number, cy: number, r: number, fill?: string) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} />;
}
/** Schematic shields show placement and colour. Fine heraldry is left out. */
export function shield([x, y, w, h]: Box, field: string, detail?: ReactNode, stroke = 'none') {
  return <g data-role="simplified-emblem" transform={`translate(${x} ${y}) scale(${w / 30} ${h / 36})`}>
    <path d="M1 2Q15 -1 29 2V18Q29 30 15 35Q1 30 1 18Z" fill={field} stroke={stroke} />
    {detail}
  </g>;
}
export function vertical(value: string, [x, y, w, h]: Box, fill = white, face: StudyFace = 'sans') {
  const step = h / value.length;
  return [...value].map((c, index) => <PlateRun key={index} role="legend" value={c}
    box={[x, y + index * step, w, step * .8]} fill={fill} face={face} />);
}
export function stripes([x, y, w, h]: Box, shades: string[], upright = false) {
  return <g data-role="flag">{shades.map((c, i) => <rect key={i} fill={c}
    x={x + (upright ? i * w / shades.length : 0)} y={y + (upright ? 0 : i * h / shades.length)}
    width={upright ? w / shades.length : w} height={upright ? h : h / shades.length} />)}</g>;
}
export function star(x: number, y: number, r: number, fill: string, points = 5) {
  const coords = Array.from({ length: points * 2 }, (_, i) => {
    const a = Math.PI * i / points;
    const rad = i % 2 ? r * .4 : r;
    return [x + Math.sin(a) * rad, y - Math.cos(a) * rad].map(v => v.toFixed(2)).join(',');
  });
  return <polygon points={coords.join(' ')} fill={fill} />;
}
export function band(code: string, width: number, height: number, colour = blue, symbol?: ReactNode) {
  return <g data-role="identifier">
    {panel([2, 2, width, height - 4], colour, 3)}
    {symbol}
    {label(code, [5, height * (symbol ? .57 : .34), width - 6, height * .28], white)}
  </g>;
}
export function euroBand(code: string, width = 45, height = 110) {
  const cx = width / 2 + 2, cy = height * .26, radius = width * .31;
  return band(code, width, height, '#113c96', <g>{Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6;
    return <g key={i}>{star(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, width * .063, '#ffdf24')}</g>;
  })}</g>);
}
