import { describe, expect, it } from 'vitest';
import type { Parts } from '../../core/types';
import { buildKitScene } from '../../templates/bc/kit';
import type { SvgNode } from '../../templates/svg-scene';
import { kitDecal, kitPalette, kitRecipe } from './bc-kit';
import { BC_TRADE_FORMATS } from './bc-trade';

function scene(id: string, parts: Parts) {
  const recipe = kitRecipe(id);
  return buildKitScene(recipe, parts, { ...kitPalette(id, parts.palette), decal: kitDecal(id, parts) });
}

function roles(node: SvgNode, role: string): SvgNode[] {
  return [
    ...(node.attrs['data-role'] === role ? [node] : []),
    ...node.children.flatMap(child => typeof child === 'string' ? [] : roles(child, role)),
  ];
}

function stickerBounds(node: SvgNode, role = 'renewal-decal') {
  return (roles(node, role)[0].children[0] as SvgNode).attrs;
}

describe('Industrial Vehicle renewals', () => {
  it('places annual stickers on the shell and retains the photographed X40-231 exception', () => {
    const render = (base: number, serial: string, year: string) =>
      scene(`industrial-x-${base}`, { serial, decal: year });

    expect(roles(render(1974, 'X41-352', 'blank'), 'blank-renewal-box')).toHaveLength(0);
    expect(stickerBounds(render(1974, 'X36-435', '1975')).x).toBeLessThan(18);
    expect(stickerBounds(render(1974, 'X39-661', '1976')).x).toBeGreaterThan(250);
    expect(stickerBounds(render(1974, 'X40-231', '1978')).x).toBeCloseTo(119);
    expect(stickerBounds(render(1975, 'X46-041', '1978')).y).toBeGreaterThan(110);
    expect(stickerBounds(render(1976, 'X00-521', '1978')).y).toBeLessThan(15);

    const overlap = render(1974, 'X40-231', '1978');
    const shell = roles(overlap, 'base')[0];
    const masked = overlap.children.find(n => typeof n !== 'string' && n.children.includes(shell)) as SvgNode;
    expect(masked.children.at(-1)).toBe(roles(overlap, 'renewal-decal')[0]);
  });

  it('keeps the 1979 stamped frame visible around a fitted renewal', () => {
    const blank = scene('industrial-x-1979', { serial: 'X55-555', decal: 'blank' });
    const fitted = scene('industrial-x-1979', { serial: 'X54-082', decal: '1980', decalMonth: 'AUG' });
    expect(roles(blank, 'blank-renewal-box')).toHaveLength(1);
    const frame = roles(fitted, 'renewal-well')[0].attrs;
    const sticker = stickerBounds(fitted);
    expect(sticker.x).toBeGreaterThan(Number(frame.x));
    expect(Number(sticker.x) + Number(sticker.width)).toBeLessThan(Number(frame.x) + Number(frame.width));
    expect(roles(fitted, 'decal-month')[0].attrs['aria-label']).toBe('AUG');
    expect(roles(fitted, 'day-decal')).toHaveLength(0);
  });

  it('keeps the short and wide renewal arrangements, including the road roller', () => {
    const render = (serial: string, year: string, day: string) =>
      scene('industrial-x-flag', { serial, decal: year, decalDay: day });

    const wide = render('X3-9148', '2003', '30');
    expect(roles(wide, 'day-number')[0].attrs['aria-label']).toBe('30');
    expect(stickerBounds(wide, 'day-decal').y).toBeLessThan(55);

    const short = render('X6-0457', '2015', '30');
    const day = stickerBounds(short, 'day-decal');
    expect(day.y).toBeGreaterThan(110);
    expect(Number(day.x) + Number(day.width)).toBeLessThan(Number(stickerBounds(short).x));

    const roller = render('X5-4650', '2014', '31');
    expect(roles(roller, 'day-number')[0].attrs['aria-label']).toBe('31');
    expect(stickerBounds(roller, 'day-decal').y).toBeLessThan(55);
    expect(roles(render('X1-0265', '1991', '31'), 'day-decal')).toHaveLength(0);

    const format = BC_TRADE_FORMATS.find(f => f.id === 'industrial-x-flag')!;
    expect(format.fields.some(field => field.key === 'decalDay')).toBe(true);
    expect(format.validate?.({ serial: 'X0-0005', decal: '1997', decalDay: '32' })).toContain('1 to 31');
    expect(kitDecal('industrial-x-flag', { serial: 'X0-0005', decal: '1997' })?.day).toMatch(/^\d{1,2}$/);
    expect(BC_TRADE_FORMATS.find(f => f.id === 'trade-dealer-flag')!.fields.some(field => field.key === 'decalDay')).toBe(false);
  });
});
