/**
 * A B.C. plate as an object, built from its own drawing: `plateforge/model`. Kept apart from the main
 * entry because it needs three.js (the host's copy) and most pages never open it.
 *
 *   const model = await createPlateModel(svg, plate, { material })   svg: a mounted PlateView's <svg>,
 *                                                                    drawn from modelPlate(plate)
 *                                                                    pressing: 'steel' or 'rubber' overrides the record
 *   model.dies?.build()                                              the dies that would strike it, for a pressed plate
 *   const { group, textures } = model.build()                        for the host's three.js scene
 *   model.stl()                                                      one solid, millimetres, flat back
 */
import { makePlate, templateFor } from '../core/registry';
import type { Plate } from '../core/types';
import { assemble, gridStep, stl, type PieceMasks, type Solid } from '../model3d/assemble';
import { constructionOf, WHAT_IF, type Construction, type MaterialId } from '../model3d/construction';
import { buildDies, levelLine } from '../model3d/dies';
import { plateDrawings, sheetMetal, struckLines } from '../model3d/pieces';
import { chosenPressing, isPressed, pressingOf, type Pressing, type PressMethod } from '../model3d/pressing';
import { rasterizePlate } from '../model3d/raster';
import { diesGroup, plateGroup } from '../model3d/three';
import { dieProfile, hasDieProfile } from '../templates/dies/profiles';
import { loadResearchDies, researchDiesEnabled, researchRegistryLoaded } from '../templates/dies/research-dies';
import { kitRecipe } from '../regions/canada/bc-kit';
import { serializeSvg } from '../ui/exporting';
import { nextPaint } from '../ui/font-loading';

export type { Construction, MaterialId } from '../model3d/construction';
export type { Pressing, PressMethod } from '../model3d/pressing';
export type { Solid } from '../model3d/assemble';

/** The plate drawn without shading: in 3D the light does that. */
export const modelPlate = (plate: Plate): Plate => makePlate(plate.region, plate.format, { ...plate.parts, finish: 'flat' });

/** What the plate was made of, or would be in another material. `sheet` is the metal its drawing records, if any. */
export const plateConstruction = (plate: Plate, material?: MaterialId, sheet?: string): Construction => {
  const { id, description, design, family, period } = plate.format, kit = typeof design?.kit === 'string' ? kitRecipe(design.kit) : undefined;
  const made = constructionOf({ id, description, construction: kit && !kit.embossed ? 'flat' : undefined, material: sheet, passengerSince: (family ?? 'passenger') === 'passenger' ? period?.[0] : undefined });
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
  /** How its lettering was pressed, or null when dies did not press it. */
  pressing: Pressing | null;
  /** How it is thought to have been pressed, whatever was asked for. */
  originalPressing: Pressing | null;
  /** The dies for this plate's lettering, or null when it was not pressed. */
  dies: PlateDies | null;
}
export interface PlateDies {
  /** The die sets used, the number's first; a plate often mixes several. */
  sets: { id: string; label: string; for: 'number' | 'wording' }[];
  build(): ReturnType<typeof diesGroup>;
  stl(): Blob;
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

export async function createPlateModel(svg: SVGSVGElement, plate: Plate, { material, pressing: method }: { material?: MaterialId; pressing?: PressMethod } = {}): Promise<PlateModel> {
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
  const raised = pieces.find((piece) => piece.kind === 'base')?.raised;
  const struck = raised && isPressed(construction) ? struckLines(holder?.querySelector('svg') ?? svg) : [];
  const isNumber = (role: string) => role.startsWith('serial');
  const originalPressing = struck.length ? pressingOf(struck.find((line) => line.die && isNumber(line.role))?.die, plate.parts.serial) : null;
  const pressing = originalPressing && method && method !== originalPressing.method ? chosenPressing(method) : originalPressing;
  const solids = assemble(pieces, { width, height, construction, press: pressing?.method });
  const name = `${plate.region.code} ${plate.format.id} ${plate.text}`;
  let made: ReturnType<typeof buildDies> | undefined;
  const cut = () => made ??= buildDies({ raised: raised!, boxes: [...levelLine(struck.filter((one) => one.single).map(({ box }) => box)), ...struck.filter((one) => !one.single).map(({ box }) => box)], width, height, press: pressing!.method, step: gridStep(width, height) });
  const sets = new Map<string, PlateDies['sets'][number]>();
  for (const { die, role } of [...struck].sort((a, b) => Number(isNumber(b.role)) - Number(isNumber(a.role)))) {
    if (die && hasDieProfile(die) && !sets.has(die)) sets.set(die, { id: die, label: dieProfile(die).label, for: isNumber(role) ? 'number' : 'wording' });
  }
  return { construction, original, size: [width, height], solids, pressing, originalPressing,
    dies: pressing && { sets: [...sets.values()], build: () => diesGroup(cut(), width, height), stl: () => new Blob([stl(cut(), `${name} dies`)], { type: 'model/stl' }) },
    build: (options) => plateGroup(solids, rasters, options),
    stl: () => new Blob([stl(assemble(pieces, { width, height, construction, press: pressing?.method, printable: true }), name)], { type: 'model/stl' }) };
}
