import {useState, type ComponentType} from 'react';
import {InfoDialog, type InfoDialogProps} from './InfoDialog';
import {SpecimenOverlay} from './SpecimenOverlay';
import type {Parts, PlateFormat, PlateSpecimen, Region} from '../core/types';
import './specimens.css';

const views = {
  original: 'Original',
  rectified: 'Rectified',
  overlay: 'Overlay',
} as const;
type PhotoView = keyof typeof views;

/**
 * The same photograph and provenance in the editor and any embedding host. What is known of the photograph
 * waits behind an "i"; `Info` lets a host open it in a dialog of its own.
 */
export function SpecimenEvidence({format, region, specimenId, parts, onUse, Info = InfoDialog}: {format: PlateFormat; /** What the plate shows now: the button to copy the photograph goes once it matches. */ parts?: Parts; region?: Region; specimenId?: string | null; onUse(specimen: PlateSpecimen): void; Info?: ComponentType<InfoDialogProps>}) {
  const [selection, setSelection] = useState<string | undefined>(specimenId ?? undefined);
  const [view, setView] = useState<PhotoView>('rectified');
  if (!format.specimens?.length) return null;
  const specimen = format.specimens.find(item => item.id === selection) ?? format.specimens[0];
  const shown = parts && Object.entries(specimen.parts).every(([key, value]) => parts[key] === value);
  const registered = Boolean(region && specimen.corners);
  return <section className="plate-specimens" aria-label="Photographed specimens">
    <div className="plate-specimens__head">
      <h3>{format.specimens.length === 1 ? 'Photographed specimen' : 'Photographed specimens'}</h3>
      <Info key={specimen.id} title="About this photograph">
        <p>{specimen.observations}</p>
        {specimen.issuer && <p>Issuing authority: <a href={specimen.issuer.url} target="_blank" rel="noreferrer">{specimen.issuer.name}</a></p>}
        <p>{specimen.provenance}</p>
        <p>{specimen.limitations}</p>
        {registered && <p>The outline on the original marks the four estimated shell corners used to rectify the photograph.</p>}
        {!!specimen.sources?.length && <ul>{specimen.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>}
      </Info>
    </div>
    {format.specimens.length > 1 && <label className="specimen-select">Reference plate
      <select value={specimen.id} onChange={event => { setSelection(event.target.value); setView('rectified'); }}>
        {format.specimens.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>}
    <article key={specimen.id}>
      {registered && <div className="specimen-views" role="group" aria-label="Photograph view">
        {(Object.keys(views) as PhotoView[]).map(mode =>
          <button key={mode} type="button" className="plate-specimens__use" aria-pressed={view === mode}
            onClick={() => setView(mode)}>{views[mode]}</button>)}
      </div>}
      <figure>
        {region && specimen.corners && view !== 'original' ? <SpecimenOverlay region={region} format={format} specimen={specimen} compare={view === 'overlay'}/> :
        <a className="specimen-original" href={specimen.image} target="_blank" rel="noreferrer" aria-label={`Open original photograph: ${specimen.title}`}>
          <img src={specimen.image} alt={specimen.imageAlt} loading="lazy" />
          {registered && <svg aria-hidden="true" viewBox="0 0 300 150" preserveAspectRatio="none">
            <polygon points={specimen.corners!.join(' ')} fill="none" stroke="#13252a" strokeWidth="3" vectorEffect="non-scaling-stroke"/>
            <polygon points={specimen.corners!.join(' ')} fill="none" stroke="#5aeee0" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
          </svg>}
        </a>}
        <figcaption><a href={specimen.image} target="_blank" rel="noreferrer">{specimen.title} · open original photograph</a></figcaption>
      </figure>
      {!shown && <button type="button" className="plate-specimens__use" onClick={() => onUse(specimen)}>Use photographed example</button>}
    </article>
  </section>;
}
