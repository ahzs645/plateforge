import { decalArt } from '../regions/canada/bc-kit';
import type { BcDecal } from '../regions/canada/bc-decals';
import { buildDecal } from '../templates/bc/decal';
import { SvgScene } from '../templates/SvgScene';

const HEIGHT = 40;

/** One renewal decal on its own, with the month and control number of its photographed specimen unless given others. */
export function DecalDrawing({ decal, month, control, label, className }: { decal: BcDecal; month?: string; control?: string; label?: string; className?: string }) {
  const art = decalArt(decal, { decalMonth: month ?? decal.specimen?.month ?? 'JAN', decalSerial: control ?? decal.specimen?.control ?? '' }), width = art.aspect * HEIGHT;
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${HEIGHT}`} className={className} role="img" aria-label={label ?? `${decal.year} renewal decal`}>
    <SvgScene node={buildDecal(art, { x: 0, y: 0, width, height: HEIGHT })} />
  </svg>;
}
