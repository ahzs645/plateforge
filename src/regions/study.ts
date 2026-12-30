/** Shared field semantics. A study validates shape only within the selected specimen family. */
import type { Rng } from '../core/random';
import type { FieldDef, FieldOption, Parts, PlateFormat } from '../core/types';
import { studyPalette, type StudySheet } from '../templates/study';
import { asciiDigits } from './asia/plate-script';

export interface StudyField {
  field: FieldDef;
  generate(rng: Rng): string;
  accepts(value: string): boolean;
}

export function choices(key: string, label: string, options: readonly (string | FieldOption)[]): StudyField {
  const entries = options.map(value => typeof value === 'string' ? { value, label: value } : value);
  if (!entries.length) throw new Error(`Empty selection for ${label}`);
  return {
    field: { key, label, options: entries },
    generate: rng => rng.pick(entries).value,
    accepts: value => entries.some(option => option.value === asciiDigits(value)),
  };
}

export function digits(key: string, label: string, length: number, minLength = length, nonzero = false): StudyField {
  return {
    field: { key, label, maxLength: length, uppercase: false },
    generate: rng => Array.from({ length }, (_, i) => rng.pick(nonzero && !i ? '123456789' : '0123456789')).join(''),
    accepts(value) {
      const s = asciiDigits(value);
      return /^\d+$/.test(s) && s.length >= minLength && s.length <= length && (!nonzero || !/^0+$/.test(s));
    },
  };
}

export function letters(key: string, label: string, count: number, alphabet: string): StudyField {
  return {
    field: { key, label, maxLength: count },
    generate: rng => Array.from({ length: count }, () => rng.pick(alphabet)).join(''),
    accepts: s => s.length === count && [...s].every(ch => alphabet.includes(ch)),
  };
}

type Spec = Omit<PlateFormat, 'template' | 'design' | 'fields' | 'generate' | 'references'> & {
  fields: StudyField[];
  sheet: StudySheet;
  references: NonNullable<PlateFormat['references']>;
};
const paints: FieldDef[] = [
  { key: 'bg', label: 'Background', input: 'color', preserveOnGenerate: true },
  { key: 'ink', label: 'Lettering', input: 'color', preserveOnGenerate: true },
];
const border: FieldDef = { key: 'border', label: 'Plate border', preserveOnGenerate: true, options: [
  { value: 'on', label: 'Border' }, { value: 'off', label: 'No border' },
] };

export function studyFormat({ fields, sheet, validate, ...spec }: Spec): PlateFormat {
  const hasBorder = sheet.border !== 0;
  return {
    status: 'reproduction', ...spec, template: 'study', design: { sheet },
    fields: [...fields.map(f => f.field), ...paints, ...(hasBorder ? [border] : [])],
    generate(rng) {
      const parts: Parts = { ...studyPalette(sheet) };
      if (hasBorder) parts.border = 'on';
      for (const field of fields) parts[field.field.key] = field.generate(rng);
      return parts;
    },
    validate(parts) {
      for (const { field, accepts } of fields) {
        const value = parts[field.key];
        if (!value || !accepts(value)) return `Check ${field.label.toLowerCase()} for ${spec.label}. Expected ${spec.pattern}.`;
      }
      for (const field of paints) {
        const colour = parts[field.key];
        if (colour !== undefined && !/^#[a-f\d]{6}$/i.test(colour)) return 'Use six-digit hex colours.';
      }
      if (hasBorder && parts.border !== undefined && !['on', 'off'].includes(parts.border)) return 'Choose a border setting.';
      return validate?.(parts) ?? null;
    },
  };
}
