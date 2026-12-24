import {describe, expect, it} from 'vitest';
import {BC_DECALS, decalId} from '../../regions/canada/bc-decals';
import {decalArt} from '../../regions/canada/bc-kit';
import {serializeSvgNode, type SvgNode} from '../svg-scene';
import {buildDecal} from './decal';
import {DECAL_TYPOGRAPHY} from './decal-typography';
import {DECAL_LATE_PRINTING_PROFILES} from '../dies/decal-late-printing';

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

function find(scene: SvgNode, role: string): SvgNode[] {
  return [
    ...(scene.attrs['data-role'] === role ? [scene] : []),
    ...scene.children.flatMap(child => typeof child === 'string' ? [] : find(child, role)),
  ];
}

function luminance(hex: string): number {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}

describe('Source-supported renewal decal corrections', () => {
  it('uses the selected two-digit barcode layout and preserves its exact control', () => {
    const decal = BC_DECALS.find(d => decalId(d) === '2011')!;
    for (const [month, top, height] of [['MAY', 66, 20], ['JUN', 70, 21.5]] as const) {
      const art = decalArt(decal, {decalMonth: month, decalSerial: '00001234'});
      const scene = buildDecal(art, {x: 0, y: 0, width: 230, height: 100});
      const barcode = find(scene, 'decal-barcode')[0];
      expect(barcode.attrs['data-control']).toBe('00001234');
      const bars = barcode.children.filter((child): child is SvgNode => typeof child !== 'string');
      expect(bars.length).toBeGreaterThan(20);
      expect(bars.every(bar => Math.abs(Number(bar.attrs.y) - top) < 1e-6 && Math.abs(Number(bar.attrs.height) - height) < 1e-6)).toBe(true);
      expect(bars.every(bar => Number(bar.attrs.x) >= 0 && Number(bar.attrs.x) + Number(bar.attrs.width) <= 230)).toBe(true);
    }
  });

  it.each(BC_DECALS.filter(d => d.year >= 1980).map(decalId))('%s prints every month at one height, a wide one set narrower', id => {
    const decal = BC_DECALS.find(d => decalId(d) === id)!;
    const heights = ['JAN', 'FEB', 'MAR', 'APR', 'JUN', 'SEP', 'DEC'].filter(month =>
      !DECAL_TYPOGRAPHY[id].monthVariants?.some(v => v.runs['decal-month'] &&
        MONTHS.indexOf(month) + 1 >= v.fromMonth && MONTHS.indexOf(month) + 1 <= (v.throughMonth ?? 12))).map(month => {
      const art = decalArt(decal, {decalMonth: month});
      const run = find(buildDecal(art, {x: 0, y: 0, width: art.aspect * 100, height: 100}), 'decal-month')[0];
      expect([...serializeSvgNode(run).matchAll(/data-character="([^"]+)"/g)].map(match => match[1]).join('')).toBe(month);
      expect(run.attrs['data-fit']).toBe('natural');
      return /scale\((?:[\d.]+ )?([\d.]+)\)/.exec(serializeSvgNode(run))![1];
    });
    expect(new Set(heights).size).toBe(1);
  });

  it('prints the 1984 vertical control in grey dot-matrix ink independently of the pale date', () => {
    const decal = BC_DECALS.find(d => decalId(d) === '1984')!;
    const art = decalArt(decal, {decalMonth: 'MAY', decalSerial: '42144483'});
    const scene = buildDecal(art, {x: 0, y: 0, width: art.aspect * 100, height: 100});
    const control = find(scene, 'decal-serial')[0];
    expect(control.attrs['aria-label']).toBe('42144483');
    expect(serializeSvgNode(control)).toContain(`fill="${art.serialInk}"`);
    expect(serializeSvgNode(find(scene, 'decal-month')[0])).toContain(`fill="${art.ink}"`);
    expect(control.attrs['data-die']).toBe('bc-decal-print-needle');
    // The strip is the same bare sheeting as the date; the control reads on it as a mid grey, not black.
    const contrast = (luminance(art.ink) + .05) / (luminance(art.serialInk) + .05);
    expect(contrast).toBeGreaterThan(3);
    expect(contrast).toBeLessThan(6);
    expect(luminance(art.ink)).toBeGreaterThan(.5);
  });

  it.each(['1999-white', '2000', '2001', '2002', '2003'])('%s has one printed line set in from a rounded edge', id => {
    const decal = BC_DECALS.find(d => decalId(d) === id)!;
    const art = decalArt(decal, {decalMonth: 'OCT'});
    const scene = buildDecal(art, {x: 13, y: 21, width: art.aspect * 80, height: 80});
    const [sheet] = find(scene, 'decal-sheet'), frames = find(scene, 'decal-frame');
    expect(frames).toHaveLength(1);
    const frame = frames[0].attrs;
    expect(sheet.attrs.fill).toBe(art.background);
    expect(frame.fill).toBe('none');
    // Bare margin between the edge and the line, about a twentieth of the height.
    expect((Number(frame.y) - 21 - Number(frame.strokeWidth) / 2) / 80).toBeGreaterThan(.045);
    expect(Number(frame.rx)).toBeGreaterThan(0);
    expect(Number(sheet.attrs.rx)).toBeGreaterThan(Number(frame.rx));
  });

  it.each(BC_DECALS.filter(d => d.style === 'bordered').map(decalId))('%s has a square solid border of its measured thickness', id => {
    const decal = BC_DECALS.find(d => decalId(d) === id)!;
    const art = decalArt(decal, {decalMonth: 'MAY', decalSerial: '54174570'});
    const scene = buildDecal(art, {x: 0, y: 0, width: art.aspect * 100, height: 100});
    const border = find(scene, 'decal-border')[0].attrs, sheet = find(scene, 'decal-sheet')[0].attrs;
    expect(border.rx).toBe(0);
    expect(border.fill).toBe(art.ink);
    const {x, y} = DECAL_TYPOGRAPHY[id].layout!.border!;
    expect([sheet.x, sheet.y]).toEqual([100 * x, 100 * y]);
    // 1989 is the thin one; every later border is about a tenth of the height.
    if (id === '1989') expect(y).toBeLessThan(.06); else expect(y).toBeGreaterThan(.09);
  });

  it.each(MONTHS)('draws %s 2009 in the lettering of its photograph, at its natural width', month => {
    const decal = BC_DECALS.find(d => decalId(d) === '2009')!;
    const art = decalArt(decal, {decalMonth: month, decalSerial: '50214717'});
    const scene = buildDecal(art, {x: 0, y: 0, width: 236, height: 100});
    for (const role of ['decal-month', 'decal-year']) {
      const run = find(scene, role)[0].attrs;
      expect(run['data-die']).toMatch(/decal-2009-reconstruction$/);
      expect(run['data-fit']).toBe('natural');
    }
  });

  it('hooks the J of 2009 up at the left, unlike the plain face', () => {
    const leftOf = (id: string) => DECAL_LATE_PRINTING_PROFILES.find(p => p.id === id)!.overrides!.J!.paths[0];
    expect(leftOf('bc-decal-print-decal-2009-reconstruction')).toContain('V67');
    expect(leftOf('bc-decal-print-decal-2009-reconstruction')).not.toBe(leftOf('bc-decal-print-bebasneue-400'));
  });
});
