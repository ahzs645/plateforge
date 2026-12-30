import { describe, expect, it } from 'vitest';
import '../../regions/canada';
import { dieProfile } from '../dies/profiles';
import { ROUND_1968, yearDie } from './year-figures';

describe('year figures', () => {
  const six = (year: number) => dieProfile(yearDie('{yy}', 'bc-legend-1964', year)).overrides?.['6']?.paths;
  it('strikes the square 6 through 1967 and the round one from 1968', () => {
    expect(six(1964)).toBeTruthy();
    expect(six(1964)).toEqual(six(1967));
    expect(six(1968)).toBeTruthy();
    expect(six(1968)).not.toEqual(six(1967));
  });
  it('foots the 1 of the century from 1972', () => {
    expect(yearDie('19', ROUND_1968, 1974)).not.toBe(yearDie('19', ROUND_1968, 1970));
  });
  it('leaves wording that is not a year alone', () => {
    expect(yearDie('BEAUTIFUL', 'bc-legend-1964', 1965)).toBe('bc-legend-1964');
  });
});
