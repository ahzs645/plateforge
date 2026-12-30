import type { Parts, PlateFormat } from '../../core/types';
import photos from './photo-links.json';

/** Links only. The reference value is transcribed from the view, independently of its caption. */
export function photo(id: keyof typeof photos, serial: string, parts: Parts) {
  return { id, kind: 'photograph', serial, parts, image: photos[id].image } satisfies NonNullable<PlateFormat['layoutReference']>;
}
export function album(id: keyof typeof photos, label: string) {
  return { title: `Francoplaque · ${label} · ${id}`, url: photos[id].page };
}
