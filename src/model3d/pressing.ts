/**
 * How a plate's lettering was pressed, as far as BCpl8s records it. A raised steel die pushed the sheet up
 * into either a matching hollow die, which leaves a narrow step with a clear outer edge, or a sheet of
 * rubber, which cannot follow the letter closely and leaves a wide, rounded slope.
 *
 * It follows the die that struck the serial, because that is what the source describes. Where the source names no
 * method, the shading on the design's photograph can still show a tight bend or a gentle one (scripts/plate-review/press-edges.py).
 */
import type { Construction } from './construction';
import PHOTOGRAPHED from './photographed-pressing.json';

export type PressMethod = 'steel' | 'rubber';
export interface Pressing {
  method: PressMethod;
  /** 'recorded': the source names the method. 'result': it describes only how the letters came out. 'photograph': the photographed plate shows it. 'unrecorded': none of these. 'chosen': the reader's choice. */
  basis: 'recorded' | 'result' | 'photograph' | 'unrecorded' | 'chosen';
  note: string;
  source?: string;
}

const PAGE = 'https://www.bcpl8s.ca/Passenger-';
const ASTRO = `${PAGE}1985-2001.html`, ACME = `${PAGE}1979-1985.html`;
const STEEL = 'Pressed between a raised steel die and a matching hollow one', RUBBER = 'Pressed with a raised steel die against rubber';

const BY_DIE: Readonly<Record<string, Pressing>> = {
  'bc-astro-1': { method: 'steel', basis: 'recorded', note: `${STEEL}, Astrographic’s first method.`, source: ASTRO },
  'bc-astro-2': { method: 'rubber', basis: 'recorded', note: `${RUBBER}, which Astrographic changed to for speed.`, source: ASTRO },
  'bc-astro-3': { method: 'rubber', basis: 'recorded', note: `${RUBBER}, as these dies appear to have been used.`, source: ASTRO },
  'bc-astro-4': { method: 'rubber', basis: 'recorded', note: `${RUBBER}, Astrographic’s usual method.`, source: ASTRO },
  'bc-waldale': { method: 'steel', basis: 'result', note: 'Drawn as pressed between steel dies: Waldale’s letters are described as crisp, but not how they were pressed.', source: ASTRO },
  'bc-acme-1978': { method: 'steel', basis: 'result', note: 'Drawn as pressed between steel dies: ACME’s 1978 letters are described as crisp, but not how they were pressed.', source: ACME },
};
const UNRECORDED: Pressing = { method: 'steel', basis: 'unrecorded', note: 'How these dies were backed is not recorded; drawn as pressed between steel dies.' };

/** ACME's 1979 passenger blocks ran AAA to KKJ (crisp), AAL to KKX, then ALL on (soft), with a crisp stretch from about EAX to FKS. */
function acme1979(serial: string): Pressing {
  const letters = /^([A-Z]{3})-?\d{3}$/.exec(serial)?.[1];
  if (!letters) return UNRECORDED;
  const soft = /[L-X]/.test(letters.slice(1)) && !(letters >= 'EAX' && letters <= 'FKS');
  return soft ? { method: 'rubber', basis: 'result', note: 'Drawn as pressed against rubber: this block of ACME plates is described as less crisp, like Astrographic’s rubber-backed ones.', source: ACME }
    : { method: 'steel', basis: 'result', note: 'Drawn as pressed between steel dies: this block of ACME plates is described as crisp.', source: ACME };
}

/** What the photograph of this design shows, for the die that struck it. */
function photographed(die: string | undefined, format: string | undefined): Pressing | undefined {
  const [struck, method] = (format && (PHOTOGRAPHED as Record<string, string[]>)[format]) || [];
  if (!method || struck !== die) return undefined;
  return method === 'rubber' ? { method, basis: 'photograph', note: 'Drawn as pressed against rubber: the letters bend gently on the photographed plate. How it was pressed is not recorded.' }
    : { method: 'steel', basis: 'photograph', note: 'Drawn as pressed between steel dies: the letters bend tightly on the photographed plate. How it was pressed is not recorded.' };
}

/** @param die the serial's die id, as the drawing marks it. */
export function pressingOf(die: string | undefined, serial = '', format?: string): Pressing {
  const source = die === 'bc-acme-1979' ? acme1979(serial) : (die && BY_DIE[die]) || UNRECORDED;
  // A passenger serial tells ACME's blocks apart; any other description is of the maker's plates in general.
  if (source.basis === 'recorded' || (die === 'bc-acme-1979' && source.basis === 'result')) return source;
  return photographed(die, format) ?? source;
}

export const chosenPressing = (method: PressMethod): Pressing => ({ method, basis: 'chosen', note: `${method === 'steel' ? STEEL : RUBBER}.` });

/** Sheet pushed up by dies, not moulded or enamelled. */
export const isPressed = (c: Construction): boolean => c.material === 'pressed' && c.back === 'pressed';

/**
 * How the sheet bends for each method: 0.8 mm between steel dies, 1.5 mm against rubber, for a 3 mm slope. Of the shapes tried,
 * this one explained most of the shading on photographs of 15 plates from 1938 to 1989.
 */
export const slopeOf = (c: Construction, method: PressMethod): { shoulder: number; soft?: number } =>
  ({ shoulder: c.shoulder, soft: c.shoulder * (method === 'rubber' ? 0.5 : 0.27) });
