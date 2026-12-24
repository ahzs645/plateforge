import { describe, expect, it } from 'vitest';
import type { Parts } from '../../core/types';
import { buildDecal } from '../../templates/bc/decal';
import { buildKitScene } from '../../templates/bc/kit';
import { serializeSvgNode } from '../../templates/svg-scene';
import { kitDecal, kitPalette, kitRecipe } from './bc-kit';
import { BC_TRADE_FORMATS } from './bc-trade';

describe('photographed B.C. renewals', () => {
  it('renders a year-left trade-class sticker on a matched serial and month', () => {
    const observed = {serial: 'D52-496', decal: '1982', decalMonth: 'APR'};
    const art = kitDecal('trade-dealer-1979', observed)!;
    const svg = serializeSvgNode(buildDecal(art, {x: 0, y: 0, width: 100, height: 30}));
    expect(svg).toContain('data-printing-system="year-left-trade"');
    expect(svg).toContain('DEMO.-REPR.-TRANSP.-MFGR.-TRL. FLTR.');
    expect(svg.indexOf('data-role="decal-year"')).toBeLessThan(svg.indexOf('data-role="decal-month"'));
    // R11-980, CL-764, CL-786 and GR-515 show the same printing, so every 1980–84 sticker on these bases uses it.
    expect(kitDecal('trade-dealer-1979', {...observed, decalMonth: 'NOV'})!.system).toBe('year-left-trade');
    expect(kitDecal('flag-1985', observed)?.system).not.toBe('year-left-trade');
  });

  it('places day 10 to the right of the 2006 restricted sticker', () => {
    const art = kitDecal('industrial-restricted', {serial: 'AT-0741', decal: '2006', decalMonth: 'OCT'})!;
    const placement = art.placement!;
    expect(art.day).toBe('10');
    expect(placement.day!.x).toBeGreaterThan(placement.sticker.x + placement.sticker.width);
  });

  it('accepts the DEC 1985 renewal on the dated T94-077 shell', () => {
    const format = BC_TRADE_FORMATS.find(f => f.id === 'industrial-logging-1984')!;
    const parts = {serial: 'T94-077', decal: '1985', decalMonth: 'DEC'};
    expect(format.validate!(parts)).toBeNull();
    expect(format.fields.find(f => f.key === 'decal')?.options?.map(o => o.value)).toContain('1985');
  });

  it('reconstructs the 1988 logging renewals in addition to the printed expiry strip', () => {
    const f = BC_TRADE_FORMATS.find(x => x.id === 'industrial-logging-1985')!;
    for (const [serial, decalMonth] of [['T2-3228', 'MAR'], ['T6-6565', 'SEP']]) {
      const parts: Parts = {palette: '1988', serial, decal: '1988', decalMonth};
      expect(f.validate!(parts)).toBeNull();
      const svg = serializeSvgNode(buildKitScene(kitRecipe(f.id), parts, {...kitPalette(f.id, parts.palette), decal: kitDecal(f.id, parts)}));
      expect(svg).toContain('data-role="expiry-strip"');
      expect(svg).toContain('data-role="renewal-decal"');
    }
  });
});
