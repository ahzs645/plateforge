import type { Region } from '../../core/types';
import { asciiDigits, normalizeLetter } from '../../regions/asia/plate-script';
import directory from './directory.json';
import panelIndex from './panels.json';
import regionalIndex from './regional.json';
import codeIndex from './code-links.json';
import projects from './repositories.json';
import { areaKey } from './key';

export type AreaKey = keyof typeof directory;
export const providers = {
  wlp: 'World License Plates', guide: 'Global License Plates', olav: 'Olav’s Plates',
  mdm: 'Matrículas del Mundo', mania: 'License Plate Mania',
  collector: 'Global Plate Collector', euro: 'Europlate · member index', wiki: 'Wikipedia',
};
export const signReferences = {
  geneva: { label: 'Geneva 1949', url: 'https://treaties.un.org/Pages/ViewDetailsV.aspx?src=TREATY&mtdsg_no=XI-B-1&chapter=11&Temp=mtdsg5&clang=_en' },
  vienna: { label: 'Vienna 1968', url: 'https://treaties.un.org/Pages/ViewDetailsIII.aspx?src=TREATY&mtdsg_no=XI-B-19&chapter=11&Temp=mtdsg3&clang=_en' },
  wlp: { label: 'World License Plates', url: 'http://www.worldlicenseplates.com/hp.html' },
  atlas: { label: 'Plate Atlas', url: 'https://github.com/timii/plate-atlas/blob/0e2d4d277c03de2343d39a2a1ca750d4c04081ec/src/data/current-license-plates.json' },
};
export const scopes = {
  member: 'UN member', observer: 'UN observer state', area: 'Other M49 area', additional: 'Additional entry',
};
export const m49Source = 'https://unstats.un.org/unsd/methodology/m49/overview/';
export type Links = Partial<Record<keyof typeof providers, string>>;
export type Signs = Partial<Record<keyof typeof signReferences, string>>;
export type LocalLinks = Links & { name: string };
export type Project = typeof projects[number];
export { projects };

export interface Area {
  name: string;
  alpha3: string;
  m49: string | null;
  scope: keyof typeof scopes;
  group: string;
  subregion: string;
  aliases: string[];
  links: Links;
  signs: Signs;
}
// All 211 sign rows retain their source level. Keep regional signs separate.
const localSigns: Partial<Record<AreaKey, [string, string]>> = {
  IQ: ['Kurdistan', 'IRQ KR'], GG: ['Alderney', 'GBA'], TZ: ['Zanzibar', 'EAZ'],
};
export const areas = directory as Record<AreaKey, Area>;
/** A source-only entry may still have traffic or vehicles. Do not imply nonexistence. */
const coverageNotes: Partial<Record<AreaKey, string>> = {
  BV: 'The shared archive entry yielded no plate attributable to Bouvet Island.',
  GS: 'The shared archive entry did not establish a registration series for South Georgia and the South Sandwich Islands.',
  HM: 'The shared archive entry yielded no registration example specific to Heard Island and McDonald Islands.',
  PN: 'The examples in the archive are described as homemade. An issuing authority and a consistent layout remain unverified.',
  TK: 'The vehicle photographs examined did not show a readable registration plate. A local series remains unverified.',
  AQ: 'This example belongs to an Australian expedition. It represents no continent-wide registration system.',
  IO: 'Both examples belong to operating fleets on Diego Garcia. The studies cover those fleets only.',
  TF: 'The studies cover individual operations in the French Southern Territories. A common registration series remains unverified.',
  UM: 'The Midway example represents a contractor fleet. A common series for the US outlying islands remains unverified.',
};
export const areaKeys = (Object.keys(areas) as AreaKey[]).sort((a, b) => areas[a].name.localeCompare(areas[b].name, 'en'));
const regional: Partial<Record<AreaKey, LocalLinks[]>> = regionalIndex;
const codeLinks: Partial<Record<AreaKey, string[][]>> = codeIndex;
const panels: Record<AreaKey, string[][]> = panelIndex;
export const panelRoot = 'http://www.worldlicenseplates.com/jpglps/';
export const isArea = (key: string): key is AreaKey => Object.hasOwn(areas, key);
export function normalizeSearch(input: string) {
  return asciiDigits(normalizeLetter(input)).toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/['’.-]/g, '').replace(/\s+/g, ' ').trim();
}
export function flagOf(key: AreaKey) {
  return String.fromCodePoint(...[...key].map(c => c.charCodeAt(0) + 0x1f1e6 - 65));
}
export function editorFormats(region: Region) {
  return region.formats.filter(f => f.status !== 'stand-in' && !(region.id === 'iran' && f.id === 'free-zone-study'));
}
export function reviewOf(key: AreaKey, editors: Region[]) {
  const formats = editors.flatMap(editorFormats);
  const local = regional[key] ?? [];
  const area = areas[key], signs = Object.values(area.signs);
  const assigned = projects.filter(p => p.scope.includes(key));
  const exact = [key, area.alpha3, area.name, area.m49 || '', ...area.aliases, ...signs, ...(localSigns[key] ?? [])].filter(Boolean).map(normalizeSearch);
  const aliases = [...exact, ...local.map(item => item.name), ...editors.map(r => r.name)].map(normalizeSearch);
  return {
    ...area, key, flag: flagOf(key), editors, local, localSign: localSigns[key], projects: assigned,
    regionalCodes: (codeLinks[key] ?? []).map(([code, name, slug]) => ({ code, name, url: area.links.collector + '/' + slug })),
    panels: panels[key].map(([label, anchor, path]) => ({ label, anchor, url: panelRoot + path })),
    count: formats.length, coverageNote: coverageNotes[key],
    uncertain: formats.filter(f => f.status === 'uncertain').length,
    studies: formats.filter(f => f.status === 'reproduction').length,
    other: formats.filter(f => f.status && !['issued', 'reproduction', 'uncertain'].includes(f.status)).length,
    gaps: editors.flatMap(r => r.gaps ?? []),
    exact, aliases,
  };
}
export function worldRows(regions: readonly Region[]) {
  const byArea = new Map<string, Region[]>();
  for (const r of regions) {
    const key = areaKey(r.id);
    if (!key || !isArea(key) || !editorFormats(r).length) continue;
    const entries = byArea.get(key) ?? [];
    entries.push(r);
    byArea.set(key, entries);
  }
  return areaKeys.map(k => reviewOf(k, byArea.get(k) ?? []));
}
export type WorldRow = ReturnType<typeof reviewOf>;
export function searchRegionalCodes(row: WorldRow, term: string) {
  const q = normalizeSearch(term);
  if (!q) return row.regionalCodes;
  const matches = row.regionalCodes.filter(c => normalizeSearch(c.code).includes(q) || normalizeSearch(c.name).includes(q));
  return matches.sort((a, b) => Number(normalizeSearch(b.code) === q) - Number(normalizeSearch(a.code) === q));
}
/** Prefer exact identifiers, then prefixes. Preserve alphabetical order within each group. */
export function searchWorld(rows: WorldRow[], term: string) {
  const q = normalizeSearch(term);
  if (!q) return rows;
  const score = (row: WorldRow) => row.key.toLowerCase() === q ? 0 : row.exact.includes(q) ? 1
    : row.aliases.some(x => x.startsWith(q)) ? 2 : row.aliases.some(x => x.includes(q)) ? 3 : 4;
  return rows.map(row => ({ row, rank: score(row) })).filter(m => m.rank < 4)
    .sort((a, b) => a.rank - b.rank).map(m => m.row);
}
export const reviewLabels = { open: 'To review', followup: 'Revisit', done: 'Reviewed' };
export type ReviewState = keyof typeof reviewLabels;
export type Reviews = Partial<Record<AreaKey, ReviewState>>;
export function validatedReviews(input: unknown): Reviews {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  return Object.fromEntries(Object.entries(input).filter(([key, value]) => isArea(key) && (value === 'followup' || value === 'done')));
}
export function exportRow(row: WorldRow, reviews: Reviews) {
  const { key, name, scope, alpha3, m49, group, subregion, signs, localSign, editors, count, studies, uncertain, other, gaps, links, panels, local, projects } = row;
  return {
    key, name, scope: scopes[scope], alpha3, m49, group, subregion, aliases: areas[key].aliases, signs, regionalSign: localSign,
    editors: editors.map(r => ({ id: r.id, name: r.name, presets: editorFormats(r).length })),
    presets: count, reproductions: studies, uncertain, other, coverageNote: row.coverageNote, gaps, links, panels, local, regionalCodes: row.regionalCodes,
    repositories: projects.map(p => p.repo), review: reviews[key] ?? 'open',
  };
}
function csvCell(value: string | number | undefined | null) {
  const s = String(value ?? '');
  return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"';
}
export function worldCsv(rows: WorldRow[], reviews: Reviews = {}) {
  const ids = Object.keys(providers) as (keyof Links)[];
  const table = [['Key', 'Name', 'Scope', 'Alpha-3', 'M49', 'Continent', 'Subregion', 'Geneva', 'Vienna', 'WLP oval', 'Atlas sign',
    'Regional sign (Atlas)', 'Editors', 'Presets', 'Reproduction', 'Uncertain', 'Other status', 'Timeline gaps', 'Panel links', 'Regional entries',
    'Regional code links', 'Repositories', 'Review', 'Scope note', ...ids.map(k => providers[k])],
  ...rows.map(r => [
    r.key, r.name, scopes[r.scope], r.alpha3, r.m49, r.group, r.subregion, r.signs.geneva, r.signs.vienna, r.signs.wlp, r.signs.atlas,
    r.localSign?.join(' · '), r.editors.map(e => e.id).join(' | '), r.count, r.studies, r.uncertain, r.other, r.gaps.length, r.panels.length,
    r.local.length, r.regionalCodes.length, r.projects.map(p => 'https://github.com/' + p.repo).join(' | '), reviewLabels[reviews[r.key] ?? 'open'], r.coverageNote, ...ids.map(k => r.links[k]),
  ])];
  return '\ufeff' + table.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
