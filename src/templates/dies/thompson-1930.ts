import type { SkeletonGlyph } from './skeleton';
import { BC_THOMPSON_1930 as TRACED } from './traced-1940';

/** The 1930 numerals. The first tracing had no photograph of an 8 and made one from the 3; this 8 is drawn from 48·244, the one photograph that shows it. */
export const BC_THOMPSON_1930: Readonly<Record<string, SkeletonGlyph>> = {
  ...TRACED,
  '8': { advance: 48.2, fill: true, paths: ["M 24.4 0.0 C 40.2 0.0 48.2 8.3 48.2 22.0 L 48.2 30.3 C 48.2 37.8 46.6 43.3 44.3 45.9 C 43.8 46.6 43.5 47.2 43.5 47.7 C 43.5 48.4 44.0 49.2 44.6 50.0 C 47.2 53.9 48.2 57.8 48.2 63.7 L 48.2 77.7 C 48.2 92.5 40.2 100.0 24.4 100.0 C 8.3 100.0 0.0 92.5 0.0 78.2 L 0.0 63.5 C 0.0 56.2 1.6 52.1 3.9 49.0 C 4.7 47.9 4.9 47.7 4.9 47.2 C 4.9 46.6 4.7 46.1 4.1 45.3 C 1.8 41.7 0.5 36.5 0.5 30.6 L 0.5 21.5 C 0.5 8.0 8.8 0.0 24.4 0.0 Z M 24.4 13.0 C 31.6 13.0 35.2 15.8 35.2 22.0 L 35.2 31.3 C 35.2 37.8 33.2 40.9 26.7 40.9 L 21.5 40.9 C 16.1 40.9 13.7 38.3 13.5 32.6 L 13.5 22.0 C 13.5 16.1 16.8 13.0 24.4 13.0 Z M 24.1 53.9 C 31.3 53.9 35.0 56.5 35.0 62.7 L 35.0 77.7 C 35.0 84.2 32.1 87.3 25.6 87.3 L 21.0 87.3 C 15.8 87.3 13.7 84.5 13.5 78.8 L 13.5 63.0 C 13.5 57.0 16.1 53.9 24.1 53.9 Z"] },
};
