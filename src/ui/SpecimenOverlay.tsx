import {useEffect, useRef, useState} from 'react';
import {makePlate, resolveDesign, templateFor} from '../core/registry';
import type {PlateFormat, PlateSpecimen, Region} from '../core/types';
import {PlateDrawing} from './PlateDrawing';
import {samplePlate} from './samples';

/** Rectify the source photo onto the plate plane. Corners follow the physical shell
 * clockwise from upper left, in a 300 × 150 image coordinate system. */
function photoTransform(corners: readonly number[], width: number, height: number) {
  const [x0,y0,x1,y1,x2,y2,x3,y3] = corners.map((v, i) => i % 2 ? v * height / 150 : v * width / 300);
  const dx1 = x1-x2, dy1 = y1-y2, dx2 = x3-x2, dy2 = y3-y2;
  const dx3 = x0-x1+x2-x3, dy3 = y0-y1+y2-y3;
  const det = dx1*dy2-dx2*dy1;
  const g = (dx3*dy2-dx2*dy3)/det, h = (dx1*dy3-dx3*dy1)/det;
  return new DOMMatrix([
    (x1-x0+g*x1)/width, (y1-y0+g*y1)/width, 0, g/width,
    (x3-x0+h*x3)/height, (y3-y0+h*y3)/height, 0, h/height,
    0, 0, 1, 0, x0, y0, 0, 1,
  ]).inverse().toString();
}

export function SpecimenOverlay({region, format, specimen, compare}: {region: Region; format: PlateFormat; specimen: PlateSpecimen; compare: boolean}) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [opacity, setOpacity] = useState(50);
  const [differences, setDifferences] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(entries[0].contentRect.width));
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  const plate = makePlate(region, format, {...samplePlate(region, format).parts, ...specimen.parts});
  const size = templateFor(region, format).size(resolveDesign(region, format), plate.parts);
  const ratio = size.width / size.height;
  return <>
    <div className="specimen-overlay" ref={frame} style={{aspectRatio: ratio}}>
      <img src={specimen.image} alt={'Rectified photograph · ' + specimen.imageAlt}
        onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
        style={{transform: width ? photoTransform(specimen.corners!, width, width / ratio) : undefined}}/>
      {compare && <div className="specimen-overlay__render" style={failed ? undefined : differences ? {mixBlendMode: 'difference'} : {opacity: opacity / 100}}>
        <PlateDrawing plate={plate}/>
      </div>}
    </div>
    {failed ? <p role="status">The source photograph could not be loaded.</p> :
      compare && <>
        <label className="specimen-blend">Reconstruction opacity · {opacity}%
          <input type="range" min="0" max="100" value={opacity} disabled={!loaded || differences}
            onChange={event => setOpacity(Number(event.target.value))}/>
        </label>
        <label className="specimen-differences"><input type="checkbox" checked={differences} disabled={!loaded}
          onChange={event => setDifferences(event.target.checked)}/> Show only the differences</label>
        {differences && <p>Black is where the photograph and the reconstruction agree. Wear, dirt and the camera’s colours show too.</p>}
      </>}
  </>;
}
