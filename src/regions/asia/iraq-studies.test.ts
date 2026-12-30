import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRng } from '../../core/random';
import { buildTimeline, stepTimeline } from '../../core/timeline';
import { studyTemplate, type StudySheet } from '../../templates/study';
import { iraq } from './iraq';
import { IQ_ARCHIVE_FORMATS } from './iraq-archive';
import { FEDERAL_2010_FORMATS } from './iraq-2010';
import { KRG_FORMATS } from './iraq-krg';
import { convertKrgSerial } from './iraq-transition';
import evidence from '../../../docs/research/international/iraq-archive.json';
import krg from '../../../docs/research/international/iraq-krg.json';
import sources from './iraq-krg-sources.json';

describe('Iraq · archive and regional instructions', () => {
  it('tracks each occurrence, including the different Baghdad plate and the shared observer plate', () => {
    expect(iraq.formats).toHaveLength(96);
    expect(new Set(iraq.formats.map(f => f.id)).size).toBe(96);
    expect(IQ_ARCHIVE_FORMATS).toHaveLength(27);
    expect(Object.keys(evidence.panels)).toHaveLength(11);
    expect(evidence.samples).toHaveLength(54);
    expect(evidence.samples.filter(s => s.disposition === 'excluded')).toHaveLength(2);
    const ids = new Set(evidence.samples.map(s => s.id));
    expect(ids.size).toBe(54);
    const repeats = Object.values(evidence.republications).flatMap(p => p.occurrences);
    expect(repeats).toHaveLength(45);
    expect(repeats.every(id => ids.has(id))).toBe(true);
    expect(evidence.samples.find(s => s.disposition === 'shared')?.reading).toBe('UNIIMOG 55');
    const mapped = new Set(evidence.samples.map(s => s.format).filter(Boolean));
    for (const id of mapped) expect(iraq.formats.some(f => f.id === id), id!).toBe(true);
    for (const f of IQ_ARCHIVE_FORMATS) expect(mapped.has(f.id), f.id).toBe(true);
    for (const [key, doc] of Object.entries(krg.documents)) {
      expect(doc.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(sources[key as keyof typeof sources].url).toBe(doc.url);
      expect(KRG_FORMATS.some(f => f.references!.some(r => r.url.startsWith(doc.url)))).toBe(true);
    }
  });

  it('keeps undated examples outside the year scale but reachable from the keyboard', () => {
    const t = buildTimeline(iraq, 'archive')!;
    expect(t.undated?.map(f => f.id)).toEqual(['archive-baghdad-405', 'archive-erbil-border']);
    expect(stepTimeline(t, t.order.at(-1)!.format.id, 1)).toBeUndefined();
    expect(stepTimeline(t, t.order.at(-1)!.format.id, 1, true)).toBe(t.undated![0]);
    expect(stepTimeline(t, 'archive-erbil-border', -1, true)).toBe(t.undated![0]);
    expect(stepTimeline(t, 'archive-erbil-border', 1, true)).toBeUndefined();
  });

  it('retains ministry dimensions, restricted codes, letter exceptions and amended export colours', () => {
    expect(KRG_FORMATS).toHaveLength(17);
    for (const f of KRG_FORMATS) {
      const sheet = f.design!.sheet as StudySheet;
      const dimensions = f.id.endsWith('long') ? [520.8, 112.6] : f.id.endsWith('motorcycle') ? [200, 120] : [320, 160];
      expect([sheet.width, sheet.height]).toEqual(dimensions);
      const p = f.generate(createRng('test'));
      if ('governorate' in p) {
        expect(f.validate!({ ...p, governorate: '۲۳' })).toBeNull();
        expect(f.validate!({ ...p, governorate: '11' })).toBeTruthy();
      }
      if ('letter' in p) expect(f.validate!({ ...p, letter: 'I' })).toBeTruthy();
      if (f.id === 'krg-2026-export') expect(p.bg).toBe('#f6cc25');
      if (f.id === 'krg-2026-temporary') expect(p.bg).toBe('#fafaf7');
      if (f.id.startsWith('krg-2026-')) {
        const entry = f.id === 'krg-2026-temporary';
        const key = entry ? 'prefix' : 'suffix';
        const edits = { ...p, [key]: 'AB', serial: '١٢٣' };
        expect(f.validate!(edits)).toBeNull();
        expect(f.validate!({ ...edits, [key]: '' })).toBeTruthy();
        expect(f.text!(edits)).toContain(entry ? 'AB123' : '123AB');
        if (!entry) expect(p.suffix).toBe('EX');
        expect(f.validate!({ ...p, serial: '12345' })).toBeTruthy();
      }
    }
  });

  it('places the year above the serial and EX at lower right on the Erbil export example', () => {
    for (const f of KRG_FORMATS.filter(f => f.layoutReference)) {
      const ref = f.layoutReference!;
      const parts = { ...f.generate(createRng('reference')), ...ref.parts };
      expect(f.validate!(parts)).toBeNull();
      const svg = renderToStaticMarkup(studyTemplate.render({ parts, text: f.text!(parts), design: { sheet: f.design!.sheet as StudySheet } }));
      expect(svg).not.toContain('data-missing');
      if (f.id === 'krg-2026-export') {
        expect(f.text!(parts)).toBe('22-26 / 123EX · IRQ/KR');
        expect(svg).toContain('data-role="governorate-year" data-value="22-26"');
        expect(svg).toContain('data-role="serial" data-value="123EX"');
      }
    }
    expect(KRG_FORMATS.find(f => f.id === 'krg-2026-export')!.layoutReference?.id).toBe('IQ310');
  });

  it('uses the 2010 sizes and holds the series position for one through five figures', () => {
    expect(FEDERAL_2010_FORMATS).toHaveLength(14);
    for (const f of FEDERAL_2010_FORMATS) {
      const sheet = f.design!.sheet as StudySheet;
      const small = /motorcycle|inspection/.test(f.id);
      expect([sheet.width, sheet.height]).toEqual(small ? [200, 120] : [320, 160]);
      const base = { ...f.generate(createRng(f.id)), ...f.layoutReference?.parts };
      expect(f.validate!(base), f.id).toBeNull();
      const svg = (serial: string) => renderToStaticMarkup(studyTemplate.render({ parts: { ...base, serial }, text: '', design: { sheet } }));
      if ('letter' in base) {
        for (const serial of ['0', '00123', '100000']) expect(f.validate!({ ...base, serial })).toBeTruthy();
        const initials = new Set<string>();
        for (const serial of ['١', '۱۱', '۳٤٤', '٦0۰۷', '99999']) {
          expect(f.validate!({ ...base, serial })).toBeNull();
          const drawing = svg(serial);
          expect(drawing).toContain('data-role="arabic-series"');
          initials.add(drawing.match(/data-role="arabic-series".*?<\/g>/)![0]);
          expect(drawing.includes('data-role="latin-number"')).toBe(!small);
        }
        expect(initials.size).toBe(1);
      } else {
        const drawing = svg(base.serial);
        expect(drawing).toContain('x="115" y="3" width="90"');
        expect(drawing).toContain(f.id.endsWith('-un') ? 'data-value="٣٠٧"' : 'data-value="٧٧"');
        expect(drawing).toContain(f.id.endsWith('-un') ? 'data-value="١"' : 'data-value="١٥"');
      }
    }
  });

  for (const f of [...KRG_FORMATS, ...IQ_ARCHIVE_FORMATS, ...FEDERAL_2010_FORMATS]) {
    it(`${f.id} generates portable artwork without filling absent inputs`, () => {
      const a = createRng(f.id), b = createRng(f.id);
      for (let i = 0; i < 12; i++) {
        const parts = f.generate(a);
        expect(parts).toEqual(f.generate(b));
        expect(f.validate!(parts)).toBeNull();
        for (const field of f.fields.filter(f => !f.preserveOnGenerate)) {
          const missing = { ...parts };
          delete missing[field.key];
          expect(f.validate!(missing)).toBeTruthy();
        }
        const svg = renderToStaticMarkup(studyTemplate.render({ parts, text: f.text!(parts), design: { sheet: f.design!.sheet as StudySheet } }));
        expect(svg).toContain('<path');
        expect(svg).not.toMatch(/data-missing|NaN|Infinity|<image|<text|foreignObject/);
      }
    });
  }
});

describe('KRG transition lookup', () => {
  it.each([
    ['١', 'A', '00001'], ['۹۹۹۹۹', 'A', '99999'], ['100000', 'M', '10000'],
    ['100001', 'B', '10001'], ['178456', 'J', '18456'], ['297632', 'L', '27632'],
    ['232222', 'M', '23222'], ['999999', 'M', '99999'],
  ])('applies the reported deletion and exceptional cases to %s', (s, letter, serial) => {
    expect(convertKrgSerial(s)).toMatchObject({ letter, serial });
  });
  it('rejects invalid old registration numbers', () => {
    for (const s of ['', '0', '000001', '1234567', '12A34', '22 A 12345']) expect(convertKrgSerial(s)).toBeNull();
  });
});
