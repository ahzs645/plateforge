import type { Parts } from '../../core/types';
import { isLetteringType, letteringMetadata } from '../../core/lettering';
import { bcLaterRecipe, BC_LATER_NOTE, laterSerial, type BcLaterRecipe } from '../../regions/canada/bc-later';
import { buildLettering, supportsLettering } from '../lettering';
import { node as n, type SvgNode } from '../svg-scene';
import { bcDieSet, dieLabel } from './dies';
import { between, fourSlots, holeMask, liveText, pressedRim, stamper, type StampedLine } from './passenger-parts';
import { dieProfile } from '../dies/profiles';
import { buildDecal, decalBox } from './decal';
import { BC_DECALS, decalId } from '../../regions/canada/bc-decals';
import { decalArt } from '../../regions/canada/bc-kit';
import { applyPhotographedRenewal } from '../../regions/canada/bc-renewal-placements';
/** Where each base puts its serial, legends, slots and decal box, mm, measured on rectified photographs. */
interface LaterLayout {
  /** Baseline and cap height of the serial. */
  serial: [baseline: number, cap: number];
  lines: StampedLine[];
  /** Distance of the slots from the middle, their two rows and their width. */
  slots: [half: number, rows: [number, number], width: number];
  /** Pressed frame for the renewal decal, open into the plate's rim. */
  box?: { x: number; y: number; width: number; height: number };
}
const split = (british: [number, number], columbia: [number, number], baseline: number, cap: number): StampedLine[] =>
  [between('BRITISH', ...british, baseline, cap, 'province-left'), between('COLUMBIA', ...columbia, baseline, cap, 'province-right')];
function laterLayout(r: BcLaterRecipe, longDie: boolean): LaterLayout {
  const { height: h } = r, rim = h - 4;
  if (r.layout === 'annual-beautiful') {
    // 1964 555·555, 1965 624·997, 1966 444·444, 1967 719·002, 1968 33·333, 1969 9·999.
    const yy = String(r.baseYear).slice(2), beautiful = between('BEAUTIFUL', 96.5, 206.5, 27, 14, 'slogan');
    const slots: LaterLayout['slots'] = [85, [15, 134], 34];
    const year = (text: string, x: number, role: string): StampedLine => ({ text, x, baseline: 26.5, cap: 15.2, width: 34, role });
    if (r.datePosition === 'bottom-right') return { serial: [109, 75], slots, lines: [beautiful,
      // 1964's short legend die, two words; the long 1955–63 die re-appears at random, as it was set in those years.
      ...(longDie ? [between('BRITISH COLUMBIA', 15, 240, 128.5, 19, 'province', 'bc-legend-1955')] : split([53, 128], [144, 250], 128, 13.5)),
      between(yy, 256, 288, 133, 18.7, 'base-year')] };
    return { serial: [108.7, 75], slots, lines: [beautiful, ...split([43, 120], [156, 260], 130, 14.5),
      year(yy, 271, 'base-year'), ...(r.datePosition === 'split-top' ? [year('19', 28, 'base-century')] : [])] };
  }
  if (r.layout === 'bottom-small-decal') return { serial: [113, 77.5], slots: [85, [13.7, 140], 34],
    lines: [between('BEAUTIFUL', 96.5, 206.5, 27, 14, 'slogan'), ...split([42.6, 117.4], [185.6, 289.6], 134, 13.8)],
    box: { x: 128.5, y: 120, width: 46.5, height: rim - 120 } };
  if (r.layout === 'top-right-decal') {
    const acme = r.id === '1978-acme';
    return { serial: acme ? [109, 71.5] : [111.8, 75.5], slots: [85, [16, 136], 20], box: { x: 251, y: 4, width: r.width - 255, height: 25 },
      lines: acme ? [between('BEAUTIFUL', 87, 222, 31, 14, 'slogan'), between('BRITISH COLUMBIA', 53, 250, 129, 14, 'province')]
        : [between('BEAUTIFUL', 83, 219, 30, 14.5, 'slogan'), between('BRITISH COLUMBIA', 42, 261, 131, 13.3, 'province')] };
  }
  // The 1979 base: ACME figures first, then Hi-Signs' smaller ones from 1982.
  return { serial: r.id === '1982-third' || r.id === '1985-fourth' ? [96.7, 65.5] : [101, 70.5], slots: [85.2, [15.3, 132.5], 20],
    lines: [between('BEAUTIFUL', 83, 218, 24.5, 14, 'slogan'), ...split([12, 76], [200, 287], 124, 13.5)],
    box: { x: 80, y: 105.5, width: 113.5, height: rim - 105.5 } };
}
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
    n('defs', {}, holeMask(id, w, h, fourSlots(w, layout.slots[0], layout.slots[1], layout.slots[2])),
      n('filter', { id: `${id}-relief`, x: '-5%', y: '-10%', width: '110%', height: '125%' }, n('feDropShadow', { dx: .6, dy: .7, stdDeviation: .25, floodColor: '#000', floodOpacity: .3 }))),
    n('g', { mask: `url(#${id}-holes)` }, n('rect', { width: w, height: h, rx: 8, fill: bg, 'data-role': 'base' }),
      pressedRim(w, h, 5, 2.4, 6, ink),
      n('g', { 'data-relief': 'raised', ...(parts.finish === 'embossed' ? { filter: `url(#${id}-relief)` } : {}) }, ...inscriptions)));
}
