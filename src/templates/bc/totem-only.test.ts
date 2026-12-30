import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { britishColumbia as bc } from '../../regions/canada';
import { samplePlate } from '../../ui/samples';
import { PlateView } from '../../ui/PlateView';
import '../index';
import { totemPlate } from '../bc';

const totem = (id: string) => totemPlate(samplePlate(bc, bc.formats.find((f) => f.id === id)!));
const draw = (id: string) => renderToStaticMarkup(createElement(PlateView, { plate: totem(id)!.plate }));

describe('the totem by itself', () => {
  it('is offered on the plates that carry one, and no others', () => {
    expect(bc.formats.filter((f) => totemPlate(samplePlate(bc, f))).map((f) => f.id).sort()).toEqual(
      ['1952', '1953', '1954', 'commercial-1952', 'commercial-1953-tab', 'official-defence-1952', 'trade-dealer-1952']);
  });
  it('keeps the emblem and drops the plate, the number and the tab', () => {
    const svg = draw('1953');
    expect(svg).toContain('data-part="maple-leaf"');
    expect(svg).toContain('color="#eee8da"');
    expect(svg).not.toMatch(/data-role="(base|serial|tab-shell|renewal-year|province)"/);
    expect(totem('1953')!.ground).toBe('#244f72');
    // The commercial plates dropped the leaf.
    expect(draw('commercial-1952')).not.toContain('data-part="maple-leaf"');
  });
  it('is cropped to its size on the plate, in millimetres', () => {
    const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(draw('1952'))!.map(Number);
    expect(w).toBeCloseTo(69.4 + 3, 1); expect(h).toBeCloseTo(66.9 + 3, 1);
  });
});
