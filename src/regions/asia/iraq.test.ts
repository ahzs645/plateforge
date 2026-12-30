import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRng } from '../../core/random';
import { buildTimeline, regionFamilies } from '../../core/timeline';
import { iqFlatTemplate } from '../../templates/iq-flat';
import { IRAQ_CUSTOM_PRESETS, customizerState, iraqCustomParts, iraqCustomStateFromParts, renderIraqCustom } from '../../templates/iraq-custom-scene';
import { IRAQ_TIMELINE_ENTRIES } from '../../templates/iraq-custom-timeline';
import { iraq } from './iraq';
import { iraqRecipes } from './iraq-recipes';

const render = (formatId: string, parts = iraq.formats.find((f) => f.id === formatId)!.generate(createRng(formatId))) => {
  const format = iraq.formats.find((f) => f.id === formatId)!;
  const design = { ...iraq.design, ...format.design };
  return { markup: renderToStaticMarkup(iqFlatTemplate.render({ design, parts, text: format.text!(parts) })), size: iqFlatTemplate.size(design, parts) };
};

describe('Iraq in the main editor', () => {
  it('has one format per flat-editor preset, under the preset id, drawn by the flat engine', () => {
    expect(iraq.template).toBe('iq-flat');
    expect(iraq.formats.filter(f => !f.template).map((f) => f.id)).toEqual(IRAQ_CUSTOM_PRESETS.map((p) => p.id));
    // Every original recipe link (#/iraq/<recipe>) still opens the same design.
    for (const recipe of iraqRecipes.formats) expect(iraq.formats.some((f) => f.id === recipe.id)).toBe(true);
  });

  it('places every preset on the dated timeline of its family, matching the chronology', () => {
    const families = regionFamilies(iraq);
    expect(families.map((f) => f.id)).toEqual(['federal', 'kurdistan', 'federal-instructions', 'krg-instructions', 'archive']);
    const dated = families.flatMap((f) => buildTimeline(iraq, f.id)!.order.map((e) => e.format.id));
    expect(dated.sort()).toEqual(iraq.formats.filter(f => f.period).map((f) => f.id).sort());
    expect(iraq.formats.filter(f => !f.period).map(f => f.id)).toEqual(['archive-baghdad-405', 'archive-erbil-border']);
    for (const entry of IRAQ_TIMELINE_ENTRIES) {
      const format = iraq.formats.find((f) => f.id === entry.presetId)!;
      expect(format.family).toBe(entry.region);
      expect(iraq.eras!.find((era) => era.id === format.era)!.family).toBe(entry.region);
      expect(format.references!.length).toBeGreaterThan(0);
      expect(format.description).toContain(entry.period);
      expect(format.status === 'uncertain').toBe(entry.evidence === 'unsupported');
    }
    expect(iraq.gaps!.map((g) => g.period)).toEqual([[1930, 1939], [1970, 1972]]);
  });

  it('renders preset defaults exactly as the standalone editor does', () => {
    for (const preset of IRAQ_CUSTOM_PRESETS) {
      const parts = iraqCustomParts(preset.defaults);
      expect(iraqCustomStateFromParts(preset.id, parts)).toEqual(customizerState(preset.id));
      const { markup, size } = render(preset.id, parts);
      const scene = renderIraqCustom(customizerState(preset.id));
      expect(size).toEqual({ width: scene.width, height: scene.height });
      expect(markup).toContain(`viewBox="0 0 ${scene.width} ${scene.height}"`);
      expect(markup).toContain(scene.body);
      expect(markup).not.toContain('id="plateforge-iraq-settings"');
    }
  });

  it('keeps appearance edits through Generate and reports strict-mode gaps as invalid', () => {
    const format = iraq.formats.find((f) => f.id === 'flat-sulaymaniyah')!;
    const parts = format.generate(createRng('strict'));
    expect(format.validate!(parts)).toBeNull();
    expect(format.validate!({ ...parts, serial: '1458' })).toMatch(/unsupported/);
    expect(format.validate!({ ...parts, serial: '1458', missingPolicy: 'fallback' })).toBeNull();
    const appearance = format.fields.filter((f) => f.preserveOnGenerate).map((f) => f.key);
    expect(appearance).toEqual(expect.arrayContaining(['layout', 'fontProfile', 'missingPolicy', 'tracking', 'mainScale', 'bg', 'ink', 'border']));
    const { markup } = render('flat-sulaymaniyah', { ...parts, bg: '#123456', tracking: '6', border: 'off' });
    expect(markup).toContain('fill="#123456"');
    expect(markup).not.toContain('data-role="flat-border"');
  });

  it('validates the selected jurisdiction and class before applying appearance defaults', () => {
    for (const p of IRAQ_CUSTOM_PRESETS) {
      const f = iraq.formats.find(f => f.id === p.id)!;
      const parts = iraqCustomParts(p.defaults);
      expect(f.validate!(parts), p.id).toBeNull();
      expect(f.validate!({ ...parts, serial: '12345678' }), p.id).toBeTruthy();
      expect(f.validate!({ ...parts, vehicleClass: 'other' }), p.id).toBeTruthy();
      for (const field of f.fields.filter(field => !field.preserveOnGenerate)) {
        const incomplete = { ...parts };
        delete incomplete[field.key];
        expect(f.validate!(incomplete), `${p.id}/${field.key}`).toBeTruthy();
      }
      const rng = createRng(p.id);
      for (let i = 0; i < 30; i++) expect(f.validate!(f.generate(rng)), p.id).toBeNull();
    }
    const check = (id: string, edits: Record<string, string>) => {
      const f = iraq.formats.find(f => f.id === id)!;
      return f.validate!({ ...f.generate(createRng('jurisdiction')), ...edits });
    };
    expect(check('kr-modern-private', { governorate: '۲۲', serial: '۰۰١۲٣' })).toBeNull();
    expect(check('kr-modern-private', { serial: '1234' })).toMatch(/five|5/);
    expect(check('kr-modern-private', { governorate: '11' })).toMatch(/governorate/);
    expect(check('kr-modern-private', { letter: 'I' })).toMatch(/letter/);
    expect(check('federal-modern-private', { governorate: '22' })).toMatch(/governorate/);
    expect(check('federal-modern-private', { serial: '۵' })).toBeNull();
    expect(check('kr-modern-temporary', { governorate: '٢١-٢٢' })).toBeNull();
    expect(check('kr-modern-temporary', { governorate: '22-25' })).toBeNull();
    for (const governorate of ['11-22', '21-11', '22', '22-26', '22-23-24']) {
      expect(check('kr-modern-temporary', { governorate })).toMatch(/issue year/);
    }
    expect(check('federal-modern-temporary', { governorate: '11-22' })).toMatch(/governorate/);
    expect(check('kr-legacy-private', { province: 'halabja' })).toMatch(/province/);
    for (const serial of ['1', '۱۱', '٣٤٤', '6007', '99999']) expect(check('bilingual-2008-private', { serial })).toBeNull();
    for (const serial of ['0', '00001', '100000']) expect(check('bilingual-2008-private', { serial })).toBeTruthy();
    for (const f of iraq.formats.filter(f => !f.template && f.layoutReference)) {
      const p = { ...f.generate(createRng(f.id)), ...f.layoutReference!.parts };
      expect(f.validate!(p), f.id).toBeNull();
    }
  });
});
