import { makePlate } from '../core/registry';
import { createRng } from '../core/random';
import type { Plate, PlateFormat, Region } from '../core/types';

const cache = new Map<string, Plate>();

/**
 * The plate a design opens on: its first photographed specimen, or a stable, seeded example when none was
 * photographed. The same format always shows the same serial. A photograph of a renewal tab by itself gives its
 * number only: the design still opens on the whole plate.
 */
export function samplePlate(region: Region, format: PlateFormat): Plate {
  const key = `${region.id}/${format.id}`;
  let plate = cache.get(key);
  if (!plate) {
    const seeded = format.generate(createRng(key)), photographed = format.specimens?.[0]?.parts;
    plate = makePlate(region, format, { ...seeded, ...photographed, ...(photographed?.renewal === 'loose' ? { renewal: seeded.renewal } : {}) });
    cache.set(key, plate);
  }
  return plate;
}
