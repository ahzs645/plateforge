import type {Parts, PlateSpecimen} from '../../core/types';
import inventory from './bc-industrial-specimens.json';

const chapter = 'https://www.bcpl8s.ca/IndustrialVehicle.htm';
const byFormat = new Map<string, PlateSpecimen[]>();

for (const row of inventory) {
  const parts = Object.fromEntries(Object.entries(row.parts).filter(([, value]) => typeof value === 'string')) as Parts;
  const image = new URL('images/IndustrialVehicles/' + row.source, chapter).href;
  const specimens = byFormat.get(row.format) ?? [];
  const title = (parts.palette || parts.decal || row.source.split('/').pop()!.slice(0, 4)) + ' · ' + parts.serial;
  const duplicate = specimens.some(s => s.parts.serial === parts.serial);
  specimens.push({
    id: parts.serial.toLowerCase() + (duplicate ? '-lower' : ''),
    title: duplicate ? title + ' · lower plate' : title,
    image, corners: row.corners, imageAlt: 'Industrial Vehicle ' + parts.serial + (duplicate ? ', lower plate of the pair' : ''),
    parts, provenance: (row.credit ? row.credit + ', via BCpl8s.' : 'Photograph published by BCpl8s.'),
    observations: row.note || (parts.decal ? 'Photographed with a ' + (parts.decalMonth ? parts.decalMonth + ' ' : '') + parts.decal + ' renewal.' : 'Stamped serial and inscriptions visible in the gallery photograph.'),
    limitations: 'Colours and photo registration are approximate.' + (parts.decal && !parts.decalSerial ? ' The decal control in the reconstruction is illustrative.' : ''),
    sources: [{title: 'BCpl8s · Industrial Vehicle (Section 7)', url: chapter}],
  });
  byFormat.set(row.format, specimens);
}

export const industrialSpecimens = (id: string) => byFormat.get(id);

/** Later photographed flag plates beyond the gallery’s published 1985–94 allocation table. */
export const industrialOutliers = new Set(inventory.filter(row => row.format === 'industrial-x-flag'
  && Number(row.parts.serial.slice(1).replace('-', '')) > 29449).map(row => row.parts.serial));
