/** B.C.'s passenger renewal decals for a host's own gallery: the records, their photographs and the plates that took them. */
import type { PlateFormat } from '../core/types';
import { applyDecal, canApplyDecal } from '../library/province-decals';
import { BC_DECALS, BC_DECAL_SOURCE, decalId, type BcDecal } from '../regions/canada/bc-decals';

export { BC_DECAL_SOURCE };
export interface RenewalDecal extends BcDecal { id: string; /** "1996 · pink" */ label: string }

/** In order of year; a year's variants follow its usual decal. */
export const renewalDecals: readonly RenewalDecal[] = BC_DECALS.map((decal) => ({ ...decal, id: decalId(decal), label: [decal.year, decal.variant?.replace('type-ii', 'type II')].filter(Boolean).join(' · ') }))
  .sort((a, b) => a.year - b.year || (a.variant ?? '').localeCompare(b.variant ?? ''));

// Bundled by the host's Vite, so only a page that lists the decals loads them.
const photos = import.meta.glob<string>('../../public/data/decal-review/sources/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
/** The reviewed photograph of the decal (BCpl8s), or undefined where none is kept. */
export const decalPhoto = (decal: BcDecal): string | undefined => decal.specimen && photos[`../../public/${decal.specimen.thumbnail}`];

/** The designs whose renewal choices include this decal. */
export const wornBy = (formats: readonly PlateFormat[], decal: BcDecal): PlateFormat[] => formats.filter((format) => canApplyDecal(format, decal));
export { applyDecal };
