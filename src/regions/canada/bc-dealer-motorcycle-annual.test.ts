import { describe, expect, it } from 'vitest';
import type { PlateFormat } from '../../core/types';
import { createRng } from '../../core/random';
import { constructionOf } from '../../model3d/construction';
import { buildKitScene } from '../../templates/bc/kit';
import { serializeSvgNode } from '../../templates/svg-scene';
import { BC_DEALER_ANNUAL_FORMATS } from './bc-dealer-annual';
import { kitPalette, kitRecipe } from './bc-kit';
import { BC_MOTORCYCLE_ANNUAL_FORMATS } from './bc-motorcycle-annual';
import { britishColumbia } from './index';

const FORMATS = [...BC_DEALER_ANNUAL_FORMATS, ...BC_MOTORCYCLE_ANNUAL_FORMATS];
const find = (id: string) => FORMATS.find((f) => f.id === id)!;
const palettes = (f: PlateFormat): string[] => f.fields.find((c) => c.key === 'palette')?.options?.map((o) => o.value) ?? [''];
const draw = (id: string, parts: Record<string, string>) => serializeSvgNode(buildKitScene(kitRecipe(id), parts, { scope: 't', ...kitPalette(id, parts.palette) }));
/** The stamped run: characters inside the serial group, spaces left out. */
const stamped = (id: string, serial: string, palette = '') => {
  const svg = draw(id, { serial, palette }), from = svg.indexOf('data-role="serial"');
  return [...svg.slice(from).matchAll(/data-character="([^"]+)"/g)].map((m) => m[1]).join('').trim();
};

describe('dealer plates 1914–67 and motorcycle plates 1913–48', () => {
  it('are registered once each, beside the formats that already covered other years', () => {
    const ids = britishColumbia.formats.map((f) => f.id);
    for (const f of FORMATS) expect(ids.filter((id) => id === f.id), f.id).toHaveLength(1);
    for (const id of ['trade-dealer-1913', 'trade-dealer-1950', 'trade-dealer-1968', 'motorcycle-1949', 'motorcycle-1979']) expect(ids).toContain(id);
  });

  it('draws every year from a serial it generates and accepts', () => {
    for (const f of FORMATS) for (const palette of palettes(f)) {
      const parts = { ...f.generate(createRng(f.id + palette)), palette } as Record<string, string>;
      expect(f.validate?.(parts) ?? null, `${f.id} ${parts.serial}`).toBeNull();
      expect(draw(f.id, parts)).toContain('data-role="serial"');
    }
  });

  it('has a photograph for every year offered', () => {
    for (const f of britishColumbia.formats.filter((x) => FORMATS.some((y) => y.id === x.id))) for (const palette of palettes(f)) {
      expect(f.specimens?.some((s) => s.corners && (!palette || s.parts?.palette === palette)), `${f.id} ${palette}`).toBe(true);
    }
  });

  it('puts the mark of the year after the dealer D', () => {
    expect(stamped('trade-dealer-1918', 'D624')).toBe('D-624');
    expect(stamped('trade-dealer-1920', 'D1884')).toBe('D1884');
    expect(stamped('trade-dealer-1933-dx', 'DX-349')).toBe('DX-349');
    expect(stamped('trade-dealer-1924', 'D1102', '1927')).toBe('D1102');
    expect(stamped('trade-dealer-1940', 'D499', '1946')).toBe('D·499');
    expect(stamped('trade-dealer-1940', 'D1027', '1949')).toBe('D1027');
    expect(stamped('trade-dealer-1955', 'D1-437', '1959')).toBe('D1·437');
    expect(stamped('trade-dealer-1955', 'D779', '1959')).toBe('D779');
    expect(find('trade-dealer-1955').validate?.({ serial: 'D1437', palette: '1959' })).not.toBeNull();
  });

  it('keeps the dealer D when the figures come from the reviewed passenger lettering', () => {
    const glyph = (svg: string) => svg.slice(svg.indexOf('data-character="D"')).match(/<path d="([^"]+)"/)![1];
    for (const [year, serial] of [['1957', 'D854'], ['1963', 'D1-667']]) expect(glyph(draw('trade-dealer-1955', { serial, palette: year })), year).toBe(glyph(draw('trade-dealer-1955', { serial: 'D1-437', palette: '1959' })));
  });

  it('models porcelain, tin and pressed steel as such', () => {
    const made = (id: string) => constructionOf({ id, description: find(id).description, ...JSON.parse(draw(id, find(id).generate(createRng(id)) as Record<string, string>).match(/<metadata>([^<]+)/)![1].replaceAll('&quot;', '"')) });
    for (const id of ['trade-dealer-1914', 'motorcycle-1913', 'motorcycle-1914']) expect(made(id).material, id).toBe('porcelain');
    for (const id of ['trade-dealer-1915', 'motorcycle-1915', 'motorcycle-1916']) expect(made(id).reverse, id).toBe('tin');
    for (const id of ['trade-dealer-1918', 'trade-dealer-1940', 'trade-dealer-1965', 'motorcycle-1918', 'motorcycle-1923']) expect(made(id), id).toMatchObject({ material: 'pressed', label: constructionOf({ id: '1940' }).label });
    expect(made('trade-dealer-1952').reverse).toBe('aluminum');
  });

  it('marks the renewal tabs as separate pieces', () => {
    for (const id of ['trade-dealer-1919-tab', 'trade-dealer-1922-tab']) expect(draw(id, { serial: 'D936' }), id).toContain('data-piece="tab"');
  });
});
