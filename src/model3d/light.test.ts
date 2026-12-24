import { describe, expect, it } from 'vitest';
import { panelPath } from '../templates/bc/kit';
import { layPieces, type PieceMasks } from './assemble';
import { WHAT_IF } from './construction';
import type { Mask } from './field';
import { lightPlate } from './light';

const W = 60, H = 30, SCALE = 4;
const box = (x0: number, y0: number, x1: number, y1: number): Mask => ({ width: W * SCALE, height: H * SCALE, scale: SCALE,
  data: Uint8Array.from({ length: W * H * SCALE * SCALE }, (_, i) => { const x = (i % (W * SCALE) + 0.5) / SCALE, y = (Math.floor(i / (W * SCALE)) + 0.5) / SCALE; return x > x0 && x < x1 && y > y0 && y < y1 ? 255 : 0; }) });
const light = (parts: Partial<PieceMasks>, press: 'steel' | 'rubber' = 'steel', material: 'pressed' | 'flat' = 'pressed') => {
  const image = lightPlate(layPieces([{ kind: 'base', role: 'base', outline: box(2, 2, 58, 28), ...parts }], { construction: WHAT_IF[material], press }));
  /** Lighter than the flat face above 0, darker below. */
  return (x: number, y: number) => { const i = (Math.floor(y * SCALE) * image.width + Math.floor(x * SCALE)) * 4; return (image.data[i] ? 1 : -1) * image.data[i + 3]; };
};

describe('the light on a drawing', () => {
  it('leaves flat metal, the letter’s flat top and the space around the plate clear', () => {
    const at = light({ raised: box(20, 10, 40, 20) });
    expect(Math.abs(at(10, 15))).toBeLessThan(2);
    expect(Math.abs(at(30, 15))).toBeLessThan(2);
    expect(at(0.5, 15)).toBeCloseTo(0);
  });
  it('lights the slopes towards the lamp and shades the ones away from it', () => {
    const at = light({ raised: box(20, 10, 40, 20) });
    expect(at(30, 8.9)).toBeGreaterThan(20);
    expect(at(30, 21.1)).toBeLessThan(-20);
    expect(at(41.1, 15)).toBeLessThan(at(18.9, 15));
  });
  it('follows how the plate was pressed: rubber leaves a wider slope', () => {
    const raised = box(20, 10, 40, 20), reach = (press: 'steel' | 'rubber') => { const at = light({ raised }, press); let y = 21; while (at(30, y) < -6) y += 0.25; return y; };
    expect(reach('rubber')).toBeGreaterThan(reach('steel') + 0.5);
  });
  it('lights nothing printed flat', () => {
    const at = light({ raised: box(20, 10, 40, 20) }, 'steel', 'flat');
    expect(Math.abs(at(30, 8.9)) + Math.abs(at(30, 21.1))).toBeLessThan(4);
  });
  it('raises a pressed panel with its letters', () => {
    const [layer] = layPieces([{ kind: 'base', role: 'base', outline: box(2, 2, 58, 28), panel: box(8, 6, 52, 24), raised: box(20, 10, 40, 20) }], { construction: WHAT_IF.pressed });
    const height = (x: number, y: number) => layer.relief.data[y * SCALE * layer.relief.width + x * SCALE];
    expect(height(4, 15)).toBeCloseTo(0);
    expect(height(12, 15)).toBeGreaterThan(0.5);
    expect(height(30, 15) - height(12, 15)).toBeCloseTo(WHAT_IF.pressed.relief);
  });
});

describe('a pressed panel', () => {
  const panel = { inset: [6, 6, 6, 6], radius: 6 } as const;
  it('is a plain rounded field without wells, and steps around each well', () => {
    expect(panelPath(panel, 300, 150, []).match(/Q/g)).toHaveLength(4);
    expect(panelPath(panel, 300, 150, [{ x: 94, y: 113, width: 112, height: 32 }]).match(/Q/g)).toHaveLength(8);
  });
  it('keeps a rib between two wells side by side', () => {
    const path = panelPath(panel, 300, 150, [{ x: 138, y: 113, width: 66, height: 32 }, { x: 96, y: 113, width: 36, height: 32 }]);
    expect(path.match(/Q/g)).toHaveLength(12);
    const xs = [...path.matchAll(/H(-?[\d.]+)/g)].map((m) => Number(m[1])), lower = xs.slice(1);
    expect(lower).toEqual([...lower].sort((a, b) => b - a)); // the lower edge never doubles back
  });
});
