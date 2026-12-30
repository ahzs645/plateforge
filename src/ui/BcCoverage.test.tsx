import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { coverageMatches, parseCoverageManifest } from '../library/coverage';
import { britishColumbia } from '../regions/canada';
import { DesignList } from './BcCoverage';

const manifest = parseCoverageManifest(JSON.parse(readFileSync('public/data/reference-library/bc-coverage.json', 'utf8')));
const labels = new Map(britishColumbia.formats.map((f) => [f.id, f.label]));
const links = (topic: string, ids: string[], expanded: boolean, query = '') => renderToStaticMarkup(
  <DesignList topic={topic} ids={ids} labels={labels} name={topic} expanded={expanded} toggle={() => {}} query={query} />,
);

describe('coverage design links', () => {
  it('previews six designs and exposes every editor when expanded', () => {
    for (const { id, formats } of manifest.records) {
      if (!formats?.length) continue;
      const preview = links(id, formats, false);
      const all = links(id, formats, true);
      expect(preview.includes('aria-expanded="false"')).toBe(formats.length > 6);
      expect(all.includes('aria-expanded="true"')).toBe(formats.length > 6);
      for (const [i, format] of formats.entries()) {
        const href = 'href="#/ca-bc/' + format + '"';
        expect(preview.includes(href)).toBe(i < 6 && !format.startsWith('('));
        expect(all.includes(href)).toBe(!format.startsWith('('));
      }
    }
  });
  it('brings a hidden result to the front without changing the original order', () => {
    const topic = manifest.records.find((r) => r.id === 'bicycles')!;
    const query = 'bicycle-williams-lake';
    expect(coverageMatches(topic, query)).toBe(true);
    const ids = Object.freeze([...topic.formats!]);
    expect(links(topic.id, topic.formats!, false, query)).toContain('#/ca-bc/' + query);
    expect(topic.formats).toEqual(ids);
  });
});
