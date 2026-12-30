import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRng } from '../../core/random';
import { buildTimeline, familyOf, regionFamilies } from '../../core/timeline';
import { iran } from './iran';
import { displayDigits } from './plate-script';
import { IRAN_FREE_ZONES, IRAN_PRIVATE_LETTERS } from './iran-data';
import { irTemplate } from '../../templates/ir';
import { IRAN_CUSTOM_PRESETS, IRAN_CUSTOM_ZONES } from '../../templates/iran-custom-data';
import { iranCustomizerState, renderIranCustom } from '../../templates/iran-custom-scene';
import { IRAN_APPEARANCE_FIELDS, iranStateForPlate, iranSvgBody } from '../../templates/iran-region-bridge';

const format = (id: string) => iran.formats.find((f) => f.id === id)!;

describe('Iran source presets in the ordinary application registry', () => {
  it.each([
    ['electric', 'E', '56', '999', '11'],
    ['hybrid', 'H', '54', '111', '70'],
  ])('keeps the %s unveiling separate from the ordinary code list', (id, mark, prefix, serial, code) => {
    const f = format('national-' + id);
    expect(f.layoutReference?.parts).toEqual({ prefix, serial, code });
    expect(f.fields.some(field => field.key === 'letter')).toBe(false);
    expect(f.period).toEqual([2026, 2026]);
    const parts = { ...f.generate(createRng('launch')), prefix: '۴١', serial: '١۲۳', code: displayDigits(code, 'persian') };
    expect(f.validate!(parts)).toBeNull();
    expect(f.text!(parts)).toBe(`۴۱ ی (${mark}) ۱۲۳ | ${displayDigits(code, 'persian')}`);
    expect(f.validate!({ ...parts, serial: '۱۰۱' })).toBeTruthy();
    expect(f.validate!({ ...parts, code: '22' })).toBeTruthy();
    const scene = renderIranCustom(iranStateForPlate(f.design!, parts)!);
    expect(scene.errors).toEqual([]);
    expect(scene.svg).toContain('data-role="energy-mark"');
    expect(scene.svg).toContain('data-role="class"');
  });
  it('synchronizes the documented zone and use across both scripts without changing the older designs', () => {
    const studies = IRAN_CUSTOM_PRESETS.filter(p => p.kind === 'free-zone-unified');
    expect(studies.map(p => [p.defaults.zone, p.defaults.code])).toEqual([
      ['qeshm', '11'], ['qeshm', '12'], ['kish', '22'], ['arvand', '33'], ['maku', '44'],
      ['aras', '55'], ['anzali', '66'], ['chabahar', '77'], ['mazandaran', '99'], ['sarakhs', '72'],
      ['sistan', '71'], ['qasr', '88'], ['qasr', '89'], ['qasr', '91'], ['airport', '10'], ['airport', '20'],
      ['baneh', '51'], ['baneh', '52'], ['baneh', '53'], ['mehran', '17'], ['mehran', '18'], ['mehran', '19'],
      ['bushehr', '25'], ['bushehr', '26'], ['bushehr', '27'], ['ardabil', '92'], ['ardabil', '93'], ['ardabil', '94'],
    ]);
    for (const { id, defaults, sortYear } of studies) {
      const f = format(id), parts = { ...f.generate(createRng(id)), serial: '۰١2۳4' };

      expect(f.period).toEqual([sortYear, sortYear]);
      expect(f.layoutReference?.parts).toEqual({ serial: defaults.serial, code: defaults.code });
      expect(f.layoutReference?.kind).toBe(['89', '91', '18', '19', '92', '93', '94'].includes(defaults.code) ? 'illustration' : 'photograph');
      expect(f.validate!(parts)).toBeNull();
      expect(f.text!(parts)).toBe(`۰۱۲۳۴ | ${displayDigits(defaults.code, 'persian')} / 01234 | ${defaults.code}`);
      expect(f.validate!({ ...parts, code: defaults.code === '12' ? '72' : '12' })).toBeTruthy();
      expect(f.validate!({ ...parts, zone: 'other' })).toBeTruthy();
      expect(f.validate!({ ...parts, vehicleClass: defaults.vehicleClass === 'government' ? 'private' : 'government' })).toBeTruthy();
      const scene = renderIranCustom({ ...defaults, serial: parts.serial });
      expect([scene.width, scene.height]).toEqual([360, 150]);
      expect(scene.errors).toEqual([]);
      expect(scene.svg).toContain(`data-zone="${defaults.zone}" data-code="${defaults.code}"`);
      expect(scene.svg).toContain(`data-role="free-zone-emblem" data-zone="${defaults.zone}"`);
      for (const role of ['persian-code', 'persian-serial', 'latin-code', 'latin-serial']) {
        expect(scene.letteringUsage?.some(usage => usage.role === role)).toBe(true);
      }
    }
    expect(IRAN_CUSTOM_ZONES).toHaveLength(7);
    expect(format('free-zone-2026-bushehr-government').generate(createRng('bushehr'))).toMatchObject({ code: '27', bg: '#c51b29', ink: '#ffffff' });
    expect(format('free-zone-2026-airport').status).toBe('uncertain');
  });
  it('keeps every original route and exposes every source-backed preset', () => {
    const original = ['private', 'accessible', 'taxi', 'public', 'agricultural', 'government', 'police', 'irgc', 'army', 'defence', 'staff', 'diplomatic', 'service'].map((id) => `national-${id}`);
    for (const id of [...original, 'protocol', 'motorcycle', 'free-zone-study', ...IRAN_CUSTOM_PRESETS.map((p) => p.id)]) expect(format(id), id).toBeDefined();
    expect(iran.formats).toHaveLength(IRAN_CUSTOM_PRESETS.length + 1);
    expect(new Set(iran.formats.map((f) => f.id)).size).toBe(iran.formats.length);
    expect(regionFamilies(iran).flatMap((family) => family.formats)).toHaveLength(iran.formats.length);
  });

  for (const recipe of iran.formats) {
    it(`${recipe.id}: seeded valid generation renders through the same canonical scene`, () => {
      const a = createRng(`bridge/${recipe.id}`), b = createRng(`bridge/${recipe.id}`);
      const design = { ...iran.design, ...recipe.design };
      for (let index = 0; index < 20; index++) {
        const parts = recipe.generate(a);
        expect(parts).toEqual(recipe.generate(b));
        expect(recipe.validate?.(parts)).toBeNull();
        const state = iranStateForPlate(design, parts)!;
        expect(state, recipe.id).toBeDefined();
        const scene = renderIranCustom(state);
        expect(scene.errors, recipe.id).toEqual([]);
        expect(scene.svg).not.toMatch(/<text\b|<image\b|<script\b|<foreignObject\b|NaN|Infinity|undefined/);
        expect(scene.svg).not.toContain('data-provenance="unsupported"');
        expect(irTemplate.size(design, parts)).toEqual({ width: scene.width, height: scene.height });
        const svg = renderToStaticMarkup(irTemplate.render({ parts, design, text: recipe.text?.(parts) ?? '' }));
        expect(svg).toContain(iranSvgBody(scene.svg));
        expect(svg.match(/<svg\b/g)).toHaveLength(1);
        expect(svg).toContain(`data-preset="${state.presetId}"`);
        expect(svg).toContain(`viewBox="0 0 ${scene.width} ${scene.height}"`);
      }
    });
  }

  it('keeps appearance controls separate from identifiers and through Generate', () => {
    for (const recipe of iran.formats) for (const field of recipe.fields) {
      expect((IRAN_APPEARANCE_FIELDS as readonly string[]).includes(field.key), `${recipe.id}/${field.key}`).toBe(!!field.preserveOnGenerate);
      expect(field.key).not.toBe('vehicleClass');
      expect(field.key).not.toBe('presetId');
    }
    const recipe = format('national-private'), parts = { prefix: '12', letter: 'ب', serial: '345', code: '11' };
    const plain = iranStateForPlate(recipe.design!, parts)!;
    // Inspector edits arrive as strings in Parts; class data is never taken from Parts or Design.
    expect(iranStateForPlate(recipe.design!, { ...parts, bg: '#000000', layout: 'compact', tracking: '5', border: 'off', vehicleClass: 'army' }))
      .toEqual({ ...plain, bg: '#000000', layout: 'compact', tracking: 5, border: false });
    expect(iranStateForPlate(recipe.design!, { ...parts, tracking: 'wide', border: 'false', mainScale: '' })).toEqual(plain);
    const changed = iranStateForPlate({ ...recipe.design, serial: '999', vehicleClass: 'army', bg: '#abcdef', layout: 'compact', tracking: 5, border: false }, parts)!;
    expect(changed).toMatchObject({ serial: '345', vehicleClass: 'private', bg: '#abcdef', layout: 'compact', tracking: 5, border: false });
    expect(irTemplate.size(recipe.design!, { ...parts, layout: 'compact' })).toEqual({ width: 320, height: 160 });
    expect(iranStateForPlate({ ...recipe.design, border: 'false', tracking: '5' }, parts)).toEqual(plain);
    expect(recipe.validate?.({ ...recipe.generate(createRng('ink')), ink: 'url(#x)' })).toMatch(/colour|color/i);
  });

  it('preserves legacy mission semantics and every selectable private letter', () => {
    for (const id of ['national-diplomatic', 'national-service']) {
      const recipe = format(id), parts = recipe.generate(createRng(id));
      expect(parts.serial).toBeUndefined();
      expect(parts.mission).toBe('214');
      expect(iranStateForPlate(recipe.design!, parts)?.serial).toBe('214');
      expect(iranStateForPlate(recipe.design!, { ...parts, mission: '۰۲۱' })?.serial).toBe('۰۲۱');
      expect(recipe.validate?.({ ...parts, code: '22' })).not.toBeNull();
    }
    const recipe = format('national-private');
    for (const letter of IRAN_PRIVATE_LETTERS) {
      const parts = { prefix: '۱۲', letter, serial: '۳۴۵', code: '۱۰' };
      expect(recipe.validate?.(parts)).toBeNull();
      expect(renderIranCustom(iranStateForPlate(recipe.design!, parts)!).errors).toEqual([]);
    }
    for (const letter of ['ه', 'هـ']) {
      const state = iranStateForPlate(recipe.design!, { prefix: '12', letter, serial: '345', code: '11' })!;
      expect(state.letter).toBe('هـ');
      expect(renderIranCustom(state).svg).toContain('aria-label="هـ"');
    }
  });

  it('maps all seven legacy zone labels to the matching new composition', () => {
    const recipe = format('free-zone-study');
    for (const zone of IRAN_FREE_ZONES) {
      const parts = { zone, serial: '12345' };
      expect(recipe.validate?.(parts)).toBeNull();
      const state = iranStateForPlate(recipe.design!, parts)!;
      expect(state.zone).toBe(zone.toLowerCase());
      expect(state.presetId).toBe(`free-zone-old-${zone.toLowerCase()}`);
      expect(renderIranCustom(state).errors).toEqual([]);
    }
    for (const zone of IRAN_CUSTOM_ZONES) {
      const state = iranStateForPlate({ customPreset: 'free-zone-old-qeshm' }, { zone: zone.id, serial: '12345' })!;
      expect(state.presetId).toBe(`free-zone-old-${zone.id}`);
    }
  });

  it('offers only supported default-profile characters and complete wordmarks', () => {
    for (const recipe of iran.formats) for (const field of recipe.fields.filter((f) => ['letter', 'city', 'zone'].includes(f.key))) {
      for (const option of field.options ?? []) {
        const parts = { ...recipe.generate(createRng(recipe.id)), [field.key]: option.value };
        expect(recipe.validate?.(parts), `${recipe.id}/${field.key}/${option.value}`).toBeNull();
        expect(renderIranCustom(iranStateForPlate(recipe.design!, parts)!).errors, `${recipe.id}/${field.key}/${option.value}`).toEqual([]);
      }
    }
  });

  it('validates expiry and earlier month fields without inventing allocations', () => {
    const temporary = format('temporary'), parts = temporary.generate(createRng('temporary'));
    expect(temporary.validate?.({ ...parts, expiry: '۱۴۰۵/۰۷' })).toBeNull();
    for (const expiry of ['1405/00', '1405/13', '2026/07', '1405/<script>']) expect(temporary.validate?.({ ...parts, expiry })).not.toBeNull();
    expect(temporary.validate?.({ ...parts, code: '99' })).toBeNull();
    expect(temporary.validate?.({ ...parts, prefix: '01' })).not.toBeNull();
    const old = format('temporary-old'), oldParts = old.generate(createRng('old'));
    expect(old.validate?.({ ...oldParts, prefix: '12' })).toBeNull();
    for (const prefix of ['0', '13', 'abc']) expect(old.validate?.({ ...oldParts, prefix })).not.toBeNull();
    expect(format('full-city-gilan').fields.map((f) => f.key)).not.toContain('prefix');
  });

  it('escapes hostile Parts and exposes unsupported edits in canonical metadata', () => {
    const recipe = format('full-city-1964'), attack = '"><script>alert(1)</script><image href="https://bad.test">';
    const parts = { ...recipe.generate(createRng('attack')), serial: attack, city: attack };
    expect(recipe.validate?.(parts)).not.toBeNull();
    const scene = renderIranCustom(iranStateForPlate({ ...recipe.design, ink: 'url(https://bad.test)' }, parts)!);
    expect(scene.errors.length).toBeGreaterThan(0);
    expect(scene.svg).not.toMatch(/<script\b|<image\b|fill="url\(/);
    expect(scene.svg).toContain('&lt;script&gt;');
    expect(iranSvgBody(scene.svg)).not.toMatch(/^<svg\b/);
    expect(() => iranSvgBody('not an svg')).toThrow();
    expect(iranStateForPlate({}, parts)).toBeUndefined();
    expect(iranStateForPlate({ customPreset: 'unknown' }, parts)).toBeUndefined();
    expect(iranCustomizerState('free-zone-study').presetId).toBe('free-zone-old-qeshm');
  });
});

describe('Iran chronology in the ordinary timeline', () => {
  it('includes historical, parallel and national evidence without a fabricated 1979 split', () => {
    const domestic = buildTimeline(iran, 'civilian')!;
    expect(domestic.order.map(({ format: f }) => f.id)).toContain('historical-1326');
    expect(domestic.order.map(({ format: f }) => f.id)).toContain('national-private');
    expect(domestic.eras.some((era) => era.period[0] === 1979)).toBe(false);
    expect(format('historical-1326').period).toEqual([1947, 1948]);
    expect(format('national-private').period).toEqual([2004, 2026]);
    expect(format('national-public').period).toEqual([2004, 2026]);
    expect(format('national-diplomatic').description).toContain('April–May 2016');
    expect(familyOf(iran, format('public-2002'))).toBe('parallel-transport');
    expect(familyOf(iran, format('international-teh'))).toBe('foreign-travel');
    expect(familyOf(iran, format('us-military'))).toBe('foreign-forces');
    for (const family of regionFamilies(iran)) {
      const timeline = buildTimeline(iran, family.id);
      if (!timeline) continue;
      expect(timeline.order).toHaveLength(family.formats.filter((f) => f.period).length);
      const years = timeline.order.map((entry) => entry.period[0]);
      expect(years).toEqual([...years].sort((a, b) => a - b));
    }
  });

  it('does not convert grouping sort years or known successors into issue dates', () => {
    for (const id of ['old-government', 'protocol', 'motorcycle', 'temporary', 'temporary-old', 'diplomatic-old', 'service-old', 'historic-vehicle', 'free-zone-old-kish', 'national-accessible', 'national-taxi', 'national-agricultural', 'national-government']) {
      expect(format(id).period, id).toBeUndefined();
    }
    expect(iran.gaps?.map((gap) => gap.id)).toEqual(['earliest-registration', 'free-zone-2017', 'incheh-borun']);
    expect(iran.gaps?.find((gap) => gap.id === 'free-zone-2017')?.note).toContain('red government plate');
  });
});
