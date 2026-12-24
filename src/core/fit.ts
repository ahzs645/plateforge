/**
 * Fits what someone types to the way a format writes its serials: `12345` becomes `12-345` on a 1926 plate and
 * `abc123` becomes `ABC-123` on a flag plate. The dashes, dots, spaces and fixed letters are learned from the serials the format
 * itself generates, so no format needs rules of its own, and its `validate` still has the last word.
 */
import { createRng } from './random';
import type { Parts, PlateFormat } from './types';

const BLANK = /[\s\-‒–—·•.]/u;
const kind = (c: string): string => (/\d/.test(c) ? '9' : /\p{L}/u.test(c) ? 'A' : c);
const letters = (text: string): string[] => [...text].filter((c) => !BLANK.test(c));

/** One way of writing a serial: a character class or a separator at each place, and the letter when it never varies. */
interface Shape { mask: string[]; fixed: (string | null)[]; seen: number }
const shapes = new WeakMap<PlateFormat, Map<string, Shape[]>>();

function shapesOf(format: PlateFormat, key: string): Shape[] {
  let byKey = shapes.get(format);
  if (!byKey) shapes.set(format, byKey = new Map());
  let list = byKey.get(key);
  if (!list) {
    const found = new Map<string, Shape>(), rng = createRng(`fit/${format.id}`);
    for (let i = 0; i < 240; i++) {
      const chars = [...(format.generate(rng)[key] ?? '')];
      if (!chars.length) continue;
      const mask = chars.map((c) => (BLANK.test(c) ? c : kind(c))), id = mask.join('');
      const shape = found.get(id);
      if (!shape) found.set(id, { mask, fixed: chars.map((c) => (kind(c) === 'A' ? c : null)), seen: 1 });
      else { shape.seen++; shape.fixed = shape.fixed.map((c, at) => (c === chars[at] ? c : null)); }
    }
    byKey.set(key, list = [...found.values()].sort((a, b) => b.seen - a.seen)
      // A letter met once or twice may be chance.
      .map((s) => (s.seen < 6 ? { ...s, fixed: s.fixed.map(() => null) } : s)));
  }
  return list;
}

/** `chars` written in a shape: null when they do not go into it, and `whole` when they fill it. */
function write(shape: Shape, chars: readonly string[], supply: boolean): { text: string; whole: boolean } | null {
  let text = '', held = '', at = 0;
  for (let i = 0; i < shape.mask.length; i++) {
    const place = shape.mask[i], fixed = shape.fixed[i];
    if (BLANK.test(place)) { held += place; continue; }
    if (supply && fixed && chars[at] !== fixed) { if (at < chars.length) { text += held + fixed; held = ''; continue; } return { text, whole: false }; }
    if (at === chars.length) return { text, whole: false };
    if (kind(chars[at]) !== place) return null;
    text += held + chars[at++]; held = '';
  }
  return at === chars.length ? { text: text + held, whole: true } : null;
}

/** Where the caret belongs once `typed` was rewritten as `shown`: after the same letter or figure as before. */
export function caretIn(shown: string, typed: string, caret: number): number {
  if (caret >= typed.length) return shown.length;
  const after = letters(typed.slice(caret)).length;
  let at = shown.length;
  for (let left = after; at > 0 && left > 0; at--) if (!BLANK.test(shown[at - 1])) left--;
  return at;
}

/** The typed value of a text field as this format writes it; returned as typed (in capitals) when it cannot be made to fit. */
export function fitField(format: PlateFormat, parts: Parts, key: string, typed: string): string {
  const field = format.fields.find((f) => f.key === key);
  const value = field?.uppercase === false ? typed : typed.toUpperCase();
  const known = shapesOf(format, key);
  if (!known.length || !value) return value;
  const good = (text: string) => format.validate?.({ ...parts, [key]: text }) === null;
  if (good(value)) return value;
  const chars = letters(value), plain = chars.join('');
  if (!chars.length) return '';
  if (good(plain)) return plain;
  let begun: string | undefined, filled: string | undefined;
  for (const supply of [false, true]) {
    for (const shape of known) {
      const fit = write(shape, chars, supply);
      if (!fit) continue;
      if (fit.whole && good(fit.text)) return fit.text;
      if (fit.whole) filled ??= fit.text; else begun ??= fit.text;
    }
  }
  return filled ?? begun ?? value;
}
