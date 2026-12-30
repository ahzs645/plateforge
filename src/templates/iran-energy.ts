/** 14 Bahman 1404. Both fitted launch examples have ی with a Latin letter above it. */
export const ENERGY_GALLERY = {
  label: 'Asbe Bokhar · launch gallery with both front plates installed',
  url: 'https://asbe-bokhar.com/article/news/unveiling-of-new-license-plates-for-hybrid-and-electric-vehicles/',
};
export const ENERGY_REPORT = {
  label: 'Khodro45 · colour and position of E and H, 3 February 2026',
  url: 'https://khodro45.com/mag/avn-electric-hybrid-plate-1404-11-14/',
};
export const IRAN_ENERGY = [
  { id: 'electric', label: 'Electric', mark: 'E', bg: '#fafaf6', ink: '#146342', letter: 'ی',
    prefix: '56', serial: '999', code: '11', image: 'https://asbe-bokhar.com/wp-content/uploads/2026/02/NEBKA-EV-HYBRID-NUMBERING-PLATE-5.jpg' },
  { id: 'hybrid', label: 'Hybrid', mark: 'H', bg: '#fafaf6', ink: '#115e9e', letter: 'ی',
    prefix: '54', serial: '111', code: '70', image: 'https://asbe-bokhar.com/wp-content/uploads/2026/02/NEBKA-EV-HYBRID-NUMBERING-PLATE-4.jpg' },
] as const;
export const energyFor = (vehicleClass: string) => IRAN_ENERGY.find(c => c.id === vehicleClass);
export const IRAN_ENERGY_EVIDENCE = IRAN_ENERGY.map(c => ({
  id: 'launch-2026-' + c.id, label: `${c.label} · ${c.prefix} ی (${c.mark}) ${c.serial} | ${c.code}`,
  presetId: 'national-' + c.id, status: 'fitted launch example', dateLabel: '2026-02-03',
  scope: 'launch-photograph', rights: 'Asbe Bokhar. Link only. No reuse licence established.',
  geometry: `Blue flag band. ${c.mark} above ی in the main group. Country name above ${c.code} in the right cell.`,
  sourceUrl: ENERGY_GALLERY.url, imageUrl: c.image,
  note: 'The launch demonstrates this colour and code combination. No inference about the first ordinary issue, other class codes or earlier electric vehicles.',
}));
