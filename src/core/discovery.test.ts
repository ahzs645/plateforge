import {describe, expect, it} from 'vitest';
import {britishColumbia as region} from '../regions/canada';
import {formatSearchText, gallerySectionsFor} from './gallery';
import {formatsForFamily, regionFamilies, regionSubtypes} from './timeline';
import {createRng} from './random';

const group = {country: 'Canada', flag: '🇨🇦', regions: [region]};
const cards = (family = '', subtype = '') => gallerySectionsFor(group, '', family, {subtype}).flatMap(section => section.cards);

describe('shared trailer discovery and specimen evidence', () => {
  it('keeps each design once in the unfiltered catalogue and canonical family totals', () => {
    const ids = cards().map(card => card.format.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(region.formats.map(format => format.id).sort());
    expect(regionFamilies(region).flatMap(family => family.formats)).toHaveLength(region.formats.length);
  });

  it('finds the same Olympic formats through trailers without copying their recipes', () => {
    for (const id of ['olympic-utility', 'olympic-trailer']) {
      const original = region.formats.find(format => format.id === id)!;
      expect(original.family).toBe('specialty');
      expect(cards('trailer').filter(card => card.format.id === id)).toHaveLength(1);
      expect(cards('trailer').find(card => card.format.id === id)!.format).toBe(original);
      expect(formatsForFamily(region, 'trailer', {includeRelated: false})).not.toContain(original);
    }
  });

  it('separates utility, commercial, floater and common early trailers', () => {
    expect(regionSubtypes(region, 'trailer').map(subtype => subtype.id)).toEqual([
      'trailer-common', 'trailer-commercial', 'trailer-utility', 'trailer-floater',
    ]);
    const utility = cards('trailer', 'trailer-utility').map(card => card.format);
    expect(utility.some(format => format.id === 'olympic-utility')).toBe(true);
    expect(utility.every(format => format.subtype === 'trailer-utility')).toBe(true);
    expect(utility.some(format => format.id === 'olympic-trailer')).toBe(false);
    expect(cards('', 'trailer-utility').map(card => card.format.id).sort()).toEqual(utility.map(format => format.id).sort());
  });

  it('opens the photographed carrier serial with valid year and authority provenance', () => {
    const format = region.formats.find(format => format.id === 'carrier-mc-1972')!;
    const specimen = format.specimens![0];
    const parts = {...format.generate(createRng(1972)), ...specimen.parts};
    expect(format.validate!(parts)).toBeNull();
    expect(format.text!(parts)).toBe('2-816');
    expect(specimen.image).toMatch(/1972-2-816-original\.png/);
    expect(specimen.issuer?.id).toBe('public-utilities-commission');
    expect(new URL(specimen.issuer!.url).searchParams.get('node')).toBe(specimen.issuer!.id);
    expect(gallerySectionsFor(group, '2-816').flatMap(section => section.cards).map(card => card.format.id)).toContain(format.id);
  });

  it('retains specimen queries when a host filters the catalogue by year', () => {
    const year = 1972, query = '2-816';
    const inYear = region.formats.filter(format => format.period && format.period[0] <= year && year <= format.period[1])
      .filter(format => formatSearchText(format).includes(query));
    expect(inYear.map(format => format.id)).toEqual(['carrier-mc-1972']);
    expect(formatSearchText(inYear[0])).toContain('1972 motor carrier');
    expect(gallerySectionsFor(group, query).flatMap(section => section.cards.map(card => card.format.id))).toEqual(inYear.map(format => format.id));
  });
});
