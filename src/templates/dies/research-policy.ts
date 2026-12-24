/**
 * Reviewed candidate pools for ordinary passenger serials. These are selection
 * constraints, not certification of historical tooling or complete alphabets.
 *
 * The archived registry compiler ranked broadly overlapping comparison units;
 * that can place another Astrographic variant or another maker ahead of the
 * selected die. Keep this small, explicit policy outside the generated registry
 * so regenerating the archive cannot silently undo the constraint. Existing
 * registry ranking is retained within each pool, and only already-bound units
 * can be selected. Missing characters keep their production fallback.
 *
 * The flag plates need no pool: their dies are drawn from photographs and refuse research lettering (faces.json).
 *
 * Motorcycle, trailer, personalized and other class contexts are deliberately
 * absent. Similar names or overlapping dates do not establish the same tools.
 */
// One rounded set struck the passenger serials of 1940–54. The registry also lists same-year trailer, trade and
// commercial units, and the large trailer one (stadium zeros) had replaced the pear-shaped 0 of 100·000. A figure the
// year's own passenger plates do not show comes from the averaged 1940–54 passenger tracing instead.
const rounded = Object.fromEntries(Array.from({ length: 15 }, (_, i) => String(1940 + i))
  .map((year) => [year, { 'bc-early-1940': [`rounded-passenger-1940-1954-${year}`] }]));

export const BC_PASSENGER_RESEARCH_BINDINGS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  ...rounded,
  // The only units offered here were traced from nickel house numbers on leather; they mixed with porcelain figures.
  '1908-porcelain': { 'bc-porcelain-1914': [] },
  // A faint trace of one discoloured plate; the averaged date dies are the right weight.
  '1926': { 'bc-date-1926': [] },
};
