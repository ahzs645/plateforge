import type { Parts } from '../../core/types';
import { isLetteringType, letteringMetadata } from '../../core/lettering';
import { bcLaterRecipe, BC_LATER_NOTE, laterSerial } from '../../regions/canada/bc-later';
import { buildLettering, supportsLettering } from '../lettering';
import { node as n, type SvgNode } from '../svg-scene';
import { bcDieSet, dieLabel } from './dies';
import { fourSlots, laterLayout } from './passenger-layouts';
import { hole, holeMask, liveText, pressedRim, stamper } from './passenger-parts';
import { dieProfile } from '../dies/profiles';
import { buildDecal, decalBox } from './decal';
import { BC_DECALS, decalId } from '../../regions/canada/bc-decals';
import { decalArt } from '../../regions/canada/bc-kit';
import { applyPhotographedRenewal } from '../../regions/canada/bc-renewal-placements';
export function bcLaterGeometry(design: Record<string, unknown>) {
  const r = bcLaterRecipe(design);
  return { width: r.width, height: r.height };
}
/** One shell and inscription system for annual and three permanent-base layouts. */
export function buildBcLaterScene(design: Record<string, unknown>, parts: Parts, scope = 'bc-later'): SvgNode {
  const r = bcLaterRecipe(design), w = r.width, h = r.height;
  const id = scope.replace(/[^a-zA-Z0-9_-]/g, '') || 'bc-later';
  const ink = typeof design.ink === 'string' ? design.ink : r.ink;
  const bg = typeof design.background === 'string' ? design.background : r.background;
  // Samples and souvenirs keep their serial exactly as stamped (e.g. 1970, SAM-PLE).
  const serial = design.rawSerial ? (parts.serial ?? '') : laterSerial(parts.serial ?? '');
  const visibleSerial = parts.separator === 'gap' ? serial.replace('-', ' ') : serial.replace('-', '·');
  const procedural = isLetteringType(parts.lettering) && supportsLettering(visibleSerial);
  const dies = parts.lettering === 'die' ? bcDieSet(design) : null;
  const layout = laterLayout(r, parts.legendDie === 'long'), [baseline, cap] = layout.serial, room = w - 28;
  const stamp = stamper(dies?.legend ?? null);
  const inscriptions: SvgNode[] = layout.lines.map((line) => stamp(line, ink));
  inscriptions.push(procedural ? buildLettering({ text: visibleSerial, type: parts.lettering as 'semicircular' | 'squarish' | 'oval' | 'hybrid', centerX: w / 2, baseline, height: cap * 1.1, maxWidth: room, ink })
    : (dies && dieLabel(dies.serial, serial.replace('-', parts.separator === 'gap' ? ' ' : dies.separator), w / 2, baseline, cap / 0.7, room, ink, 'serial', false, dies.blocks))
      || liveText({ text: visibleSerial, x: w / 2, baseline, cap, width: room, role: 'serial' }, ink));
  const decal = BC_DECALS.find((d) => decalId(d) === parts.decal);
  const art = decal ? decalArt(decal, parts) : null;
  if (art) applyPhotographedRenewal(r, {...parts, serial: serial.replace('-', '')}, art);
  if (layout.box) {
    const well = art?.placement?.well ?? layout.box;
    inscriptions.push(n('g', {}, n('rect', { ...well, rx: 2, fill: 'none', stroke: ink, strokeWidth: 1.4, 'data-role': 'blank-renewal-box' }),
      ...(art ? [buildDecal(art, art.placement?.sticker ?? decalBox(art, well, 1.2))] : [])));
  }
  const metadata = { jurisdiction: 'CA-BC', vehicleClass: 'passenger', baseId: r.id, baseYear: r.baseYear, issuePeriod: r.period,
    physicalMm: { width: w, height: h }, material: r.material, serial, parts, source: r.source,
    renewal: r.layout === 'annual-beautiful' ? null : art ? { rendering: 'dated decal', year: decal!.year, style: art.style, accuracy: 'approximate colours and layout' } : { rendering: 'empty placement box only', datedDecalReconstructed: false },
    lettering: dies ? { mode: 'source-die', serial: dies.serial, legend: dies.legend, evidence: dieProfile(dies.serial).evidence.status, fallback: false }
      : { ...letteringMetadata(procedural ? parts.lettering : 'default'), fallback: isLetteringType(parts.lettering) && !procedural },
    accuracy: { artwork: 'approximate reconstruction', dies: dies ? dieProfile(dies.serial).evidence.status : 'proxy or category illustration', paint: 'uncalibrated digital approximation', allocations: 'supported subset only' }, note: r.note };
  return n('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img', 'aria-label': `British Columbia ${r.label}: ${serial}` },
    n('title', {}, `British Columbia · ${r.label} · ${serial}`), n('desc', {}, BC_LATER_NOTE), n('metadata', {}, JSON.stringify(metadata)),
    n('defs', {}, holeMask(id, w, h, fourSlots(w, ...layout.slots).map(hole)),
      n('filter', { id: `${id}-relief`, x: '-5%', y: '-10%', width: '110%', height: '125%' }, n('feDropShadow', { dx: .6, dy: .7, stdDeviation: .25, floodColor: '#000', floodOpacity: .3 }))),
    n('g', { mask: `url(#${id}-holes)` }, n('rect', { width: w, height: h, rx: 8, fill: bg, 'data-role': 'base' }),
      pressedRim(w, h, 5, 2.4, 6, ink),
      n('g', { 'data-relief': 'raised', ...(parts.finish === 'embossed' ? { filter: `url(#${id}-relief)` } : {}) }, ...inscriptions)));
}
