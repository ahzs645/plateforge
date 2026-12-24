import records from '../../regions/canada/bc-decal-typography.json';
import tradeRecords from '../../regions/canada/bc-trade-decal-typography.json';

export interface TypographyRun {
  /** Position/cap/width as fractions of the decal; local rotated runs use height for width. */
  x: number;
  baseline: number;
  cap: number;
  width: number;
  profile: string;
  tracking: number;
  /** Width of the printed face against the drawn one, measured on the whole run and applied to every character alike. */
  proportion?: number;
  /** Letters after the first are capitals of this share of its height (the vertical province from 2014). */
  smallCaps?: number;
  /** Source-supported pair spacing; native glyph outlines stay unchanged. */
  kerning?: Record<string, number>;
  anchor?: 'start' | 'middle' | 'end';
  local?: boolean;
  /** Month set to fill its width exactly. */
  justify?: boolean;
}
export interface TypographyLayout {
  cornerRadius?: number;
  /** Control panel, in fractions of the decal; independent of control lettering. */
  controlPanel?: { x: number; y: number; width: number; height: number };
  /** Printed line of that panel, as fractions of decal height. */
  controlLine?: { stroke: number; radius: number };
  /** Solid printed border (1989-1999): thickness as fractions of decal height, mean of the opposite sides. */
  border?: { x: number; y: number };
  /** Single printed line set in from the edge (1999 white-2003): its centre line, as fractions of decal height. */
  frame?: { x: number; y: number; stroke: number; radius: number };
  /** Bare centre of a panel decal, or the coloured field between two bare ends, as fractions of the width. */
  field?: { from: number; to: number };
  /** Emblem centre as fractions of the decal, height as a fraction of its height. */
  emblem?: { x: number; y: number; size: number };
  /** Ink of the province and class lines where the photograph shows it apart from the date and panel ink. */
  legendInk?: string;
  /** Band behind the class line of a trade sticker, as fractions of its height. */
  classBand?: { y: number; height: number };
  provinceCentre?: number;
  provinceColumns?: readonly number[];
  barcode?: { x: number; y: number; width: number; height: number };
}
export interface DecalTypographyReview {
  lineBreaks: string;
  finding: string;
  fontEvidence: string;
  source: string;
  sourceSha256: string;
  sourcePixels: number[];
  reviewedOn: string;
  runs: Record<string, TypographyRun[]>;
  layout?: TypographyLayout;
  monthVariants?: { fromMonth: number; throughMonth?: number; evidence: string; runs: Record<string, TypographyRun[]>; layout?: TypographyLayout }[];
}
/** The 1980-84 stickers printed for demonstration, repairer, transporter, manufacturer and trailer-floater plates. */
export interface TradeDecalReview extends DecalTypographyReview {
  /** Registration and month of the plate the sticker was measured on. */
  serial: string; month: string;
  classLine: string;
  colours: Record<'paper' | 'colour' | 'ink' | 'band' | 'classInk' | 'provinceInk' | 'control', string>;
}
export const TRADE_DECALS = tradeRecords as unknown as Record<string, TradeDecalReview>;
export const DECAL_TYPOGRAPHY = records as unknown as Record<string, DecalTypographyReview>;
export function decalTypography(id?: string, month?: string): DecalTypographyReview | undefined {
  const record = id ? DECAL_TYPOGRAPHY[id] ?? TRADE_DECALS[id] : undefined;
  if (!record) return undefined;
  const monthNumber = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'].indexOf(month ?? 'JAN') + 1;
  const variant = record.monthVariants?.filter(v => monthNumber >= v.fromMonth && monthNumber <= (v.throughMonth ?? 12)).at(-1);
  return variant ? { ...record, runs: { ...record.runs, ...variant.runs }, layout: { ...record.layout, ...variant.layout } } : record;
}
