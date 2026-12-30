import type { Rng } from '../../core/random';
import type { PlateFormat } from '../../core/types';
import departments from './french-departments.json';

const letters = [...'ABCDEFGHJKLMNPQRSTVWXYZ'];
const secondPairs = letters.flatMap(a => letters.map(b => a + b)).filter(pair => pair !== 'SS');
const firstPairs = secondPairs.filter(pair => pair !== 'WW');
const departmentOptions = Object.entries(departments).sort(([a], [b]) => a.localeCompare(b, 'en'))
  .map(([value, name]) => ({ value, label: value + ' — ' + name }));

/** Ordinary SIV serials. The territorial mark is a separate choice. */
export function generateSiv(rng: Rng) {
  return [rng.pick(firstPairs), String(rng.int(1, 999)).padStart(3, '0'), rng.pick(secondPairs)].join('-');
}
export function validSiv(serial: string) {
  const [first, digits, last] = serial.split('-');
  return serial.length === 9 && firstPairs.includes(first) && /^\d{3}$/.test(digits) && digits !== '000' && secondPairs.includes(last);
}
export const sivReferences = [
  { title: 'Service Public · SIV and FNI', url: 'https://www.service-public.fr/particuliers/vosdroits/F17638' },
  { title: 'French government · department names and codes', url: 'https://geo.api.gouv.fr/departements?fields=nom,code' },
  { title: 'French registration series · ordering and exclusions', url: 'https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_France' },
];
export const france: PlateFormat = {
  id: 'siv', label: 'SIV (2009+)', pattern: 'AA-999-AA', references: sivReferences,
  description: 'Ordinary SIV series. The owner chooses the territorial identifier. The central number runs from 001 to 999. Both pairs exclude SS and the letters I, O and U. An initial WW is temporary.',
  fields: [
    { key: 'serial', label: 'Serial', maxLength: 9 },
    { key: 'dept', label: 'Department', options: departmentOptions },
  ],
  generate: rng => ({ serial: generateSiv(rng), dept: rng.pick(departmentOptions).value }),
  validate: ({ serial = '', dept }) => {
    if (!validSiv(serial)) return 'Use AA-001-AA to ZZ-999-ZZ without I, O, U, SS or an initial WW.';
    return dept !== undefined && !Object.hasOwn(departments, dept) ? 'Choose a listed department.' : null;
  },
};
