/** The plate as a three.js group, centred on its face: one mesh per piece, with front, back and edge materials. */
import * as THREE from 'three';
import type { Solid } from './assemble';
import type { Surface } from './construction';
import type { DieSolid } from './dies';
import { grainTile, type Grain } from './grain';
import { mainColour, type PlateRasters } from './raster';

interface Finish { metalness: number; roughness: number; clearcoat?: number; clearcoatRoughness?: number; grain?: Grain; /** Colour where the drawing gives none. */ colour?: string }
const FINISH: Record<Surface, Finish> = {
  paint: { metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 },
  porcelain: { metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, grain: 'porcelain' },
  leather: { metalness: 0, roughness: 0.72, grain: 'leather', colour: '#4a3626' },
  board: { metalness: 0, roughness: 0.92, grain: 'board', colour: '#8a7355' },
  plastic: { metalness: 0, roughness: 0.38, clearcoat: 0.25, clearcoatRoughness: 0.3 },
  aluminum: { metalness: 0.9, roughness: 0.46, colour: '#c3c6c8' },
  steel: { metalness: 0.85, roughness: 0.42, colour: '#9c9d9b' },
  tin: { metalness: 0.75, roughness: 0.42, colour: '#b9bab5' },
  brass: { metalness: 0.85, roughness: 0.36, colour: '#b9954a' },
  nickel: { metalness: 0.9, roughness: 0.32, colour: '#d6d2c4' },
};

function geometryOf(sheet: Solid['sheet']): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(sheet.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(sheet.normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(sheet.uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(sheet.indices, 1));
  return geometry;
}

/** Worked faces are bright and recesses dull, so the letters can be read on bare steel. */
function steelMap({ width, height, data }: NonNullable<DieSolid['letters']>, light: number, dark: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d')!, image = context.createImageData(width, height);
  for (let i = 0; i < data.length; i++) {
    const tone = dark + (light - dark) * data[i] / 255;
    image.data.set([tone, tone * 1.02, tone * 1.04, 255], i * 4);
  }
  context.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return map;
}

/** Dies have no colours of their own: worked steel, and black rubber. */
export function diesGroup(solids: readonly DieSolid[], width: number, height: number): { group: THREE.Group; textures: THREE.Texture[] } {
  const group = new THREE.Group(), textures: THREE.Texture[] = [];
  for (const { role, surface, sheet, z, letters } of solids) {
    const material = new THREE.MeshStandardMaterial(surface === 'steel' ? { metalness: 0.5, roughness: 0.5 } : { color: '#2b2d2e', metalness: 0, roughness: 0.85 });
    material.name = role;
    if (letters) { material.map = role === 'letter-dies' ? steelMap(letters, 226, 128) : steelMap(letters, 84, 172); textures.push(material.map); }
    const mesh = new THREE.Mesh(geometryOf(sheet), material);
    mesh.name = role; mesh.position.set(-width / 2, -height / 2, z);
    group.add(mesh);
  }
  return { group, textures };
}

/** @returns the group and the textures it uses, which the caller disposes of with it. */
export function plateGroup(solids: readonly Solid[], rasters: PlateRasters, { anisotropy = 8 } = {}): { group: THREE.Group; textures: THREE.Texture[] } {
  const group = new THREE.Group(), textures: THREE.Texture[] = [], { width, height } = rasters;
  const tiles = new Map<Grain, { canvas: HTMLCanvasElement; mm: number }>();
  const grain = (kind: Grain, across: number, down: number) => {
    let tile = tiles.get(kind);
    if (!tile) {
      const { size, mm, data } = grainTile(kind), canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), size, size), 0, 0);
      tiles.set(kind, tile = { canvas, mm });
    }
    const map = new THREE.CanvasTexture(tile.canvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(across / tile.mm, down / tile.mm); map.anisotropy = anisotropy;
    textures.push(map);
    return map;
  };
  const material = (surface: Surface, box: Solid['box'], given: { map?: THREE.Texture; colour?: string }, name: string) => {
    const { grain: kind, colour, clearcoat = 0, ...finish } = FINISH[surface];
    const made = clearcoat ? new THREE.MeshPhysicalMaterial({ ...finish, clearcoat }) : new THREE.MeshStandardMaterial({ metalness: finish.metalness, roughness: finish.roughness });
    made.name = name;
    if (given.map) made.map = given.map; else made.color.set(given.colour ?? colour ?? '#888888');
    if (kind) { made.normalMap = grain(kind, box[2], box[3]); made.normalScale.setScalar(kind === 'porcelain' ? 0.6 : 1); }
    return made;
  };
  solids.forEach(({ kind, role, sheet, z, face, reverse, box }) => {
    const piece = rasters.pieces.find((one) => one.role === role && one.kind === kind)!;
    const geometry = geometryOf(sheet);
    Object.values(sheet.groups).forEach(([start, count], n) => geometry.addGroup(start, count, n));
    const plain = piece.bare && kind === 'letters';
    let map: THREE.CanvasTexture | undefined;
    if (!plain) {
      const { colour } = piece, k = colour.width / width;
      let source = colour;
      if (kind !== 'base') {
        source = document.createElement('canvas');
        source.width = Math.max(1, Math.round(box[2] * k)); source.height = Math.max(1, Math.round(box[3] * k));
        source.getContext('2d')!.drawImage(colour, box[0] * k, box[1] * k, box[2] * k, box[3] * k, 0, 0, source.width, source.height);
      }
      map = new THREE.CanvasTexture(source);
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = anisotropy;
      textures.push(map);
    }
    const ground = plain ? undefined : mainColour(piece.colour), bare = FINISH[reverse].metalness > 0.5;
    const back = material(reverse, box, { colour: bare ? undefined : ground }, `${kind} back`);
    const edge = material(face === 'paint' && bare ? 'steel' : face, box, { colour: plain ? undefined : ground }, `${kind} edge`);
    const mesh = new THREE.Mesh(geometry, [material(face, box, { map }, `${kind} face`), back, edge]);
    mesh.name = role; mesh.position.set(-width / 2, -height / 2, z);
    group.add(mesh);
  });
  return { group, textures };
}
