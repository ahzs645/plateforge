import { asciiDigits } from '../asia/plate-script';
import type { StudyField } from '../study';
import states from './mexico.json';

/** NOM-001-SCT-2-2016, Appendix C, PDF pp. 70–71. The state prefix
 * occupies three positions, except in Mexico City. The four excluded
 * letters are I, Ñ, O and Q. Numbers start at 001 (01 in the capital). */
export type MexicanState = keyof typeof states;
export const mexicanStates = Object.keys(states) as MexicanState[];
export const mexicoLetters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const base = mexicoLetters.length;
export const prefixIndex = (group: string) => [...group].reduce((n, c) => n * base + mexicoLetters.indexOf(c), 0);
function prefixAt(index: number, size: number) {
  return Array.from({ length: size }, (_, i) => mexicoLetters[Math.floor(index / base ** (size - i - 1)) % base]).join('');
}

export function mexicanSeries(key: MexicanState): StudyField {
  const { first, last } = states[key];
  const lo = prefixIndex(first), hi = prefixIndex(last);
  const capital = key === 'CMX';
  const excluded = new RegExp('[^' + mexicoLetters + ']');
  return {
    field: { key: 'serial', label: 'Registration · include dashes', maxLength: capital ? 7 : 9 },
    generate(rng) {
      const prefix = prefixAt(rng.int(lo, hi), first.length);
      const n = String(rng.int(1, capital ? 99 : 999)).padStart(capital ? 2 : 3, '0');
      return capital ? prefix + n + '-' + prefixAt(rng.int(0, base ** 3 - 1), 3)
        : prefix + '-' + n + '-' + rng.pick(mexicoLetters);
    },
    accepts(input) {
      const value = asciiDigits(input);
      const match = capital ? /^([A-Z])(\d{2})-([A-Z]{3})$/.exec(value) : /^([A-Z]{3})-(\d{3})-([A-Z])$/.exec(value);
      if (!match) return false;
      const [, prefix, n, suffix] = match;
      return !excluded.test(prefix + suffix) && prefix >= first && prefix <= last && Number(n) > 0;
    },
  };
}
export const mexicoRefs = [
  { title: 'Diario Oficial · NOM-001-SCT-2-2016', url: 'https://sidof.segob.gob.mx/notas/5442476' },
  { title: 'Appendix C · private automobile series, pp. 70–71', url: 'http://www.economia-noms.gob.mx/normas/noms/2010/001sct22016.pdf#page=70' },
  { title: 'Secretaría de Economía · standard and amendments', url: 'https://platiica.economia.gob.mx/normalizacion/nom-001-sct-2-2016/' },
];
