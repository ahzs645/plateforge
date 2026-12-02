/** Shared classification and object evidence. Hosts consume these records through the embed API. */
import type {PlateFormat, PlateSpecimen, PlateSubtype} from '../../core/types';

export const BC_SUBTYPES: readonly PlateSubtype[] = [
  {id: 'trailer-common', label: 'Early / common trailer', summary: 'Trailer formats preceding the separate commercial and utility series.'},
  {id: 'trailer-commercial', label: 'Commercial trailer'},
  {id: 'trailer-utility', label: 'Utility trailer'},
  {id: 'trailer-floater', label: 'Floater trailer'},
];

export const CARRIER_1972_SPECIMEN: PlateSpecimen = {
  id: 'bc-carrier-1972-2-816',
  title: '1972 Motor Carrier · 2-816',
  image: new URL('../../assets/reference-specimens/bc-carrier/1972-2-816-original.png', import.meta.url).href,
  corners: [3, 6, 285, 5, 295, 146, 5, 144],
  imageAlt: 'Blue British Columbia plate with white embossed MOTOR CARRIER 1972, serial 2-816 and PUBLIC UTILITIES COMMISSION.',
  parts: {serial: '2-816', palette: '1972', finish: 'flat'},
  provenance: 'Photograph supplied by the project contributor for this reconstruction, 28 November 2026. Original image retained without retouching; the photograph does not establish the vehicle or registered owner.',
  observations: 'White lettering on a blue field; BRITISH COLUMBIA at the top, MOTOR CARRIER followed by 1972, dashed serial 2-816 and PUBLIC UTILITIES COMMISSION along the bottom. This is a supplementary motor-carrier authorization plate.',
  limitations: 'Physical dimensions and maker are unverified. Colour is not calibrated. The serial prefix has no established class meaning here. The vector drawing is a reconstruction: observed lettering roles are compared separately, and unobserved characters use labelled constructed forms.',
  issuer: {id: 'public-utilities-commission', name: 'Public Utilities Commission · Motor Carrier Branch',
    url: 'https://projects.ahmadjalil.com/PofBC/?view=government&year=1972&node=public-utilities-commission'},
  sources: [
    {title: 'BCpl8s · Motor Carrier history and photographed examples', url: 'https://www.bcpl8s.ca/MotorCarrier.htm'},
    {title: 'Motor Carrier Act and regulations (1967) · supplementary plate display', url: 'https://www.bcpl8s.ca/PDFs/Legislation/MotorCarrierAct/1967.pdf'},
  ],
};

export function withBcClassification(format: PlateFormat): PlateFormat {
  const subtype = format.id.startsWith('trailer-utility-') || format.id === 'olympic-utility' ? 'trailer-utility'
    : format.id.startsWith('trailer-comm-') || format.id === 'olympic-trailer' ? 'trailer-commercial'
    : format.id.startsWith('trailer-floater-') ? 'trailer-floater'
    : format.family === 'trailer' ? 'trailer-common' : undefined;
  const olympic = format.id === 'olympic-utility' || format.id === 'olympic-trailer';
  return {...format,
    ...(subtype ? {subtype} : {}),
    ...(olympic ? {relatedFamilies: ['trailer']} : {}),
    ...(format.id === 'carrier-mc-1972' ? {specimens: [CARRIER_1972_SPECIMEN]} : {}),
  };
}
