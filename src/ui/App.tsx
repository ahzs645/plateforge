import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getFormat, getRegion, getRegions, makePlate, templateFor } from '../core/registry';
import { createRng } from '../core/random';
import { regenerateParts } from '../core/lettering';
import { buildTimeline, countryOf, familyOf, regionFamilies, stepTimeline } from '../core/timeline';
import type { Parts, Plate } from '../core/types';
import { provinceDecals } from '../library/province-decals';
import { BatchView } from './BatchView';
import { download, fileSafe, serializeSvg, svgToPngBlob, svgToTeslaPngBlob, TESLA_HINT, type ExportKind } from './exporting';
import { FormatTimeline } from './FormatTimeline';
import { GalleryView } from './GalleryView';
import { FONT_ASSETS } from '../templates/font-assets';
import { ChevronDown, CopyIcon, DownloadIcon, Logo, MonitorIcon, MoonIcon, RefreshIcon, SunIcon } from './icons';
import { Inspector } from './Inspector';
import { PlateDrawing, whenLit } from './PlateDrawing';
import { RegionPicker } from './RegionPicker';
import { useTheme } from './useTheme';
import { reviewPlateExport } from './export-policy';
import { loadResearchDies, researchDiesEnabled, researchRegistryLoaded, researchRegistryDigest } from '../templates/dies/research-dies';
import { nextPaint } from './font-loading';

const ReferenceLibrary = lazy(() => import('./ReferenceLibrary').then((module) => ({ default: module.ReferenceLibrary })));
const DecalGallery = lazy(() => import('./DecalGallery').then(module => ({ default: module.DecalGallery })));
const DEFAULT_REGION = 'ca-bc';
type View = 'single' | 'gallery' | 'decals' | 'batch' | 'library';
const VIEWS: View[] = ['single', 'gallery', 'batch', 'library'];
const VIEW_LABELS: Record<View, string> = { single: 'Single', gallery: 'Gallery', decals: 'Decals', batch: 'Batch', library: 'Library' };
export function readAppRoute(hashInput: string): { region: string; format?: string; view: View } {
  let hash = '';
  try { hash = decodeURIComponent(hashInput.replace(/^#\/?/, '')); } catch { /* malformed shared URL */ }
  const [region, format, decalFormat] = hash.split('/');
  // The Iraq and Iran editor/history pages became each region's editor and gallery; keep their old links working.
  if (region === 'iraq-customizer' || region === 'iran-customizer') return { region: region.slice(0, 4), format, view: 'single' };
  if (region === 'iraq-timeline' || region === 'iran-timeline') return { region: region.slice(0, 4), view: 'gallery' };
  if (region === 'library') return { region: DEFAULT_REGION, view: 'library' };
  if (region === 'decals' && getRegion(format)) return { region: format, format: decalFormat, view: provinceDecals(format).length ? 'decals' : 'gallery' };
  if (region === 'gallery') return { region: getRegion(format) ? format : DEFAULT_REGION, view: 'gallery' };
  return getRegion(region) ? { region, format, view: 'single' } : { region: DEFAULT_REGION, view: 'single' };
}
const readHash = () => readAppRoute(location.hash);
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
export function App() {
  const regions = useMemo(() => getRegions(), []);
  const initial = useMemo(readHash, []);
  const [regionId, setRegionId] = useState(initial.region);
  const region = getRegion(regionId)!;
  const [formatId, setFormatId] = useState(getFormat(region, initial.format).id);
  const format = getFormat(region, formatId);
  const [parts, setParts] = useState<Parts>(() => format.generate(createRng()));
  const [view, setView] = useState<View>(initial.view);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [spin, setSpin] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number>(undefined);
  const { theme, cycle } = useTheme();
  const plate: Plate = makePlate(region, format, parts);
  const family = familyOf(region, format);
  const families = useMemo(() => regionFamilies(region), [region]);
  const timeline = useMemo(() => buildTimeline(region, family), [region, family]);
  const familyFormats = families.find((f) => f.id === family)?.formats ?? region.formats;
  const country = countryOf(region);
  const views: View[] = provinceDecals(region.id).length ? ['single', 'gallery', 'decals', 'batch', 'library'] : VIEWS;
  const select = useCallback((nextRegion: string, nextFormat?: string, nextParts?: Parts) => {
    const r = getRegion(nextRegion);
    if (!r) return;
    const f = getFormat(r, nextFormat);
    setRegionId(r.id); setFormatId(f.id); setParts(nextParts ?? f.generate(createRng()));
  }, []);
  const openEditor = useCallback((nextRegion: string, nextFormat: string, nextParts?: Parts) => {
    const r = getRegion(nextRegion);
    if (!r) return;
    const f = getFormat(r, nextFormat);
    if (location.hash.startsWith('#/library')) history.pushState(null, '', `#/${r.id}/${f.id}`);
    select(r.id, f.id, nextParts);
    setView('single'); window.scrollTo({ top: 0 });
  }, [select]);
  const regenerate = useCallback(() => {
    setParts((previous) => regenerateParts(format, previous, createRng()));
    setSpin((n) => n + 1);
  }, [format]);
  const step = useCallback((delta: 1 | -1) => {
    const next = timeline && stepTimeline(timeline, format.id, delta, true);
    if (next) select(region.id, next.id);
  }, [timeline, format.id, region.id, select]);
  useEffect(() => {
    // The library owns its sub-route (#/library/coverage etc.).
    if (view === 'library') { if (!location.hash.startsWith('#/library')) history.replaceState(null, '', '#/library'); return; }
    history.replaceState(null, '', view === 'gallery' ? `#/gallery/${region.id}` : view === 'decals' ? `#/decals/${region.id}/${format.id}` : `#/${region.id}/${format.id}`);
  }, [region.id, format.id, view]);
  useEffect(() => {
    const onHash = () => {
      const next = readHash();
      if (next.view !== 'library') select(next.region, next.format);
      setView(next.view);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [select]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPickerOpen(true); return; }
      const el = e.target as HTMLElement;
      if (pickerOpen || el.closest('input, select, textarea, button') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); setPickerOpen(true); }
      else if (view === 'single' && (e.key === ' ' || e.key.toLowerCase() === 'r')) { e.preventDefault(); regenerate(); }
      else if (view === 'single' && timeline && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [regenerate, step, timeline, pickerOpen, view]);
  useEffect(() => {
    if (!saveOpen) return;
    const close = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('.save-menu, .save-trigger')) setSaveOpen(false); };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [saveOpen]);
  const flash = (msg: string) => {
    setToast(msg); window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 1800);
  };
  const exportAs = async (kind: ExportKind) => {
    setSaveOpen(false);
    const svg = previewRef.current?.querySelector('svg');
    if (!svg) return;
    try {
      const requested = previewRef.current?.dataset.plateKey;
      const requestedResearch = researchDiesEnabled();
      const review = reviewPlateExport(plate);
      if (review.errors.length) throw new Error(review.errors.join('; '));
      if (plate.region.id === 'ca-bc' && researchDiesEnabled() && !researchRegistryLoaded()) {
        await loadResearchDies();
        if (!researchRegistryLoaded()) throw new Error('Requested research glyphs are unavailable. Retry, or explicitly turn off Research lettering.');
        await nextPaint(svg.ownerDocument);
      }
      const expectedResearchDigest = researchRegistryDigest();
      const unchanged = () => {
        if (requested !== previewRef.current?.dataset.plateKey || (region.id === 'ca-bc' && (requestedResearch !== researchDiesEnabled() || expectedResearchDigest !== researchRegistryDigest()))) throw new Error('The plate changed while preparing the export; try again');
      };
      await whenLit(previewRef.current?.querySelector('svg') ?? svg);
      unchanged();
      const text = await serializeSvg(svg, templateFor(region, format).fonts, {
        catalogue: FONT_ASSETS,
        currentSvg: () => previewRef.current?.querySelector('svg'),
        context: { region: region.id, format: format.id, profileRights: review.rights, profileNotices: review.notices, ...(plate.region.id === 'ca-bc' ? { researchRequested: researchDiesEnabled(), researchRegistrySha256: researchRegistryDigest() } : {}) },
      });
      unchanged();
      const name = `${region.code}-${fileSafe(plate.text)}`;
      const { width, height } = (previewRef.current?.querySelector('svg') ?? svg).viewBox.baseVal;
      const blob = kind === 'svg' ? new Blob([text], { type: 'image/svg+xml' }) : await (kind === 'tesla' ? svgToTeslaPngBlob(text, width, height) : svgToPngBlob(text, width, height, 4));
      unchanged();
      download(blob, `${name}.${kind === 'svg' ? 'svg' : 'png'}`);
      flash(kind === 'tesla' ? `Saved ${name}.png for Tesla. ${TESLA_HINT}.` : `Saved ${name}.${kind}`);
    } catch (e) { flash(e instanceof Error ? `Export failed: ${e.message}` : 'Export failed.'); }
  };
  const copy = async (value: string, label: string) => {
    setSaveOpen(false);
    try { await navigator.clipboard.writeText(value); flash(label); } catch { flash('Clipboard unavailable'); }
  };
  const copyText = () => copy(plate.text, `Copied ${plate.text}`);
  const copyLink = () => copy(location.href, 'Link copied');
  const ThemeIcon = theme === 'light' ? SunIcon : theme === 'dark' ? MoonIcon : MonitorIcon;
  return <div className={`app view-${view}`}>
    <header className="topbar">
      <a className="brand" href="#/" onClick={(e) => e.preventDefault()} aria-label="PlateForge"><Logo /><span>PlateForge</span></a>
      <button className="region-trigger" onClick={() => setPickerOpen(true)} aria-haspopup="dialog">
        {view === 'library' ? <span className="region-trigger-name">Choose a plate editor</span> : <>
          <span className="flag" aria-hidden="true">{region.flag}</span>
          <span className="region-trigger-text"><span className="region-trigger-name">{region.name}</span><span className="region-trigger-group">{country === region.name ? region.group : country}</span></span>
        </>}
        <ChevronDown /><kbd className="hide-mobile">{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      <div className="topbar-end">
        <div className="tabs hide-mobile" role="tablist" aria-label="Mode">{views.map((v) => <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>{VIEW_LABELS[v]}</button>)}</div>
        <button className="icon-btn" onClick={cycle} aria-label={`Theme: ${theme}`} title={`Theme: ${theme}`}><ThemeIcon /></button>
      </div>
    </header>
    <div className="mobile-tabs tabs" role="tablist" aria-label="Mode">{views.map((v) => <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>{v === 'single' ? 'Plate' : VIEW_LABELS[v]}</button>)}</div>
    <main className="workspace">
      {view === 'library' ? <Suspense fallback={<p role="status">Loading reference library…</p>}><ReferenceLibrary regions={regions} onOpenFormat={openEditor} /></Suspense>
        : view === 'decals' ? <Suspense fallback={<p role="status">Loading decal gallery…</p>}><DecalGallery plate={plate} onChange={setParts} onBack={() => setView('single')} /></Suspense>
        : view === 'gallery' ? <GalleryView regions={regions} region={region} format={format} onOpen={openEditor} onSelectRegion={(id) => select(id)} />
        : view === 'single' ? <>
          <section className="stage-col">
            {families.length > 1 && <nav className="family-tabs" aria-label="Plate family">{families.map((f) => <button key={f.id} className="chip" aria-pressed={f.id === family} title={f.summary}
              onClick={() => { if (f.id !== family) { const t = buildTimeline(region, f.id); select(region.id, (t?.order.at(-1)?.format ?? f.formats[0]).id); } }}>{f.label}<span className="chip-count">{f.formats.length}</span></button>)}</nav>}
            {timeline ? <FormatTimeline region={region} timeline={timeline} format={format} onSelect={(id) => select(region.id, id)} onOpenGallery={() => { setView('gallery'); window.scrollTo({ top: 0 }); }} />
              : familyFormats.length > 1 && <nav className="chips" aria-label="Plate format">{familyFormats.map((f) => <button key={f.id} className="chip" aria-pressed={f.id === format.id} onClick={() => select(region.id, f.id)}>{f.label}</button>)}</nav>}
            <div className="stage"><PlateDrawing key={spin} ref={previewRef} plate={plate} embossed={parts.finish !== undefined && parts.finish !== 'flat'} className="plate-preview" /></div>
            <div className="readout">
              <button className="readout-text mono" onClick={copyText} title="Copy serial"><span>{plate.text}</span><CopyIcon /></button>
              <button className="btn primary hide-mobile" onClick={regenerate}><RefreshIcon /> Generate<kbd className="kbd-inverse">Space</kbd></button>
            </div>
          </section>
          <Inspector region={region} format={format} parts={parts} onChange={setParts} onExport={exportAs} onCopyLink={copyLink} />
        </> : <BatchView region={region} format={format} onPick={(p) => { select(p.region.id, p.format.id, p.parts); setView('single'); window.scrollTo({ top: 0 }); }} />}
    </main>
    {view === 'single' && <div className="action-bar" role="toolbar" aria-label="Plate actions">
      <button className="btn" onClick={copyText} aria-label="Copy serial"><CopyIcon /></button>
      <button className="btn primary grow" onClick={regenerate}><RefreshIcon /> Generate</button>
      <div className="save-wrap">
        <button className="btn save-trigger" onClick={() => setSaveOpen((o) => !o)} aria-expanded={saveOpen} aria-label="Save"><DownloadIcon /></button>
        {saveOpen && <div className="save-menu" role="menu"><button role="menuitem" onClick={() => exportAs('png')}>Save PNG</button><button role="menuitem" onClick={() => exportAs('svg')}>Save SVG</button><button role="menuitem" onClick={() => exportAs('tesla')} title={TESLA_HINT}>Save for Tesla</button><button role="menuitem" onClick={copyLink}>Copy link</button></div>}
      </div>
    </div>}
    <RegionPicker open={pickerOpen} regions={regions} selected={region.id} selectedFormat={format.id} onSelect={(id, f) => { select(id, f); setView((v) => v === 'gallery' ? 'gallery' : v === 'decals' && provinceDecals(id).length ? 'decals' : 'single'); }} onClose={() => setPickerOpen(false)} />
    <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">{toast}</div>
  </div>;
}
