import { describe, expect, it } from 'vitest';
import { BRITISH_COLUMBIA } from '../../embed/bc';
import { kitRecipe } from '../../regions/canada/bc-kit';
import { artwork } from './art';
import { flagInk } from './kit';

const flagged = BRITISH_COLUMBIA.formats.flatMap(({ id, design }) => {
  if (typeof design?.kit !== 'string') return [];
  const recipe = kitRecipe(design.kit), { separator } = recipe.serial;
  const art = [...(recipe.art ?? []), ...(separator?.kind === 'art' ? [separator.art] : [])];
  return art.some((one) => one.art === 'bc-spirit-flag') ? [{ id, recipe }] : [];
});

describe('the waving flag is screened with the slogan', () => {
  it('takes the slogan’s blue, not the serial’s', () => {
    expect(flagged.length).toBeGreaterThan(40);
    for (const { id, recipe } of flagged) {
      const slogan = recipe.legends.find(({ role }) => role === 'slogan')?.color;
      if (slogan && id !== 'carrier-prorate-flag-1985') expect(flagInk(recipe), id).toBe(slogan);
    }
  });
  it('stays blue where the wording was screened in red', () => {
    const { recipe } = flagged.find(({ id }) => id === 'carrier-prorate-flag-1985')!;
    expect(flagInk(recipe)).toBe('#2563ae');
  });
  it('draws its blue parts in the ink it is given', () => {
    expect(JSON.stringify(artwork('bc-spirit-flag', { x: 0, y: 0, width: 40, height: 30, color: '#123456' }))).toMatch(/"color":"#123456".*currentColor/);
  });
});
