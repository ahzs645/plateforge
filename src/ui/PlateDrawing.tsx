import { memo, useCallback, useEffect, useMemo, useRef, type Ref } from 'react';
import type { Plate } from '../core/types';
import { modelPlate } from '../model3d/finish';
import { PlateView } from './PlateView';
import { useResearchDiesVersion } from './ResearchDiesToggle';
import { usePlateFontsVersion } from './font-loading';

/** One plate is lit at a time, so a page of thumbnails stays usable; the rest wait their turn. */
let queue: Promise<void> = Promise.resolve();
const kept = new Map<string, string>();

interface Props {
  plate: Plate;
  className?: string;
  /** Off for the flat artwork alone. */
  embossed?: boolean;
  /** Pixels of light along the plate's longer side: fewer for a thumbnail. */
  detail?: number;
  ref?: Ref<HTMLDivElement>;
}

const waiting = new WeakMap<Element, Promise<void>>();
/** Settles once a PlateDrawing's light is on, or cannot be: an export made sooner would come out flat. */
export const whenLit = (svg: Element): Promise<void> => (svg.parentElement && waiting.get(svg.parentElement)) ?? Promise.resolve();

/**
 * A B.C. plate's drawing, embossed by its own 3D model: the flat vector artwork, and over it the light
 * that falls on the plate's shape, as one image inside the SVG. The flat drawing shows until that is ready,
 * and stays if it cannot be made. Exports take the light with them.
 */
export const PlateDrawing = memo(function PlateDrawing({ plate, className, embossed = true, detail = 1400, ref }: Props) {
  const holder = useRef<HTMLDivElement>(null), lit = embossed && plate.region.id === 'ca-bc';
  const research = useResearchDiesVersion(), fonts = usePlateFontsVersion();
  const flat = useMemo(() => (lit ? modelPlate(plate) : plate), [plate, lit]);
  const key = JSON.stringify([plate.region.id, plate.format.id, flat.parts, research, fonts, detail]);
  useEffect(() => {
    let gone = false;
    const drawing = () => holder.current?.querySelector('svg') ?? null;
    /** A pressed panel's edge is a drawn line only while there is no light to show it. */
    const edges = (width: string) => drawing()?.querySelectorAll('[data-relief="panel"]').forEach((node) => node.setAttribute('stroke-width', width));
    const clear = () => { drawing()?.querySelectorAll('[data-role="light"]').forEach((node) => node.remove()); edges('0.8'); };
    const show = (url: string) => {
      const svg = drawing();
      if (!svg || gone) return;
      clear();
      const { x, y, width, height } = svg.viewBox.baseVal, image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      for (const [name, value] of Object.entries({ 'data-role': 'light', x, y, width, height, preserveAspectRatio: 'none', 'pointer-events': 'none', 'aria-hidden': true, href: url })) image.setAttribute(name, String(value));
      svg.append(image); edges('0');
    };
    clear();
    if (!lit) return undefined;
    const known = kept.get(key);
    if (known) show(known);
    else {
      const turn = queue = queue.then(async () => {
        const svg = drawing();
        if (gone || !svg) return;
        try {
          const { lightOf } = await import('./emboss'), url = await lightOf(svg, flat, detail);
          if (gone) return;
          kept.set(key, url);
          if (kept.size > 120) kept.delete(kept.keys().next().value!);
          show(url);
        } catch (error) { console.warn('The plate is drawn flat:', error); }
        await new Promise<void>((resolve) => setTimeout(resolve)); // let the page answer between plates
      });
      if (holder.current) waiting.set(holder.current, turn);
    }
    return () => { gone = true; clear(); };
  }, [key, lit]); // eslint-disable-line react-hooks/exhaustive-deps
  const hold = useCallback((node: HTMLDivElement | null) => { holder.current = node; if (typeof ref === 'function') ref(node); else if (ref) ref.current = node; }, [ref]);
  return <PlateView frame={hold} plate={flat} className={className} />;
});
