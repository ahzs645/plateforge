import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { REGIONS } from '../../regions';
import { convertKrgSerial } from '../../regions/asia/iraq-transition';
import { areaKey } from './key';
import { areaKeys, areas, editorFormats, exportRow, isArea, projects, searchRegionalCodes, searchWorld, validatedReviews, worldCsv, worldRows } from './index';
import { findCodes, iqCodes, irCodes } from './west-asia';

const rows = worldRows(REGIONS);
const row = (id: string) => rows.find(r => r.key === id)!;
const codes = (q: string) => findCodes(irCodes, q, '');
describe('international directory', () => {
  it('retains the M49 scope and reports separate project keys without manufacturing UN codes', () => {
    expect(rows).toHaveLength(250);
    for (const [scope, n] of Object.entries({ member: 193, observer: 2, additional: 2, area: 53 })) {
      expect(rows.filter(r => r.scope === scope)).toHaveLength(n);
    }
    expect(rows.filter(r => r.scope === 'observer').map(r => r.key).sort()).toEqual(['PS', 'VA']);
    expect(rows.filter(r => !r.m49).map(r => r.key).sort()).toEqual(['TW', 'XK']);
    expect(new Set(rows.map(r => r.m49).filter(Boolean)).size).toBe(248);
    expect(new Set(rows.map(r => r.alpha3)).size).toBe(rows.length);
    expect(isArea('toString')).toBe(false);
  });
  it('keeps local registration, country keys, and sign tables independent', () => {
    expect(row('IR')).toMatchObject({ m49: '364', alpha3: 'IRN', signs: { geneva:'IR', vienna:'IR' } });
    expect(row('IQ').signs).toEqual({ wlp: 'IRQ', atlas:'IRQ' });
    expect(row('IQ').localSign).toEqual(['Kurdistan', 'IRQ KR']);
    expect(row('GB').signs.vienna).toBe('UK');
    expect(rows.filter(r => r.signs.geneva || r.signs.vienna)).toHaveLength(148);
    expect(rows.filter(r => r.signs.atlas)).toHaveLength(208);
    expect(rows.filter(r => r.localSign)).toHaveLength(3);
    expect(row('AE').local).toHaveLength(7);
    expect(row('MX').local).toHaveLength(32);
    expect(row('CA').local).toHaveLength(13);
    expect(row('US').local).toHaveLength(51);
    expect(row('AU').local).toHaveLength(8);
  });
  it('links each built-in editor exactly once, excluding themed artwork and the Iran compatibility alias', () => {
    expect(rows.filter(r => !r.count).map(r => r.key).sort()).toEqual(['BV', 'GS', 'HM', 'PN', 'TK']);
    expect(rows.filter(r => !r.count).every(r => r.coverageNote)).toBe(true);
    expect(rows.filter(r => r.count && r.coverageNote).map(r => r.key).sort()).toEqual(['AQ', 'IO', 'TF', 'UM']);
    expect(rows.reduce((sum, r) => sum + r.count, 0)).toBe(1164);
    const regions = rows.flatMap(r => r.editors);
    expect(new Set(regions.map(r => r.id)).size).toBe(regions.length);
    expect(REGIONS.filter(r => editorFormats(r).length && !regions.includes(r)).map(r => r.id)).toEqual([]);
    expect(areaKey('us-pr')).toBe('PR');
    expect(areaKey('ca-federal')).toBe('CA');
    expect(areaKey('eu-de')).toBe('DE');
    expect(row('CA').editors).toHaveLength(14);
    expect(row('IQ').count).toBe(96);
    expect(row('IR').count).toBe(83);
  });
  it('finds codes, regional terms and alternative scripts while prioritising exact matches', () => {
    const key = (q: string) => searchWorld(rows, q)[0]?.key;
    for (const q of ['iq', 'IRQ', '٣٦٨', 'العراق', 'عێراق', 'Kurdistan']) expect(key(q)).toBe('IQ');
    for (const q of ['Iran', 'IRN', 'ايران', 'ایران', '۳۶۴']) expect(key(q)).toBe('IR');
    expect(key('Cote d’Ivoire')).toBe('CI');
    expect(key('Dubai')).toBe('AE');
    expect(key('AlAnD')).toBe('AX');
    expect(key('GB')).toBe('GB');
    expect(key('DE')).toBe('DE');
    expect(key('Zanzibar')).toBe('TZ');
    expect(key('MISSING-KEY')).toBeUndefined();
    expect(key('中国')).toBe('CN');
  });
  it('keeps external links and provenance scoped to the right records', () => {
    expect(rows.flatMap(r => Object.keys(r.links))).toHaveLength(1632);
    expect(rows.flatMap(r => r.panels)).toHaveLength(1456);
    expect(rows.flatMap(r => r.local)).toHaveLength(177);
    for (const r of rows) {
      expect(r.links.wlp).toBeTruthy();
      for (const url of [...Object.values(r.links), ...r.panels.map(p => p.url), ...r.local.flatMap(({ name, ...links }) => name && Object.values(links))]) {
        expect(['http:', 'https:']).toContain(new URL(url).protocol);
      }
    }
    for (const p of projects) {
      expect(p.readme).toMatch(/^[0-9a-f]{40}$/);
      expect(p.scope.every(k => k === '*' || isArea(k))).toBe(true);
      if (p.related) expect(projects.some(other => other.repo === p.related)).toBe(true);
      if (p.license) expect(p.licenseBlob).toMatch(/^[0-9a-f]{40}$/);
    }
    expect(new Set(projects.map(p => p.repo)).size).toBe(projects.length);
    expect(areaKeys).toHaveLength(Object.keys(areas).length);
  });
  it('keeps external code indexes searchable, including scripts and leading zeros', () => {
    const external = rows.flatMap(r => r.regionalCodes);
    expect(rows.filter(r => r.regionalCodes.length)).toHaveLength(87);
    expect(new Set(external.map(c => c.url)).size).toBe(4843);
    for (const c of external) {
      expect(c.url).toMatch(/^https:\/\/globalplatecollector\.com\/plates\/[a-z0-9_-]+\/[a-z0-9_-]+$/);
      expect(c.name && c.code).toBeTruthy();
    }
    expect(searchRegionalCodes(row('IR'), '۷۲')[0].code).toBe('72 / ۷۲');
    expect(searchRegionalCodes(row('DE'), 'B')[0].code).toBe('B');
    expect(searchRegionalCodes(row('DE'), 'Munchen').length).toBeGreaterThan(0);
    expect(searchRegionalCodes(row('IQ'), '')).toEqual([]);
  });
  it('exports the filtered list with separate review states and stable identifiers', () => {
    const review = validatedReviews({ IQ:'done', IR:'followup', US:'open', UK:'done', JP:'bogus', constructor:'done' });
    expect(review).toEqual({ IQ:'done', IR:'followup' });
    const csv = worldCsv([row('IQ'), row('IR')], review);
    expect(csv.split('\r\n')).toHaveLength(4);
    expect(csv).toContain('"IR","Iran","UN member","IRN","364"');
    expect(csv).toContain('"Reviewed"');
    expect(csv).toContain('"Revisit"');
    expect(exportRow(row('IQ'), review)).toMatchObject({ key: 'IQ', review: 'done', presets: 96 });
    expect(worldCsv([row('AD')])).toContain('"020"');
  });
});
describe('Iraqi and Iranian allocation lookup', () => {
  it('keeps duplicates, disputed values and different classes visible', () => {
    expect(iqCodes).toHaveLength(19);
    expect(findCodes(iqCodes, '٣١', '')[0].title).toBe('Wasit');
    expect(findCodes(iqCodes, 'هەولێر', '')[0].code).toBe('22');
    expect(findCodes(iqCodes, 'أربيل', '')[0].code).toBe('22');
    expect(codes('۳۲')[0].title.split(' / ')).toHaveLength(3);
    expect(codes('۷۲').map(c => c.title)).toEqual(['Mazandaran', 'Sarakhs']);
    expect(codes('۱۲').map(c => c.title)).toEqual(['Razavi Khorasan', 'Qeshm']);
    expect(codes('Tabas')[0].code).toBe('64');
    expect(codes('تهران').length).toBeGreaterThan(10);
    expect(codes('۵۰۱')).toHaveLength(0);
    expect(codes('۷۰').map(c => c.format)).toEqual(['national-hybrid']);
    expect(findCodes(irCodes, 'بوشهر', 'Free zone').map(c => c.code)).toEqual(['25', '26', '27']);
    expect(findCodes(irCodes, '۹۱', 'Free zone')[0].format).toBe('free-zone-2026-qasr-government');
    expect(findCodes(irCodes, '۹۰', 'Free zone')).toEqual([]);
    expect(irCodes.filter(c => c.kind === 'Free zone')).toHaveLength(28);
    expect(findCodes(irCodes, '70', 'Car')).toEqual([]);
    expect(irCodes.filter(c => c.kind === 'Motorcycle')).toHaveLength(183);
  });
  it('opens a valid template with the selected allocation and no missing native names', () => {
    for (const [key, codes] of [['IQ', iqCodes], ['IR', irCodes]] as const) {
      const region = row(key).editors[0];
      for (const entry of codes) {
        expect(entry.native, entry.title).toBeTruthy();
        expect(entry.native).not.toContain('undefined');
        const f = region.formats.find(f => f.id === entry.format)!;
        const parts = { ...f.generate(createRng(entry.code)), [key === 'IQ' ? 'governorate' : 'code']: entry.code };
        expect(f.validate?.(parts), f.id + entry.code).toBeNull();
      }
    }
    const f = row('IQ').editors[0].formats.find(f => f.id === 'krg-2022-private-long')!;
    for (const input of ['۱۲', '١٠٠٠٠٠', '999999', '123456', '790000']) {
      const { letter, serial } = convertKrgSerial(input)!;
      expect(f.validate?.({ ...f.generate(createRng(input)), governorate:'22', serial, letter })).toBeNull();
    }
  });
});
