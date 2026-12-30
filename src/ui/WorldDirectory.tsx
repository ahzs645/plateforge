import { useEffect, useMemo, useRef, useState } from 'react';
import { createRng } from '../core/random';
import type { Region } from '../core/types';
import {
  areas, editorFormats, exportRow, isArea, m49Source, normalizeSearch, projects, providers, reviewLabels,
  scopes, searchRegionalCodes, searchWorld, signReferences, validatedReviews, worldCsv, worldRows,
  type AreaKey, type Links, type Project, type Reviews, type ReviewState, type Signs, type WorldRow,
} from '../library/world';
import { worldRoute } from '../library/world/key';
import { AllocationLookup, type OpenPlate } from './AllocationLookup';
import { download } from './exporting';
import { PlateView } from './PlateView';
import { samplePlate } from './samples';
import './world-directory.css';

const REVIEW_KEY = 'plateforge-area-review.v1';
const reviewsFromStorage = () => {
  try { return validatedReviews(JSON.parse(localStorage.getItem(REVIEW_KEY) ?? '{}')); }
  catch { return {}; }
};
const areaFromHash = () => {
  const key = location.hash.split('/')[3]?.toUpperCase();
  return key === 'PROJECTS' || isArea(key) ? key : undefined;
};
const labels = Object.entries(reviewLabels);
const opening = { target: '_blank', rel: 'noreferrer' };
function SourceLinks({ links }: { links: Links }) {
  return <div className="world-links">
    {(Object.keys(providers) as (keyof Links)[]).map(id => links[id] &&
      <a key={id} href={links[id]} {...opening}>{providers[id]} ↗</a>)}
  </div>;
}
function Repository({ project }: { project: Project }) {
  return <article className="world-repo">
    <div><span className="reference-badge">{project.category}</span>
      <span>{project.license ? 'Root licence · ' + project.license : 'Root licence unconfirmed'}</span>
    </div>
    <a href={'https://github.com/' + project.repo} {...opening}>{project.repo} ↗</a>
    <p>{project.note}</p>
    {project.related && <p>Related to <a href={'https://github.com/' + project.related} {...opening}>{project.related}</a></p>}
  </article>;
}
function Projects() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const filtered = projects.filter(p => (!category || p.category === category) && normalizeSearch([
    p.repo, p.note, p.license, ...p.scope.flatMap(key => isArea(key) ? [key, areas[key].name, ...areas[key].aliases] : ['Worldwide']),
  ].join(' ')).includes(normalizeSearch(query)));
  return <section className="world-block">
    <h2>Repositories</h2>
    <p>Discovery leads from public READMEs. A root licence can cover the code while excluding artwork, fonts, photos or datasets. A project’s stated scope still needs independent verification.</p>
    <div className="world-controls">
      <label>Search projects<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Iran, Python, MIT…" /></label>
      <label>Purpose<select value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All purposes</option>
        {[...new Set(projects.map(p => p.category))].sort().map(c => <option key={c}>{c}</option>)}
      </select></label>
      <button className="btn" disabled={!filtered.length} onClick={() => saveJson(filtered, 'projects')}>Save JSON</button>
    </div>
    <p role="status">{filtered.length} of {projects.length} projects</p>
    <div className="world-repos">{filtered.map(p => <Repository key={p.repo} project={p} />)}</div>
  </section>;
}
function saveJson(value: unknown, file: string) {
  download(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), 'plateforge-' + file + '.json');
}

function PlateExample({ row, onOpen }: { row: WorldRow; onOpen: OpenPlate }) {
  const [id, setId] = useState('');
  const [formatId, setFormatId] = useState('');
  const region = row.editors.find(r => r.id === id) ?? row.editors[0];
  const formats = editorFormats(region);
  const format = formats.find(f => f.id === formatId) ?? formats[0];
  const plate = samplePlate(region, format);
  return <section className="world-example">
    <PlateView className="world-sample" plate={plate} />
    <div className="world-controls">
      {row.editors.length > 1 && <label>Region<select value={region.id} onChange={e => { setId(e.target.value); setFormatId(''); }}>
        {row.editors.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
      </select></label>}
      {formats.length > 1 ? <label>Design<select value={format.id} onChange={e => setFormatId(e.target.value)}>
        {formats.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
      </select></label> : <h3>{format.label}</h3>}
    </div>
    <p>Generated example · {format.pattern ?? plate.text}{format.status && ' · ' + format.status}</p>
    <div className="world-actions">
      <button className="btn" onClick={() => onOpen(region.id, format.id, plate.parts)}>Edit this example</button>
      <a href={'#/gallery/' + region.id}>Gallery &amp; history →</a>
    </div>
    {format.description && <details className="world-fold"><summary>Design notes and references</summary>
      <p>{format.description}</p><ul className="world-sources">
        {format.references?.map((s, i) => <li key={i}><a href={s.url} {...opening}>{s.title} ↗</a></li>)}
      </ul>
    </details>}
  </section>;
}

const signIds = Object.keys(signReferences) as (keyof Signs)[];
function SignsTable({ row }: { row: WorldRow }) {
  return <section className="world-block">
    <h3>International vehicle signs</h3>
    <dl className="world-signs">
      {signIds.map(id => <div key={id}>
        <dt><a href={id === 'wlp' ? row.links.wlp : signReferences[id].url} {...opening}>{signReferences[id].label} ↗</a></dt>
        <dd>{row.signs[id] ?? '—'}</dd>
      </div>)}
    </dl>
    {row.localSign && <p>Plate Atlas also lists {row.localSign[0]} separately as <b>{row.localSign[1]}</b>.</p>}
    <p>Geneva and Vienna refer to UN treaty notifications. The other two are reference catalogues. Entries may be historical or disputed. A dash means no direct match in that source.</p>
  </section>;
}
function RegionalLookup({ row }: { row: WorldRow }) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(30);
  const codes = searchRegionalCodes(row, query);
  return <details className="world-fold">
    <summary>Regional codes from Global Plate Collector ({row.regionalCodes.length})</summary>
    <p>These external references can include older or overlapping codes. The editor uses its own rules.</p>
    <label>Find a code or place in {row.name}
      <input type="search" value={query} dir="auto" onChange={e => { setQuery(e.target.value); setLimit(30); }} />
    </label>
    <p role="status">{codes.length} {codes.length === 1 ? 'match' : 'matches'}</p>
    {codes.length > 0 && <div className="world-codes" key={query}>
      {codes.slice(0, limit).map(c => <a className="world-code world-external" href={c.url} key={c.url} {...opening}>
        <b dir="auto">{c.code}</b><bdi>{c.name}</bdi><span>↗</span>
      </a>)}
    </div>}
    {codes.length > limit && <button className="btn" onClick={() => setLimit(n => n + 30)}>Show more codes</button>}
  </details>;
}
function AreaDetail({ row, status, onReview, onOpen }: {
  row: WorldRow; status: ReviewState; onReview(value: ReviewState): void; onOpen: OpenPlate;
}) {
  // Code lookups supply individual fields. Photographs and directory examples already have their own parts.
  const openAllocation: OpenPlate = (regionId, formatId, fields) => {
    const format = row.editors.find(r => r.id === regionId)?.formats.find(f => f.id === formatId);
    if (format) onOpen(regionId, formatId, { ...format.generate(createRng()), ...fields });
  };
  return <article className="world-detail">
    <header className="world-title">
      <div><p>{row.subregion} · {scopes[row.scope]}</p>
        <h2><span aria-hidden="true">{row.flag}</span> {row.name}</h2>
        <p>{row.key === 'XK' ? 'Project keys' : 'ISO'} {row.key} / {row.alpha3}{row.m49 && ' · M49 ' + row.m49}</p>
      </div>
      <label>My review<select value={status} onChange={e => onReview(e.target.value as ReviewState)}>
        {labels.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select></label>
    </header>
    {row.coverageNote && <div className="reference-notice"><strong>{row.count ? 'Limited scope' : 'Source record only'}</strong><p>{row.coverageNote}</p></div>}
    {row.count > 0
      ? <><p>{row.count} editable {row.count === 1 ? 'preset' : 'presets'} · {row.studies} reproduction · {row.uncertain} uncertain{row.other > 0 && ' · ' + row.other + ' other special status'}</p>
        <PlateExample row={row} onOpen={onOpen} /></>
      : !row.coverageNote && <div className="reference-notice"><strong>Source record only</strong><p>No dedicated editable design in this catalogue. Check the issuing system and dated evidence before drawing a layout.</p></div>}
    {(row.key === 'IQ' || row.key === 'IR') && <AllocationLookup area={row.key} onOpen={openAllocation} />}
    <SignsTable row={row} />
    {row.regionalCodes.length > 0 && <RegionalLookup row={row} />}
    <section className="world-block">
      <h3>Sources for {row.name}</h3>
      <SourceLinks links={row.links} />
      <p>External sources open only on request. Linked panels can contain several examples or repeat earlier photos. Some archives require membership.</p>
      {row.local.length > 0 && <details className="world-fold"><summary>Regional and historical entries ({row.local.length})</summary>
        {row.local.map(({name, ...links}, i) => <div key={i} className="world-local"><b>{name}</b><SourceLinks links={links} /></div>)}
      </details>}
      {row.panels.length > 0 && <details className="world-fold"><summary>World License Plates panels ({row.panels.length})</summary>
        <ul className="world-sources">{row.panels.map((p, i) => <li key={i}><a href={p.url} {...opening}>{p.label} ↗</a></li>)}</ul>
      </details>}
      {row.gaps.length > 0 && <details className="world-fold"><summary>Open timeline questions ({row.gaps.length})</summary>
        {row.gaps.map((g, i) => <div className="world-local" key={i}><b>{g.label}</b><p>{g.note}</p>
          <div className="world-links">{g.sources.map((s, j) => <a key={j} href={s.url} {...opening}>{s.title} ↗</a>)}</div></div>)}
      </details>}
      {row.projects.length > 0 && <details className="world-fold"><summary>Related repositories ({row.projects.length})</summary>
        <div className="world-repos">{row.projects.map(p => <Repository key={p.repo} project={p} />)}</div>
      </details>}
      <a href={worldRoute('projects')}>Browse all {projects.length} repositories and licence notes →</a>
    </section>
  </article>;
}

function matchesFilter(r: WorldRow, filter: string, reviews: Reviews) {
  if (filter === 'editable') return r.count > 0;
  if (filter === 'sources') return !r.count;
  if (filter === 'members') return r.scope === 'member' || r.scope === 'observer';
  if (filter === 'areas') return r.scope === 'area' || r.scope === 'additional';
  if (filter === 'repos') return r.projects.length > 0;
  if (filter === 'codes') return r.regionalCodes.length > 0;
  if (filter === 'signs') return new Set(Object.values(r.signs)).size > 1;
  if (filter === 'gaps') return r.gaps.length > 0 || r.uncertain > 0;
  return !filter || (reviews[r.key] ?? 'open') === filter;
}
const filters = [
  ['members', 'UN members and observers'], ['areas', 'Other areas and entries'],
  ['editable', 'Has editable designs'], ['sources', 'Sources only'], ['repos', 'Has related projects'],
  ['codes', 'Has regional code links'], ['signs', 'Sign entries differ'], ['gaps', 'Gaps or uncertain presets'], ...labels,
];
export function WorldDirectory({ regions, onOpenFormat }: { regions: Region[]; onOpenFormat: OpenPlate }) {
  const rows = useMemo(() => worldRows(regions), [regions]);
  const [target, setTarget] = useState(areaFromHash);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [filter, setFilter] = useState('');
  const [reviews, setReviews] = useState(reviewsFromStorage);
  const [offline, setOffline] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const split = useRef<HTMLDivElement>(null);
  const visible = useMemo(() => searchWorld(rows.filter(r => (!group || r.group === group) && matchesFilter(r, filter, reviews)), query),
    [rows, group, filter, query, reviews]);
  const current = visible.find(r => r.key === target) ?? (!query && !filter && !group && !target ? visible.find(r => r.key === 'IQ') : undefined) ?? visible[0];
  const reset = () => { setQuery(''); setGroup(''); setFilter(''); };
  useEffect(() => {
    if (target && target !== 'PROJECTS' && matchMedia('(max-width: 820px)').matches) {
      split.current?.scrollIntoView({ block: 'start' });
    }
  }, [target]);
  useEffect(() => {
    const change = () => {
      const next = areaFromHash();
      if (next && next !== 'PROJECTS' && !visible.some(r => r.key === next)) reset();
      setTarget(next);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, [visible]);
  useEffect(() => {
    const container = list.current;
    const selected = container?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!container || !selected) return;
    const dy = selected.getBoundingClientRect().top - container.getBoundingClientRect().top;
    if (dy < 0 || dy + selected.offsetHeight > container.clientHeight) container.scrollTop += dy - 10;
  }, [current, visible, target]);
  function clearTarget() {
    setTarget(undefined);
    history.replaceState(null, '', worldRoute());
  }
  function review(key: AreaKey, value: ReviewState) {
    const next = validatedReviews({ ...reviews, [key]: value });
    setReviews(next);
    try { localStorage.setItem(REVIEW_KEY, JSON.stringify(next)); setOffline(false); }
    catch { setOffline(true); }
  }
  const projectsOpen = target === 'PROJECTS';
  return <section className="world" aria-label="International plate directory">
    <div className="world-actions">
      <a className="btn" href={worldRoute()} aria-current={projectsOpen ? undefined : 'page'} onClick={reset}>Countries and areas</a>
      <a className="btn" href={worldRoute('IQ')} onClick={reset}>🇮🇶 Iraq</a>
      <a className="btn" href={worldRoute('IR')} onClick={reset}>🇮🇷 Iran</a>
      <a className="btn" href={worldRoute('projects')} aria-current={projectsOpen ? 'page' : undefined}>Repositories ({projects.length})</a>
    </div>
    {projectsOpen ? <Projects /> : <>
      <div className="world-controls">
        <label>Search the world
          <input type="search" value={query} dir="auto" placeholder="Name, ISO, M49 or vehicle sign…"
            onChange={e => { clearTarget(); setQuery(e.target.value); }} />
        </label>
        <label>Continent<select value={group} onChange={e => { clearTarget(); setGroup(e.target.value); }}>
          <option value="">All continents</option>
          {[...new Set(rows.map(r => r.group))].sort().map(g => <option key={g}>{g}</option>)}
        </select></label>
        <label>Show<select value={filter} onChange={e => { clearTarget(); setFilter(e.target.value); }}>
          <option value="">All entries</option>{filters.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <button className="btn" onClick={() => { clearTarget(); reset(); }}>Reset filters</button>
      </div>
      <div className="world-actions">
        <p role="status">{visible.length} of {rows.length} entries · {visible.filter(r => r.count).length} with editors · {visible.filter(r => reviews[r.key] === 'done').length} reviewed</p>
        <button className="btn" disabled={!visible.length} onClick={() => download(new Blob([worldCsv(visible, reviews)], {type:'text/csv;charset=utf-8'}), 'plateforge-world.csv')}>Save CSV</button>
        <button className="btn" disabled={!visible.length} onClick={() => saveJson(visible.map(r => exportRow(r, reviews)), 'world')}>Save JSON</button>
      </div>
      <details className="world-fold"><summary>What counts as coverage?</summary>
        <p>The directory starts with 248 countries and areas in the <a href={m49Source} {...opening}>UN M49 overview ↗</a>. Taiwan and Kosovo have separate entries for plate research. XK and XKX are project keys. A directory entry does not imply a separate registration authority.</p>
        <p>Each preset is an editable design, including historical reconstructions and uncertain examples. Totals exclude stand-in images and the old Iran free-zone shortcut. A source link by itself adds no editable designs.</p>
        <p>Your review labels stay in this browser. Both downloads include the current filter and review labels. JSON adds source panels, regional links and open questions. Preserve M49 as text when importing CSV.</p>
      </details>
      {offline && <p role="alert">This browser could not save the review. Download the current list before closing.</p>}
      {current ? <div className="world-split" ref={split}>
        <label className="world-compact">Country or area ({visible.length})
          <select value={current.key} onChange={e => { location.hash = worldRoute(e.target.value); }}>
            {visible.map(r => <option value={r.key} key={r.key}>{r.flag} {r.name} · {r.key}</option>)}
          </select>
        </label>
        <div className="world-list" ref={list} role="navigation" aria-label="Countries and areas">
          {visible.map(row => <a key={row.key} href={worldRoute(row.key)} aria-current={row.key === current.key ? 'true' : undefined}>
            <span aria-hidden="true">{row.flag}</span>
            <span>{row.name}<small>{row.key} · {row.count ? row.count + (row.count === 1 ? ' preset' : ' presets') : 'Sources only'}</small></span>
            {reviews[row.key] && <span className="reference-badge">{reviewLabels[reviews[row.key]!]}</span>}
          </a>)}
        </div>
        <AreaDetail key={current.key} row={current} status={reviews[current.key] ?? 'open'} onReview={value => review(current.key, value)} onOpen={onOpenFormat} />
      </div> : <p>No matches. Try another name, script or filter.</p>}
    </>}
  </section>;
}
