import {describe, expect, it} from 'vitest';
import {createRng} from '../../core/random';
import {buildKitScene} from '../../templates/bc/kit';
import {serializeSvgNode} from '../../templates/svg-scene';
import {kitPalette, kitRecipe} from './bc-kit';
import {BC_TRADE_FORMATS} from './bc-trade';

const industrial = BC_TRADE_FORMATS.filter(format => /^industrial-xh?-/.test(format.id));
function render(id: string, parts: Record<string, string>) {
  const recipe = kitRecipe('industrial-x-' + id);
  return serializeSvgNode(buildKitScene(recipe, parts, kitPalette(recipe.id, parts.palette)));
}

describe('Industrial Vehicle gallery', () => {
  it('makes every photographed plate selectable with valid parts', () => {
    expect(industrial).toHaveLength(9);
    const examples = industrial.flatMap(format => {
      const base = format.generate(createRng(format.id));
      for (const example of format.specimens!) {
        expect(format.validate!({...base, ...example.parts}), example.title).toBeNull();
        expect(example.corners).toHaveLength(8);
      }
      expect(new Set(format.specimens!.map(s => s.id)).size).toBe(format.specimens!.length);
      return format.specimens!;
    });
    expect(examples).toHaveLength(55);
    expect(new Set(examples.map(item => item.image)).size).toBe(54);
  });

  it('switches green numeral tooling at the block boundary and preserves explicit overrides', () => {
    expect(render('1979', {serial: 'X69-999', die: ''})).toContain('data-die="bc-acme-1979"');
    expect(render('1979', {serial: 'X70-000'})).toContain('data-die="bc-hisigns-1982"');
    expect(render('1979', {serial: 'X70-123', die: 'bc-acme-1979'})).toContain('data-die="bc-acme-1979"');
    expect(render('1979', {serial: 'X70-123'})).toContain('aria-label="X70·123"');
  });

  it('moves the year and punctuation with the photographed layout', () => {
    expect(render('1957', {serial: 'X908', palette: '1958'})).toContain('aria-label="X·908"');
    expect(render('1957', {serial: 'X865', palette: '1959'})).toContain('aria-label="X865"');
    expect(render('1964', {serial: 'X713', palette: '1969'})).toContain('data-role="century"');
    expect(render('1964', {serial: 'X7', palette: '1966'})).not.toContain('data-role="century"');
    expect(render('1975', {serial: 'X46-041'})).toContain('aria-label="X 46041"');
  });
});
