import type { DieProfile } from './engine';

const evidence = {
  status: 'research-candidate' as const,
  specimens: [{title: 'BCpl8s · 1968 utility trailer error 101105', url: 'https://www.bcpl8s.ca/images/Trailer/Utility%20Trailer/1968-101105(mid).jpg'}],
  notes: 'Source-specific reconstruction of the three observed digits on utility error 101105. The first and third characters have narrow, shouldered 1s; the fourth has a wider horizontal-head 1. Positions and strokes were read from the 350 × 229 photograph, without physical measurement or subpixel contour certification. No maker, general mixed-die rule or unobserved alphabet is inferred.',
};
const params = {width: 50, stroke: 9, curve: 'box' as const, boxRadius: 10, tracking: 7};

/** Limited to the characters visibly present on the error specimen. */
export const UTILITY_1968_PROFILES: readonly DieProfile[] = [
  {
    id: 'bc-utility-1968-error-narrow', label: '1968 utility error · narrow shouldered 1', params,
    allowConstructedFallback: false, allowResearchReplacement: false, evidence,
    overrides: {
      '1': {advance: 35, cap: 'round', paths: ['M6 14 Q14 13 17 5 V95', 'M4 95 H31']},
      '0': {advance: 50, cap: 'round', paths: ['M13 5 H37 Q45 5 45 13 V87 Q45 95 37 95 H13 Q5 95 5 87 V13 Q5 5 13 5 Z']},
      '5': {advance: 50, cap: 'round', paths: ['M45 5 H5 V43 H35 Q45 43 45 54 V85 Q45 95 35 95 H14 Q5 95 5 86']},
    },
  },
  {
    id: 'bc-utility-1968-error-wide-one', label: '1968 utility error · wider horizontal-head 1', params,
    allowConstructedFallback: false, allowResearchReplacement: false, evidence,
    overrides: {'1': {advance: 43, cap: 'round', paths: ['M3 5 H23 V95', 'M3 95 H38']}},
  },
];
