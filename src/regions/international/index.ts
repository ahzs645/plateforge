import { centralAsiaAndOthers } from './central-asia';
import { eastAsia } from './east-asia';
import { caucasusAndCyprus } from './caucasus';
import { southAsia } from './south-asia';
import { levant } from './levant';
import { egypt } from './egypt';
import { gulf } from './gulf';
import { qatar } from './qatar';
import { northernEurope } from './northern-europe';
import { westernEurope } from './western-europe';
import { easternEurope } from './eastern-europe';
import { balkans } from './balkans';
import { caribbean } from './caribbean';
import { overseasFrance } from './overseas-france';
import { centralAmerica } from './central-america';
import { islands } from './islands';
import { mexico } from './mexico';
import { southAmerica } from './south-america';
import { centralAfrica } from './central-africa';
import { northAfrica } from './north-africa';
import { westAfrica } from './west-africa';
import { eastAfrica } from './east-africa';
import { indianOcean } from './indian-ocean';
import { southernAfrica } from './southern-africa';
import { southAfrica } from './south-africa';
import { operations } from './operations';
import { australia } from './australia';
import { micronesia } from './micronesia';
import { pacific } from './pacific';

export const internationalRegions = [
  ...gulf, qatar, ...levant, egypt, ...caucasusAndCyprus, ...southAsia, ...eastAsia, ...centralAsiaAndOthers,
  ...northernEurope, ...westernEurope, ...easternEurope, ...balkans,
  ...caribbean, ...overseasFrance, ...centralAmerica, ...islands, mexico, ...southAmerica,
  ...centralAfrica,
  ...northAfrica,
  ...westAfrica,
  ...eastAfrica,
  ...indianOcean,
  ...southernAfrica,
  ...southAfrica,
  ...operations,
  ...australia,
  ...micronesia,
  ...pacific,
];
