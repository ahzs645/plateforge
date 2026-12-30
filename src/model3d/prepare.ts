/**
 * Reads a mounted B.C. plate drawing as the object it shows: what it was made of, the pieces it was put
 * together from and how its letters were pressed. The 3D model and the lit drawing both start here.
 */
import { templateFor } from '../core/registry';
import type { Plate } from '../core/types';
import { kitRecipe } from '../regions/canada/bc-kit';
import { loadResearchDies, researchDiesEnabled, researchRegistryLoaded } from '../templates/dies/research-dies';
import { serializeSvg } from '../ui/exporting';
import { nextPaint } from '../ui/font-loading';
import { constructionOf, WHAT_IF, type Construction, type MaterialId } from './construction';
import { plateDrawings, sheetMetal, struckLines, type PlateDrawings, type StruckLine } from './pieces';
import { chosenPressing, isPressed, pressingOf, type Pressing, type PressMethod } from './pressing';

/** What the plate was made of, or would be in another material. `sheet` is the metal its drawing records, if any. */
export const plateConstruction = (plate: Plate, material?: MaterialId, sheet?: string): Construction => {
  const { id, description, design, family, period } = plate.format, kit = typeof design?.kit === 'string' ? kitRecipe(design.kit) : undefined;
  const made = constructionOf({ id, description, construction: kit && !kit.embossed ? 'flat' : undefined, material: sheet, passengerSince: (family ?? 'passenger') === 'passenger' ? period?.[0] : undefined });
  return material && material !== made.material ? WHAT_IF[material] : made;
};

export interface PreparedPlate {
  drawings: PlateDrawings;
  construction: Construction;
  /** How the plate really was made. */
  original: Construction;
  /** What its dies struck; empty when it was not pressed. */
  struck: StruckLine[];
  /** How its lettering was pressed, or null when dies did not press it. */
  pressing: Pressing | null;
  /** How it is thought to have been pressed, whatever was asked for. */
  originalPressing: Pressing | null;
}

export const isNumber = (role: string): boolean => role.startsWith('serial');

export async function preparePlate(svg: SVGSVGElement, plate: Plate, { material, pressing: method }: { material?: MaterialId; pressing?: PressMethod } = {}): Promise<PreparedPlate> {
  const invalid = plate.format.validate?.(plate.parts);
  if (invalid) throw new Error(invalid);
  const holder = svg.parentElement, current = () => holder?.querySelector('svg') ?? svg;
  if (researchDiesEnabled() && !researchRegistryLoaded()) { await loadResearchDies(); await nextPaint(svg.ownerDocument); }
  const text = await serializeSvg(svg, templateFor(plate.region, plate.format).fonts, { currentSvg: current });
  const source = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
  source.querySelectorAll('[data-role="light"]').forEach((node) => node.remove());
  const sheet = sheetMetal(source), original = plateConstruction(plate, undefined, sheet), construction = plateConstruction(plate, material, sheet);
  const drawings = plateDrawings(source, construction.material);
  const struck = drawings.pieces.find((piece) => piece.kind === 'base')?.raised && isPressed(construction) ? struckLines(current()) : [];
  const originalPressing = struck.length ? pressingOf(struck.find((line) => line.die && isNumber(line.role))?.die, plate.parts.serial, plate.format.id) : null;
  const pressing = originalPressing && method && method !== originalPressing.method ? chosenPressing(method) : originalPressing;
  return { drawings, construction, original, struck, pressing, originalPressing };
}
