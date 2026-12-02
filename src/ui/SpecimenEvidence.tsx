import {useState} from 'react';
import {SpecimenOverlay} from './SpecimenOverlay';
import type {PlateFormat, PlateSpecimen, Region} from '../core/types';
import './specimens.css';

/** The same photograph and provenance in the editor and any embedding host. */
export function SpecimenEvidence({format, region, specimenId, onUse}: {format: PlateFormat; region?: Region; specimenId?: string | null; onUse(specimen: PlateSpecimen): void}) {
  const [selection, setSelection] = useState<string | undefined>(specimenId ?? undefined);
  const [compare, setCompare] = useState(false);
  if (!format.specimens?.length) return null;
  const specimen = format.specimens.find(item => item.id === selection) ?? format.specimens[0];
  return <section className="plate-specimens" aria-label="Photographed specimens">
    <h3>{format.specimens.length === 1 ? 'Photographed specimen' : 'Photographed specimens'}</h3>
    {format.specimens.length > 1 && <label className="specimen-select">Reference plate
      <select value={specimen.id} onChange={event => setSelection(event.target.value)}>
        {format.specimens.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>}
    <article key={specimen.id}>
      <figure>
        {region && specimen.corners && compare ? <SpecimenOverlay region={region} format={format} specimen={specimen}/> :
        <a href={specimen.image} target="_blank" rel="noreferrer" aria-label={`Open original photograph: ${specimen.title}`}>
          <img src={specimen.image} alt={specimen.imageAlt} loading="lazy" />
        </a>}
        <figcaption><a href={specimen.image} target="_blank" rel="noreferrer">{specimen.title} · source photograph</a></figcaption>
      </figure>
      {region && specimen.corners && <button type="button" className="plate-specimens__use"
        aria-pressed={compare} onClick={() => setCompare(!compare)}>{compare ? 'Show photograph' : 'Compare overlay'}</button>}
      <button type="button" className="plate-specimens__use" onClick={() => onUse(specimen)}>Use photographed example</button>
      <p>{specimen.observations}</p>
      {specimen.issuer && <p>Issuing authority: <a href={specimen.issuer.url} target="_blank" rel="noreferrer">{specimen.issuer.name}</a></p>}
      <details>
        <summary>Provenance and reconstruction limits</summary>
        <p>{specimen.provenance}</p>
        <p>{specimen.limitations}</p>
        {!!specimen.sources?.length && <ul>{specimen.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>}
      </details>
    </article>
  </section>;
}
