import { useEffect, useMemo, useRef, useState } from 'react';
import { galleryCountryIsSimple, gallerySectionsFor, type Card } from '../core/gallery';
import { buildTimeline, countryOf, formatPeriod, formatsForFamily, groupByCountry, regionFamilies, regionSubtypes, statusBadge, type CountryGroup } from '../core/timeline';
import type { PlateFormat, Region } from '../core/types';
import { ChevronDown, CloseIcon, SearchIcon } from './icons';
import { PlateView } from './PlateView';
import { samplePlate } from './samples';
import './timeline.css';

export { galleryCountryIsSimple, gallerySectionsFor } from '../core/gallery';

type Scope = 'region' | 'country' | 'continent';

interface Props {
  regions: Region[];
  region: Region;
  format: PlateFormat;
  onOpen(regionId: string, formatId: string): void;
  /** Switches the gallery to another region without leaving it. */
  onSelectRegion(regionId: string): void;
}

/** Every design for the current state/province, country or continent, with dated regions laid out as a timeline. */
export function GalleryView({ regions, region, format, onOpen, onSelectRegion }: Props) {
  const continent = useMemo(() => groupByCountry(regions).find((c) => c.continent === region.group), [regions, region.group]);
  const current = continent?.countries.find((g) => g.country === countryOf(region));
  // Countries made of states or provinces open on the one being edited; the country is a tab away.
  const subdivided = (current?.regions.length ?? 0) > 1;
  const [chosen, setScope] = useState<Scope>(subdivided ? 'region' : 'country');
  const scope: Scope = chosen === 'region' && !subdivided ? 'country' : chosen;
  const [query, setQuery] = useState('');
  const families = useMemo(() => regionFamilies(region), [region]);
  const [familyFilter, setFamilyFilter] = useState('');
  const activeFamily = scope !== 'continent' && families.some((f) => f.id === familyFilter) ? familyFilter : '';
  const subtypes = useMemo(() => regionSubtypes(region, activeFamily), [region, activeFamily]);
  const [subtypeFilter, setSubtypeFilter] = useState('');
  const activeSubtype = scope !== 'continent' && subtypes.some(s => s.id === subtypeFilter) ? subtypeFilter : '';
  const countries = useMemo(() => scope === 'region'
    ? (current ? [{ ...current, regions: [region] }] : [])
    : (continent?.countries ?? []).filter((g) => scope === 'continent' || g.country === countryOf(region)), [continent, current, scope, region]);
  const blocks = useMemo(() => {
    // Across a continent, single-region undated countries share one grid instead of a section each.
    const simple = (g: CountryGroup) => scope === 'continent' && galleryCountryIsSimple(g);
    const q = query.trim().toLowerCase();
    const national: Card[] = countries.filter(simple).flatMap((g) => g.regions[0].formats.map((f) => ({ region: g.regions[0], format: f, title: g.country, meta: f.label })))
      .filter((c) => !q || `${c.title} ${c.meta} ${c.region.code}`.toLowerCase().includes(q));
    const list = countries.filter((g) => !simple(g)).map((g) => ({ key: g.country, group: g as CountryGroup | undefined, sections: gallerySectionsFor(g, query, g.regions.includes(region) ? activeFamily : '', {subtype: g.regions.includes(region) ? activeSubtype : ''}) }));
    if (national.length) list.push({ key: 'national', group: undefined, sections: [{ id: 'national', heading: 'National designs', label: 'National designs', summary: 'Countries with a single national plate system.', cards: national }] });
    return list.filter((b) => b.sections.length);
  }, [countries, query, scope, region, activeFamily, activeSubtype]);
  const countryCount = new Set(blocks.flatMap((b) => b.sections.flatMap((s) => s.cards.map((c) => countryOf(c.region))))).size;
  const total = blocks.reduce((n, b) => n + b.sections.reduce((m, s) => m + s.cards.length, 0), 0);
  const timeline = buildTimeline(region, activeFamily || undefined, {includeRelated: !!activeFamily, subtype: activeSubtype});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const family = families.find((f) => f.id === activeFamily);
  const scopeLabel = [scope === 'region' ? region.name : scope === 'country' ? current?.country ?? 'Country' : region.group, family?.label, subtypes.find(s => s.id === activeSubtype)?.label].filter(Boolean).join(' · ');
  // Once the bar is stuck, a new filter starts the results from the top instead of leaving you mid-list.
  const sentinel = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  useEffect(() => {
    if (!changed.current) { changed.current = true; return; }
    const el = sentinel.current;
    if (!el) return;
    const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) || 60;
    const top = el.getBoundingClientRect().top;
    if (top < offset) window.scrollBy({ top: top - offset });
  }, [query, scope, activeFamily, activeSubtype, region.id]);

  return (
    <section className="gallery" aria-label="Plate gallery">
      <header className="gallery-head">
        <div>
          <p className="gallery-eyebrow">{region.group}{scope !== 'continent' && current ? ` / ${current.country}` : ''}</p>
          <h1>
            {scope === 'region' ? <><span aria-hidden="true">{region.flag}</span> {region.name}</>
              : scope === 'country' && current ? <><span aria-hidden="true">{current.flag}</span> {current.country}</> : region.group}
          </h1>
          <p className="gallery-sub">
            {total} {total === 1 ? 'design' : 'designs'}
            {scope === 'continent' ? ` across ${countryCount} ${countryCount === 1 ? 'country' : 'countries'}` : scope === 'country' && subdivided ? ` across ${current!.regions.length} regions` : ''}
            {scope !== 'continent' && (scope === 'region' || !subdivided) && timeline ? ` · ${formatPeriod(timeline.span)} timeline` : ''}
          </p>
        </div>
      </header>

      {/* Sticky so the filter stays at hand while scrolling hundreds of plates. On phones the scope and family
          controls fold behind one button, leaving a single row. */}
      <div ref={sentinel} className="gallery-bar-sentinel" aria-hidden="true" />
      <div className="gallery-bar" role="search">
        <div className="gallery-search">
          <SearchIcon />
          <input aria-label="Filter designs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by name, year or code…"
            spellCheck={false} autoComplete="off" enterKeyHint="search" onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }} />
          {query && <button type="button" className="icon-btn" aria-label="Clear filter" onClick={() => setQuery('')}><CloseIcon /></button>}
        </div>
        <button type="button" className="gallery-filter-toggle" aria-expanded={filtersOpen} aria-controls="gallery-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
          <span>{scopeLabel}</span><ChevronDown />
        </button>
        <div id="gallery-filters" className="gallery-controls" data-open={filtersOpen}>
          <div className="tabs" role="tablist" aria-label="Gallery scope">
            {subdivided && <button role="tab" aria-selected={scope === 'region'} onClick={() => setScope('region')}>{region.name}</button>}
            <button role="tab" aria-selected={scope === 'country'} onClick={() => setScope('country')}>{current?.country ?? 'Country'}</button>
            <button role="tab" aria-selected={scope === 'continent'} onClick={() => setScope('continent')}><span className="wide-only">All of </span>{region.group}</button>
          </div>
          {scope === 'region' && current && <div className="select gallery-family"><select aria-label={`Choose a ${current.country} region`} value={region.id} onChange={(e) => onSelectRegion(e.target.value)}>
            {current.regions.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.formats.length})</option>)}
          </select></div>}
          {scope !== 'continent' && families.length > 1 && <div className="select gallery-family"><select aria-label="Plate family" value={activeFamily} onChange={(e) => {setFamilyFilter(e.target.value); setSubtypeFilter('');}}>
            <option value="">All families ({families.reduce((n, f) => n + f.formats.length, 0)})</option>
            {families.map((f) => <option key={f.id} value={f.id}>{f.label} ({formatsForFamily(region, f.id).length})</option>)}
          </select></div>}
          {scope !== 'continent' && subtypes.length > 0 && <div className="select gallery-family"><select aria-label="Plate subtype" value={activeSubtype} onChange={e => setSubtypeFilter(e.target.value)}>
            <option value="">All subtypes</option>
            {subtypes.map(subtype => <option key={subtype.id} value={subtype.id}>{subtype.label} ({subtype.formats.length})</option>)}
          </select></div>}
        </div>
      </div>

      {blocks.map(({ key, group, sections }) => (
        <div key={key} className="gallery-country">
          {scope === 'continent' && group && <h2 className="gallery-country-title"><span aria-hidden="true">{group.flag}</span> {group.country}<span>{group.regions.length > 1 ? `${group.regions.length} regions` : ''}</span></h2>}
          {sections.map((s) => (
            <section key={s.id} className={`gallery-section ${s.period ? 'dated' : ''} ${s.gap ? 'gap' : ''}`}>
              <div className="gallery-era">
                {s.period && <span className="gallery-era-period mono">{s.period}</span>}
                <h3>{s.heading}</h3>
                {s.summary && <p>{s.summary}</p>}
                <span className="gallery-era-count">{s.gap ? 'Not reconstructed yet' : `${s.cards.length} ${s.cards.length === 1 ? 'design' : 'designs'}`}</span>
              </div>
              {s.gap ? <div className="gallery-gap">
                <p>Documented by the source, with no editable preset yet.</p>
                <div className="gallery-gap-links">{s.gap.sources.map((src) => <a key={src.url} href={src.url} target="_blank" rel="noreferrer">{src.title} ↗</a>)}</div>
                {s.coverageRoute && <a className="btn" href={s.coverageRoute}>See coverage &amp; gaps</a>}
              </div> : <ul className="gallery-grid">
                {s.cards.map((c) => (
                  <li key={`${c.region.id}/${c.format.id}`}>
                    <button className="gallery-card" aria-current={c.region.id === region.id && c.format.id === format.id} onClick={() => onOpen(c.region.id, c.format.id)}>
                      <PlateView plate={samplePlate(c.region, c.format)} className="thumb" />
                      <span className="gallery-card-title">{statusBadge(c.format) && <span className="status-badge gallery-status">{statusBadge(c.format)}</span>}{s.id === 'national' ? <><span aria-hidden="true">{c.region.flag}</span> </> : null}{c.title}</span>
                      {c.meta !== c.title && <span className="batch-meta">{c.meta}</span>}
                    </button>
                  </li>
                ))}
              </ul>}
            </section>
          ))}
        </div>
      ))}
      {!blocks.length && <p className="gallery-empty" role="status">No designs match “{query}”.</p>}
    </section>
  );
}
