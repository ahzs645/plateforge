import { describe, expect, it } from 'vitest';
import { kitRecipe } from '../../regions/canada/bc-kit';
import '../../regions/canada/bc-specialty';
import { buildKitScene } from './kit';
import { serializeSvgNode } from '../svg-scene';
import { BC_PARKS_LETTERS } from './bc-parks-wordmark';
import wordmark from './bc-parks-wordmark.json';

describe('BC Parks wordmark on the parks plates', () => {
  it('is the logo’s own letters on every parks plate, not a typeface', () => {
    expect(BC_PARKS_LETTERS.map(({ char }) => char).join('')).toBe('BCParks');
    expect(wordmark.source.sha256).toMatch(/^[0-9a-f]{64}$/);
    for (const [id, serial] of [['parks-kermode', 'PA033A'], ['parks-purcell', 'PK033A'], ['parks-porteau', 'PW033A'], ['parks-prototype', '000000']]) {
      const svg = serializeSvgNode(buildKitScene(kitRecipe(id), { serial }));
      for (const { d } of BC_PARKS_LETTERS) expect(svg, id).toContain(d);
      expect(svg, id).not.toMatch(/>BC Parks<\/text>/);
    }
  });
  it('sits where ICBC’s plate images have it', () => {
    const art = kitRecipe('parks-kermode').art!.find((one) => one.art === 'bc-parks-wordmark')!;
    expect(art.x).toBeCloseTo(217.7, 0);
    expect(art.x + art.width).toBeCloseTo(280.9, 0);
    // Letters stand on 128.5 mm; the round ones dip a little below it.
    expect(art.y + art.height).toBeGreaterThan(128.5);
    expect(art.y + art.height).toBeLessThan(129);
  });
});
