/**
 * A B.C. plate as an object, built from its own drawing: `plateforge/model`. Kept apart from the main
 * entry because it needs three.js (the host's copy) and most pages never open it.
 *
 *   const model = await createPlateModel(svg, plate, { material })   svg: a mounted PlateView's <svg>,
 *                                                                    drawn from modelPlate(plate)
 *   const { group, textures } = model.build()                        for the host's three.js scene
 *   model.stl()                                                      one solid, millimetres, flat back
 */
import { makePlate, templateFor } from '../core/registry';
import type { Plate } from '../core/types';
import { assemble, stl, type PieceMasks, type Solid } from '../model3d/assemble';
import { constructionOf, WHAT_IF, type Construction, type MaterialId } from '../model3d/construction';
import { plateDrawings, sheetMetal } from '../model3d/pieces';
import { rasterizePlate } from '../model3d/raster';
import { plateGroup } from '../model3d/three';
import { loadResearchDies, researchDiesEnabled, researchRegistryLoaded } from '../templates/dies/research-dies';
import { kitRecipe } from '../regions/canada/bc-kit';
import { serializeSvg } from '../ui/exporting';
import { nextPaint } from '../ui/font-loading';

export type { Construction, MaterialId } from '../model3d/construction';
export type { Solid } from '../model3d/assemble';

/** The plate drawn without shading: in 3D the light does that. */
export const modelPlate = (plate: Plate): Plate => makePlate(plate.region, plate.format, { ...plate.parts, finish: 'flat' });

/** What the plate was made of, or would be in another material. `sheet` is the metal its drawing records, if any. */
export const plateConstruction = (plate: Plate, material?: MaterialId, sheet?: string): Construction => {
  const { id, description, design } = plate.format, kit = typeof design?.kit === 'string' ? kitRecipe(design.kit) : undefined;
  const made = constructionOf({ id, description, construction: kit && !kit.embossed ? 'flat' : undefined, material: sheet });
  return material && material !== made.material ? WHAT_IF[material] : made;
};

export interface PlateModel {
  construction: Construction;
  /** How the plate really was made. */
  original: Construction;
  /** Width and height of the drawing, mm. */
  size: [number, number];
  solids: Solid[];
  build(options?: { anisotropy?: number }): ReturnType<typeof plateGroup>;
  /** The plate in one block with a flat back, for a 3D printer. */
  stl(): Blob;
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

export async function createPlateModel(svg: SVGSVGElement, plate: Plate, { material }: { material?: MaterialId } = {}): Promise<PlateModel> {
  const invalid = plate.format.validate?.(plate.parts);
  if (invalid) throw new Error(invalid);
  const holder = svg.parentElement;
  if (researchDiesEnabled() && !researchRegistryLoaded()) { await loadResearchDies(); await nextPaint(svg.ownerDocument); }
  const text = await serializeSvg(svg, templateFor(plate.region, plate.format).fonts, { currentSvg: () => holder?.querySelector('svg') ?? svg });
  const source = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
  const sheet = sheetMetal(source), original = plateConstruction(plate, undefined, sheet), construction = plateConstruction(plate, material, sheet);
  const drawings = plateDrawings(source, construction.material);
  const rasters = await rasterizePlate(drawings);
  await pause();
  const { width, height } = drawings, pieces: PieceMasks[] = rasters.pieces;
  const solids = assemble(pieces, { width, height, construction });
  return { construction, original, size: [width, height], solids,
    build: (options) => plateGroup(solids, rasters, options),
    stl: () => new Blob([stl(assemble(pieces, { width, height, construction, printable: true }), `${plate.region.code} ${plate.format.id} ${plate.text}`)], { type: 'model/stl' }) };
}
