import { asciiDigits } from './plate-script';
import krg from './iraq-krg-sources.json';

export const KRG_TRANSITION_SOURCES = [
  { title: 'KRG Ministry of Interior · 2/2022, art. 9, PDF p. 4', url: krg.ordinary.url + '#page=4' },
  { title: 'Rudaw · conversion examples and exceptions, 25 April 2022', url: 'https://www.rudawarabia.net/arabic/categories/kurdistan/1330174' },
  { title: 'PUKmedia · conversion table, 25 April 2022', url: 'https://www.pukmedia.com/AR/Details/172325' },
];
const byRemovedDigit = 'BCDEFGHJKL';
export const KRG_SERIES = 'A' + byRemovedDigit + 'M';

/** Illustrate the reported conversion of a previous numerical registration.
 * All positions count from the left. The reporting makes the repetitive
 * number exception explicit. New allocations and special auctions are outside it.
 */
export function convertKrgSerial(input: string) {
  const value = asciiDigits(input.trim());
  if (!/^[1-9]\d{0,5}$/.test(value)) return null;
  if (value.length < 6) return {
    letter: 'A', serial: value.padStart(5, '0'),
    reason: 'Keep the value and prefix A. The preview pads the number to five positions.',
  };
  const shortened = value[0] + value.slice(2);
  if (value.endsWith('00000')) return {
    letter: 'M', serial: shortened,
    reason: 'A multiple of 100,000 takes M. Remove the second digit from the left.',
  };
  if (/^(\d)\1{4}$/.test(shortened)) return {
    letter: 'M', serial: value.slice(0, 2) + value.slice(3),
    reason: 'Removing digit two would leave five identical digits. Remove digit three instead and prefix M.',
  };
  const letter = byRemovedDigit[Number(value[1])];
  return { letter, serial: shortened, reason: `Remove the second digit from the left. The table maps ${value[1]} to ${letter}.` };
}
