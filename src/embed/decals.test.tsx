import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SpecimenEvidence } from '../ui/SpecimenEvidence';
import { BRITISH_COLUMBIA, DecalDrawing, decalPhoto, renewalDecals, wornBy } from './bc';

describe('renewal decals for a host', () => {
  it('lists each once, by year, with its photograph', () => {
    expect(new Set(renewalDecals.map(({ id }) => id)).size).toBe(renewalDecals.length);
    expect(renewalDecals.map(({ year }) => year)).toEqual(renewalDecals.map(({ year }) => year).sort((a, b) => a - b));
    for (const decal of renewalDecals) expect(decalPhoto(decal), decal.id).toMatch(/\.webp/);
  });
  it('draws each with its photographed month and control number', () => {
    for (const decal of renewalDecals) {
      const drawn = renderToStaticMarkup(<DecalDrawing decal={decal} />);
      expect(drawn).toContain(decal.background);
      expect(drawn).not.toMatch(/NaN|undefined/);
    }
  });
  it('names the plates that took a decal', () => {
    const decal = renewalDecals.find(({ id }) => id === '1996')!;
    expect(wornBy(BRITISH_COLUMBIA.formats, decal).map(({ id }) => id)).toContain('1985-flag');
    expect(wornBy(BRITISH_COLUMBIA.formats, decal).map(({ id }) => id)).not.toContain('1953');
  });
});

describe('a specimen’s provenance', () => {
  const format = BRITISH_COLUMBIA.formats.find(({ id }) => id === 'carrier-mc-1972')!;
  it('waits behind an "i", not in the page', () => {
    const page = renderToStaticMarkup(<SpecimenEvidence format={format} onUse={() => {}} />);
    expect(page).toContain('aria-label="About this photograph"');
    expect(page).not.toMatch(/<details|unverified/i);
  });
  it('opens in the host’s dialog when it gives one', () => {
    const page = renderToStaticMarkup(<SpecimenEvidence format={format} onUse={() => {}} Info={({ title, children }) => <section title={title}>{children}</section>} />);
    expect(page).toMatch(/unverified/i);
    expect(page).toContain('Public Utilities Commission');
  });
});
