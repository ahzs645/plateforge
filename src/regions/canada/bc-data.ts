/** Historical facts and reconstruction choices are deliberately kept separate.
 * Sources: Christopher Garrish / BCpl8s.ca, consulted 2026-09-26.
 * Photographs are references, NOT bundled or licensed assets. */
export const BC_SOURCES = {
  annual: { title: 'BCpl8s — Passenger 1940–1948', url: 'https://www.bcpl8s.ca/Passenger-1940-1948.html' },
  strip: { title: 'BCpl8s — Passenger 1949–1951', url: 'https://www.bcpl8s.ca/Passenger-1949-1951.html' },
  totem: { title: 'BCpl8s — Passenger 1952–1954', url: 'https://www.bcpl8s.ca/Passenger-1952-1954.html' },
  standard: { title: 'BCpl8s — Passenger 1955–1963', url: 'https://www.bcpl8s.ca/Passenger-1955-1963.html' },
} as const;

export type BcLayout = 'stacked-year' | 'renewal-strip' | 'totem-base' | 'annual-standard' | 'centenary';
export interface BcYear {
  year: number;
  baseYear: number;
  layout: BcLayout;
  /** Source-reported millimetres, not a conversion of nominal 12 × 6 inches. */
  widthMm: number;
  heightMm: number;
  longWidthMm?: number;
  /** Digitisation choices, NOT authoritative paint specifications. */
  background: string;
  ink: string;
  colourDescription: string;
  source: keyof typeof BC_SOURCES;
  sample: string;
  prefixes: string;
  /** Conservative sampling domain, NOT a claim of continuous issuance. */
  generationMax: number;
  note: string;
}

// Each row is a recipe, not a separate drawing. Historical colour names come
// from the reference chart and BCpl8s; hexadecimal approximations are ours.
const rows: Array<[number, string, string, string, string]> = [
  [1940, '#1a1c1d', '#ead62f', 'yellow on black', '7-020'],
  [1941, '#f5f0e6', '#1d43a0', 'dark blue on white', '75-185'],
  [1942, '#263f63', '#f3ead5', 'white on dark blue', '80-162'],
  [1943, '#ead9ad', '#222221', 'black on cream', '53-643'],
  [1944, '#1e2022', '#eedca4', 'cream on black', '31-636'],
  [1945, '#f5eee2', '#cc232b', 'red on white', '94-211'],
  [1946, '#bb1f26', '#f7f1de', 'white on red', '31-210'],
  [1947, '#eee5cb', '#265e40', 'green on white', '65-797'],
  [1948, '#27573a', '#ebe6cf', 'white on green', '36-229'],
  [1949, '#e8ab23', '#242424', 'black on yellow', '94-998'],
  [1950, '#1e1f20', '#e0a318', 'dark yellow on black', '36-010'],
  [1951, '#1e1f20', '#e0a318', '1950 base + blue-on-white strip', '79-583'],
  [1952, '#d8d7ce', '#242525', 'black on aluminum', '12-753'],
  [1953, '#d8d7ce', '#242525', '1952 base + white-on-blue tab', '33-638'],
  [1954, '#d8d7ce', '#242525', '1952 base + yellow-on-black tab', '19-217'],
  [1955, '#dfa51a', '#26231f', 'black on yellow', '26-543'],
  [1956, '#1b2024', '#efb43a', 'yellow on black', '10-101'],
  [1957, '#eeecdc', '#12294a', 'dark blue on white', '110-341'],
  [1958, '#c9a02e', '#2b7a56', 'green on gold', '126-175'],
  [1959, '#521517', '#7fe0d0', 'turquoise on maroon', '167-890'],
  [1960, '#4bb8a6', '#4a2230', 'maroon on turquoise', '119-679'],
  [1961, '#e0a6b8', '#3d1a2c', 'maroon on pink', '350-770'],
  [1962, '#5e1c2b', '#e8acb9', 'pink on maroon', '207-861'],
  [1963, '#2a8ccf', '#eef2f0', 'white on light blue', '1-877'],
];

export const BC_YEARS: readonly BcYear[] = rows.map(([year, background, ink, colourDescription, sample]) => {
  const totem = year >= 1952 && year <= 1954;
  const source = year <= 1948 ? 'annual' : year <= 1951 ? 'strip' : totem ? 'totem' : 'standard';
  const layout: BcLayout = year === 1951 ? 'renewal-strip' : totem ? 'totem-base'
    : year === 1958 ? 'centenary' : year >= 1955 ? 'annual-standard' : 'stacked-year';
  const note = year === 1943 ? 'Many 1943 singles were repainted, re-stamped halves of 1942 pairs; surface re-strike damage is not simulated.'
    : year === 1951 ? 'The visible serial and stacked 50 belong to the 1950 base. A separately numbered renewal strip covers the lower legend.'
    : totem ? '1952 aluminum base; 1953/54 renew it with a 90 × 140 mm side tab. Late blank-base, W/Y and suffix over-runs are not reconstructed.'
    : year === 1958 ? 'Separate centenary layout: province above serial; 1858 CENTENARY 1958 below.'
    : year >= 1949 && year <= 1950 ? 'Short base for up to five numeric digits; long base for six. Geometry follows the edited serial.'
    : year === 1948 ? 'Includes documented passenger prefixes A/B/H/J/K/P/R/S/U/W; F was reserved for farm plates. Uncertain T passenger use is excluded.'
    : 'Standard passenger reconstruction; minor die, spacing and production variations are not exhaustive.';
  return {
    year, baseYear: year === 1951 ? 1950 : totem ? 1952 : year,
    layout, widthMm: totem ? 350 : year >= 1955 ? 300 : year >= 1947 ? 287 : 290,
    heightMm: totem ? 140 : year >= 1955 ? 150 : 137,
    ...(year >= 1949 && year <= 1951 ? { longWidthMm: 335 } : {}),
    background, ink, colourDescription, source, sample,
    prefixes: year <= 1945 ? 'ABF' : year === 1946 ? 'ABFH' : year === 1947 ? 'ABFHJ' : year === 1948 ? 'ABHJKPRSUW' : '',
    generationMax: year <= 1948 || totem ? 99999 : year === 1949 ? 144725 : year === 1950 ? 162025
      : year === 1951 ? 230000 : year === 1955 ? 275000 : 300000,
    note,
  };
});

export function bcYear(year: number): BcYear {
  const recipe = BC_YEARS.find((item) => item.year === year);
  if (!recipe) throw new RangeError(`Unsupported B.C. passenger year: ${year}. Implemented: 1940–1963.`);
  return recipe;
}

export const BC_RECONSTRUCTION_NOTE = 'Research reconstruction, not an issued registration. Original die fonts, exact paint colours, hole positions and totem details remain approximations. Serial validation checks the supported format, not an individual registration or exhaustive issue ranges.';
