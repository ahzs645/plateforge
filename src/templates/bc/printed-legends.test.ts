import { describe, expect, it } from 'vitest';
import lines from './printed-legends.json';
import { printed, printedWithShadow } from './printed-legends';

describe('printed legends', () => {
  it('names a photograph or an open-licence typeface for every line', () => {
    for (const [id, { source }] of Object.entries(lines) as [string, { source: { kind: string; photos?: string[]; font?: string } }][]) {
      if (source.kind === 'typeface') expect(source.font, id).toContain('SIL OFL');
      else { expect(source.photos?.length, id).toBeGreaterThan(0); expect(source.photos!.every((url) => url?.startsWith('https://')), id).toBe(true); }
    }
  });
  it('scales a line uniformly and keeps its capitals on the baseline', () => {
    const natural = printed('olympic-slogan', { x: 150, baseline: 30, color: '#000', role: 'slogan' });
    const half = printed('olympic-slogan', { x: 150, baseline: 30, width: natural.width / 2, color: '#000', role: 'slogan' });
    expect(half.height / half.width).toBeCloseTo(natural.height / natural.width);
    expect(half.x + half.width / 2).toBeCloseTo(150);
    expect(30 - half.y).toBeCloseTo((30 - natural.y) / 2);
  });
  it('offsets the shadow and draws it first', () => {
    const [shadow, line] = printedWithShadow('olympic-british', { x: 60, baseline: 124, color: '#c80', role: 'legend-left' }, { dx: 0.6, dy: 0.7, color: '#210' });
    expect(shadow.x - line.x).toBeCloseTo(0.6);
    expect(shadow.y - line.y).toBeCloseTo(0.7);
  });
});
