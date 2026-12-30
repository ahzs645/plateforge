import { describe, expect, it } from 'vitest';
import { britishColumbia as bc } from '../regions/canada';
import { createRng } from './random';
import { caretIn, fitField } from './fit';

const format = (id: string) => bc.formats.find((f) => f.id === id)!;
const fit = (id: string, typed: string) => fitField(format(id), {}, 'serial', typed);
/** What the box shows after each key. */
const typing = (id: string, keys: string) => [...keys].reduce<string[]>((shown, key) => [...shown, fit(id, (shown.at(-1) ?? '') + key)], []);

describe('fitting a typed serial to the plate', () => {
  it('puts the dash before the last three figures, and moves it as more are typed', () => {
    expect(typing('1926', '20961')).toEqual(['2', '20', '209', '2-096', '20-961']);
    expect(typing('1931-long', '102033').at(-1)).toBe('102-033');
    expect(typing('1926', '20-961').at(-1)).toBe('20-961');
  });
  it('lets a serial be deleted a character at a time', () => {
    let shown = '20-961';
    const left: string[] = [];
    while (shown) left.push(shown = fit('1926', shown.slice(0, -1)));
    expect(left).toEqual(['2-096', '209', '20', '2', '']);
  });
  it('drops a dash the plate does not have', () => expect(fit('1923', '17-412')).toBe('17412'));
  it('leaves alone what cannot fit, for the message to explain', () => {
    expect(fit('1926', '1234567')).toBe('1234567');
    expect(fit('1926', '99999')).toBe('99-999');
  });
  it('keeps the caret beside the figure just typed', () => {
    // 20-9|61 with the 9 just added to 20-61
    expect(caretIn(fit('1926', '20961'), '20961', 3)).toBe(4);
    expect(caretIn('20-961', '20961', 5)).toBe(6);
    expect(caretIn('2-096', '2-0|96'.replace('|', ''), 3)).toBe(3);
  });
  it('rebuilds a generated serial of every B.C. design from its bare characters', () => {
    const wrong: string[] = [];
    for (const f of bc.formats) {
      const parts = f.generate(createRng(`t/${f.id}`));
      if (!parts.serial || f.validate?.(parts)) continue;
      const bare = parts.serial.toLowerCase().replace(/[\s\-‒·.]/g, ''), made = fitField(f, parts, 'serial', bare);
      if (f.validate?.({ ...parts, serial: made })) wrong.push(`${f.id}: ${parts.serial} → ${made}`);
    }
    expect(wrong).toEqual([]);
  });
});
