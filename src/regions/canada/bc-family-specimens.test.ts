import {expect, it} from 'vitest';
import {samplePlate} from '../../ui/samples';
import {britishColumbia} from './index';
import {kitPalette, kitRecipe} from './bc-kit';

it('loads every recorded B.C. example with the fields its format accepts', () => {
  for (const format of britishColumbia.formats) {
    const examples = format.specimens ?? [];
    expect(new Set(examples.map(s => s.id)).size).toBe(examples.length);
    for (const example of examples) {
      const parts = {...samplePlate(britishColumbia, format).parts, ...example.parts};
      expect(format.validate?.(parts) ?? null, format.id + '/' + example.id).toBeNull();
      if (!example.corners) continue;
      expect(example.corners.length).toBe(8);
      const pts = Array.from({length: 4}, (_, i) => example.corners!.slice(2*i, 2*i+2));
      for (let i=0; i<4; i++) {
        const [a,b,c] = [pts[i],pts[(i+1)%4],pts[(i+2)%4]];
        expect((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]), example.id).toBeGreaterThan(0);
      }
    }
  }
});

it.each(['bicycle-prince-george-1953', 'bicycle-oak-bay-shield', 'ham-radio-2014-flag'])(
  'keeps the original photograph for %s when its physical shell cannot be registered', id => {
    const specimen = britishColumbia.formats.find(format => format.id === id)?.specimens?.[0];
    expect(specimen?.image).toMatch(/^https:/);
    expect(specimen?.corners).toBeUndefined();
  },
);

it.each([
  ['industrial-logging-1972', '1978', 'T15-335', '31-5-78'],
  ['industrial-logging-1972', '1979', 'T26-443', '31-8-79'],
  ['industrial-logging-1980', '1981', 'T12-888', '31-3-81'],
  ['industrial-logging-1984', '', 'T94-077', '31.12.84'],
  ['industrial-logging-1985', '1987', 'T1-8424', 'MAR. 31, 1987'],
  ['industrial-logging-1985', '1988', 'T6-6565', 'SEPT. 30, 1988'],
])('prints the photographed expiry for %s %s %s', (id, palette, serial, expiry) => {
  const tokens = kitRecipe(id).legendTokens!({serial, palette}, kitPalette(id, palette).tokens?.yyyy);
  expect(tokens.expiry).toBe(expiry);
});
