import { useId, type ReactElement } from 'react';
import { makePlate, resolveDesign } from '../core/registry';
import type { Parts, Plate, PlateTemplate, TemplateProps } from '../core/types';
import { SvgScene } from './SvgScene';
import { FONTS } from './fonts';
import { bcGeometry, buildBcScene, type BcDesign } from './bc/scene';
import { bcLaterGeometry, buildBcLaterScene } from './bc/later-scene';
import { buildKitScene, kitGeometry } from './bc/kit';
import { findTotem, totemOnly } from './bc/totem-only';
import { kitDecal, kitPalette, kitRecipe } from '../regions/canada/bc-kit';
import { withResearchContext } from './dies/research-dies';
import { applyResearchTypefaces } from './dies/research-text';

function kitScene(design: BcDesign, parts: Parameters<typeof buildKitScene>[1], scope: string) {
  const recipe = kitRecipe(String(design.kit));
  const palette = kitPalette(recipe.id, parts.palette);
  return buildKitScene(recipe, parts, { scope, decal: kitDecal(recipe.id, parts), ...palette,
    ...(typeof design.jurisdiction === 'string' ? {metadata: {jurisdiction: design.jurisdiction},
      title: `Canada · ${recipe.label} · ${parts.serial ?? ''}`} : {}),
    ...(typeof design.background === 'string' ? { background: design.background } : {}), ...(typeof design.ink === 'string' ? { ink: design.ink } : {}) });
}

/** One plate as a scene. */
const plateScene = (design: BcDesign, parts: Parts, scope: string) =>
  design.kit ? kitScene(design, parts, scope) : design.year >= 1964 ? buildBcLaterScene(design, parts, scope) : buildBcScene(design, parts, scope);

function BcPlate({ design, parts }: TemplateProps<BcDesign>): ReactElement {
  const scope = `bc-${useId()}`;
  // Research dies are bound per format; the scene builders are synchronous, so the context covers them.
  const node = withResearchContext(design.formatId, () => applyResearchTypefaces(plateScene(design, parts, scope)));
  return <SvgScene node={parts.only === 'totem' ? totemOnly(node) : node} />;
}
export const bcTemplate: PlateTemplate<BcDesign> = {
  id: 'bc-historical', name: 'British Columbia · historical passenger systems',
  size: (design, parts) => withResearchContext(design.formatId, () => design.kit ? kitGeometry(kitRecipe(String(design.kit)), parts) : design.year >= 1964 ? bcLaterGeometry(design) : bcGeometry(design, parts)),
  render: BcPlate,
  fonts: [FONTS.barlow600, FONTS.barlow700],
};

/**
 * A B.C. plate's totem by itself, for the plates of 1952–54 that carry one: a plate of its own to draw, model and export
 * like any other. `ground` is the colour it stood on. Null for a plate without a totem.
 */
export function totemPlate(plate: Plate): { plate: Plate; ground: string } | null {
  if (plate.region.id !== 'ca-bc' || plate.format.template) return null;
  const totem = findTotem(plateScene(resolveDesign(plate.region, plate.format) as BcDesign, plate.parts, 'totem'));
  return totem && { ground: totem.ground, plate: { ...makePlate(plate.region, plate.format, { ...plate.parts, only: 'totem' }), text: 'Totem' } };
}
