import { describe, it } from 'vitest';
import { ok, equal, deepEqual, notDeepEqual } from 'node:assert/strict';
import { createRng } from '../../core/random';
import type { Parts } from '../../core/types';
import { serializeSvgNode, type SvgNode } from '../../templates/svg-scene';
import { buildKitScene } from '../../templates/bc/kit';
import { dieGlyph } from '../../templates/dies/engine';
import { dieProfile } from '../../templates/dies/profiles';
import { kitDecal, kitPalette, kitRecipe } from './bc-kit';
import { BC_VEHICLE_ERAS, BC_VEHICLE_FAMILIES, BC_VEHICLE_FORMATS } from './bc-vehicles';

const families = new Set(BC_VEHICLE_FAMILIES.map((f) => f.id));
const eras = new Map(BC_VEHICLE_ERAS.map((e) => [e.id, e]));
const vehicleFormat = (id: string) => BC_VEHICLE_FORMATS.find(format => format.id === id)!;
const nodes = (node: SvgNode): SvgNode[] => [node, ...node.children.flatMap(child => typeof child === 'string' ? [] : nodes(child))];
function renderVehicle(id: string, parts: Parts): SvgNode {
  const recipe = kitRecipe(id);
  return buildKitScene(recipe, parts, {...kitPalette(id, parts.palette), decal: kitDecal(id, parts)});
}

describe('B.C. vehicle-class plates', () => {
  it('uses only the assigned families and its own eras', () => {
    equal([...families].sort().join(), 'commercial,farm,motorcycle,trailer');
    for (const f of BC_VEHICLE_FORMATS) {
      ok(families.has(f.family!), f.id);
      ok(eras.get(f.era!)?.family === f.family, f.id);
      ok(f.id.startsWith(f.family === 'farm' ? 'farm-' : `${f.family}-`), f.id);
    }
  });
  for (const format of BC_VEHICLE_FORMATS) {
    it(`${format.id}: renders every palette with generated serials`, () => {
      const rng = createRng(`vehicles-${format.id}`);
      const recipe = kitRecipe(String(format.design?.kit));
      const palettes = format.fields.find((f) => f.key === 'palette')?.options?.map((o) => o.value) ?? [undefined];
      for (let i = 0; i < 40; i++) {
        const parts = { ...format.generate(rng), ...(palettes[0] ? { palette: palettes[i % palettes.length] } : {}) };
        equal(format.validate?.(parts) ?? null, null, JSON.stringify(parts));
        const svg = serializeSvgNode(buildKitScene(recipe, parts, { scope: `t${i}`, decal: kitDecal(recipe.id, parts), ...kitPalette(recipe.id, parts.palette) }));
        ok(!/NaN|Infinity|\{yy/.test(svg), `${format.id} ${JSON.stringify(parts)}`);
      }
    });
  }
  it('stacks the palette year as two digits on the plate', () => {
    const recipe = kitRecipe('commercial-1936');
    const svg = serializeSvgNode(buildKitScene(recipe, { serial: 'C7-609' }, { ...kitPalette(recipe.id, '1937') }));
    ok(svg.includes('data-role="year-decade"') && svg.includes('data-role="year-unit"'));
  });
  it('uses independent smaller trailer prefixes and one upright BC master', () => {
    const renders = ['trailer-1923', 'trailer-1931', 'trailer-1936'].map(id => {
      const recipe = kitRecipe(id);
      const serial = id === 'trailer-1923' ? '323' : id === 'trailer-1931' ? 'T1159' : 'TR510';
      const svg = serializeSvgNode(buildKitScene(recipe, {serial}, kitPalette(id, undefined)));
      equal(recipe.legends.find(t => t.role === 'bc')?.die, 'bc-trailer-early-bc');
      ok(svg.includes('data-die="bc-trailer-early-bc"'));
      if (id === 'trailer-1923') ok(!svg.includes('data-role="serial-prefix"'));
      else {
        ok(recipe.serial.prefix!.cap < recipe.serial.cap * 0.65);
        ok(svg.includes('data-role="serial-prefix"') && svg.includes('data-role="serial-number"'));
        ok(svg.includes(`aria-label="${serial}"`));
        ok(svg.includes(`aria-label="${serial.replace(/^TR?/, '')}"`));
      }
      return recipe;
    });
    equal(renders[1].serial.cap, renders[2].serial.cap);
    equal(BC_VEHICLE_FORMATS.find(f => f.id === 'trailer-1921')!.period![1], 1922);
    const unprefixed = BC_VEHICLE_FORMATS.find(f => f.id === 'trailer-1923')!;
    equal(unprefixed.validate?.({serial: '323', palette: '1925'}), null);
    ok(unprefixed.validate?.({serial: 'T323', palette: '1925'}));
  });

  it('keeps full-height numerals for four-wide-digit and mixed-width trailer runs', () => {
    const recipe = kitRecipe('trailer-1936');
    for (const serial of ['T1941', 'T2458', 'TR510']) {
      const svg = serializeSvgNode(buildKitScene(recipe, {serial}, kitPalette(recipe.id, '1936')));
      ok(!svg.includes('data-fit="reduced"'), serial);
      ok(svg.includes('scale(0.66144)'), `${serial} keeps the 66.144 mm numeric cap`);
      ok(svg.includes('scale(0.40352)'), `${serial} keeps the 40.352 mm prefix cap`);
    }
  });

  it('selects every photographed 1955–69 utility annual without inventing a new die from its colour', () => {
    const format = vehicleFormat('trailer-utility-1955');
    const years = format.fields.find(field => field.key === 'palette')!.options!.map(option => option.value);
    deepEqual(years, Array.from({length: 15}, (_, i) => String(1955+i)));
    const cases = [
      ['1956', '22375', '#24262b', '#e8bd35'],
      ['1959', '31771', '#40242c', '#6ccaca'],
      ['1961', '23550', '#dcb7b3', '#422c30'],
      ['1969', '86408', '#215c9a', '#eaece3'],
    ];
    for (const [palette, serial, background, ink] of cases) {
      equal(format.validate!({serial, palette}), null);
      const selected = kitPalette(format.id, palette);
      equal(selected.background, background); equal(selected.ink, ink);
      const scene = nodes(renderVehicle(format.id, {serial, palette}));
      equal(scene.find(node => node.attrs['data-role'] === 'year-decade')!.attrs['aria-label'], palette[2]);
      equal(scene.find(node => node.attrs['data-role'] === 'year-unit')!.attrs['aria-label'], palette[3]);
      equal(scene.find(node => node.attrs['data-role'] === 'serial')!.attrs['data-die'], 'bc-oakalla-1955');
    }
    ok(format.validate!({serial: '109413', palette: '1969'}));
  });

  it('preserves the missing legend and independently observed 1 occurrences on error specimen 101105', () => {
    const id = 'trailer-utility-1968-error', format = vehicleFormat(id);
    equal(format.validate!({serial: '101105'}), null);
    ok(format.validate!({serial: '101106'}), 'the one photographed error does not establish a whole serial range');
    const scene = nodes(renderVehicle(id, {serial: '101105'}));
    ok(!scene.some(node => node.attrs['data-role'] === 'trailer'));
    equal(scene.find(node => node.attrs['data-role'] === 'year')!.attrs['aria-label'], '68');
    equal(scene.find(node => node.attrs['data-role'] === 'serial')!.attrs['aria-label'], '101105');
    const first = scene.find(node => node.attrs['data-role'] === 'serial-occurrence-0')!;
    const third = scene.find(node => node.attrs['data-role'] === 'serial-occurrence-2')!;
    const fourth = scene.find(node => node.attrs['data-role'] === 'serial-occurrence-3')!;
    equal(first.attrs['data-die'], third.attrs['data-die']);
    notDeepEqual(dieGlyph(dieProfile(String(first.attrs['data-die'])), '1')!.paths,
      dieGlyph(dieProfile(String(fourth.attrs['data-die'])), '1')!.paths);
    equal(dieGlyph(dieProfile(String(fourth.attrs['data-die'])), '2'), null, 'unobserved glyphs remain unsupported');
    const metadata = JSON.parse(String(scene.find(node => node.tag === 'metadata')!.children[0]));
    equal(metadata.dies.evidence, 'research-candidate');
    equal(metadata.accuracy.dies, 'research-candidate');
    equal(metadata.dies.specimenRuns.map((run: {text: string}) => run.text).join(''), '101105');
    deepEqual(metadata.dies.specimenRuns[3], {text: '1', role: 'serial-occurrence-3', die: 'bc-utility-1968-error-wide-one', evidence: 'research-candidate'});
  });

  it('renders the 1969 Type II and the actual six-digit 1970–73 specimens', () => {
    equal(vehicleFormat('trailer-utility-1969-six-digit').validate!({serial: '109413'}), null);
    const typeII = nodes(renderVehicle('trailer-utility-1969-six-digit', {serial: '109413'}));
    equal(typeII.find(node => node.attrs['data-role'] === 'year')!.attrs['aria-label'], '69');
    ok(typeII.some(node => node.attrs['data-role'] === 'trailer'));
    ok(!typeII.some(node => node.attrs['data-role'] === 'year-unit'));
    for (const [palette, serial, ink] of [['1970', '159000', '#2a60b0'], ['1971', '224402', '#e8ece5'], ['1972', '446888', '#b6352d'], ['1973', '412510', '#222426']]) {
      const id = 'trailer-utility-1970';
      equal(vehicleFormat(id).validate!({serial, palette}), null);
      equal(kitPalette(id, palette).ink, ink);
      const scene = nodes(renderVehicle(id, {serial, palette}));
      equal(scene.find(node => node.attrs['data-role'] === 'year')!.attrs['aria-label'], palette.slice(2));
      equal(scene.find(node => node.attrs['data-role'] === 'serial')!.attrs['aria-label'], serial);
      const metadata = JSON.parse(String(scene.find(node => node.tag === 'metadata')!.children[0]));
      equal(metadata.dies.specimenRuns, undefined, 'ordinary serials must not inherit the error specimen’s lettering provenance');
    }
  });

  it('accepts the 1974 five-digit block and draws photographed utility renewals without an embossed well', () => {
    const id = 'trailer-utility-1974', format = vehicleFormat(id);
    for (const serial of ['40001', '62872', '80000', '230354', 'C01-800']) equal(format.validate!({serial}), null, serial);
    for (const serial of ['40000', '80001']) ok(format.validate!({serial}), serial);
    const choices = format.fields.find(field => field.key === 'decal')!.options!;
    deepEqual(choices.map(choice => choice.value), ['blank', '1975-utility', '1976-utility', '1977-utility', '1978-utility']);
    const blank = nodes(renderVehicle(id, {serial: '62872', decal: 'blank'}));
    ok(!blank.some(node => ['blank-renewal-box', 'renewal-well', 'renewal-decal'].includes(String(node.attrs['data-role']))));
    const cases = [
      ['1975-utility', '3206035', '#126332', '1975'],
      ['1976-utility', '334871', '#242a29', '76'],
      ['1977-utility', '4055437', '#9f2939', '77'],
      ['1978-utility', '3205043', '#315c3c', '78'],
    ];
    for (const [decal, decalSerial, colour, year] of cases) {
      const parts = {serial: '62872', decal, decalSerial};
      equal(format.validate!(parts), null);
      equal(kitDecal(id, parts)!.background, colour);
      const scene = nodes(renderVehicle(id, parts));
      equal(scene.find(node => node.attrs['data-role'] === 'year')!.attrs['aria-label'], '74');
      equal(scene.find(node => node.attrs['data-role'] === 'decal-year')!.attrs['aria-label'], year);
      equal(scene.find(node => node.attrs['data-role'] === 'decal-serial')!.attrs['aria-label'], decalSerial);
      ok(scene.some(node => node.attrs['data-printing-system'] === 'utility-annual'));
      ok(!scene.some(node => String(node.attrs['aria-label'] ?? '').includes('PASS')));
    }
    ok(format.validate!({serial: '62872', decal: '1976-utility', decalSerial: '3348710'}));
    equal(kitDecal(id, {decal: '1975'}), null, 'passenger artwork must not silently replace a utility renewal');
    equal(kitDecal('flag-1985', {decal: '1975'})!.background, '#bc4a3d', 'existing passenger catalogue remains unchanged');
  });

  it('supports documented E-prefix overflow and keeps U-series makers and well counts distinct', () => {
    const format = vehicleFormat('trailer-utility-1979');
    for (const serial of ['E00-950', 'E01-846', 'E23-584', 'E25-999']) {
      equal(format.validate!({serial, die: 'bc-hisigns-1982'}), null);
      const svg = serializeSvgNode(renderVehicle(format.id, {serial, die: 'bc-hisigns-1982'}));
      ok(svg.includes(`aria-label="${serial}"`));
    }
    ok(format.validate!({serial: 'E26-000'}));
    for (const [id, serial, die, wells] of [
      ['trailer-utility-flag-2000-astro', 'UAN-14H', 'bc-astro-3', 1],
      ['trailer-utility-flag-waldale-single', 'UCK-18L', 'bc-waldale', 1],
      ['trailer-utility-flag-2000', 'UES-03W', 'bc-waldale', 2],
    ] as const) {
      equal(vehicleFormat(id).validate!({serial}), null);
      ok(vehicleFormat(id).validate!({serial: 'UYM-06A'}), 'Olympic serials belong to the separate Olympic format');
      equal(kitRecipe(id).serial.die, die);
      const scene = nodes(renderVehicle(id, {serial, decal: 'blank'}));
      equal(scene.filter(node => ['blank-renewal-box', 'renewal-well'].includes(String(node.attrs['data-role']))).length, wells);
    }
    const waa = vehicleFormat('trailer-utility-2016');
    equal(waa.period![0], 2015, 'a 2016 renewal does not date the introduction');
    equal(waa.validate!({serial: 'WAC-07B'}), null);
  });

});
