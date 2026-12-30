import { asciiDigits } from '../regions/asia/plate-script';
import { useState } from 'react';
import type { Parts } from '../core/types';
import { findCodes, iqCodes, irCodes } from '../library/world/west-asia';
import { IRAQ_CODE_NOTES, IRAQ_CODE_EVIDENCE } from '../regions/asia/iraq-data';
import { convertKrgSerial, KRG_TRANSITION_SOURCES } from '../regions/asia/iraq-transition';
import krg from '../regions/asia/iraq-krg-sources.json';
import { IRAN_SOURCES } from '../regions/asia/iran-data';
import { ENERGY_GALLERY, ENERGY_REPORT } from '../templates/iran-energy';
import { INCHEH_SOURCE, IRAN_ZONE_EVENTS, QESHM_INSTALLATION, ZONE_BOARD } from '../templates/iran-unified-zones';

export type OpenPlate = (region: string, format: string, initial?: Parts) => void;
const iraqSources = [
  { title: 'Francoplaque · Iraqi albums and historical archive', url: 'https://francoplaque.fr/as/159-irq' },
  ...Object.values(IRAQ_CODE_EVIDENCE), ...Object.values(krg),
  { title: 'Regulation 17 of 1970 · Arabic transcription, article 9', url: 'https://wiki.dorar-aliraq.net/iraqilaws/law/6283.html' },
];
const iranSources = [
  { title: 'Francoplaque · Iranian albums and historical archive', url: 'https://francoplaque.fr/as/158-ir' },
  ...IRAN_SOURCES, INCHEH_SOURCE,
  { title: 'Global Plate Collector · 84 regional codes', url: 'https://globalplatecollector.com/plates/iran' },
  { title: 'Persian Wikipedia · Tehran and Alborz, secondary', url: 'https://fa.wikipedia.org/wiki/پلاک_وسایل_نقلیه_استان‌های_تهران_و_البرز' },
  { title: 'Car Tech · Iranian city and province lists, secondary', url: 'https://car-tech.ir/news/1409/جدول-کامل-شماره-پلاک-شهرهای-ایران؛-کد-پلاک-هر-استان-و-شهرستان' },
  ...[ENERGY_GALLERY, ENERGY_REPORT, ZONE_BOARD, QESHM_INSTALLATION, ...IRAN_ZONE_EVENTS.flatMap(x => [...x.sources])].map(s => ({ title: s.label, url: s.url })),
  { title: 'UNIDO · 1348 SH passenger numbering change, printed p. 22', url: 'https://downloads.unido.org/ot/46/83/4683886/00001-10000_01069.pdf#page=36' },
];
function SourceList({ sources }: { sources: { title: string; url: string }[] }) {
  const unique = [...new Map(sources.map(s => [s.url, s])).values()];
  return <ul className="world-sources">{unique.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a></li>)}</ul>;
}

function KrgConversion({ onOpen }: { onOpen: OpenPlate }) {
  const [value, setValue] = useState('123456');
  const [governorate, setGovernorate] = useState('22');
  const result = convertKrgSerial(value);
  return <details className="world-fold">
    <summary>Convert an older Kurdistan number</summary>
    <p>Try the 2022 conversion for a previous numeric plate. Special allocations and auctions can differ.</p>
    <div className="world-controls">
      <label>Previous number<input dir="ltr" inputMode="numeric" value={value} placeholder="1–999999" onChange={e => setValue(e.target.value)} /></label>
      <label>Governorate<select value={governorate} onChange={e => setGovernorate(e.target.value)}>
        {iqCodes.filter(c => c.kind === 'Kurdistan').map(c => <option key={c.code} value={c.code}>{c.code} · {c.title}</option>)}
      </select></label>
    </div>
    <div aria-live="polite">{result ? <>
      <p><strong className="world-conversion" dir="ltr">{governorate} {result.letter} {result.serial}</strong> {result.reason}</p>
      <button className="btn" onClick={() => onOpen('iraq', 'krg-2022-private-long', { governorate, letter: result.letter, serial: result.serial })}>Edit converted example</button>
    </> : <p>Enter one to six digits with no leading zero.</p>}</div>
    <SourceList sources={KRG_TRANSITION_SOURCES} />
  </details>;
}

export function AllocationLookup({ area, onOpen }: { area: 'IQ' | 'IR'; onOpen: OpenPlate }) {
  const iq = area === 'IQ';
  const all = iq ? iqCodes : irCodes;
  const [term, setTerm] = useState('');
  const [kind, setKind] = useState('');
  const matches = findCodes(all, term, kind);
  const pending = !iq && (!kind || kind === 'Car') && ['70', '80', '90'].includes(asciiDigits(term.trim()));
  const incheh = !iq && (!kind || kind === 'Free zone') && /^(61|62|63|inche.*|golestan|اینچه.*|گلستان)$/i.test(asciiDigits(term.trim()));
  return <section className="world-block world-lookup">
    <h3>{iq ? 'Governorate codes' : 'Province and free-zone codes'}</h3>
    <p>{iq ? IRAQ_CODE_NOTES : 'Read the two-digit cell in the context of the plate class. The same number can mean a province on an ordinary car and a different place on a free-zone plate. Motorcycle codes have three digits.'}</p>
    <div className="world-controls">
      <label>Find a local code or place
        <input type="search" dir="auto" value={term} onChange={e => setTerm(e.target.value)}
          placeholder={iq ? '28, ٢٢, بغداد, هەولێر…' : '72, ۳۲, تهران, Tabas…'} />
      </label>
      <label>Plate system<select value={kind} onChange={e => setKind(e.target.value)}><option value="">All systems</option>
        {[...new Set(all.map(c => c.kind))].map(k => <option key={k} value={k}>{k} ({all.filter(c => c.kind === k).length})</option>)}
      </select></label>
    </div>
    <p role="status">{matches.length} of {all.length} entries · Select a code to open an example with that value.</p>
    <div className="world-codes" tabIndex={0} role="region" aria-label="Local registration codes">
      {matches.map(c => <button className="world-code" key={c.kind + c.code} onClick={() =>
        onOpen(iq ? 'iraq' : 'iran', c.format, { [iq ? 'governorate' : 'code']: c.code })}>
        <b dir="ltr">{c.code}</b>
        <span>{c.title} <bdi lang={iq ? 'ar' : 'fa'}>{c.native}</bdi>{c.note && <small>{c.note}</small>}</span>
        <span>{c.kind} →</span>
      </button>)}
      {pending && <p>Some Persian-language lists associate this number with Tehran. The ordinary car allocation remains unverified.</p>}
      {incheh && <p>The ministry lists <a href={INCHEH_SOURCE.url} target="_blank" rel="noreferrer">61, 62 and 63 for Incheh Borun</a>. Individual class assignments and a clear view are still needed.</p>}
      {!matches.length && !pending && !incheh && <p>No match in this table. Try a different system or spelling.</p>}
    </div>
    {iq && <KrgConversion onOpen={onOpen} />}
    <details className="world-fold">
      <summary>Evidence and limitations</summary>
      <p>{iq ? 'A publication or installation date documents a specific observation. The ministry drawings apply to the Kurdistan Region. The news sources differ on some federal codes.'
        : 'The table covers private car allocations, selected zone examples and motorcycle codes. Shared codes can require the series letter, county and year. The 2017 displays do not establish when each zone began issuing plates.'}</p>
      {!iq && <p>Plate Atlas and the editor list the same 86 ordinary car codes. Global Plate Collector omits 50 and 60. Persian Wikipedia also reports 70. Car Tech lists 70, 80 and 90. The hybrid launch plate shows 70. The lookup keeps that example separate from ordinary allocations.</p>}
      <SourceList sources={iq ? iraqSources : iranSources} />
    </details>
  </section>;
}
