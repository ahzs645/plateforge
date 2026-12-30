import additionalZones from './iran-zone-studies.json';

/**
 * Individual exhibits on the 1 August 2017 launch board. The right cell is
 * a zone/use identifier, independent of the ordinary province-code table.
 * Boxes are approximate [left, top, width, height] in the 800 × 534 photo.
 */
export const ZONE_BOARD = {
  label: 'Mashregh · seven zones on the launch board, 1 August 2017',
  url: 'https://www.mashreghnews.ir/news/756938/رونمایی-از-پلاک-جدید-وسایل-نقلیه-مناطق-آزاد-عکس',
  image: 'https://cdn.mashreghnews.ir/d/2017/08/01/4/2007162.jpg',
};
export const QESHM_INSTALLATION = {
  label: 'Mehr · Qeshm codes 11 and 12, public plate installation',
  url: 'https://www.mehrnews.com/news/4047444/جدیدترین-پلاک-خودرویی-مناطق-آزاد-کشور-در-قشم-رونمایی-شد',
  image: 'https://media.mehrnews.com/d/2017/08/01/4/2531868.jpg',
};
export const QESHM_REPORT = {
  label: 'ISNA via Sarpoosh · dimensions and class colours',
  url: 'https://www.sarpoosh.com/car-news/automobile/automobile960502629.html',
};
export const IRAN_ZONE_EXHIBITS = [
  { zone: 'qeshm', code: '11', serial: '11111', box: [310, 21, 197, 79] },
  { zone: 'qeshm', code: '12', serial: '11111', box: [310, 102, 199, 83] },
  { zone: 'kish', code: '22', serial: '13456', box: [33, 141, 209, 84] },
  { zone: 'arvand', code: '33', serial: '17456', box: [574, 137, 204, 82] },
  { zone: 'maku', code: '44', serial: '17256', box: [26, 239, 216, 87] },
  { zone: 'aras', code: '55', serial: '17246', box: [574, 237, 209, 84] },
  { zone: 'anzali', code: '66', serial: '17243', box: [20, 343, 220, 93] },
  { zone: 'chabahar', code: '77', serial: '16235', box: [578, 337, 212, 89] },
] as const;
export const zonePresetId = (zone: string, code: string) =>
  `free-zone-2017-${zone}${code === '12' ? '-public' : ''}`;

const exhibit = {
  sourceUrl: ZONE_BOARD.url, imageUrl: ZONE_BOARD.image, dateLabel: '2017-08-01',
  scope: 'pilot-photograph', rights: 'News photograph, link only. No image reuse rights assumed.',
  geometry: 'Blue flag and emblem strip at left, five digits in the middle, two-digit code at right. Persian above Latin.',
};
const MAZANDARAN = {
  label: 'Eghtesad Online · unveiling and installation, published 28 January 2026',
  url: 'https://www.eghtesadonline.com/fa/news/2115891/پلاک-خودرو‌های-منطقه-آزاد-مازندران-رونمایی-شد-عکس',
  display: 'https://www.eghtesadonline.com/files/fa/news/1404/11/8/8474230_304.png',
  fitting: 'https://www.eghtesadonline.com/files/fa/news/1404/11/8/8474231_179.png',
};
const SARAKHS = {
  label: 'Sarakhs Khabar · first fitting, 3 June 2026',
  url: 'https://sarakhskhabar.ir/news/8854/پلاک-خودروهای-منطقه-آزاد-سرخس-رونمایی/',
  image: 'https://sarakhskhabar.ir/wp-content/uploads/پلاک-منطقه-آزاد-سرخس.jpg',
};
export const IRAN_ZONE_EVENTS = [
  { id: 'mazandaran', zone: 'mazandaran', native: 'مازندران', strip: 'MAZANDARAN', vehicleClass: 'private', image: MAZANDARAN.fitting, uncertain: false, kind: 'installation', name: 'Mazandaran', date: '27 January 2026 · unveiling', code: '99', serial: '11122',
    sources: [MAZANDARAN], note: 'The display reads 11123 | 99. The plate being fitted reads 11122 | 99 in the top row.' },
  { id: 'sarakhs', zone: 'sarakhs', native: 'سرخس', strip: 'SARAKHS', vehicleClass: 'private', image: SARAKHS.image, uncertain: false, kind: 'installation', name: 'Sarakhs', date: '3 June 2026 · installation report', code: '72', serial: '11122',
    sources: [SARAKHS, { label: 'Khodro Daily · same photograph, 4 June', url: 'https://khodrodaily.ir/2026/06/04/42280/' }],
    note: 'Both rows on the installed plate read 11122 | 72. A later illustration shows 12, already seen on a yellow Qeshm plate. This study uses the vehicle photograph.' },
  ...additionalZones,
] as const;
export const IRAN_ZONE_EVIDENCE = [
  ...IRAN_ZONE_EXHIBITS.map(({ zone, code, serial, box }) => ({
    ...exhibit, id: `ir-pilot-board-${code}`, label: `Launch board · ${zone} · ${code}`,
    presetId: zonePresetId(zone, code), status: 'photographed display example',
    note: `Board sample ${serial} | ${code}, box ${box.join(', ')}. The display documents the design. Issue dates in each zone remain unresolved.`,
  })),
  {
    ...exhibit, id: 'ir-pilot-fitting-12', label: 'Qeshm · public plate on vehicle',
    sourceUrl: QESHM_INSTALLATION.url, imageUrl: QESHM_INSTALLATION.image,
    presetId: zonePresetId('qeshm', '12'), status: 'photographed installation',
    note: 'Yellow 11112 | 12, fitted at the Qeshm launch. Oblique view, partially covered right edge. Approximate box 483, 385, 130, 62 in the 1000 × 647 image.',
  },
  {
    ...exhibit, scope: 'later-zone-photograph', id: 'ir-mazandaran-board', label: 'Mazandaran · unveiling display',
    sourceUrl: MAZANDARAN.url, imageUrl: MAZANDARAN.display, dateLabel: '2026-01-27',
    presetId: 'free-zone-2026-mazandaran', status: 'photographed display example',
    note: '11123 | 99 at approximately 255, 310, 112, 58 in the 643 × 517 image. The backing graphic repeats partial shapes. The report dates the event to 7 Bahman 1404.',
  },
  {
    ...exhibit, scope: 'later-zone-photograph', id: 'ir-mazandaran-fitting', label: 'Mazandaran · installation',
    sourceUrl: MAZANDARAN.url, imageUrl: MAZANDARAN.fitting, dateLabel: '2026-01-27',
    presetId: 'free-zone-2026-mazandaran', status: 'photographed installation',
    note: '11122 | 99 above, hand across lower row, approximately 308, 275, 195, 164 in the 843 × 561 image. White field with round mark in the blue strip.',
  },
  {
    ...exhibit, scope: 'later-zone-photograph', id: 'ir-sarakhs-fitting', label: 'Sarakhs · installed plate',
    sourceUrl: SARAKHS.url, imageUrl: SARAKHS.image, dateLabel: '2026-06-03',
    presetId: 'free-zone-2026-sarakhs', status: 'photographed installation',
    note: '11122 | 72 at approximately 480, 526, 132, 87 in the 1280 × 721 image. Left diamond emblem. Same scene in Khodro Daily. The 23 June Khodro45 illustration differs.',
  },
  ...additionalZones.map(({ id, name, code, serial, kind, date, note, image, sources }) => ({
    ...exhibit, scope: kind === 'illustration' ? 'later-zone-illustration' : 'later-zone-photograph',
    id: 'ir-2026-' + id, label: `${name} · ${serial} | ${code} · ${kind}`,
    sourceUrl: sources[0].url, imageUrl: image, dateLabel: date,
    presetId: 'free-zone-2026-' + id, status: kind === 'illustration' ? 'diagram only' : 'photographed ' + kind,
    note,
  })),
];

export function zoneImage(presetId: string) {
  const evidence = IRAN_ZONE_EVIDENCE.find(r => r.presetId === presetId);
  if (!evidence) return;
  return { id: evidence.id, image: evidence.imageUrl, kind: evidence.status === 'diagram only' ? 'illustration' as const : 'photograph' as const };
}

export const INCHEH_SOURCE = {
  title: 'Ministry of Economic Affairs and Finance · Incheh Borun, 18 October 2025',
  url: 'https://www.mefa.ir/news/644838/نماینده-وزیر-و-مدیرکل-اقتصاد-و-دارایی-گلستان-پلاک-های-اختصاصی',
};
