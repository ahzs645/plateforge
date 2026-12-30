import type {Parts, PlateFormat, PlateSpecimen} from '../../core/types';
import inventory from './bc-family-specimens.json';

const specimens = new Map<string, PlateSpecimen[]>();
for (const row of inventory) {
  const parts = Object.fromEntries(Object.entries(row.parts).filter(([, value]) => typeof value === 'string')) as Parts;
  const mark = parts.renewal === 'loose' ? 'Loose renewal tab' : parts.serial || 'Unnumbered plate';
  const specimen: PlateSpecimen = {
    id: 'reference-' + row.sha256.slice(0, 12), title: mark, image: row.image,
    imageAlt: 'Photographed reference · ' + mark, parts, corners: row.corners,
    provenance: row.credit ? row.credit + ' · BCpl8s.' : 'Photograph published by BCpl8s.',
    observations: row.note || 'The selected source and reconstruction share the photographed design.',
    limitations: row.limits || 'Shell registration is approximate. Wear, reflections, and paint spread affect the visible edges.',
    sources: [{title: 'BCpl8s source chapter', url: row.chapter}],
  };
  const list = specimens.get(row.format) ?? [];
  list.push(specimen);
  specimens.set(row.format, list);
}

export function withFamilySpecimens(format: PlateFormat): PlateFormat {
  const added = specimens.get(format.id);
  return added ? {...format, specimens: [...(format.specimens ?? []), ...added]} : format;
}
