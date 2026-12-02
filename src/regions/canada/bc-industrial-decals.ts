import type { KitRecipe } from '../../templates/bc/kit';

type RenewalLayout = Pick<KitRecipe, 'decal' | 'placeRenewal'>;

const lowerRight = { x: 260, y: 115, width: 32, height: 22 };

/** BCpl8s industrial photographs and the Motor-Vehicle Branch 1978 A/F/X guide. */
export function industrialAnnualRenewals(base: 1974 | 1975 | 1976): RenewalLayout {
  const position = base === 1976 ? { x: 258, y: 6, width: 34, height: 22 } : lowerRight;
  return {
    // The 1976 shell draws its own open corner rules. Neither shell has a sticker when blank.
    decal: { ...position, frame: false },
    placeRenewal(parts, art) {
      if (base === 1974 && art.year === '75') return { sticker: { x: 10.5, y: 113, width: 32, height: 22 } };
      if (base === 1974 && parts.serial === 'X40-231' && art.year === '78') {
        return { sticker: { x: 119, y: 117, width: 32, height: 20 } };
      }
      return { sticker: position };
    },
  };
}

// The green stamped frame meets the lower rim, left of the plate centre.
export const industrial1979Renewals: RenewalLayout = {
  decal: { x: 83, y: 106, width: 110, height: 40.5, rx: 2, strokeWidth: 1.8 },
  placeRenewal: () => ({ sticker: { x: 90, y: 110, width: 97, height: 31 } }),
};

export const industrialFlagRenewals: RenewalLayout = {
  decal: { x: 94, y: 113, width: 112, height: 32.5, rx: 2 },
  placeRenewal(parts, art, separatorCenterX = 110) {
    const aboveFlag = art.aspect >= 3 || (parts.serial === 'X5-4650' && art.year === '2014');
    if (aboveFlag) {
      return {
        sticker: { x: 101, y: 117, width: 98, height: 28 },
        day: { x: separatorCenterX - 15, y: 42, width: 30, height: 20 },
      };
    }
    return {
      sticker: { x: 136, y: 117, width: 64, height: 28 },
      day: { x: 102, y: 120, width: 30, height: 20 },
    };
  },
};
