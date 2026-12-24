import { describe, expect, it } from 'vitest';
import type { SvgNode } from '../svg-scene';
import { buildDieText, closeBlocks, dieGlyph, dieRunWidth, type DieProfile } from './engine';
import { dieProfile } from './profiles';

const all = (n: SvgNode): SvgNode[] => [n, ...n.children.flatMap((c) => (typeof c === 'string' ? [] : all(c)))];
const run = (profile: DieProfile, text: string, maxWidth?: number) =>
  buildDieText({ text, profile, x: 0, baseline: 100, capHeight: 100, maxWidth, anchor: 'start', ink: '#000', role: 'serial' });
/** Middle of each character, in cap-height units. */
const centres = (profile: DieProfile, text: string, maxWidth?: number) => all(run(profile, text, maxWidth).node)
  .filter((n) => n.attrs['data-character'])
  .map((n) => Number(/translate\(([-\d.]+)/.exec(String(n.attrs.transform))![1]) + dieGlyph(profile, String(n.attrs['data-character']))!.advance / 2);

describe('equal die blocks', () => {
  it.each(['bc-straight-1928', 'bc-early-1940', 'bc-waldale', 'bc-astro-4'])('gives a 1 the same room as other figures on %s', (id) => {
    const profile = dieProfile(id), cell = profile.cell!;
    expect(dieGlyph(profile, '1')!.advance).toBeLessThan(dieGlyph(profile, '8')!.advance);
    const middles = centres(profile, '8118');
    for (let i = 1; i < 4; i++) expect(Math.abs(middles[i] - middles[i - 1] - cell)).toBeLessThan(1.1);
    // The run keeps its width and place whichever figures are typed.
    expect(Math.abs(dieRunWidth(profile, '111') - dieRunWidth(profile, '888'))).toBeLessThan(3.5);
  });

  it('closes a crowded run up before reducing its characters', () => {
    const profile = dieProfile('bc-straight-1928');
    const natural = dieRunWidth(profile, '101-830');
    const tight = run(profile, '101-830', natural - 20);
    expect(tight.fit).toBe('natural');
    expect(tight.height).toBe(100);
    expect(tight.width).toBeCloseTo(natural - 20, 3);
    const squeezed = run(profile, '101-830', 200);
    expect(squeezed.fit).toBe('reduced');
    expect(squeezed.width).toBeCloseTo(200, 6);
  });

  it('leaves dies without blocks at their own advances', () => {
    const profile = dieProfile('bc-legend-1940');
    expect(profile.cell).toBeUndefined();
    expect(closeBlocks(profile, ['BRITISH'], 1)).toBe(1);
    const advances = [...'BRITISH'].reduce((sum, c) => sum + dieGlyph(profile, c)!.advance, 0);
    expect(dieRunWidth(profile, 'BRITISH')).toBeCloseTo(advances + 6 * profile.params.tracking, 8);
  });
});
