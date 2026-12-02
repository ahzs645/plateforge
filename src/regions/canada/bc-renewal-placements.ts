import type {Box, DecalArt} from '../../templates/bc/decal';
import type {KitRecipe} from '../../templates/bc/kit';
import registrations from './bc-renewal-placements.json';

const byRecipe = new Map<string, Map<string, (typeof registrations)[number]>>();
const key = (serial: string, decal: string, month: string) => [serial, decal, month].join('/');

for (const item of registrations) {
  const cases = byRecipe.get(item.recipe) ?? new Map();
  cases.set(key(item.serial, item.decal, item.month), item);
  byRecipe.set(item.recipe, cases);
}

/** Serial, renewal type and month together identify the photographed application.
 * The source boxes are registered on a 300 × 150 plate plane. */
export function applyPhotographedRenewal(recipe: Pick<KitRecipe, 'id' | 'width' | 'height'>, parts: Record<string, string | undefined>, art: DecalArt): void {
  const observed = byRecipe.get(recipe.id)?.get(key(parts.serial ?? '', parts.decal ?? '', art.month ?? ''));
  if (!observed) return;
  if (observed.printing) {
    art.system = observed.printing;
    art.typographyId = undefined;
  }
  if (observed.day) art.day = observed.day;
  if (!observed.box) return;
  const box = ([x, y, w, h]: number[]): Box => ({
    x: x * recipe.width / 300, y: y * recipe.height / 150,
    width: w * recipe.width / 300, height: h * recipe.height / 150,
  });
  art.placement = {
    sticker: box(observed.box),
    ...(observed.dayBox ? {day: box(observed.dayBox)} : {}),
    ...(observed.wellBox ? {well: box(observed.wellBox)} : {}),
  };
}
