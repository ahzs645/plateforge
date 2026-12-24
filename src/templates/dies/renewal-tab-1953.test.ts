import { describe, expect, it } from 'vitest';
import '../../regions/canada/bc-vehicles';
import { kitRecipe } from '../../regions/canada/bc-kit';
import { buildKitScene } from '../bc/kit';
import { buildBcScene } from '../bc/scene';
import { serializeSvgNode } from '../svg-scene';
import { dieGlyph, dieSupports } from './engine';
import { dieProfile } from './profiles';

const tab = (year: number) => serializeSvgNode(buildBcScene({ year }, { serial: '12-345', lettering: 'die', renewal: 'loose' }, 'tab'));

describe('the 1953 and 1954 renewal tabs', () => {
  it('strike one even, round-ended line on passenger tabs', () => {
    const die = dieProfile('bc-tab-1953');
    expect(dieSupports(die, '534')).toBe(true);
    for (const figure of '534') expect(dieGlyph(die, figure)).toMatchObject({ cap: 'round' });
    expect(die.allowResearchReplacement).toBe(false); // an older tracing must not replace them
  });
  it('give the commercial tab its own smaller 5 and 3, and no figure that was never seen', () => {
    const passenger = dieProfile('bc-tab-1953'), commercial = dieProfile('bc-commercial-tab-1953');
    for (const figure of '53') expect(dieGlyph(commercial, figure)!.advance).toBeLessThan(dieGlyph(passenger, figure)!.advance);
    expect(dieSupports(commercial, '4')).toBe(false);
    const svg = serializeSvgNode(buildKitScene(kitRecipe('commercial-1953-tab'), { serial: 'C29-419' }, {}));
    expect(svg).toContain('data-die="bc-commercial-tab-1953"');
    expect(svg).not.toContain('data-die="bc-tab-1953"');
  });
  it('keep the 5 in one place in both years', () => {
    const left = (svg: string) => { const [, x] = /data-die="bc-tab-1953".*?translate\(([\d.]+) /.exec(svg)!; return Number(x); };
    expect(left(tab(1953))).toBeCloseTo(12.5, 1);
    expect(left(tab(1954))).toBeCloseTo(12.5, 1);
  });
  it('are marked as beads; the 1951 strip and the bases are not', () => {
    for (const year of [1953, 1954]) expect(tab(year)).toContain('data-relief-profile="bead"');
    expect(tab(1951)).not.toContain('data-relief-profile');
    const base = serializeSvgNode(buildBcScene({ year: 1953 }, { serial: '12-345', renewal: 'base-only' }, 'base'));
    expect(base).not.toContain('data-relief-profile');
    expect(serializeSvgNode(buildKitScene(kitRecipe('commercial-1952'), { serial: 'C29-419' }, { tokens: { yy: '52' } }))).not.toContain('data-relief-profile');
  });
});
