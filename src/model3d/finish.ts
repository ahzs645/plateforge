import { makePlate } from '../core/registry';
import type { Plate } from '../core/types';

/** The plate drawn without shading: the light on its shape does that. */
export const modelPlate = (plate: Plate): Plate => plate.parts.finish === undefined || plate.parts.finish === 'flat' ? plate : makePlate(plate.region, plate.format, { ...plate.parts, finish: 'flat' });
