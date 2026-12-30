import { useEffect, useRef } from 'react';
import { formatPeriod, gapsFor, statusBadge, stepTimeline, type Timeline, type TimelineEra } from '../core/timeline';
import type { PlateFormat, Region } from '../core/types';
import { ChevronLeft, ChevronRight, GridIcon } from './icons';
import { PlateView } from './PlateView';
import { samplePlate } from './samples';
import './timeline.css';

interface Props {
  region: Region;
  timeline: Timeline;
  format: PlateFormat;
  onSelect(formatId: string): void;
  onOpenGallery(): void;
}

/** Horizontal filmstrip of every dated format, grouped into eras. */
export function FormatTimeline({ region, timeline, format, onSelect, onOpenGallery }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const undated = timeline.undated ?? [];
  const total = timeline.order.length + undated.length;
  const position = [...timeline.order.map(e => e.format), ...undated].findIndex(f => f.id === format.id);
  const era = timeline.eras.find((e) => e.entries.some((entry) => entry.format.id === format.id));
  const entry = timeline.order[position];
  const prev = stepTimeline(timeline, format.id, -1, true);
  const next = stepTimeline(timeline, format.id, 1, true);
  // Built eras and documented-but-unbuilt gaps share one chronological axis.
  const items = [...timeline.eras.map((era) => ({ kind: 'era' as const, start: era.period[0], era })),
    ...gapsFor(region, timeline.family).map((gap) => ({ kind: 'gap' as const, start: gap.period[0], gap }))].sort((a, b) => a.start - b.start);

  // Only scroll the strip when the active design is out of sight (arrow keys, ‹ ›, a new family); clicking a
  // visible design just moves the highlight. The first reveal centres it, later ones nudge it in from the edge.
  const revealed = useRef<Timeline | null>(null);
  useEffect(() => {
    const track = trackRef.current;
    const node = track?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!track || !node) return;
    const t = track.getBoundingClientRect(), r = node.getBoundingClientRect();
    const first = revealed.current !== timeline;
    revealed.current = timeline;
    if (!first && r.left >= t.left && r.right <= t.right) return;
    const pad = 24;
    const delta = first ? r.left + r.width / 2 - (t.left + t.width / 2)
      : r.left < t.left ? r.left - t.left - pad : r.right - t.right + pad;
    // Horizontal only, so the page itself never jumps.
    track.scrollTo({ left: track.scrollLeft + delta, behavior: first ? 'auto' : 'smooth' });
  }, [format.id, timeline]);

  const card = (f: PlateFormat, period?: string) => (
    <li key={f.id}>
      <button className="timeline-node" aria-current={f.id === format.id} onClick={() => onSelect(f.id)} title={f.label}>
        <PlateView plate={samplePlate(region, f)} className="timeline-thumb" />
        {statusBadge(f) && <span className="status-badge timeline-status">{statusBadge(f)}</span>}
        {period && <span className="timeline-year mono">{period}</span>}
        {f.label !== period && <span className="timeline-variant">{period ? f.label.replace(/^\d{4}(?:–\d{4})?\s*·\s*/, '') : f.label}</span>}
      </button>
    </li>
  );

  const renderEra = (e: TimelineEra) => (
    <div key={e.id} className="timeline-era" data-active={e.id === era?.id}>
      <div className="timeline-era-label" title={e.summary}>
        <span className="mono">{formatPeriod(e.period)}</span> {e.label}
      </div>
      <ol className="timeline-nodes">
        {e.entries.map(({ format: f, period }) => card(f, formatPeriod(period)))}
      </ol>
    </div>
  );

  return (
    <section className="timeline" aria-label={`${region.name} plate timeline`}>
      <header className="timeline-head">
        <div className="timeline-title">
          <span className="timeline-span">{formatPeriod(timeline.span)}</span>
          <span className="timeline-count">{total} designs · {timeline.eras.length} eras{undated.length ? ` · ${undated.length} undated` : ''}</span>
        </div>
        <div className="timeline-nav">
          <button className="icon-btn" disabled={!prev} onClick={() => prev && onSelect(prev.id)} aria-label="Previous design" title="Previous design (←)"><ChevronLeft /></button>
          <span className="timeline-pos mono">{position + 1}/{total}</span>
          <button className="icon-btn" disabled={!next} onClick={() => next && onSelect(next.id)} aria-label="Next design" title="Next design (→)"><ChevronRight /></button>
          <button className="btn timeline-gallery" onClick={onOpenGallery}><GridIcon /> Gallery</button>
        </div>
      </header>
      <div className="timeline-track" ref={trackRef}>
        {items.map((item) => item.kind === 'gap' ? (
          <div key={item.gap.id} className="timeline-era timeline-gap">
            <div className="timeline-era-label"><span className="mono">{formatPeriod(item.gap.period)}</span> {item.gap.label}</div>
            <a className="timeline-gap-node" href={region.coverageRoute ?? item.gap.sources[0]?.url} {...(region.coverageRoute ? {} : { target: '_blank', rel: 'noreferrer' })}
              title={item.gap.note ?? 'Documented, not yet reconstructed'}>
              <span>Not built yet</span>
              <span className="timeline-variant">{region.coverageRoute ? 'See coverage' : 'Source chapter ↗'}</span>
            </a>
          </div>
        ) : renderEra(item.era))}
        {undated.length > 0 && <div className="timeline-era" data-active={!entry}>
          <div className="timeline-era-label">Undated designs</div>
          <ol className="timeline-nodes">{undated.map(f => card(f))}</ol>
        </div>}
      </div>
      {!entry && <p className="timeline-caption">This design has no confirmed date range in the current sources.</p>}
      {region.id === 'ca-bc' && <p className="timeline-caption"><a href={`${import.meta.env.BASE_URL}bc-font-comparisons/die-grouping/?view=timeline`}>Die and smaller-lettering timeline ↗</a></p>}
      {era && entry && <p className="timeline-caption">
        <strong>{era.label}</strong> <span className="mono">{formatPeriod(era.period)}</span>{era.summary ? ` — ${era.summary}` : ''}
      </p>}
    </section>
  );
}
