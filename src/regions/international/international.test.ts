import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { france, validSiv } from '../europe/siv';
import { studyTemplate, type StudyDesign } from '../../templates/study';
import { internationalRegions } from './index';
import { mexicanSeries, mexicanStates } from './mexican-series';
import states from './mexico.json';
import views from './views.json';

const formats = internationalRegions.flatMap(region => region.formats);
const ledger = JSON.parse(readFileSync('docs/research/international/layout-sources.json', 'utf8'));

describe('International layout studies', () => {
  it('pairs every study with a distinct credited reference in the same area', () => {
    expect(new Set(internationalRegions.map(r => r.id)).size).toBe(213);
    expect(formats).toHaveLength(287);
    expect(formats.map(f => f.layoutReference?.id).sort()).toEqual(Object.keys(views).sort());
    expect(Object.keys(ledger).sort()).toEqual(Object.keys(views).sort());
    for (const region of internationalRegions) {
      expect(new Set(region.formats.map(f => f.id)).size).toBe(region.formats.length);
      for (const f of region.formats) {
        const ref = f.layoutReference!;
        expect(ref.id.split('-')[0]).toBe(region.code);
        const entry = ledger[ref.id];
        expect(entry.sha256, ref.id).toMatch(/^[a-f0-9]{64}$/);
        expect(entry.image).toBe(ref.image);
        expect(entry.kind).toBe(ref.kind);
        expect(entry.credit).toBeTruthy();
        const links = f.references!.map(r => r.url);
        expect(links, ref.id).toContain(entry.source);
        expect(links).toContain(ref.image);
        for (const url of links) expect(url, ref.id).toMatch(/^https?:\/\//);
      }
    }
  });

  it('renders each reference value and seeded variations as self-contained paths', () => {
    for (const f of formats) {
      const ref = f.layoutReference!;
      const a = createRng(ref.id), b = createRng(ref.id);
      for (let i = 0; i < 4; i++) {
        const parts = f.generate(a);
        expect(parts).toEqual(f.generate(b));
        if (i === 0) {
          Object.assign(parts, ref.parts);
          expect(f.text!(parts), ref.id).toBe(ref.serial);
          for (const { key, preserveOnGenerate } of f.fields) {
            if (!preserveOnGenerate) expect(f.validate!({ ...parts, [key]: '' }), ref.id + '/' + key).toBeTruthy();
          }
        }
        expect(f.validate!(parts), ref.id).toBeNull();
        const svg = renderToStaticMarkup(studyTemplate.render({ parts, design: f.design as StudyDesign, text: f.text!(parts) }));
        expect(svg, ref.id).toContain('<path');
        expect(svg, ref.id).not.toMatch(/data-missing|NaN|Infinity|undefined|<image|<text|<foreignObject|<script/);
      }
    }
  }, 30000);

  it('respects the 32 Mexican allocation ranges and separates Mexico City', () => {
    expect(mexicanStates).toHaveLength(32);
    for (const key of mexicanStates) {
      const { first, last } = states[key];
      const field = mexicanSeries(key);
      const capital = key === 'CMX';
      expect(field.accepts(capital ? 'A01-AAA' : first + '-001-A')).toBe(true);
      expect(field.accepts(capital ? 'Z99-ZZZ' : last + '-999-Z')).toBe(true);
      expect(field.accepts(capital ? 'A00-AAA' : first + '-000-A')).toBe(false);
      expect(field.accepts(capital ? 'A01-IOQ' : first + '-001-Q')).toBe(false);
      const rng = createRng(key);
      for (let i = 0; i < 50; i++) expect(field.accepts(field.generate(rng)), key).toBe(true);
    }
    expect(mexicanSeries('AGS').accepts('AGA-001-A')).toBe(false);
  });

  it('keeps the French territorial choice independent from the ordinary SIV sequence', () => {
    expect(france.fields.find(f => f.key === 'dept')?.options).toHaveLength(101);
    for (const serial of ['AA-001-AA', 'AB-099-WW', 'ZZ-999-ZZ']) expect(validSiv(serial)).toBe(true);
    for (const serial of ['AA-000-AA', 'WW-123-AA', 'II-001-AA', 'AA-001-OU', 'SS-111-AA', 'AZ-111-SS']) {
      expect(validSiv(serial)).toBe(false);
    }
    expect(france.validate!({ serial: 'AB-123-CD', dept: '2A' })).toBeNull();
    expect(france.validate!({ serial: 'AB-123-CD', dept: 'ZZ' })).toBeTruthy();
  });
});
