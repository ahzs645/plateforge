/**
 * Splits a plate drawing into the pieces it was assembled from (base, renewal tab or strip, attached
 * letters, bolts) and, for each, a drawing of its colours and drawings of what stands up from it.
 *
 * The scene builders mark their SVG: `data-piece` on a separately made part, `data-relief` on what is
 * pressed ('raised', 'rim') or cut ('groove'). A few pressed artworks are named here instead. Works on
 * a parsed copy of an exported SVG, so its fonts and images are already embedded.
 */
import type { MaterialId } from './construction';

/** Artwork struck with the lettering rather than printed. */
const PRESSED_ART = ['bc-monogram', 'municipal-text-', 'trade-pc-triangle', 'vehicles-totem', 'official-totem', 'carrier-dash', 'carrier-cl-box', 'carrier-mc-1988-dash', 'carrier-mc-1995-dash']
  .map((id) => `[data-art^="${id}"]`).join(',');
const RAISED = `[data-relief="raised"],[data-role="renewal-year"],[data-role="tab-emblem"],${PRESSED_ART}`;
/** On the 1953 tabs the figures and the border are beads; the leaf and totem have narrower slopes. */
const BEADS = ['renewal-year', 'tab-year'].map((role) => `[data-relief-profile="bead"] [data-role="${role}"]`).join(',');
const RIM = '[data-relief="rim"],[data-art="municipal-rim-hex"]';
/** Cut or struck into the sheet; the names are artwork the scene builders cannot mark. */
const SUNK = '[data-relief="groove"],[data-art^="municipal-cut-"]';
/** A whole field pressed up from the border, letters and all. */
const PANEL = '[data-relief="panel"]';
/** Printed or stuck on afterwards, though drawn among the pressed lettering. */
const PRINTED = '[data-role="renewal-decal"],[data-role="day-decal"],[data-role="serial-separator"][data-art]';
const BODY = '[data-role="base"],[data-role="leather-backing"]';

export type PieceKind = 'base' | 'tab' | 'sticker' | 'letters' | 'fastener';
export interface PieceDrawing {
  kind: PieceKind;
  role: string;
  /** SVG source of each layer; only the alpha channel of `outline`, `raised`, `rim`, `groove` and `studs` is read. */
  colour: string;
  outline: string;
  raised?: string;
  /** The part of `raised` pressed as rounded beads, on a piece marked `data-relief-profile="bead"`; its rim is one too. */
  beads?: string;
  rim?: string;
  panel?: string;
  groove?: string;
  /** Rivets and nail heads. */
  studs?: string;
  /** Not in the original's material: the colours are drawn over the new one, without the plate's own ground. */
  bare?: boolean;
}
export interface PlateDrawings { x: number; y: number; width: number; height: number; pieces: PieceDrawing[] }

const all = (root: Element, selector: string): Element[] => [...root.querySelectorAll(selector)];

export function plateDrawings(source: SVGSVGElement, material: MaterialId): PlateDrawings {
  const [x, y, width, height] = source.getAttribute('viewBox')!.split(/[\s,]+/).map(Number);
  const root = source.cloneNode(true) as SVGSVGElement;
  all(root, PANEL).forEach((node) => node.setAttribute('stroke', 'none')); // so is the line that stands for its edge
  all(root, '[filter]').forEach((node) => node.removeAttribute('filter')); // drawn shadows; the light casts real ones
  // Letters fixed to leather are their own pieces only while the plate is leather.
  const separate = material === 'leather' ? '[data-piece]' : '[data-piece]:not([data-piece="letters"])';
  const groups = new Map<string, { kind: PieceKind; role: string; nodes: number[] }>();
  all(root, separate).forEach((node, index) => {
    const kind = node.getAttribute('data-piece') as PieceKind, role = node.getAttribute('data-role') ?? kind;
    const key = kind === 'tab' || kind === 'sticker' ? `${kind}-${index}` : kind;
    const group = groups.get(key) ?? { kind, role, nodes: [] };
    group.nodes.push(index); groups.set(key, group);
  });
  const text = new XMLSerializer();

  /** A copy showing only what `show` picks. Hidden by `visibility`, which a drawn part can turn back on inside a hidden group. */
  const layer = (nodes: number[] | null, show: (piece: Element) => Element[], hide: (piece: Element) => Element[] = () => [], solid = false): string | undefined => {
    const copy = root.cloneNode(true) as SVGSVGElement, parts = all(copy, separate);
    // On what the root holds, not the root itself: Safari draws nothing of an image whose root is hidden,
    // whatever is turned back on inside it.
    [...copy.children].forEach((node) => node.setAttribute('visibility', 'hidden'));
    // Masks and clips are drawings too, and inherit from what holds them.
    all(copy, 'mask,clipPath').forEach((node) => node.setAttribute('visibility', 'visible'));
    const inPiece = (node: Element) => { const owner = node.closest(separate); return nodes ? !!owner && nodes.includes(parts.indexOf(owner)) : !owner && !node.closest('mask,clipPath,defs'); };
    const roots = nodes ? nodes.map((n) => parts[n]) : [copy];
    const shown = roots.flatMap(show).filter(inPiece);
    if (!shown.length) return undefined;
    shown.forEach((node) => node.setAttribute('visibility', 'visible'));
    roots.flatMap(hide).forEach((node) => node.setAttribute('visibility', 'hidden'));
    if (!nodes) parts.forEach((node) => node.setAttribute('visibility', 'hidden'));
    if (solid) shown.flatMap((node) => [node, ...all(node, '[opacity]')]).forEach((node) => node.removeAttribute('opacity'));
    return text.serializeToString(copy);
  };
  const children = (piece: Element) => (piece === piece.ownerDocument.documentElement || piece.localName === 'svg' ? [...piece.children].filter((node) => !/^(defs|title|desc|metadata|style)$/.test(node.localName) && node.getAttribute('data-role') !== 'font-preload') : [piece]);
  // What-if leather: a pressed plate's lettering becomes metal letters, and its paint gives way to hide.
  const remade = material === 'leather' && !all(root, '[data-piece="letters"]').length;

  const lift = (nodes: number[] | null): Pick<PieceDrawing, 'raised' | 'beads' | 'rim' | 'panel' | 'groove' | 'studs'> => ({
    raised: layer(nodes, (piece) => all(piece, RAISED), (piece) => all(piece, PRINTED).filter((node) => !node.matches(PRESSED_ART)), true),
    beads: layer(nodes, (piece) => all(piece, BEADS), undefined, true),
    rim: layer(nodes, (piece) => all(piece, RIM), undefined, true),
    panel: layer(nodes, (piece) => all(piece, PANEL), undefined, true),
    groove: layer(nodes, (piece) => all(piece, SUNK), undefined, true),
    studs: layer(nodes, (piece) => all(piece, '[data-role="rivet"],[data-role="letter-fasteners"]'), undefined, true),
  });

  const base = lift(null), whole = layer(null, children)!;
  const pieces: PieceDrawing[] = [];
  if (remade) {
    const struck = (piece: Element) => [...all(piece, RAISED), ...all(piece, `${RIM},${BODY}`)];
    // Named again so that a sticker inside the lettering's group stays when the lettering goes.
    const printed = (piece: Element) => [...children(piece), ...all(piece, PRINTED).filter((node) => !node.matches(PRESSED_ART))];
    pieces.push({ kind: 'base', role: 'base', outline: whole, colour: layer(null, printed, struck)!, bare: true });
    if (base.raised) pieces.push({ kind: 'letters', role: 'letters', outline: base.raised, colour: base.raised, bare: true });
  } else {
    // Lettering not fixed on separately is raised from the face instead.
    const letters = material === 'leather' ? undefined : layer(null, (piece) => all(piece, '[data-role="glyph-outline"]'), undefined, true);
    pieces.push({ kind: 'base', role: 'base', outline: whole, colour: whole, ...base, ...(letters ? { raised: letters, groove: undefined, studs: undefined } : {}) });
  }
  const order: PieceKind[] = ['sticker', 'letters', 'tab', 'fastener'];
  for (const { kind, role, nodes } of [...groups.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))) {
    const colour = layer(nodes, children)!;
    const outline = kind === 'letters' ? layer(nodes, (piece) => all(piece, '[data-role="glyph-outline"]'), undefined, true)! : colour;
    pieces.push({ kind, role, colour, outline, ...(kind === 'sticker' || kind === 'fastener' ? {} : lift(nodes)) });
  }
  return { x, y, width, height, pieces };
}

/** The sheet metal a drawing's metadata records: 'steel', 'aluminum' or unspecified 'metal'. */
export function sheetMetal(source: Element): string | undefined {
  for (const node of all(source, 'metadata')) {
    try { const { material } = JSON.parse(node.textContent ?? '{}'); if (typeof material === 'string') return material; } catch { /* not JSON */ }
  }
  return undefined;
}

export interface StruckLine { /** The die set, unless it is an emblem or other artwork. */ die?: string; role: string; /** One character of the number, on its own block. */ single?: boolean; box: [number, number, number, number] }

/**
 * What the base's lettering dies struck, measured on the mounted drawing: each character of the number,
 * and each whole line of wording or emblem, which was cut as one die. Millimetres from the drawing's corner.
 */
export function struckLines(svg: SVGSVGElement): StruckLine[] {
  const origin = svg.getScreenCTM()?.inverse(), [x0, y0] = svg.getAttribute('viewBox')!.split(/[\s,]+/).map(Number), lines: StruckLine[] = [];
  if (!origin) return lines;
  const add = (node: Element, role: string, die?: string, single = false) => {
    const { left, top, right, bottom } = node.getBoundingClientRect();
    if (right - left <= 0 || bottom - top <= 0) return;
    const at = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(origin), a = at(left, top), b = at(right, bottom);
    lines.push({ role, die, single, box: [a.x - x0, a.y - y0, b.x - a.x, b.y - a.y] });
  };
  const walk = (node: Element) => {
    if (/^(defs|title|desc|metadata|style)$/.test(node.localName) || node.matches('[data-piece]') || (node.matches(PRINTED) && !node.matches(PRESSED_ART))) return;
    const die = node.getAttribute('data-die'), role = node.getAttribute('data-role') ?? '';
    if (die) { if (/^serial/.test(role)) all(node, '[data-character]').forEach((one) => add(one, role, die, true)); else add(node, role, die); }
    else if (node.querySelector('[data-die]')) [...node.children].forEach(walk);
    else if (node.matches('g[data-relief="raised"],g[data-role="serial"]')) [...node.children].forEach(walk);
    else add(node, role);
  };
  const raised = all(svg, RAISED).filter((node) => !node.closest('[data-piece],defs'));
  raised.filter((node) => !raised.some((other) => other !== node && other.contains(node))).forEach(walk);
  return lines;
}
