import type {PlateFormat, PlateSpecimen} from '../core/types';
import './specimens.css';

/** The same photograph and provenance in the editor and any embedding host. */
export function SpecimenEvidence({format, onUse}: {format: PlateFormat; onUse(specimen: PlateSpecimen): void}) {
  if (!format.specimens?.length) return null;
  return <section className="plate-specimens" aria-label="Photographed specimens">
    <h3>Photographed specimen</h3>
    {format.specimens.map(specimen => <article key={specimen.id}>
      <figure>
        <a href={specimen.image} target="_blank" rel="noreferrer" aria-label={`Open original photograph: ${specimen.title}`}>
          <img src={specimen.image} alt={specimen.imageAlt} loading="lazy" />
        </a>
        <figcaption>{specimen.title} · source photograph</figcaption>
      </figure>
      <button type="button" className="plate-specimens__use" onClick={() => onUse(specimen)}>Use photographed example</button>
      <p>{specimen.observations}</p>
      {specimen.issuer && <p>Issuing authority: <a href={specimen.issuer.url} target="_blank" rel="noreferrer">{specimen.issuer.name}</a></p>}
      <details>
        <summary>Provenance and reconstruction limits</summary>
        <p>{specimen.provenance}</p>
        <p>{specimen.limitations}</p>
        {!!specimen.sources?.length && <ul>{specimen.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>}
      </details>
    </article>)}
  </section>;
}
