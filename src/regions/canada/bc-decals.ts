import specimens from './bc-decal-specimens.json';

/**
 * Passenger renewal decals, 1970–2023: colours read from BCpl8s decal photos
 * (aged scans, so approximate), serial length by period, and the layout style of
 * each era. No decal was issued for 1973 or 1979. Sizes are estimated from photos.
 */
export type DecalStyle = 'annual' | 'panel' | 'bordered' | 'solid';
export interface BcDecal {
  year: number;
  /** Distinguishes documented same-year variants (e.g. the 1996 pink decal). */
  variant?: string;
  style: DecalStyle;
  background: string;
  ink: string;
  serialInk: string;
  /** Control-number digits (none on the 1970 decal). */
  digits: number;
  colours: string;
  image: string;
  /** Individually inspected source/layout record, independent of palette. */
  specimen?: DecalSpecimen;
}
const BASE_DECALS: readonly BcDecal[] = [
  { year: 1970, style: 'annual', background: '#0c5299', ink: '#dfe5da', serialInk: '#dfe5da', digits: 0, colours: "blue / white", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1970.jpg' },
  { year: 1971, style: 'annual', background: '#9d1a0f', ink: '#c98e12', serialInk: '#1d120a', digits: 6, colours: "red / yellow/gold", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1971.jpg' },
  { year: 1972, style: 'annual', background: '#d89d09', ink: '#1f4a25', serialInk: '#26160a', digits: 6, colours: "yellow/gold / dark green", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1972.jpg' },
  { year: 1974, style: 'annual', background: '#caaf87', ink: '#37604a', serialInk: '#3a2c22', digits: 6, colours: "cream/buff (aged) / green", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1974.jpg' },
  { year: 1975, style: 'annual', background: '#bb2c20', ink: '#d58a0c', serialInk: '#33210c', digits: 7, colours: "red / orange/yellow", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1975.jpg' },
  { year: 1976, style: 'annual', background: '#315c9a', ink: '#e2e0d5', serialInk: '#12100e', digits: 7, colours: "blue / white", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1976.jpg' },
  { year: 1977, style: 'annual', background: '#06804f', ink: '#dfe8dc', serialInk: '#12140f', digits: 7, colours: "teal/green / light aqua/white", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1977.jpg' },
  { year: 1978, style: 'annual', background: '#dedcc4', ink: '#1b1714', serialInk: '#1b1714', digits: 7, colours: "pale green/white / black/navy", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1978.jpg' },
  { year: 1980, style: 'panel', background: '#cfcaa0', ink: '#161513', serialInk: '#1d1c1a', digits: 8, colours: "cream/beige / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1980.jpg' },
  { year: 1981, style: 'panel', background: '#cb2a2e', ink: '#ebe8da', serialInk: '#131913', digits: 8, colours: "red / white/cream", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1981.jpg' },
  { year: 1982, style: 'panel', background: '#04806a', ink: '#e3e3cb', serialInk: '#101a10', digits: 8, colours: "green / pale green/white", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1982.jpg' },
  { year: 1983, style: 'panel', background: '#121110', ink: '#ebe4c4', serialInk: '#8a866f', digits: 8, colours: "black end panels + pale blue-grey centre / white (month/year), black (centre text)", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1983.jpg' },
  { year: 1984, style: 'panel', background: '#dd5418', ink: '#e2dccd', serialInk: '#66635c', digits: 8, colours: "orange centre on pale grey/white / white (on orange), orange (vertical legend), dark control", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1984.jpg' },
  { year: 1985, style: 'panel', background: '#e0dbc2', ink: '#0b2c84', serialInk: '#6a655b', digits: 8, colours: "pale grey/white / dark blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1985.jpg' },
  { year: 1986, style: 'panel', background: '#efe9d6', ink: '#d5322f', serialInk: '#5c5850', digits: 8, colours: "pale grey/white / red month + blue EXPO 86 logo", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1986.jpg' },
  { year: 1987, style: 'panel', background: '#dc3020', ink: '#ece6d6', serialInk: '#4c4942', digits: 8, colours: "red end blocks + pale centre / white (on red), red (centre)", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1987.jpg' },
  { year: 1988, style: 'panel', background: '#0a48b4', ink: '#e6e8e2', serialInk: '#363537', digits: 8, colours: "blue end blocks + pale centre / white (on blue), blue (centre)", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1988.jpg' },
  { year: 1989, style: 'bordered', background: '#f4f5ef', ink: '#07907f', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick green border / green", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1989.jpg' },
  { year: 1990, style: 'bordered', background: '#f4f5ef', ink: '#d92a55', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick red (magenta-red) border / red (magenta-red)", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1990.jpg' },
  { year: 1991, style: 'bordered', background: '#f4f5ef', ink: '#0d58b8', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick blue border / blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1991.jpg' },
  { year: 1992, style: 'bordered', background: '#f4f5ef', ink: '#0e0b0d', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick black border / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1992.jpg' },
  { year: 1993, style: 'bordered', background: '#f4f5ef', ink: '#107869', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick green border / green", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1993.jpg' },
  { year: 1994, style: 'bordered', background: '#f4f5ef', ink: '#cc3028', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick red border / red", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1994.jpg' },
  { year: 1995, style: 'bordered', background: '#f4f5ef', ink: '#005cb5', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick blue border / blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1995.jpg' },
  { year: 1996, style: 'bordered', background: '#f4f5ef', ink: '#0f0b0d', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick black border / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1996-black.jpg' },
  { year: 1997, style: 'bordered', background: '#f4f5ef', ink: '#10897a', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick green border / green", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1997.jpg' },
  { year: 1998, style: 'bordered', background: '#f4f5ef', ink: '#d0271a', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick red border / red", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1998.jpg' },
  { year: 1999, style: 'bordered', background: '#f4f5ef', ink: '#0c57d6', serialInk: '#111111', digits: 8, colours: "white/pale centre inside a thick blue border / blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1999-thick.jpg' },
  { year: 1996, variant: 'pink', style: 'bordered', background: '#f4f5ef', ink: '#d72979', serialInk: '#111111', digits: 8, colours: "white centre, thick pink/magenta border / pink/magenta", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1996-pink.jpg' },
  { year: 1998, variant: 'type-ii', style: 'bordered', background: '#f4f5ef', ink: '#a6220a', serialInk: '#111111', digits: 8, colours: "white centre, red border / red", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1998/1998-May-34838894.jpg' },
  { year: 1999, variant: 'white', style: 'solid', background: '#e1e2dc', ink: '#0149c6', serialInk: '#0149c6', digits: 8, colours: "white / blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/1999-61152006.jpg' },
  { year: 2000, style: 'solid', background: '#f4c81c', ink: '#1a0d05', serialInk: '#111111', digits: 8, colours: "yellow / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2000-50803178.jpg' },
  { year: 2001, style: 'solid', background: '#fb4a05', ink: '#111111', serialInk: '#111111', digits: 8, colours: 'orange / black', image: 'https://www.bcpl8s.ca/images/Decals/2001-76052343.jpg' },
  { year: 2002, style: 'solid', background: '#1cbb8c', ink: '#0c1b1d', serialInk: '#111111', digits: 8, colours: "green (mint) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2002.jpg' },
  { year: 2003, style: 'solid', background: '#e61d52', ink: '#0e0a0a', serialInk: '#111111', digits: 8, colours: "red (pinkish-red) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2003-86273079.jpg' },
  { year: 2004, style: 'solid', background: '#f2da1c', ink: '#20160b', serialInk: '#111111', digits: 8, colours: "yellow / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2004.jpg' },
  { year: 2005, style: 'solid', background: '#207ae4', ink: '#111313', serialInk: '#111111', digits: 8, colours: "blue / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2005.jpg' },
  { year: 2006, style: 'solid', background: '#dc2620', ink: '#110e11', serialInk: '#111111', digits: 8, colours: "red / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2006-21258417.jpg' },
  { year: 2007, style: 'solid', background: '#02b57e', ink: '#111d1b', serialInk: '#111111', digits: 8, colours: "green / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2007.jpg' },
  { year: 2008, style: 'solid', background: '#2483cf', ink: '#e6f3fb', serialInk: '#e6f3fb', digits: 8, colours: "blue / white/light blue", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2008.jpg' },
  { year: 2009, style: 'solid', background: '#f56a2c', ink: '#1d1816', serialInk: '#111111', digits: 8, colours: "orange / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2009.jpg' },
  { year: 2010, style: 'solid', background: '#63c41f', ink: '#151513', serialInk: '#111111', digits: 8, colours: "green (lime) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2010.jpg' },
  { year: 2011, style: 'solid', background: '#f2a30c', ink: '#251f22', serialInk: '#111111', digits: 8, colours: "yellow/gold / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2011.jpg' },
  { year: 2012, style: 'solid', background: '#ef0c4a', ink: '#080000', serialInk: '#111111', digits: 8, colours: "pink (hot pink/red) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2012.jpg' },
  { year: 2013, style: 'solid', background: '#ee6a22', ink: '#211d20', serialInk: '#111111', digits: 8, colours: "orange / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2013.jpg' },
  { year: 2014, style: 'solid', background: '#02c9ab', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "green (turquoise) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2014-99103688.jpg' },
  { year: 2015, style: 'solid', background: '#f7b82a', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "yellow / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2015-70118033.jpg' },
  { year: 2016, style: 'solid', background: '#e6355e', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "pink / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2016-10076867.jpg' },
  { year: 2017, style: 'solid', background: '#1fcabb', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "green (turquoise) / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2017-20093481.jpg' },
  { year: 2018, style: 'solid', background: '#f0601c', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "orange / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2018-50278580.jpg' },
  { year: 2019, style: 'solid', background: '#d4b105', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "yellow / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2019-10727925.jpg' },
  { year: 2020, style: 'solid', background: '#a47d2b', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "gold / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2020-0000000.jpg' },
  { year: 2021, style: 'solid', background: '#ec3662', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "pink / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2021-36946964.jpg' },
  { year: 2022, style: 'solid', background: '#20eae8', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "cyan/aqua / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2022-72919128.jpg' },
  { year: 2023, style: 'solid', background: '#f57c26', ink: '#1a1e21', serialInk: '#111111', digits: 8, colours: "orange / black", image: 'https://www.bcpl8s.ca/images/Decals/Passenger/2023-52843353.jpg' },
];

export interface DecalSpecimen {
  system: string; aspect: number; crop: number[]; month: string | null; control: string | null; reviewNote: string;
  photoInspected: boolean; reviewedOn: string; sourceSha256: string; sourcePixels: number[]; barcodeDecoded: boolean; thumbnail: string;
}
const reviews = specimens as Record<string, DecalSpecimen>;
export const BC_DECALS: readonly BcDecal[] = BASE_DECALS.map(decal => ({...decal, specimen: reviews[`${decal.year}${decal.variant ? `-${decal.variant}` : ''}`]}));

export const decalId = (d: BcDecal): string => `${d.year}${d.variant ? `-${d.variant}` : ''}`;
export const decalsBetween = (from: number, to: number): BcDecal[] => BC_DECALS.filter((d) => d.year >= from && d.year <= to);
export const BC_DECAL_SOURCE = { title: 'BCpl8s · Decals', url: 'https://www.bcpl8s.ca/Decals.htm' };
