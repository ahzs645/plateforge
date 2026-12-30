import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { britishColumbia } from '../../regions/canada';
import { kitDecal, kitPalette, kitRecipe } from '../../regions/canada/bc-kit';
import { createRng } from '../../core/random';
import type { Parts } from '../../core/types';
import { buildKitScene } from '../bc/kit';
import { buildBcLaterScene } from '../bc/later-scene';
import { buildBcScene, type BcDesign } from '../bc/scene';
import { serializeSvgNode, type SvgNode } from '../svg-scene';
import { buildDieText, dieGlyph, dieRunWidth } from './engine';
import { skeletonGlyph } from './skeleton';
import weights from './research-weights.json';
import { dieProfile } from './profiles';
import { installResearchRegistry, researchVariant, setResearchDiesEnabled, withResearchContext, type ResearchRegistry } from './research-dies';
import { applyResearchTypefaces } from './research-text';
import { BC_PASSENGER_RESEARCH_BINDINGS } from './research-policy';

const registry: ResearchRegistry = JSON.parse(readFileSync('src/templates/dies/research-registry.json', 'utf8'));
beforeAll(() => installResearchRegistry(registry));
afterAll(() => { setResearchDiesEnabled(true); installResearchRegistry(null); });

function scene(design: BcDesign, parts: Parts): SvgNode {
  if (!design.kit) return design.year >= 1964 ? buildBcLaterScene(design, parts, 't') : buildBcScene(design, parts, 't');
  const recipe = kitRecipe(String(design.kit));
  const selected = typeof parts.die === 'string' ? { ...recipe, serial: { ...recipe.serial, die: parts.die } } : recipe;
  return buildKitScene(selected, parts, { scope: 't', decal: kitDecal(recipe.id, parts), ...kitPalette(recipe.id, parts.palette) });
}
function byRole(root: SvgNode, role: string): SvgNode | undefined {
  if (root.attrs['data-role'] === role) return root;
  for (const child of root.children) {
    if (typeof child === 'string') continue;
    const found = byRole(child, role);
    if (found) return found;
  }
}
const render = (design: BcDesign, parts: Parts) => serializeSvgNode(withResearchContext(design.formatId, () => applyResearchTypefaces(scene(design, parts))));
const designOf = (id: string) => {
  const format = britishColumbia.formats.find((f) => f.id === id)!;
  return { format, design: { ...britishColumbia.design, ...format.design } as unknown as BcDesign };
};
const glyphPath = (unit: string, char: string) => registry.glyphs[registry.units[unit].glyphs[char]][1] as string;
const all = (node: SvgNode): SvgNode[] => [node, ...node.children.flatMap(c => typeof c === 'string' ? [] : all(c))];

describe('research dies in the B.C. renderer', () => {
  it('renders every format with research lettering, falling back for unobserved characters', () => {
    const withResearch = new Set<string>();
    for (const format of britishColumbia.formats) {
      const design = { ...britishColumbia.design, ...format.design } as unknown as BcDesign;
      for (let i = 0; i < 6; i++) {
        const parts = format.generate(createRng(`research-dies:${format.id}:${i}`));
        if (format.validate?.(parts)) continue;
        const svg = render(design, parts);
        expect(svg).not.toMatch(/NaN|Infinity/);
        if (svg.includes('data-source="research"')) withResearch.add(format.id);
      }
    }
    // Most municipal and bicycle plates draw their own measured dies, which opt out of research lettering;
    // so do the Oakalla serials of 1955–78 and all those of the flag plates and later, drawn from the median of their photographs.
    expect(withResearch.size).toBeGreaterThan(160);
  });

  it('uses the best-ranked unit for the format and keeps production glyphs elsewhere', () => {
    const { design } = designOf('1940');
    const unit = registry.bindings['1940']['bc-early-1940'][0];
    const char = Object.keys(registry.units[unit].glyphs).find((c) => /\d/.test(c))!;
    const p = withResearchContext(design.formatId, () => dieProfile('bc-early-1940'));
    expect(p.evidence.status).toBe('research-candidate');
    expect(dieGlyph(p, char)!.paths[0]).toBe(glyphPath(unit, char));
    const unobserved = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].find((c) => !p.researchChars!.has(c))!;
    expect(dieGlyph(p, unobserved)).toEqual(dieGlyph(dieProfile('bc-early-1940'), unobserved));
  });

  it('leaves dies untouched outside a plate render or when switched off', () => {
    const { format, design } = designOf('1940');
    expect(dieProfile('bc-early-1940').evidence.status).not.toBe('research-candidate');
    const parts = format.generate(createRng('research-toggle'));
    const on = render(design, parts);
    setResearchDiesEnabled(false);
    const off = render(design, parts);
    for (const plain of [off, serializeSvgNode(scene(design, parts))]) expect(plain).not.toContain('data-source="research"');
    expect(on).toContain('data-source="research"');
    setResearchDiesEnabled(true);
    expect(on).not.toBe(off);
  });

  it('keeps the 1951 strip alphabet independent of serial fonts and research candidates in every mounting view', () => {
    const { design } = designOf('1951');
    // Exercise the real registry binding that previously replaced the strip alphabet.
    expect(registry.bindings['1951']['bc-strip-1951'].length).toBeGreaterThan(0);
    try {
      for (const serial of ['79-583', '217-639']) {
        setResearchDiesEnabled(false);
        const reference = byRole(scene(design, { serial, lettering: 'die', renewal: 'loose' }), 'renewal-legend')!;
        const expected = serializeSvgNode(reference);
        for (const research of [false, true]) {
          setResearchDiesEnabled(research);
          for (const lettering of ['die', 'default', 'semicircular', 'squarish', 'oval', 'hybrid']) {
            for (const renewal of ['on-plate', 'loose', 'top']) {
              const root = withResearchContext(design.formatId, () => applyResearchTypefaces(scene(design,
                { serial, lettering, renewal, tabSerial: '250001' })));
              const legend = byRole(root, 'renewal-legend')!;
              expect(legend.tag).toBe('g');
              expect(serializeSvgNode(legend)).toBe(expected);
              expect(byRole(root, 'tab-serial')!.children[0]).toBe('250001');
            }
          }
        }
      }
    } finally { setResearchDiesEnabled(true); }
  });

  it('uses shared passenger alphabets for collector numbering while preserving its Harrington inscriptions', () => {
    const ids = ['collector-passenger', 'collector-passenger-dual', 'collector-multi',
      'collector-motorcycle', 'collector-motorcycle-multi'];
    for (const id of ids) {
      const {format, design} = designOf(id);
      const recipe = kitRecipe(String(design.kit));
      for (const die of ['bc-astro-4', 'bc-waldale']) {
        const parts = {...format.generate(createRng(id)), die};
        const selected = {...recipe, serial: {...recipe.serial, die}};
        const root = withResearchContext(id, () => applyResearchTypefaces(buildKitScene(selected, parts, {scope: 'collector-test'})));
        // The small plates carry Waldale's heavier letters.
        const passenger = recipe.serial.profiles?.[die] ?? dieProfile(die);
        for (const role of ['legend-top', 'legend-left', 'legend-right']) {
          const legend = byRole(root, role)!;
          expect(legend.attrs['data-die']).toBe('bc-harrington-collector');
          expect(all(legend).some(n => n.attrs['data-source'] === 'research')).toBe(false);
        }
        const serial = byRole(root, 'serial')!;
        for (const glyph of all(serial).filter(n => n.attrs['data-character'])) {
          const char = String(glyph.attrs['data-character']);
          const paths = glyph.children.filter((n): n is SvgNode => typeof n !== 'string' && n.tag === 'path').map(n => n.attrs.d);
          expect(paths, `${id} ${die} ${char}`).toEqual(dieGlyph(passenger, char)!.paths);
        }
        const separator = byRole(root, 'serial-separator');
        expect(all(separator!).some(n => n.attrs['data-part'] === 'collector-wave' && n.attrs.fill === 'currentColor')).toBe(true);
      }
    }
  });

  it.each(['1985-flag', '2001-flag', '2025-flag', 'sample-flag', 'souvenir-bc0000', 'prop-flag-xqz', 'commercial-flag', 'commercial-flag-2008',
    'farm-tractor-flag', 'farm-truck-flag', 'farm-truck-2025', 'trailer-comm-flag', 'trailer-floater-flag'])(
    'never replaces the photographed letters of %s with research lettering', (id) => {
      const { format, design } = designOf(id);
      for (const die of ['bc-astro-1', 'bc-astro-2', 'bc-astro-3', 'bc-astro-4', 'bc-waldale']) {
        const parts = { ...format.generate(createRng(`photographed-${id}`)), die };
        const root = withResearchContext(id, () => scene(design, parts)), own = dieProfile(die);
        expect(withResearchContext(id, () => dieProfile(die)), `${id} ${die}`).toBe(own);
        for (const glyph of all(root).filter(n => n.attrs['data-character'] && String(n.attrs['data-role'] ?? 'serial').startsWith('serial'))) {
          expect(glyph.attrs['data-source'], `${id} ${die}`).not.toBe('research');
        }
        const serial = byRole(root, 'serial')!;
        for (const glyph of all(serial).filter(n => n.attrs['data-character'])) {
          const char = String(glyph.attrs['data-character']);
          const paths = glyph.children.filter((n): n is SvgNode => typeof n !== 'string' && n.tag === 'path').map(n => n.attrs.d);
          expect(paths, `${id} ${die} ${char}`).toEqual(dieGlyph(own, char)!.paths);
        }
      }
    });

  it('keeps a digit contour and advance stable when the serial is edited, measured or split', () => {
    withResearchContext('1940', () => {
      const profile = dieProfile('bc-early-1940'), zero = dieGlyph(profile, '0')!;
      for (const text of ['0', '06', '10', '201']) {
        for (const role of ['x', 'serial-left', 'serial-right', 'serial']) {
          const run = buildDieText({ text, profile, x: 0, baseline: 100, capHeight: 100, anchor: 'start', ink: '#000', role });
          const glyph = all(run.node).find(n => n.attrs['data-character'] === '0')!;
          expect(glyph.attrs['data-research-unit']).toBe(profile.researchSourceUnits!['0']);
          expect(glyph.children.filter((n): n is SvgNode => typeof n !== 'string' && n.tag === 'path').map(n => n.attrs.d)).toEqual(zero.paths);
          expect(run.width).toBeCloseTo(dieRunWidth(profile, text), 8);
        }
      }
    });
  });

  it('builds a letter no photograph shows at the weight of the photographed ones', () => {
    const { format, design } = designOf('2025-flag'), own = dieProfile('bc-waldale');
    const root = scene(design, { ...format.generate(createRng('new-series-letters')), serial: 'A12-3UZ', die: 'bc-waldale' });
    const z = all(byRole(root, 'serial')!).find(n => n.attrs['data-character'] === 'Z')!;
    expect(z.attrs['data-provenance']).toBe('constructed');
    expect(z.children.filter((n): n is SvgNode => typeof n !== 'string' && n.tag === 'path').map(n => n.attrs.d))
      .toEqual(skeletonGlyph('Z', { ...own.params, stroke: own.constructedStroke! })!.paths);
  });

  it('leaves other classes their own bindings, never the passenger pool', () => {
    let checked = 0;
    for (const format of ['commercial-1949', 'farm-tractor-1948', 'trade-dealer-1950', 'trailer-1949']) {
      expect(BC_PASSENGER_RESEARCH_BINDINGS[format]).toBeUndefined();
      const profile = withResearchContext(format, () => dieProfile('bc-early-1940'));
      for (const [char, id] of Object.entries(profile.researchSourceUnits ?? {})) {
        // Ranking is kept among the units of one weight: the format's own bindings.
        expect(registry.bindings[format]['bc-early-1940']).toContain(id);
        expect(Object.hasOwn(registry.units[id].glyphs, char)).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('has a weight for every registry outline', () => {
    expect(weights).toHaveLength(registry.glyphs.length);
  });

  it('draws a word in one stroke weight', () => {
    const weigh = (unit: string, char: string) => weights[registry.units[unit].glyphs[char]];
    for (const [format, die, role, text] of [
      ['veteran-passenger', 'bc-waldale', 'serial', '002VAR'], ['olympic-motorcycle', 'bc-waldale', 'serial-right', '5660'],
      ['municipal-city-chilliwack', 'municipal-legend', 'legend-1', 'CHILLIWHACK'], ['personalized-motorcycle', 'bc-waldale', 'serial', 'ALL4ME'],
    ]) {
      const profile = withResearchContext(format, () => researchVariant(dieProfile(die), role, text));
      const drawn = [...text].map((c) => (profile.researchSourceUnits?.[c] ? weigh(profile.researchSourceUnits[c], c) : profile.constructedStroke!));
      expect(Math.max(...drawn) / Math.min(...drawn), `${format} ${text}`).toBeLessThan(1.4);
    }
  });

  it('does not use an M or W whose counters filled in when it was traced', () => {
    const unit = 'research-city-chilliwack-city-1-smooth-r1';
    expect(Object.hasOwn(registry.units[unit].glyphs, 'W')).toBe(true);
    const profile = withResearchContext('municipal-city-chilliwack', () => researchVariant(dieProfile('municipal-legend'), 'legend-1', 'CHILLIWHACK'));
    expect(profile.researchSourceUnits?.W).not.toBe(unit);
  });

  it('keeps the review policy restricted to recorded serial units', () => {
    for (const [format, profiles] of Object.entries(BC_PASSENGER_RESEARCH_BINDINGS)) {
      for (const [die, units] of Object.entries(profiles)) {
        for (const unit of units) {
          expect(registry.units[unit]?.role, `${format} ${die} ${unit}`).toBe('serial');
          expect(registry.bindings[format]?.[die], `${format} ${die} ${unit}`).toContain(unit);
        }
      }
    }
  });

  it('drops a previous context’s merged research when a protected pool has no eligible source', () => {
    const production = dieProfile('bc-early-1940');
    const inherited = withResearchContext('1941', () => dieProfile('bc-early-1940'));
    expect(inherited.researchChars?.size).toBeGreaterThan(0);
    try {
      // Both an absent archive binding and a binding containing only another
      // class must fall back safely, even when given an already merged profile.
      for (const candidates of [[], ['research-later-class-motorcycle-waldale']]) {
        installResearchRegistry({ ...registry, bindings: { ...registry.bindings,
          '1940': { ...registry.bindings['1940'], 'bc-early-1940': candidates } } });
        const selected = withResearchContext('1940', () => researchVariant(inherited, 'serial', '12'));
        expect(selected).toBe(production);
        expect(selected.researchSourceUnits).toBeUndefined();
        expect(dieGlyph(selected, '1')).toEqual(dieGlyph(production, '1'));
      }
    } finally { installResearchRegistry(registry); }
  });

  it('skews only production fallbacks on slanted dies', () => {
    const id = Object.keys(registry.bindings).find((fid) => Object.keys(registry.bindings[fid]).some((k) => dieProfileSafe(k)?.slant))!;
    const key = Object.keys(registry.bindings[id]).find((k) => dieProfileSafe(k)?.slant)!;
    const p = withResearchContext(id, () => dieProfile(key));
    expect(p.slant).toBeUndefined();
    expect(p.fallbackSlant).toBe(dieProfile(key).slant);
  });
});

function dieProfileSafe(id: string) {
  try { return dieProfile(id); } catch { return null; }
}
