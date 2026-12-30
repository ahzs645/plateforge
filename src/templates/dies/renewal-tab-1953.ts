import type { DieProfile } from './engine';
import type { SkeletonGlyph } from './skeleton';

const page = { title: 'BCpl8s · 1952–54 passenger', url: 'https://www.bcpl8s.ca/Passenger-1952-1954.html' };
const truck = { title: 'BCpl8s · Commercial 1952–1954 study', url: 'https://www.bcpl8s.ca/CommercialTruck1952-1954.html' };

/**
 * Year figures of the 1953 and 1954 passenger tabs: one even line with round ends, 0.12 of the height
 * wide. Drawn as centrelines over the median paint of the photographs, each laid over the
 * others by the leaf and totem. Wear and the paint gathered in the inner corners are left out.
 */
export const BC_TAB_1953: Readonly<Record<string, SkeletonGlyph>> = {
  '5': { advance: 61, cap: 'round', paths: ['M50.3 6 H9.1 L6 46.3 C13.4 43.3 20.4 41.8 28.7 41.8 C43.9 41.8 55 53.2 55 67.8 C55 82.4 43.6 94 28.4 94 C20.4 94 13.4 91 7 85.4'] },
  '3': { advance: 61, cap: 'round', paths: ['M6 17.6 C11.8 10.2 19.8 6 29.6 6 C43.8 6 54.1 14.6 54.1 25.8 C54.1 37.1 44.4 45.1 31.5 45.4 H25', 'M31.5 45.4 C45 46 55 57 55 70.6 C55 84.4 44.4 94 29.8 94 C21 94 13.7 90.9 7 85.2'] },
  '4': { advance: 76.5, cap: 'round', paths: ['M53.9 6 H48.4 L6 64.9 L8.6 69 H70.5', 'M53.9 6 L54.6 94'] },
};

/** The commercial tab's year: smaller, narrower for its height and a little heavier than the passenger one. */
export const COMMERCIAL_TAB_1953: DieProfile = {
  id: 'bc-commercial-tab-1953', label: '1953 commercial tab year',
  params: { width: 55, stroke: 13, curve: 'stadium', tracking: 20, three: 'round' },
  overrides: {
    '5': { advance: 55, cap: 'round', paths: ['M41.1 6.5 H9.3 L6.5 47.8 C13 45.7 18.7 44.6 24.9 44.6 C38.7 44.6 48.5 55.7 48.5 69 C48.5 82.8 38.7 93.5 24.6 93.5 C18.7 93.5 14 91.9 9.3 87.9'] },
    '3': { advance: 49.4, cap: 'round', paths: ['M7.1 10.2 C11.5 7.7 16.2 6.5 21.5 6.5 C33 6.5 41.4 14.6 41.4 25.9 C41.4 38.4 32.7 46.8 20.2 47.1 H16.2', 'M20.2 47.1 C33.3 48.2 42.9 57.7 42.9 70.9 C42.9 84.7 33.9 93.5 21.8 93.5 C15.9 93.5 11.2 91.9 6.5 88.2'] },
  },
  allowConstructedFallback: false, allowResearchReplacement: false,
  evidence: { status: 'photo-averaged', specimens: [truck],
    notes: 'The 53 of the commercial tab, drawn over the median of four tabs (443161, 454991, 459961, 483609): 32 mm figures, W/H 0.55 and 0.49, stroke 0.13, closer together than on the passenger tab. No other figure of the set is known.' },
};

export const TAB_1953: DieProfile = {
  id: 'bc-tab-1953', label: '1953/54 tab year',
  params: { width: 61, stroke: 12, curve: 'stadium', tracking: 10, one: 'plain', three: 'round', four: 'closed', seven: 'straight', narrow: 0.5, wide: 1.2 },
  overrides: BC_TAB_1953, allowResearchReplacement: false,
  evidence: { status: 'photo-averaged', specimens: [page],
    notes: '5, 3 and 4 drawn over the median of the passenger tabs: 1953 100081, 148879, 349016 and one more, 1954 306142, 351016, 351154 and nine others from about 171,000 to 302,000. The 5, the leaf and the totem coincide in both years and at every number, so one die is drawn. 33.5 mm figures, W/H 0.61 (the 4 0.77), stroke 0.12 with round ends. The painted line varies from plate to plate, not by year. Other figures are constructed.' },
};
