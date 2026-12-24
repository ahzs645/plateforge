import { expect, it } from 'vitest';
import { britishColumbia as bc } from '../regions/canada';
import { samplePlate } from './samples';

const opens = (id: string) => samplePlate(bc, bc.formats.find((format) => format.id === id)!).parts;

it('opens a design on its photographed specimen', () => {
  for (const format of bc.formats.filter((one) => one.specimens?.length)) {
    const parts = opens(format.id);
    for (const [key, value] of Object.entries(format.specimens![0].parts)) if (key !== 'renewal') expect(parts[key], `${format.id} ${key}`).toBe(value);
    expect(format.validate?.(parts) ?? null, format.id).toBeNull();
  }
});
it('opens the 1953 plate whole, though its photograph shows the tab alone', () => {
  expect(opens('1953')).toMatchObject({ renewal: 'on-plate', tabSerial: '100081' });
});
