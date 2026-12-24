import { memo, type Ref } from 'react';
import { resolveDesign, templateFor } from '../core/registry';
import type { Design, Plate } from '../core/types';
import { useResearchDiesVersion } from './ResearchDiesToggle';
import { usePlateFontsVersion } from './font-loading';

interface Props {
  plate: Plate;
  overrides?: Design;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /** The same as `ref`, for a component drawn by a host's React 18, which hands no ref to a function. */
  frame?: Ref<HTMLDivElement>;
}

/** Renders any plate through its format's (or region's) template. */
export const PlateView = memo(function PlateView({ plate, overrides, className, ref, frame }: Props) {
  // Research glyphs load after start-up and can be switched off; only plates redraw, so page state survives.
  useResearchDiesVersion();
  usePlateFontsVersion();
  const template = templateFor(plate.region, plate.format);
  const design = resolveDesign(plate.region, plate.format, overrides);
  const Render = template.render;
  return (
    <div ref={frame ?? ref} className={className} data-plate-key={JSON.stringify([plate.region.id, plate.format.id, plate.parts])}>
      <Render parts={plate.parts} design={design} text={plate.text} />
    </div>
  );
});
