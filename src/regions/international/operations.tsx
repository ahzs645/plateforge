/**
 * Small fleets, base vehicles and marked expeditions. These studies do not
 * imply a registration authority covering an entire territory.
 */
import { choices } from '../study';
import { black, divider, euroBand, example, label, region, run, white } from './model';
import { seriesStudy } from './series';

const expedition = example('AQ-6', {
  id: 'expedition', label: 'Australian expedition · 1963 and 1964', pattern: 'ANTARCTICA 1 or 2',
  fields: [choices('serial', 'Mawson expedition Beetle', [
    { value: '1', label: '1 · 1963 expedition' }, { value: '2', label: '2 · 1964 replacement' },
  ])],
  sample: { serial: '1' }, text: p => 'ANTARCTICA ' + p.serial,
  references: [{ title: 'Australian Antarctic Program · the two special aluminium plates', url: 'https://www.antarctica.gov.au/magazine/issue-28-june-2015/history/antarctica-1-volkswagens-in-antarctica/' }],
  note: 'The June 1963 VWA Review cover shows 1. The Australian Antarctic Program describes both cars and special front and rear plates. Setting 2 uses the same artwork by analogy. These expedition markings provide no evidence of a continent-wide registry.',
  uncertain: true,
  sheet: { width: 340, height: 127, bg: '#f8f2d7', radius: 5, border: 2, inset: 7, draw: ({ parts: p }) => <>
    {label('ANTARCTICA', [57, 23, 226, 21], black, 'sans', 7)}
    {run(p.serial, [151, 62, 38, 46], 'serif')}
  </> },
});
const customs = seriesStudy('IO-4', 'Diego Garcia · customs fleet', 'CUSTOMS #', '3',
  'A rear customs marking from the Francoplaque collection. Another example reads CUSTOMS 1. These are individual fleet observations. The 1994 source label does not define an issue period.', {
    id: 'customs', width: 395, height: 102, bg: '#1d2330', ink: white, inset: 7, border: 3, radius: 10, face: 'condensed', tracking: 2,
    references: [{ title: 'Francoplaque · JH, front CUSTOMS 1', url: 'https://francoplaque.fr/images/as/biot/CUSTOMS_POLICE/IO-1994-Customs-CUSTOMS1.f-(JH)-171557.jpg' }],
  });
const contractor = seriesStudy('IO-DG-3', 'Diego Garcia · DG contractor', 'DG-#####', '93307',
  'DG appears on a contractor plate photographed with blue characters and five figures. This is one operating fleet. Other identifiers occur on the island.', {
    id: 'contractor', width: 305, height: 148, ink: '#205893', border: 0, radius: 5, face: 'heavy', box: [25, 44, 252, 59], tracking: 1,
  });
const midway = seriesStudy('UM-1', 'Midway · Base Supplies Inc.', 'BSI ###', '014',
  'The stencil reads BSI above 014. World License Plates identifies Base Supplies Inc. This contractor marking belongs to Midway alone. The evidence does not establish an island registration scheme or a shared system for the US outlying islands.', {
    id: 'midway-bsi', uncertain: true, width: 305, height: 154, ink: '#dedacc', bg: '#151617', border: 0,
    draw: ({ parts: p, bg }) => <>
      {run('BSI', [102, 8, 101, 42], 'sans', 12)}
      {run(p.serial, [92, 82, 121, 54], 'condensed', 34)}
      {divider('M121 7V51M163 7V51M112 81V137M197 81V137', 2, bg)}
    </>,
  });
const kerguelenSources = [
  { title: 'Francoplaque · Kerguelen observations and numbering hypothesis', url: 'https://francoplaque.fr/site_html/f_dom_f.html' },
  { title: 'French overseas registration systems · station vehicles', url: 'https://fr.wikipedia.org/wiki/Plaque_d%27immatriculation_de_l%27outre-mer_fran%C3%A7ais' },
];
const kerguelen = seriesStudy('TF-AB', 'Kerguelen · station vehicle with F band', '03 ####', '1117',
  'A December 2025 sighting shows an F band and 03 1117. Francoplaque relates the first pair to the year and the rest to the vehicle serial for a subset of observations. This is a station example. World License Plates identifies the separate images in its gallery as fakes.', {
    id: 'kerguelen-band', width: 520, height: 112, border: 2, box: [126, 16, 329, 80], face: 'narrow', tracking: 6,
    references: kerguelenSources, decoration: () => euroBand('F', 46, 112),
  });
const kerguelenYellow = seriesStudy('TF-JFZ', 'Kerguelen · yellow Renault Express', '96####', '2055',
  'The written account lists 962055 on a white Renault Express. The photograph has a small, blurred yellow plate. Width, lettering and date of the plate itself remain unconfirmed.', {
    id: 'kerguelen-yellow', uncertain: true, width: 490, height: 115, bg: '#eac343', box: [124, 21, 242, 73],
    face: 'condensed', border: 0, references: kerguelenSources,
  });
export const operations = [
  region('AQ', expedition), region('IO', customs, contractor), region('TF', kerguelen, kerguelenYellow), region('UM', midway),
];
