import type { ReactNode } from 'react';
import type { PlateFormat } from '../../core/types';
import type { Box, StudyFace, StudySheet, StudySurface } from '../../templates/study';
import { example, num, run, series, type ViewId } from './model';
import { digits } from '../study';

type Arrangement = Partial<Omit<StudySheet, 'draw'>> & {
  /** Output box for the full line, or individually positioned runs. */
  box?: Box;
  face?: StudyFace;
  tracking?: number;
  draw?(s: StudySurface, line: string): ReactNode;
  decoration?(s: StudySurface): ReactNode;
  uncertain?: boolean;
  id?: string;
  references?: PlateFormat['references'];
  letters?: { sample: string; alphabet?: string; title?: string };
  validate?: PlateFormat['validate'];
  minDigits?: number;
  /** Explicit opt-in for photographed or illustrated all-zero examples. */
  allowZero?: boolean;
};

/** Preserve fixed offices, series and punctuation. Each # is a digit and each @
 * is a variable letter. Values retain leading zeros and physical reading order. */
export function seriesStudy(
  view: ViewId, title: string, shape: string, sample: string, note: string, options: Arrangement = {},
) {
  const { id, uncertain, references, box, face, tracking, decoration, draw, width = 520, height = 110,
    letters, validate, minDigits, allowZero, ...style } = options;
  const length = [...shape].filter(c => c === '#').length;
  const count = [...shape].filter(c => c === '@').length;
  if (!length || length !== sample.length || !/^\d+$/.test(sample)) throw new Error('Invalid reference digits for ' + view);
  if (count !== (letters?.sample.length ?? 0)) throw new Error('Invalid reference letters for ' + view);
  if (minDigits && !shape.includes('#'.repeat(length))) throw new Error('Variable digits require a single run for ' + view);
  const text = ({ serial, series }: { serial?: string; series?: string }) => {
    let i = 0, j = 0;
    return shape.replace(/[#@]/g, ch => ch === '#' ? serial?.[i++] ?? '' : series?.[j++] ?? '');
  };
  const fields = letters ? [series(count, letters.alphabet, letters.title ?? 'Letters in reading order')] : [];
  return example(view, {
    id, label: title, fields: [...fields, allowZero ? digits('serial', 'Serial number', length, minDigits) : num(length, minDigits)], validate,
    sample: letters ? { serial: sample, series: letters.sample } : { serial: sample },
    pattern: shape.replaceAll('#', '9').replaceAll('@', 'A'),
    text, uncertain, note, references: references && [...references],
    sheet: { width, height, ...style,
      draw: s => <>
        {decoration?.(s)}
        {draw ? draw(s, text(s.parts)) : run(text(s.parts), box ?? [width * .05, height * .16, width * .9, height * .68], face, tracking ?? 6)}
      </>,
    },
  });
}
