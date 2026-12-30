/** PlateForge region IDs map to catalogue keys. Region.code is often an oval or a state abbreviation. */
export function areaKey(id: string): string | undefined {
  if (id === 'iraq') return 'IQ';
  if (id === 'iran') return 'IR';
  if (id === 'us-pr') return 'PR';
  if (id.startsWith('us-')) return 'US';
  if (id.startsWith('ca-')) return 'CA';
  return /^(eu-)?[a-z]{2}$/.test(id) ? id.slice(-2).toUpperCase() : undefined;
}
export function worldRoute(key = '') {
  return '#/library/world' + (key ? '/' + key : '');
}
