/**
 * Which small figures a plate's year was struck with. The words on these bases kept one alphabet for years,
 * but the figures changed under them, as the photographs show (scripts/plate-review/year-photos.json):
 *
 *   1955–63  square and narrow, the set of the wording; 1961 has a 1 on a foot
 *   1964–67  square and wide: a flat-sided 6, a slanted 4, a straight 7
 *   1968 on  round: the 6 and 9 with a curled stem; from 1972 the 1 of 19 stands on a foot
 */
export const SQUARE_1955 = 'bc-class-1955', FOOTED_1961 = 'bc-year-1961', SQUARE_1964 = 'bc-year-1964', ROUND_1968 = 'bc-class-1964-year', FOOTED_1972 = 'bc-year-1972';
/** The wording's own dies, whose figures this rule replaces. A year in any other die was placed there on purpose. */
const SHARED = new Set(['bc-legend-1955', SQUARE_1955, 'bc-legend-1964', 'bc-class-1964', ROUND_1968, 'bc-industrial-annualDate']);
const YEAR = new Set(['{yy}', '{y1}', '{y2}']);

/** The die for a year line, given its text (or its token) and the plate's year. */
export function yearDie(text: string, die: string, year: number): string {
  if (!SHARED.has(die) || !(year >= 1955 && year <= 1978)) return die;
  const square = year >= 1964 && year < 1968;
  // A dated plate's 31·8·64 carries the year's figures; its other characters are the wording's.
  if (text === '{expiry}') return square ? SQUARE_1964 : die;
  if (text === '19') return year >= 1972 && die === ROUND_1968 ? FOOTED_1972 : die;
  if (!YEAR.has(text) && text !== String(year).slice(2)) return die;
  if (year < 1964) return year === 1961 ? FOOTED_1961 : SQUARE_1955;
  if (square) return SQUARE_1964;
  return die === 'bc-legend-1955' || die === SQUARE_1955 ? ROUND_1968 : die;
}
