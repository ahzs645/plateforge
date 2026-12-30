import { describe, expect, it } from 'vitest';
import { BC_OFFICIAL_ERAS, BC_OFFICIAL_FAMILIES, BC_OFFICIAL_FORMATS } from './bc-official';

const fmt = (id: string) => BC_OFFICIAL_FORMATS.find((f) => f.id === id)!;
const ok = (id: string, serial: string, extra: Record<string, string> = {}) => fmt(id).validate?.({ serial, ...extra }) ?? null;

describe('B.C. official grammars', () => {
  it('ham call signs follow the base', () => {
    expect(ok('ham-radio-1963', 'VE7BK')).toBeNull();
    expect(ok('ham-radio-1963', 'VA7BK')).not.toBeNull();
    expect(ok('ham-radio-1968', 'VE7-SV')).toBeNull();
    expect(ok('ham-radio-1969', 'VE7 CF')).toBeNull();
    expect(ok('ham-radio-2014-flag', 'VA7BMJ')).toBeNull();
  });
  it('class prefixes use the documented ranges', () => {
    expect(ok('official-doctor-1931', '19-126')).toBeNull();
    expect(ok('official-doctor-pn-1940', 'PN-576')).not.toBeNull();
    expect(ok('official-parks-1927', '27-861')).toBeNull();
    expect(ok('official-parks-1927', '27-700')).not.toBeNull();
    expect(ok('official-parks-1936', 'CF-472')).toBeNull();
    expect(ok('official-defence-1941', 'N1-916')).toBeNull();
    expect(ok('official-defence-1941', 'ND-76J')).toBeNull();
    expect(ok('events-royal-1987', 'ROYAL20')).toBeNull();
    expect(ok('events-royal-1987', 'ROYAL21')).not.toBeNull();
  });
  it('base plates accept their photographed numbers and claim a date only where one is shown', () => {
    const shown: [string, string][] = [['official-defence-comox-undated', '1059'], ['official-defence-armstrong', '184'],
      ['official-defence-baldy-hughes', 'A-109'], ['official-defence-kamloops', 'A-93']];
    for (const [id, serial] of shown) { expect(ok(id, serial), id).toBeNull(); expect(fmt(id).period, id).toBeUndefined(); }
    for (const id of ['official-defence-jericho-beach', 'official-defence-tofino', 'official-defence-sea-island']) expect(fmt(id).period, id).toBeUndefined();
    expect(fmt('official-defence-sea-island-1957').period).toEqual([1957, 1957]);
  });
  it('the 1931 doctor plate starts with the slanted dies of the photographed 19-067', () => {
    const die = fmt('official-doctor-1931').fields.find((f) => f.key === 'die')!;
    expect(die.options!.map((o) => o.value)).toEqual(['bc-tacey-1924', 'bc-straight-1928']);
  });
  it('every format belongs to a declared family and era', () => {
    const families = new Set(BC_OFFICIAL_FAMILIES.map((f) => f.id));
    const eras = new Map(BC_OFFICIAL_ERAS.map((e) => [e.id, e.family]));
    for (const f of BC_OFFICIAL_FORMATS) {
      expect(families.has(f.family!)).toBe(true);
      expect(eras.get(f.era!)).toBe(f.family);
    }
  });
});
