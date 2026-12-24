/**
 * Samples, prototypes, props and reproductions (BCpl8s Sample, Prototype,
 * Movie Props and Reproductions pages). Most reuse an issued base with the
 * serial documented for that item; none are issued registrations.
 */
import type { Design, Parts, PlateEra, PlateFamily, PlateFormat, PlateStatus } from '../../core/types';
import type { KitRecipe, KitSerial } from '../../templates/bc/kit';
import '../../templates/bc/art-samples';
import '../../templates/bc/art-sam-dogwood';
import { printed } from '../../templates/bc/printed-legends';
import '../../templates/dies/bc-specialty-dies';
import { createRng } from '../../core/random';
import { BC_AK, kitFormat } from './bc-kit';

const page = (name: string, file = `${name}.htm`) => ({ title: `BCpl8s · ${name.replace('-', ' ')}`, url: `https://www.bcpl8s.ca/${file}` });
const SAMPLES = page('Sample'), PROTOTYPE = page('Prototype'), MOVIES = page('Movies'), REPRO = page('Reproductions');

export const BC_SAMPLE_FAMILIES: PlateFamily[] = [
  { id: 'samples', label: 'Samples, prototypes & props', summary: 'Official samples, unissued designs, film props and reproductions — none are issued registrations.' },
];
export const BC_SAMPLE_ERAS: PlateEra[] = [];

interface SampleSpec {
  id: string; label: string; base: string; status: PlateStatus; period: [number, number];
  /** The serials documented for this item, offered as a list. */
  serials: readonly string[];
  /** Other parts fixed by the item (e.g. a loose sample strip). */
  fixed?: Parts;
  design?: Design;
  description: string;
  source: { title: string; url: string };
}

/** Wraps an issued format: same drawing, the documented serials only, and a status badge. */
function sample(base: PlateFormat, s: SampleSpec): PlateFormat {
  const reference = base.generate(createRng(`sample:${s.id}`));
  const fixedKeys = new Set(['serial', ...Object.keys(s.fixed ?? {})]);
  return {
    id: s.id, label: s.label, family: 'samples', status: s.status, period: s.period,
    pattern: s.serials.join(' / '), description: s.description,
    references: [s.source, ...(base.references ?? [])],
    design: { ...base.design, ...s.design },
    fields: [{ key: 'serial', label: 'Serial', options: s.serials.map((v) => ({ value: v, label: v })) },
      ...base.fields.filter((f) => !fixedKeys.has(f.key))],
    generate: (rng) => ({ ...base.generate(rng), ...s.fixed, serial: rng.pick(s.serials) }),
    validate: (parts) => {
      if (!s.serials.includes(parts.serial ?? '')) return `Documented serials: ${s.serials.join(', ')}.`;
      // Check the remaining appearance fields against the base, with its own serial.
      const probe: Parts = { ...parts };
      for (const key of fixedKeys) probe[key] = reference[key];
      return base.validate?.(probe) ?? null;
    },
    text: (parts) => base.text?.(parts) ?? parts.serial ?? '',
  };
}
const SPECS: SampleSpec[] = [
  { id: 'sample-1940', label: '1940 · sample 00-000', base: '1940', status: 'official-sample', period: [1940, 1940], serials: ['00-000'], source: SAMPLES,
    description: 'Official samples of 1924–1950 used the year’s regular design with an all-zero serial: five zeros from 1936 to 1948. BCpl8s notes the pear-shaped zeros of 1940, drawn here from the sample itself.' },
  { id: 'sample-1951-strip', label: '1951 · sample strip', base: '1951', status: 'official-sample', period: [1951, 1951], serials: ['00-000'], fixed: { renewal: 'loose', tabSerial: '000000' }, source: SAMPLES,
    description: 'No 1951 sample plate was made; instead a validation strip carried a 000000 registration number. Shown on its own.' },
  { id: 'sample-1955', label: '1955 · sample 000·000', base: '1955', status: 'official-sample', period: [1955, 1969], serials: ['000-000'], source: SAMPLES,
    description: 'From 1955 to 1969 samples read 000·000 on the year’s regular base (the 1957 oddball has five zeros).' },
  { id: 'sample-1964', label: '1964 · sample 000·000', base: '1964', status: 'official-sample', period: [1964, 1964], serials: ['000-000'], design: { rawSerial: true }, source: SAMPLES,
    description: 'A BEAUTIFUL-era sample with the all-zero serial.' },
  { id: 'sample-1970-000', label: '1970 · “000” plates', base: '1970-1972', status: 'uncertain', period: [1970, 1972], serials: ['CGC-000', 'KMS-000'], design: { rawSerial: true }, source: SAMPLES,
    description: 'About 1,000 sets were made with 000 numbers in error; BCpl8s suspects the Motor Vehicle Branch handed them out as samples.' },
  { id: 'souvenir-1970-expo', label: '1970 · Expo 70 souvenir', base: '1970-1972', status: 'souvenir', period: [1970, 1970], serials: ['1970'], design: { rawSerial: true }, source: SAMPLES,
    description: 'Not a sample: a souvenir given to attendees at the 1970 World’s Fair in Osaka, on the 1970 base with the serial 1970.' },
  { id: 'sample-1973', label: '1973 · sample SAM·000', base: '1973-1974', status: 'official-sample', period: [1973, 1978], serials: ['SAM-000'], design: { rawSerial: true }, source: SAMPLES,
    description: 'Samples were generally not distributed in this era; SAM·000 and 000 000 examples are known.' },
  { id: 'sample-1979', label: '1979 · sample SAM-PLE', base: '1979-first', status: 'official-sample', period: [1979, 1986], serials: ['SAM-PLE'], design: { rawSerial: true }, source: SAMPLES,
    description: 'White on blue 1979 base reading SAM-PLE. A 1985 sample decal exists but is very rare.' },
  { id: 'sample-flag', label: 'Flag base · sample SAM-PLE', base: '1985-flag', status: 'official-sample', period: [1985, 2014], serials: ['SAM-PLE'], source: SAMPLES,
    description: 'Flag-base samples: Type I early Astrographic dies (1985–86), Type II Classic Astrographic (1986–2003), Type III Waldale (2003 on) — choose the die. Sample decals read SAMPLE with a zero serial.' },
  { id: 'souvenir-bc0000', label: 'Flag base · BC-0000 souvenir', base: '1985-flag', status: 'souvenir', period: [1985, 2002], serials: ['BC-0000'], source: SAMPLES,
    description: 'A souvenir stamped on the truck base with the serial BC-0000; phased out in November 2002 in favour of genuine SAMPLE plates.' },
  { id: 'prototype-1964-colours', label: '1963 base · 1964 colours test', base: '1963', status: 'prototype', period: [1963, 1963], serials: ['000-000'], design: { background: '#f2f1e9', ink: '#184a9a' }, source: PROTOTYPE,
    description: 'Paint-test plate: a 1963 base painted blue on white, the colours chosen for 1964.' },
  { id: 'prototype-1968-paint', label: '1968 · orange paint test', base: '1968', status: 'prototype', period: [1968, 1968], serials: ['000-000'], design: { background: '#f4f2ea', ink: '#d8540f', rawSerial: true }, source: PROTOTYPE,
    description: 'Paint test: 19 BEAUTIFUL 68 in orange on white, a colour scheme that was not issued.' },
  { id: 'prop-1959-repro', label: '1959 · film repaint', base: '1959', status: 'prop', period: [1959, 1959], serials: ['138-388'], design: { background: '#451b1e', ink: '#7ce6d6' }, source: MOVIES,
    description: 'A repainted 1959 plate used as a film prop (My American Cousin); the aqua is brighter than the original turquoise.' },
  { id: 'prop-flag-xqz', label: 'Flag base · film prop XQZ', base: '1985-flag', status: 'prop', period: [1985, 2017], serials: ['XQZ-134'], source: MOVIES,
    description: 'Film and TV props are recognisable by letters B.C. never issued (Q, Z, I).' },
  { id: 'reproduction-1920', label: '1920 · Thai reproduction', base: '1920', status: 'reproduction', period: [1920, 1920], serials: ['2019'], source: REPRO,
    description: 'A Thai-made replica of the 1920 base (embossed painted steel). Replicas of 1913–17, 1919 and 1921 use a printed sticker on tin instead.' },
];

// ── Unissued designs with their own artwork ───────────────────────────────
const proto = (id: string, label: string, r: Omit<KitRecipe, 'id' | 'label' | 'width' | 'height' | 'radius' | 'embossed' | 'source' | 'note'>): KitRecipe =>
  ({ id: `proto-${id}`, label, width: 300, height: 150, radius: 7, embossed: true, source: PROTOTYPE, note: 'Unissued prototype, redrawn approximately from a BCpl8s photograph.', ...r });
const SAM_BLUE = '#164a9c', SAM_GREEN = '#1f8070';
const samSerial = (color: string): KitSerial => ({ x: 150.8, baseline: 114.6, cap: 66, maxWidth: 292, die: 'bc-sam-dogwood',
  separator: { kind: 'art', gap: 0.4, art: { art: 'sam-dogwood', x: 0, y: 69.6, width: 44.1, height: 47.65, color } } });
const PROTOTYPES: PlateFormat[] = [
  kitFormat({ id: 'prototype-super-natural', label: '1980 · “Super, Natural” proposal', family: 'samples', status: 'prototype', period: [1980, 1980],
    recipe: proto('super-natural', '“Super, Natural” proposal', { background: '#f7ddd2', ink: '#3f7a5a', rim: { inset: 4, width: 1.2 }, holes: 'slots', holeAt: { x: [0.21, 0.79], y: [0.1, 0.9] },
      art: [{ art: 'proto-super-natural', x: 0, y: 0, width: 300, height: 150 }], legends: [],
      fontLegends: [{ text: 'Super, Natural', x: 147, baseline: 20.5, size: 19, width: 122, font: 'serif', weight: 600, color: '#3f7a5a', role: 'slogan' },
        { text: 'British', x: 41, baseline: 126, size: 20, font: 'sans', weight: 600, color: '#3f7a5a', role: 'province-left' },
        { text: 'Columbia', x: 247, baseline: 127, size: 20, font: 'sans', weight: 600, color: '#3f7a5a', role: 'province-right' }],
      serial: { x: 152, baseline: 105.5, cap: 76, maxWidth: 277, die: 'bc-acme-1979', cell: 57 }, decal: { x: 81, y: 107, width: 93, height: 38, rx: 2 } }),
    grammar: { sets: { a: BC_AK }, hint: 'AAA-999', blocks: [{ pattern: '{a}{a}{a}-999' }] },
    description: 'A 1980 proposal replacing BEAUTIFUL with the “Super, Natural” tourism slogan, green on pale pink with mountain silhouettes (known example CAJ-978). Not issued.' }),
  kitFormat({ id: 'prototype-dogwood', label: 'Dogwood proposal', family: 'samples', status: 'prototype', period: [1985, 1995],
    recipe: proto('dogwood', 'Dogwood proposal', { background: '#eee9d8', ink: '#1f978d', rim: { inset: 4, width: 1.2, color: '#c9c6bb' }, holes: 'round', holeAt: { x: [0.205, 0.795], y: [0.107, 0.885] },
      art: [{ art: 'proto-dogwood', x: 88, y: 12, width: 130, height: 118 }],
      legends: [{ text: 'BEAUTIFUL', x: 150, baseline: 14.5, cap: 10.5, maxWidth: 91, spread: true, die: 'bc-legend-light', color: '#c8342c', role: 'slogan' }],
      fontLegends: [{ text: 'British Columbia', x: 151, baseline: 123, size: 30, width: 272, font: 'serif', weight: 700, color: '#c8342c', role: 'province' },
        { text: 'IS ALL THINGS TO ALL PEOPLE', x: 152, baseline: 137.5, size: 9.5, width: 164, font: 'serif', color: '#c8342c', role: 'motto' }],
      serial: { x: 151, baseline: 88, cap: 62, maxWidth: 268, die: 'bc-astro-4', separator: { kind: 'gap' }, kerning: { '0 ': 18, ' 0': 18 } } }),
    grammar: { hint: '000 000', blocks: [{ pattern: '000-000' }] },
    description: 'An unissued design with a large yellow dogwood behind a teal 000 000 serial and “British Columbia” in uncial letters (a bold serif stands in for them) over “IS ALL THINGS TO ALL PEOPLE”.' }),
  kitFormat({ id: 'prototype-sam-dogwood', label: 'SAM 000 dogwood proposal', family: 'samples', status: 'prototype',
    recipe: proto('sam-dogwood', 'SAM 000 dogwood proposal', { background: '#e6ebf2', ink: SAM_BLUE, rim: { inset: 3, width: 1, color: '#c0cad7' }, holes: 'round', holeAt: { x: [0.204, 0.794], y: [0.107, 0.903] },
      legends: [], art: [printed('sam-british', { x: 81.4, baseline: 40.4, color: SAM_BLUE, role: 'province-left' }), printed('sam-columbia', { x: 203.9, baseline: 40.4, color: SAM_BLUE, role: 'province-right' })],
      serial: samSerial(SAM_GREEN), layoutsByYear: { green: { legends: [], serial: samSerial(SAM_GREEN) }, blue: { legends: [], serial: samSerial(SAM_BLUE) } },
      decal: { x: 11, y: 119, width: 38.5, height: 27.5, rx: 1 }, extraWells: [{ x: 247, y: 119, width: 41, height: 27.5, rx: 1 }] }),
    palettes: [{ id: 'green', label: 'Green dogwood', background: '#e6ebf2', ink: SAM_BLUE }, { id: 'blue', label: 'Blue dogwood', background: '#ece7dc', ink: SAM_BLUE }],
    grammar: { hint: 'SAM 000', blocks: [{ pattern: 'S\\AM-000' }] }, references: [{ title: 'BCpl8s photograph · blue dogwood', url: 'https://www.bcpl8s.ca/images/Prototype/BlueDogwood(XL).jpg' }],
    description: 'An unissued design in blue on white: bold “British Columbia” above SAM 000, with a small line-drawn dogwood as the separator, in green on one plate and blue on another. Two unprinted wells are pressed into the lower corners. The name, serial letters and flower are traced from the photographs. No date is recorded.' }),
  kitFormat({ id: 'prototype-a-new-bc', label: '“A NEW BC” proposal', family: 'samples', status: 'prototype', period: [1990, 1999],
    recipe: proto('a-new-bc', '“A NEW BC” proposal', { background: '#eef1f2', ink: '#1b1f22', rim: { inset: 4, width: 1.2, color: '#c9d0d5' }, holes: 'slots', holeAt: { x: [0.22, 0.785], y: [0.105, 0.9] },
      art: [{ art: 'proto-whale-tail', x: 103, y: 101, width: 104, height: 42 }], legends: [],
      fontLegends: [{ text: 'British Columbia', x: 150.5, baseline: 26, size: 26, width: 146, font: 'sans', italic: true, weight: 700, color: '#4a6f8a', role: 'province' }],
      serial: { x: 148.5, baseline: 97.3, cap: 64, maxWidth: 262, die: 'bc-astro-3', separator: { kind: 'gap' } } }),
    grammar: { hint: 'A NEW BC', blocks: [{ pattern: '\\A NEW BC' }] },
    description: 'A 1990s proposal reading A NEW BC above a whale tail. Not issued.' }),
];

export function bcSampleFormats(baseById: (id: string) => PlateFormat | undefined): PlateFormat[] {
  return [...SPECS.flatMap((s) => { const base = baseById(s.base); return base ? [sample(base, s)] : []; }), ...PROTOTYPES];
}
