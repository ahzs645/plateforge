/** Lights a mounted plate drawing from the 3D shape of the plate. Loaded when first needed: see PlateDrawing. */
import type { Plate } from '../core/types';
import { layPieces } from '../model3d/assemble';
import { lightPlate } from '../model3d/light';
import { preparePlate } from '../model3d/prepare';
import { rasterizeShapes } from '../model3d/raster';

/** The light as a PNG data URL the size of the drawing, `detail` pixels along its longer side. */
export async function lightOf(svg: SVGSVGElement, plate: Plate, detail: number): Promise<string> {
  const { drawings, construction, pressing } = await preparePlate(svg, plate);
  const layers = layPieces(await rasterizeShapes(drawings, detail), { construction, press: pressing?.method });
  const { width, height, data } = lightPlate(layers), canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  canvas.getContext('2d')!.putImageData(new ImageData(data as Uint8ClampedArray<ArrayBuffer>, width, height), 0, 0);
  return canvas.toDataURL('image/png');
}
