/**
 * What a B.C. plate was made of, and so how thick it is, how far its lettering stands up and how it
 * catches the light. The materials are those recorded for each design; the thicknesses, relief
 * heights and backs are typical of the material, not measured from the plates, and `note` says so.
 */
export type MaterialId = 'leather' | 'porcelain' | 'pressed' | 'flat';
export type Surface = 'paint' | 'porcelain' | 'leather' | 'aluminum' | 'tin' | 'brass' | 'board' | 'plastic' | 'nickel' | 'steel';

export interface Construction {
  material: MaterialId;
  /** What the plate is made of, in words. */
  label: string;
  /** Thickness of the sheet, mm. */
  thickness: number;
  /** Radius of the front and back edges, mm. */
  round: number;
  /** Height of the lettering above the face, mm, and the width of its shoulder. */
  relief: number;
  shoulder: number;
  /** Height of the border, mm. */
  rim: number;
  /** Pressing pushes the whole sheet, so the back is hollow where the front is raised. */
  back: 'pressed' | 'flat';
  face: Surface;
  reverse: Surface;
  /** Lettering made separately and fixed on (house numerals on leather). */
  attached?: { thickness: number; round: number; surface: Surface };
  note: string;
}

const ESTIMATE = 'Thickness, relief and the back are typical of the material, not measured.';
const LEATHER: Construction = { material: 'leather', label: 'Leather with metal numerals', thickness: 5, round: 1.6, relief: 0, shoulder: 1, rim: 0, back: 'flat', face: 'leather', reverse: 'leather',
  attached: { thickness: 2.2, round: 0.7, surface: 'nickel' }, note: ESTIMATE };
const PORCELAIN: Construction = { material: 'porcelain', label: 'Porcelain enamel on steel', thickness: 1.8, round: 0.7, relief: 0.22, shoulder: 0.45, rim: 0.22, back: 'flat', face: 'porcelain', reverse: 'porcelain', note: ESTIMATE };
/** The shoulder and its bends fit photographs of 15 plates from 1938 to 1989 (see slopeOf). The relief is by eye: a photograph taken straight on does not show height. */
const PRESSED: Construction = { material: 'pressed', label: 'Pressed steel, painted', thickness: 0.8, round: 0.2, relief: 2.3, shoulder: 3, rim: 2, back: 'pressed', face: 'paint', reverse: 'paint', note: ESTIMATE };
const FLAT: Construction = { material: 'flat', label: 'Flat metal, printed', thickness: 0.8, round: 0.2, relief: 0, shoulder: 1, rim: 0, back: 'flat', face: 'paint', reverse: 'aluminum', note: ESTIMATE };

/** The material each plate could be remade in, whatever it was made of. */
export const WHAT_IF: Record<MaterialId, Construction> = { leather: LEATHER, porcelain: PORCELAIN, pressed: PRESSED, flat: FLAT };

/** Designs whose recorded material is not told by the drawing being pressed or flat. */
const RECORDED: readonly [RegExp, Partial<Construction> & { base: Construction }][] = [
  [/^1904-leather/, { base: LEATHER, label: 'Leather with nickel house numerals' }],
  [/^(1908-porcelain|1913|1914|trade-dealer-191[34]|motorcycle-191[34]|official-victoria-1913|municipal-victoria-1913)$/, { base: PORCELAIN }],
  [/^(trade-dealer-|motorcycle-)?191[567]/, { base: FLAT, label: 'Flat tin, lithographed', thickness: 0.4, round: 0.1, reverse: 'tin' }],
  [/^1919-cardboard$/, { base: FLAT, label: 'Printed cardboard', thickness: 2, round: 0.3, face: 'board', reverse: 'board' }],
  [/^bicycle-nelson-194[34]$/, { base: PRESSED, label: 'Pressed fibreboard', thickness: 1.6, round: 0.3, relief: 0.7, rim: 0.6, face: 'board', reverse: 'board' }],
  [/^bicycle-williams-lake/, { base: PRESSED, label: 'Moulded plastic', thickness: 1.8, round: 0.5, relief: 0.8, rim: 0.7, shoulder: 0.5, back: 'flat', face: 'plastic', reverse: 'plastic' }],
];

export interface PlateFacts {
  id: string;
  /** The format's own words about itself, searched for a bare metal. */
  description?: string;
  /** From the drawing's metadata: 'embossed' or 'flat', and a recorded sheet metal. */
  construction?: string;
  material?: string;
  /** Set for a passenger plate: the first year of its design. */
  passengerSince?: number;
}

/** How the plate was made. Pressed and painted unless the design's record says otherwise. */
export function constructionOf({ id, description = '', construction, material, passengerSince = 0 }: PlateFacts): Construction {
  for (const [ids, { base, ...rest }] of RECORDED) if (ids.test(id)) return { ...base, ...rest };
  const tag = /^(bicycle|municipal|trade)-/.test(id) && /\b(unpainted (?:round )?tin|brass(?! tab)|(?:bare|die-cut|round) alumini?um|aluminium plate|bare metal)\b/i.exec(description)?.[1].toLowerCase();
  if (tag) {
    const [label, surface, thickness]: [string, Surface, number] = tag === 'brass' ? ['Stamped brass', 'brass', 1]
      : tag.endsWith('tin') ? ['Stamped tin, unpainted', 'tin', 0.5]
        : tag.includes('alumin') ? ['Stamped aluminum, unpainted', 'aluminum', 0.8] : ['Stamped metal, unpainted', 'aluminum', 0.8];
    return { ...PRESSED, label, thickness, relief: 0.7, shoulder: 0.8, rim: 0.6, face: surface, reverse: surface };
  }
  if (construction === 'flat') return FLAT;
  // BCpl8s lists aluminum for every passenger base from 1973; other plates of those years are not all recorded.
  return material === 'aluminum' || passengerSince >= 1973 ? { ...PRESSED, label: 'Pressed aluminum, painted', thickness: 1, reverse: 'aluminum' } : PRESSED;
}
