import type { DieProfile } from './engine';
import outlines from './decal-printing.json';
import auditOutlines from './decal-audit-printing.json';
import glyphOutlines from './decal-glyph-printing.json';
import { DECAL_EXPO_MONTH_PROFILE } from './decal-expo-month';
import { DECAL_MODERN_PRINTING_PROFILES } from './decal-modern-printing';
import { DECAL_BORDERED_MAY_PROFILE } from './decal-bordered-may';
import { DECAL_ANNUAL_1972_PROFILE } from './decal-annual-1972';
import { DECAL_LATE_PRINTING_PROFILES } from './decal-late-printing';
import { DECAL_RESIDUAL_LETTERING_PROFILES } from './decal-residual-lettering';
import { DECAL_CONTROL_PRINTING_PROFILES, withDashes } from './decal-control-printing';
import { DECAL_PROVINCE_WIDE_PROFILE } from './decal-province-wide';
import { DECAL_PROVINCE_TALL_PROFILE } from './decal-province-tall';

/** Filled printed candidates, separate from every stamped serial/legend die. */
export const DECAL_PRINTING_PROFILES: DieProfile[] = Object.entries({...outlines, ...auditOutlines, ...glyphOutlines}).map(([name, glyphs]) => ({
  id: `bc-decal-print-${name}`, label: `Decal printing · ${name}`,
  params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 },
  overrides: glyphs, allowConstructedFallback: false, allowResearchReplacement: false,
  evidence: { status: 'legend-approximation', specimens: [{ title: 'BCpl8s · Passenger renewal decals', url: 'https://www.bcpl8s.ca/Decals.htm' }],
    notes: 'Printed font candidates from supplied Helvetica Compressed and open URW Nimbus outlines. Month/year profiles deliberately narrow the supplied curves to photographed proportions; province/control use separate native outlines. These are visual reconstructions, not confirmed historical typeface or printing tooling. Source hashes and transforms are recorded in docs/research/decal-review/printing-provenance.json. Additional native Barlow Condensed candidates and their hashes are recorded in docs/research/decal-typography/printing-provenance.json. Native Oswald, Anton, Roboto Condensed and Archivo Narrow candidates selected by occurrence overlays are documented in docs/research/decal-glyph-analysis/candidate-provenance.json. Additional online sources, native width-axis Archivo candidates, squared Orbitron candidates and the explicitly reconstructed 1986 M/A are documented in docs/research/decal-online-analysis. No font software is bundled.' },
}));

DECAL_PRINTING_PROFILES.push(DECAL_EXPO_MONTH_PROFILE);
DECAL_PRINTING_PROFILES.push(...DECAL_MODERN_PRINTING_PROFILES);
DECAL_PRINTING_PROFILES.push(DECAL_BORDERED_MAY_PROFILE);
DECAL_PRINTING_PROFILES.push(DECAL_ANNUAL_1972_PROFILE);
DECAL_PRINTING_PROFILES.push(...DECAL_LATE_PRINTING_PROFILES);
DECAL_PRINTING_PROFILES.push(...DECAL_RESIDUAL_LETTERING_PROFILES);
DECAL_PRINTING_PROFILES.push(DECAL_PROVINCE_WIDE_PROFILE);
DECAL_PRINTING_PROFILES.push(DECAL_PROVINCE_TALL_PROFILE);
DECAL_PRINTING_PROFILES.push(...DECAL_CONTROL_PRINTING_PROFILES);

DECAL_PRINTING_PROFILES.push({
  id: 'bc-decal-1970', label: '1970 decal · outline numerals',
  params: {width: 90, stroke: 0, curve: 'oval', tracking: 0},
  overrides: {
    '7': {advance:90,fill:true,paths:['M0 2.5 H90 L68 96 H35 L51 34 H0 Z M9 10.5 V24.5 H61 L45 87 H61 L79 10.5 Z']},
    '0': {advance:100,fill:true,paths:['M50 0 A50 50 0 1 1 50 100 A50 50 0 1 1 50 0 Z M50 10 A40 40 0 1 0 50 90 A40 40 0 1 0 50 10 Z M50 24.5 A25.5 25.5 0 1 1 50 75.5 A25.5 25.5 0 1 1 50 24.5 Z M50 35 A15 15 0 1 0 50 65 A15 15 0 1 0 50 35 Z']},
  }, allowResearchReplacement: false, allowConstructedFallback: false,
  evidence: {status:'legend-approximation',specimens:[{title:'1970 passenger decal',url:'https://www.bcpl8s.ca/images/Decals/Passenger/1970.jpg'}],notes:'Outline widths, the 7 and both rings measured on the squared original; corners and joins stay clean constructions.'},
});

/** Preserve main's narrow month construction; increase paint weight independently. */
DECAL_PRINTING_PROFILES.push({
  id:'bc-decal-print-heavy-month-weighted',label:'Modern decal month · retained narrow outlines, heavier print',
  params:{width:60,stroke:0,curve:'oval',tracking:0},overrides:outlines['heavy-month'],
  filledStroke:2.5,allowConstructedFallback:false,allowResearchReplacement:false,
  evidence:{status:'legend-approximation',specimens:[{title:'2014 passenger decal',url:'https://www.bcpl8s.ca/images/Decals/Passenger/2014-99103688.jpg'}],
    notes:'Retains the main compressed-month paths and advances. A 2.5-cap-unit same-ink stroke increases print weight without widening glyph construction or shrinking the run to accommodate a broader face. Source construction and supplied-font provenance remain in docs/research/decal-review/printing-provenance.json; historical font identity remains unconfirmed.'},
});
for (const [face, name, thickness] of [['regular', 'regular', 11], ['normal', 'medium', 15], ['archivo-900-wdth100', 'heavy', 20]] as const) {
  DECAL_PRINTING_PROFILES.push(withDashes(DECAL_PRINTING_PROFILES.find(p => p.id === `bc-decal-print-${face}`)!,
    `bc-decal-print-class-${name}`, `Trade sticker class line · ${name}`, thickness));
}
