import { describe, expect, it } from 'vitest';
import { britishColumbia } from '../../regions/canada';
import { dieProfile } from './profiles';
import { DIE_FACES, faceOf } from './faces';
import OUTLINES from './face-outlines.json';
import PLACEMENTS from './placements.json';
import { placementOf, spreadRun } from './placements';
import { withResearchContext } from './research-dies';

describe('die faces', () => {
  it('gives every die at most one face, and names only dies that exist', () => {
    const dies = DIE_FACES.flatMap((face) => face.dies);
    expect(new Set(dies).size).toBe(dies.length);
    for (const die of dies) expect(dieProfile(die).id).toBe(die);
  });

  it('draws a traced letter the same way in every die of the face', () => {
    for (const [id, { glyphs }] of Object.entries(OUTLINES)) {
      // An outline belongs to a whole face, or to the one die of a face that has its own form of the character.
      const face = DIE_FACES.find((f) => f.id === id), own = DIE_FACES.find((f) => f.own?.[id]);
      expect(face ? face.traced : own, id).toBeTruthy();
      for (const [char, glyph] of Object.entries(glyphs)) for (const die of face?.dies ?? [id]) {
        const named = face ? face.traced === true || String(face.traced).includes(char) : own!.own![id].includes(char);
        expect(named, `${id} ${char}`).toBe(true);
        expect(dieProfile(die).overrides?.[char]?.paths, `${die} ${char}`).toEqual(glyph.paths);
      }
    }
  });

  it('gives Expo 86 the curled 6 and keeps the slanted one for the other Classic plates', () => {
    const classic = dieProfile('bc-astro-4'), expo = dieProfile('bc-astro-4-expo86');
    expect(expo.overrides!['6'].paths).toEqual(OUTLINES['serial-astro-curled'].glyphs['6'].paths);
    expect(classic.overrides!['6'].paths).not.toEqual(expo.overrides!['6'].paths);
    expect(expo.overrides!['7']).toEqual(classic.overrides!['7']);
    // Research lettering must not draw over the corrected figures.
    expect(classic.ownChars).toContain('6');
    expect(expo.ownChars).toContain('6');
  });

  it('keeps look-alike alphabets apart', () => {
    expect(faceOf('bc-legend-1955')).not.toBe(faceOf('bc-legend-1964'));
    expect(faceOf('bc-legend-1964')).not.toBe(faceOf('bc-legend-1973'));
    expect(faceOf('bc-oakalla-1955')).toBe(faceOf('bc-oakalla-1973'));
    expect(faceOf('bc-tacey-1924')).not.toBe(faceOf('bc-tacey-1936'));
    expect(faceOf('bc-astro-3')).toBeUndefined();
  });
});

describe('measured placements', () => {
  const formats = new Set(britishColumbia.formats.map((f) => f.id));
  const table = PLACEMENTS as unknown as Record<string, Record<string, { at: [number, number, number]; x?: number; y?: number; height?: number; wide?: number; text?: string; letters?: number[] }>>;

  it('belongs to plates that exist and stays within what a photograph can correct', () => {
    expect(Object.keys(table).length).toBeGreaterThan(300);
    for (const [format, lines] of Object.entries(table)) {
      expect(formats.has(format), format).toBe(true);
      for (const [name, row] of Object.entries(lines)) {
        expect(row.at, `${format} ${name}`).toHaveLength(3);
        for (const v of [row.height ?? 1, row.wide ?? 1]) expect(v > 0.74 && v < 1.34, `${format} ${name}`).toBe(true);
        if (row.letters) expect([...row.text!], `${format} ${name}`).toHaveLength(row.letters.length);
      }
    }
  });

  it('applies only to the line it was measured on', () => {
    const [format, lines] = Object.entries(table).find(([, v]) => Object.keys(v).some((k) => !/serial|stack|number|\|/.test(k)))!;
    const [role, row] = Object.entries(lines).find(([k]) => !/serial|stack|number|\|/.test(k))!;
    const at = (dx: number) => withResearchContext(format, () => placementOf(role, row.text ?? '', [row.at[0] + dx, row.at[1], row.at[2]]));
    expect(at(0)).toMatchObject({ x: row.x ?? 0, y: row.y ?? 0 });
    expect(at(5)).toBeUndefined();
    expect(placementOf(role, row.text ?? '', row.at)).toBeUndefined();
  });

  it('spreads a serial about its middle without widening its characters', () => {
    const still = { x: 0, y: 0, spread: 1, gap: 0, height: 1, wide: 1 };
    expect(spreadRun(['1', '2'], [50, 50], [0, 60], 110, still)).toEqual([0, 60]);
    expect(spreadRun(['1', '2'], [50, 50], [0, 60], 110, { ...still, spread: 1.1 })).toEqual([-3, 63]);
    expect(spreadRun(['1', '-', '2'], [50, 20, 50], [0, 50, 70], 120, { ...still, gap: 10 })).toEqual([-5, 50, 75]);
  });
});
