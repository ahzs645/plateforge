/**
 * Where the lettering sits on each municipal and bicycle plate, measured on the
 * photograph after squaring it to the plate edge. Every box is the ink of one
 * run: left, top, right, bottom as percentages of the plate's width and height.
 * The builder takes the cap height from the box and lets the letter spacing, never
 * the letters, make up the width. One photograph per plate, so ±1 % at best.
 */
export type LayoutLine = readonly [
  /** The photographed wording, which the box measures. */
  text: string,
  /** Key of a `municipal-stamp-…` die, or a full die id. */
  die: string,
  /** `up`/`down`: turned on its side, reading up or down. A number: stacked upright, with this cap height. */
  run: 'across' | 'up' | 'down' | number,
  left: number, top: number, right: number, bottom: number,
  /** Year token shown instead of the photographed year on annual palettes. */
  shown?: string,
];
export interface PlateLayout {
  lines: readonly LayoutLine[];
  /** The photographed number, its die and box. A passenger die is redrawn per format by the research lettering,
   *  so its extra spacing is stated instead of worked out. */
  serial?: readonly [text: string, die: string, left: number, top: number, right: number, bottom: number, spacing?: number];
  /** Holes at every x with every y; slot width or hole radius as a percentage of the plate width. */
  holes?: readonly (readonly ['slot' | 'round', x: readonly number[], y: readonly number[], size: number])[];
  /** Upright rules: x, top, bottom, and thickness when it is not the usual hairline. */
  rules?: readonly (readonly [x: number, top: number, bottom: number, thickness?: number])[];
}

export const MUNICIPAL_LAYOUTS: Readonly<Record<string, PlateLayout>> = {
  'municipal-prov-1963': {
    lines: [
      ['B.C.-', 'medium', 'across', 27.5, 15.1, 55.3, 26.6],
      ['75', 'medium', 'across', 58.7, 15.1, 74.1, 26.6, '{yy}'],
      ['MUNICIPAL', 'medium', 'across', 24.2, 72.3, 77.4, 84.4],
    ],
    serial: ['9999', 'bc-oakalla-1955', 22.6, 32.2, 77.9, 65.9, 4.5],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-prov-1979': {
    lines: [
      ['B.C.', 'medium', 'across', 8.8, 15.4, 23.4, 27],
      ['82', 'serial-bold', 'across', 77.8, 13.3, 90.7, 25, '{yy}'],
      ['MUNICIPAL', 'medium', 'across', 23.4, 72.3, 76.3, 84.6],
    ],
    serial: ['019426', 'bc-acme-1979', 6.6, 32, 92.8, 67.4, 3],
    holes: [['slot', [17.7, 82.8], [12, 88], 11.5]],
  },
  'municipal-prov-1983': {
    lines: [
      ['B.C.', 'medium', 'across', 6, 17.2, 21.2, 29.1],
      ['MUNICIPAL', 'condensed-bold', 'across', 29.7, 75.8, 71.2, 87.5],
    ],
    serial: ['022-205', 'bc-hisigns-1982', 10.6, 33.9, 90.1, 74.9],
    holes: [['slot', [16.5, 85], [10, 89.5], 11.5]],
  },
  'municipal-exempt-1963': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 22.6, 14, 79.2, 26.3],
      ['MUNICIPAL', 'medium', 'across', 23.9, 71.6, 76.1, 84.2],
      ['63', 'serial', 14, 86, 32, 92.4, 66.6],
    ],
    serial: ['13739', 'bc-oakalla-1955', 15, 30, 82.3, 66.1, 4.8],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1964': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 21.2, 12.8, 78.7, 25.4],
      ['MUNICIPAL', 'medium', 'across', 24, 72.6, 76.3, 85],
      ['64', 'serial', 15, 85.7, 31.4, 93, 67.8],
    ],
    serial: ['25372', 'bc-oakalla-1955', 14.6, 31.4, 84, 67.8, 5.7],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1965': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 21.4, 15, 79.6, 27.7],
      ['MUNICIPAL', 'medium', 'across', 23.2, 74.2, 76.3, 87],
      ['65', 'serial', 14.5, 85.9, 34.7, 92.6, 69.5],
    ],
    serial: ['28591', 'bc-oakalla-1955', 14.3, 33.4, 81.4, 69.2, 6.1],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1966': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 22.4, 12.6, 81.1, 25.9],
      ['MUNICIPAL', 'medium', 'across', 24.4, 75, 78.2, 87.6],
      ['66', 'serial', 15, 88.3, 31.9, 95.2, 69],
    ],
    serial: ['28569', 'bc-oakalla-1955', 15.6, 32.5, 85.5, 68.7, 6.9],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1967': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 21.4, 13.8, 79.7, 27.2],
      ['MUNICIPAL', 'medium', 'across', 23.4, 74.2, 76.9, 88.4],
      ['67', 'serial', 15, 86, 32.5, 93.2, 70.3],
    ],
    serial: ['29433', 'bc-oakalla-1955', 14.2, 32.7, 83, 68.9, 4.8],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1968': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 20.8, 15.1, 78.9, 28.1],
      ['MUNICIPAL', 'medium', 'across', 24.2, 73.8, 76.3, 86.4],
      ['68', 'serial', 13, 86.5, 34.2, 92.9, 68],
    ],
    serial: ['40466', 'bc-oakalla-1955', 15.1, 33.6, 83.4, 68.8, 7.9],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1969': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 21.6, 15.4, 80.8, 27.9],
      ['MUNICIPAL', 'medium', 'across', 24, 76, 76.5, 87],
      ['69', 'serial', 14, 87.6, 34.5, 94.8, 68.9],
    ],
    serial: ['20010', 'bc-oakalla-1955', 8.3, 34, 77.4, 69.2, 9.9],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1970': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 20.4, 13, 79.3, 25.8],
      ['MUNICIPAL', 'medium', 'across', 23.1, 73.8, 76.7, 87.2],
      ['70', 'serial', 14, 86.2, 32, 94.1, 68.5],
    ],
    serial: ['61078', 'bc-oakalla-1955', 14.6, 32, 83.9, 67.8, 8.7],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1971': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 20.1, 13.4, 80.3, 26.5],
      ['MUNICIPAL', 'medium', 'across', 23.3, 73.3, 78.3, 86.4],
      ['71', 'serial', 14, 87.4, 31.5, 94.4, 68.8],
    ],
    serial: ['4400', 'bc-oakalla-1955', 18.9, 32, 75.3, 67.5, 8.4],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1972': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 20.1, 14.8, 78.8, 27.2],
      ['MUNICIPAL', 'medium', 'across', 22.5, 74.1, 76.5, 86.5],
      ['72', 'serial', 13, 86.2, 32.7, 93.1, 68.9],
    ],
    serial: ['21570', 'bc-oakalla-1955', 10.5, 33, 80.2, 67.8, 11.4],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1973': {
    lines: [
      ['B.C.-EXEMPT', 'medium', 'across', 19.7, 14.4, 78.6, 26.6],
      ['MUNICIPAL', 'medium', 'across', 22.6, 72.3, 76.5, 85.1],
      ['73', 'serial', 13.5, 86.2, 30.1, 93.4, 67.5],
    ],
    serial: ['14521', 'bc-oakalla-1955', 13.1, 32, 80.6, 66.7, 9.9],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-exempt-1974': {
    lines: [
      ['B.C.', 'medium', 'across', 11.6, 14.5, 26.9, 27.2],
      ['MUN', 'medium', 'across', 39.2, 14.5, 60.4, 27.1],
      ['74', 'serial-bold', 'across', 71.7, 13.2, 88.3, 26.6, '{yy}'],
      ['EXEMPT', 'medium', 'across', 31.9, 74.4, 68.4, 86.5],
    ],
    serial: ['5300', 'bc-oakalla-1955', 22.3, 33.1, 78.1, 68.2, 4.5],
    holes: [['slot', [17.5, 82.5], [11, 88], 11.5]],
  },
  'municipal-city-agassiz': {
    lines: [
      ['FIRST HALF', 'narrow', 'across', 7.3, 9.8, 54.7, 25.1],
      ['1953', 'date-narrow', 'across', 70.3, 10, 91.7, 24.9],
      ['AGASSIZ', 'condensed', 'across', 16.4, 72.9, 82.4, 88.2],
    ],
    serial: ['33', 'serial-open', 35.3, 33.7, 64, 64],
    holes: [['round', [5.3, 95], [7.5, 92], 1.2], ['slot', [22, 78], [6.7], 12.5]],
  },
  'municipal-city-alberni': {
    lines: [
      ['1958', 'date-wide', 'across', 23.5, 7.9, 75.5, 24.5],
      ['ALBERNI', 'wide', 'across', 11.2, 41.3, 88.6, 59.7],
    ],
    serial: ['109', 'serial', 37.2, 74.3, 62.7, 90.7],
    holes: [['round', [9.5, 91], [15.5, 86], 2.3]],
  },
  'municipal-city-burnaby': {
    lines: [
      ['1952', 'serial', 'across', 31, 14.5, 69, 30],
      ['BURNABY', 'arched', 'across', 14.2, 40.9, 86.8, 59.4],
    ],
    serial: ['1500', 'clarendon', 34.6, 70.5, 68.5, 86.2],
    holes: [['round', [8, 92], [12.5, 89], 1.9]],
  },
  'municipal-city-chilliwack': {
    lines: [
      ['TOWNSHIP OF', 'box', 'across', 13.5, 11.3, 74.8, 21.9],
      ['CHILLIWHACK', 'box', 'across', 11.4, 24.2, 77.6, 36.3],
      ['1955', 'date-box', 'across', 9.8, 45.9, 40, 64.9],
      ['MOTOR TRUCK', 'box', 'across', 11.7, 74.8, 76.8, 85.6],
      ['1', 'date-box', 'across', 83.9, 14.1, 90.6, 31.4],
      ['HALF', 'box', 8.5, 84.2, 38.9, 90.5, 84.4],
    ],
    serial: ['00', 'fat-oval', 48.8, 39.4, 72, 71.3],
    holes: [['round', [7.3, 92.8], [12.5, 86.5], 0.8]],
  },
  'municipal-city-coquitlam': {
    lines: [
      ['1956', 'date-wide', 'across', 23.8, 8.9, 75.7, 25.6],
      ['DIST.COQUITLAM', 'condensed', 'across', 6.9, 31.9, 93.2, 49.4],
      ['1', 'serial', 'across', 15, 57.5, 21.6, 73],
      ['ST', 'box', 'across', 24.5, 55, 36.5, 66.5],
      ['HALF', 'wide', 'across', 49.7, 56.2, 86.5, 70.6],
    ],
    serial: ['6', 'serial', 47, 77.5, 52.6, 91],
    holes: [['round', [9, 90.5], [14.5, 85], 2]],
  },
  'municipal-city-delta': {
    lines: [
      ['1962', 'date-wide', 'across', 25.6, 9.1, 75.1, 25.1],
      ['DELTA', 'wide', 'across', 21.9, 32.6, 78.7, 50.3],
      ['2ND. HALF', 'arched-wide', 'across', 15.3, 74, 86.7, 89.5],
    ],
    serial: ['279', 'serial', 37.6, 54.8, 63.1, 69.9],
    holes: [['round', [10, 90.5], [14, 84.5], 2]],
  },
  'municipal-city-langley': {
    lines: [
      ['LANGLEY', 'box-wide', 'across', 14.2, 10.5, 86.3, 23],
      ['LICENSE', 'box-wide', 'across', 18.3, 27.1, 83, 39.2],
      ['19', 'date-box', 'across', 8.2, 47.7, 26.9, 66.3],
      ['41', 'date-box', 'across', 74.4, 47.8, 91.4, 67.3],
      ['SECOND HALF', 'box', 'across', 10, 75, 91.1, 87.2],
    ],
    serial: ['6', 'block-medium', 44.1, 42.9, 57.1, 73.2],
    holes: [['round', [8.7, 91], [11, 88], 0.8]],
  },
  'municipal-city-maple-ridge': {
    lines: [
      ['VEHICLE', 'medium', 'across', 20.1, 9.3, 81, 25.6],
      ['MAPLE RIDGE', 'medium', 'across', 7.5, 30.3, 92.7, 47.6],
      ['19', 'condensed', 'across', 5.3, 53.1, 17.2, 69.8],
      ['61', 'condensed', 'across', 83.8, 52.3, 94.9, 68.8],
      ['1ST. HALF', 'arched-wide', 'across', 14.9, 74.7, 85.8, 89.9],
    ],
    serial: ['154', 'serial', 37.7, 53.5, 63.7, 69.9],
    holes: [['round', [9.5, 90.5], [15, 84], 2]],
  },
  'municipal-city-matsqui': {
    lines: [
      ['1957', 'date-wide', 'across', 23.9, 7.2, 75.1, 24],
      ['MATSQUI', 'arched', 'across', 14.7, 29.8, 83.1, 48.6],
      ['1ST. HALF', 'arched-wide', 'across', 14.6, 73.3, 86.5, 89.5],
    ],
    serial: ['169', 'serial', 37.4, 54.6, 62.6, 69.8],
    holes: [['round', [9, 91], [15.5, 84], 2]],
  },
  'municipal-city-mission': {
    lines: [
      ['1952', 'date-wide', 'across', 24, 10, 75.6, 27],
      ['MISSION', 'extended', 'across', 14, 31.9, 86, 48.4],
      ['1ST. HALF', 'arched-wide', 'across', 14.6, 75.1, 85.8, 90.4],
    ],
    serial: ['100', 'serial', 37.2, 53.4, 61.7, 68.5],
    holes: [['round', [7.5, 92.5], [13, 85.5], 2]],
  },
  'municipal-city-new-westminster': {
    lines: [
      ['1', 'date-wide-bold', 'up', 10.1, 34.2, 20.8, 48.6],
      ['ST.', 'condensed-bold', 'up', 10.1, 10, 18.9, 31.4],
      ['CITY OF', 'box-wide', 'across', 23.3, 11.5, 76.7, 24.3],
      ['HALF', 'condensed', 'down', 79.9, 11.9, 90.3, 52.4],
      ['NEW WESTMINSTER', 'condensed-bold', 'across', 6.2, 54.4, 94.2, 67.9],
      ['1946', 'date-wide-bold', 'across', 30.1, 74.3, 68.8, 87.2],
    ],
    serial: ['448', 'didone', 35.8, 28.2, 64, 49.6],
    holes: [['round', [6.8, 93.5], [11.5, 89.5], 0.9]],
  },
  'municipal-city-north-vancouver': {
    lines: [
      ['SECOND', 'narrow', 'up', 7.9, 10.3, 18.5, 53.6],
      ['CITY OF', 'wide', 'across', 25.4, 9, 76, 25.4],
      ['HALF', 'narrow', 'down', 82.4, 10.3, 92.9, 52.6],
      ['NORTH VANCOUVER', 'condensed', 'across', 5.5, 57, 94.5, 71.5],
      ['1935', 'date-wide-bold', 'across', 27.4, 73.8, 73.1, 88.5],
    ],
    serial: ['19', 'block-round', 42.6, 30.7, 59.4, 50.6],
    holes: [['round', [6.5, 94.5], [11, 88], 1.1]],
  },
  'municipal-city-port-alberni': {
    lines: [
      ['1955', 'serial', 'up', 8.6, 10.8, 21.3, 85.6],
      ['P', 'narrow', 'across', 26, 10.2, 30.8, 29.8],
      ['T', 'condensed-bold', 'across', 32.8, 15.2, 38, 30.3],
      ['.ALBERNI', 'narrow', 'across', 38.2, 10.5, 92.9, 30.8],
      ['VEHICLE', 'medium', 'across', 28.2, 67.8, 89.8, 88],
    ],
    serial: ['39', 'clarendon', 51.7, 41.6, 68.6, 57.3],
    holes: [['round', [7, 93.5], [10, 89], 0.9]],
  },
  'municipal-city-port-coquitlam': {
    lines: [
      ['CITY OF', 'medium', 'across', 26.7, 12.3, 72.5, 23.1],
      ['PORT COQUITLAM', 'condensed', 'across', 9.2, 27, 91, 39.9],
      ['19', 'date-box', 'across', 8.3, 48.5, 26.2, 66.7],
      ['56', 'date-box', 'across', 73, 48.6, 91.2, 67.4],
      ['SECOND HALF', 'box', 'across', 9.5, 76, 91, 87.5],
    ],
    serial: ['00', 'block', 36.5, 42.7, 63.4, 72.9],
    holes: [['slot', [12, 88], [10.5, 86.5], 7.5]],
  },
  'municipal-city-port-moody': {
    lines: [
      ['1958', 'serial-bold', 14, 5.3, 13.7, 10.3, 83.6],
      ['VEHICLE', 'medium', 'across', 28.8, 12.9, 81.4, 29.3],
      ['SECOND', 'narrow', 'across', 18.7, 42.1, 40.8, 56.4],
      ['HALF', 'condensed-bold', 'across', 74.9, 42, 94.1, 55.8],
      ['PORT MOODY', 'medium', 'across', 23.5, 69.4, 88.5, 86],
    ],
    serial: ['333', 'block-flat3', 43, 35, 70.1, 63.6],
    holes: [['slot', [11, 89], [10.5, 89], 6.5]],
    rules: [[15.5, 14, 83]],
  },
  'municipal-city-powell-river': {
    lines: [
      ['1961', 'serial', 'up', 9.5, 13, 22, 86],
      ['P', 'condensed-bold', 'across', 27.3, 16.5, 32.6, 32.7],
      ['OWELL', 'medium', 'across', 33.3, 21.1, 62.2, 32.6],
      ['R', 'condensed-bold', 'across', 67.6, 16.7, 73, 32.5],
      ['IVER', 'condensed', 'across', 76, 21.3, 92.2, 33.4],
      ['1', 'block-round', 'across', 30, 71, 34, 86.5],
      ['ST', 'condensed-bold', 'across', 35.7, 69, 45.8, 81.4],
      ['HALF', 'medium', 'across', 52.3, 69.2, 88.5, 85.3],
    ],
    serial: ['000', 'block', 40.3, 36.8, 79, 65.7],
    holes: [['slot', [21.7, 80], [10.5], 13], ['round', [50], [10], 1.6]],
  },
  'municipal-city-prince-george': {
    lines: [
      ['1959', 'municipal-prince-george-digits', 'up', 8.3, 13.5, 22.1, 85.7],
      ['PRINCE', 'municipal-prince-george-wide', 'across', 35.4, 8.2, 82.4, 20.1],
      ['GEORGE', 'municipal-prince-george-wide', 'across', 27.5, 22.5, 91.5, 35.5],
      ['VEHICLE', 'municipal-prince-george-tall', 'across', 27.8, 67.5, 89.8, 87.7],
    ],
    serial: ['15', 'municipal-prince-george-digits', 51.4, 40.8, 67.5, 57.7],
    holes: [['round', [6.5, 94], [9.5, 89], 1.6]],
  },
  'municipal-city-prince-george-1962': {
    lines: [
      ['1962', 'date-wide', 'across', 25.3, 9.1, 73.9, 28],
      ['PRINCE GEORGE', 'condensed', 'across', 6.5, 35.5, 92, 52],
      ['VEHICLE', 'medium', 'across', 19, 73.5, 80, 90],
    ],
    serial: ['91', 'clarendon', 42, 54.5, 57, 71],
    holes: [['round', [9.5, 90], [15.5, 85], 2]],
  },
  'municipal-city-richmond': {
    lines: [
      ['1959', 'date-wide', 'across', 24.5, 9.2, 75.5, 25.9],
      ['RICHMOND', 'medium', 'across', 12, 33.5, 89.5, 49.5],
      ['2ND. HALF', 'arched-wide', 'across', 15.2, 73.4, 86.9, 89.5],
    ],
    serial: ['428', 'serial', 38, 54, 63.1, 69.5],
    holes: [['round', [9.5, 90.5], [14, 84.5], 2]],
  },
  'municipal-city-saanich': {
    lines: [
      ['1960', 'serial-bold', 14.5, 5.2, 14, 10.3, 85],
      ['VEHICLE', 'medium', 'across', 29.1, 12.3, 81, 28.5],
      ['1ST', 'narrow', 'across', 19.7, 40.6, 30.1, 54.6],
      ['HALF', 'condensed', 'across', 74.5, 41.3, 93.4, 53.8],
      ['SAANICH', 'medium', 'across', 28.7, 65.7, 82.5, 83.6],
    ],
    serial: ['232', 'block-round', 38.4, 34.6, 65.5, 61.9],
    holes: [['slot', [10, 90], [9.5, 88], 9.5]],
    rules: [[15.5, 14, 82]],
  },
  'municipal-city-sumas': {
    lines: [
      ['1962', 'date-wide', 'across', 24.9, 9.6, 74.7, 25.7],
      ['DIST.SUMAS', 'arched', 'across', 13.1, 31.6, 86.1, 49],
      ['1ST. HALF', 'arched-wide', 'across', 14.4, 74.5, 85.5, 90],
    ],
    serial: ['221', 'serial', 36.9, 55.4, 62.4, 70.8],
    holes: [['round', [9.3, 90.5], [14.3, 85], 2]],
  },
  'municipal-city-surrey': {
    lines: [
      ['SURREY', 'box-heavy', 'across', 13, 11.3, 88.1, 23.1],
      ['LICENSE', 'box-wide', 'across', 18.5, 27.3, 82.2, 38.6],
      ['19', 'date-box', 'across', 8.7, 47.8, 26.3, 65.5],
      ['36', 'date-box', 'across', 74.1, 48.5, 91.7, 66.3],
      ['SECOND HALF', 'box', 'across', 9.9, 74.9, 90.6, 86.7],
    ],
    serial: ['3', 'block-medium', 44.1, 42.3, 56.2, 72.7],
    holes: [['round', [9, 91], [10, 87], 0.8]],
  },
  'municipal-city-trail': {
    lines: [
      ['1938', 'serial-bold', 13, 6.8, 15, 14.3, 83.1],
      ['EXPRESS & DRAY', 'condensed-bold', 'across', 21.9, 9.1, 91.5, 22.1],
      ['LICENSE', 'box-wide', 'across', 32.6, 24.1, 81.4, 34.8],
      ['TRAIL-B.C.', 'box-heavy', 'across', 24.5, 75, 91, 88.2],
    ],
    serial: ['00', 'block', 42.7, 37.9, 70.8, 70.8],
    holes: [],
    rules: [[18, 10, 88.5, 2]],
  },
  'municipal-city-victoria': {
    lines: [
      ['VICTORIA.B.C.', 'box', 'across', 18.6, 21.2, 80.4, 33.8],
      ['A', 'light', 'across', 4, 40.1, 11.1, 57.6],
      ['66208', 'light', 'across', 23.5, 66, 69, 79],
      ['1958', 'date-box', 11.5, 88.8, 24.5, 95.2, 79.2],
    ],
    serial: ['CAB 111', 'block-round', 20, 38, 80, 61.5],
    holes: [['slot', [11, 89], [8, 91.5], 9.5]],
    rules: [[14.3, 23, 76], [84.5, 23, 76]],
  },
  'municipal-city-west-vancouver': {
    lines: [
      ['1961', 'serial-bold', 15, 4.8, 13.3, 10.5, 80],
      ['VEHICLE', 'wide', 'across', 22, 13, 90, 30],
      ['1ST', 'condensed', 'across', 18.2, 43, 30.6, 58],
      ['HALF', 'medium', 'across', 74.9, 43.4, 94.2, 58.2],
      ['WEST VANCOUVER', 'condensed', 'across', 19.5, 71, 94, 88],
    ],
    serial: ['146', 'block-round', 38.3, 34.9, 65.9, 63.9],
    holes: [['slot', [10.5, 89.5], [9.5, 89.5], 6.5]],
    rules: [[15.5, 13, 84]],
  },
  'municipal-victoria-1913': {
    lines: [
      ['LIC', 'box-heavy', 10.7, 7, 6.6, 13.8, 42.7],
      ['.', 'box-heavy', 'across', 14.6, 39.6, 16.6, 42.7],
      ['VEH', 'box-heavy', 10.7, 7, 52.6, 13.8, 89.6],
      ['.', 'box-heavy', 'across', 14.6, 86.5, 16.6, 89.6],
      ['VICTORIA', 'box-heavy', 10, 84.7, 6, 92.4, 91],
    ],
    serial: ['200', 'bc-porcelain-1914', 22.3, 30.4, 75.1, 90.5, 1.6],
    holes: [['slot', [27.2, 72.5], [8.5], 16]],
    rules: [[17, 0, 100], [81.8, 0, 100]],
  },
  'municipal-tahsis-1966': {
    lines: [
      ['TAHSIS', 'arched-wide', 'across', 21.5, 16.6, 78.4, 33.5],
      ['19', 'condensed', 'across', 5.1, 51.2, 17.6, 67.8],
      ['66', 'condensed', 'across', 81.9, 49.6, 94.8, 67.1],
      ['B.C.', 'extended', 'across', 34.4, 68.3, 66.2, 85.4],
    ],
    serial: ['30', 'serial-bold', 41.6, 43.4, 58.1, 58.5],
    holes: [['round', [10, 91.5], [15, 85], 2]],
  },
  'municipal-vancouver-disc-1919': {
    lines: [
      ['LICENSE', 'condensed-bold', 'across', 32.3, 27.6, 66.1, 36.1],
      ['VANCOUVER', 'narrow', 'across', 27.7, 68.5, 74.4, 79.1],
    ],
    serial: ['1655', 'didone', 19.9, 40.5, 82.8, 64.2],
    holes: [['round', [6.8], [49.5], 2], ['round', [93.5], [46], 2]],
  },
  'municipal-vancouver-disc-1931': {
    lines: [
      ['LICENSE', 'condensed-bold', 'across', 30.5, 29.6, 70.7, 40.5],
      ['1931', 'block', 'across', 36.7, 64.2, 63.5, 74.9],
    ],
    serial: ['1659', 'box-heavy', 21, 43.5, 78.5, 61.1],
    holes: [['round', [10, 90], [49], 1.3]],
  },
  'municipal-vancouver-vehicle-1950': {
    lines: [
      ['VEHICLE LICENSE', 'box', 'across', 16.7, 12.3, 91.7, 26.5],
      ['1950', 'serial-bold', 15, 5, 14, 10.5, 87],
      ['VANCOUVER', 'wide', 'across', 21.4, 70.8, 88, 89.7],
    ],
    serial: ['3133', 'block-round', 29.3, 32, 79.5, 66.3],
    holes: [['slot', [14, 90], [10, 90], 7]],
  },
  'municipal-vancouver-vehicle-1962': {
    lines: [
      ['1962', 'serial-bold', 14, 6, 16.7, 11.3, 80.3],
      ['VEHICLE', 'wide', 'across', 24, 13, 89, 29],
      ['VANCOUVER', 'wide', 'across', 25, 70.5, 88, 85.5],
    ],
    serial: ['9386', 'block-flat3', 38.5, 35, 76, 63.5],
    holes: [['slot', [11.5, 89], [10, 89.5], 6.5]],
    rules: [[16.2, 14, 82]],
  },
  'municipal-vancouver-conveyance-1947': {
    lines: [
      ['1947', 'serial-bold', 15, 5, 14, 10.5, 87],
      ['CONVEYANCE LICENSE', 'box', 'across', 14, 12.5, 95, 26.5],
      ['VANCOUVER', 'wide', 'across', 19.5, 71.5, 87, 88],
    ],
    serial: ['62', 'serial', 39, 34, 60.5, 65.5],
    holes: [['slot', [9.5, 89], [8.5, 92], 7]],
  },
  'municipal-vancouver-conveyance-1958': {
    lines: [
      ['1958', 'serial-bold', 14.5, 5.5, 13.8, 10.3, 81.6],
      ['CONVEYANCE', 'wide', 'across', 21.2, 13.6, 90.8, 29.2],
      ['VANCOUVER', 'wide', 'across', 24.9, 68.9, 86.9, 82.4],
    ],
    serial: ['2522', 'block-round', 38.3, 34.9, 75.2, 62],
    holes: [['slot', [11, 89], [10, 88], 7]],
    rules: [[15.5, 15, 81]],
  },
  'municipal-vancouver-express-dray-1912': {
    lines: [
      ['LICENSE', 'medium', 'up', 5, 12.5, 13, 91],
      ['E', 'narrow', 'across', 15.5, 11, 20.5, 34],
      ['XPRESS', 'narrow', 'across', 20.5, 14.5, 55, 34],
      ['&', 'narrow', 'across', 55, 13, 62, 34],
      ['D', 'narrow', 'across', 64.4, 13.5, 65.7, 30],
      ['RAY', 'narrow', 'across', 67, 14.5, 82.5, 34],
      ['1912', 'didone', 'down', 85.9, 19.6, 94.4, 84],
      ['VANCOUVER.B.C.', 'condensed-bold', 'across', 16.5, 78, 82.5, 93.5],
    ],
    serial: ['239', 'didone', 30.5, 39.5, 67, 73.5],
    holes: [],
  },
  'municipal-vancouver-express-dray-1934': {
    lines: [
      ['1934', 'serial-bold', 14, 5.5, 15, 14, 83],
      ['EXPRESS & DRAY', 'condensed', 'across', 21.5, 9.5, 91.5, 22],
      ['LICENSE', 'box', 'across', 31.5, 25, 81, 34.5],
      ['VANCOUVER', 'medium', 'across', 24, 74.9, 86.7, 88.6],
    ],
    serial: ['218', 'block', 35.5, 38, 78, 70.5],
    holes: [],
    rules: [[16.8, 9.5, 88]],
  },
  'municipal-vancouver-auto-taxi-1923': {
    lines: [
      ['LICENSE', 'narrow', 'across', 36.2, 28.7, 64.9, 40.7],
      ['1923', 'date-bold', 7, 11.1, 31.2, 15.9, 67.8],
      ['1923', 'date-bold', 7, 85, 34.5, 89.2, 70.5],
    ],
    serial: ['300', 'didone', 30.2, 43.5, 70.9, 71],
    holes: [['round', [2.5, 7], [47.5], 1.6], ['round', [93], [52], 1.6]],
  },
  'municipal-vancouver-taxi-1956': {
    lines: [
      ['1956', 'serial-bold', 12, 6, 22.5, 11.5, 76.5],
      ['TAXI CAB', 'wide', 'across', 21.7, 20.3, 80, 33.9],
      ['VANCOUVER-B.C.', 'condensed', 'across', 20.8, 66.8, 81, 79.5],
      ['1956', 'serial-bold', 12, 89.8, 23.3, 95.6, 76.6],
    ],
    serial: ['D 489', 'block', 29.6, 38.2, 72, 62.1],
    holes: [['slot', [11.5, 89], [8, 91], 6.5]],
    rules: [[13.5, 24, 75], [86.3, 24, 75]],
  },
  'municipal-vancouver-taxi-1996': {
    lines: [],
    serial: ['1071', 'municipal-vancouver-embossed', 23.5, 24.6, 75.5, 46.9],
  },
  'municipal-vancouver-for-hire-1949': {
    lines: [
      ['VEHICLE FOR HIRE', 'medium', 'across', 6.5, 12.7, 79.8, 27.3],
      ['VANCOUVER', 'wide', 'across', 13.6, 73.9, 74.5, 88.3],
      ['1949', 'serial-bold', 14, 90.8, 15.9, 95.6, 85.2],
    ],
    serial: ['86', 'block-round', 33.8, 34.9, 51.5, 66.6],
    holes: [['slot', [11, 89], [10, 92], 6]],
    rules: [[86, 16, 85]],
  },
  'municipal-vancouver-for-hire-1970': {
    lines: [
      ['1970', 'serial-bold', 14, 5.3, 16.1, 11.4, 82.6],
      ['VEHICLE FOR HIRE', 'medium', 'across', 19.2, 13.5, 92.6, 29.7],
      ['VANCOUVER', 'wide', 'across', 25, 70.9, 88.3, 84.7],
    ],
    serial: ['228', 'block-round', 38.9, 35.1, 66.5, 63.5],
    holes: [['slot', [11, 89], [10, 88.5], 6.5]],
    rules: [[15.5, 15, 81]],
  },
  'municipal-vancouver-for-hire-1995': {
    lines: [],
    serial: ['2571', 'municipal-vancouver-embossed', 26.5, 23.3, 72.5, 47.9],
  },
  'municipal-vancouver-commercial-1972': {
    lines: [
      ['1972', 'serial-bold', 11, 6.4, 26.1, 11.5, 75],
      ['COMMERCIAL PERMIT', 'medium', 'across', 20.2, 24.6, 94.6, 35.7],
      ['VANCOUVER', 'wide', 'across', 26.9, 64.7, 88.7, 75],
    ],
    serial: ['64', 'block', 49.2, 39.7, 66.8, 60.7],
    holes: [['slot', [15, 85], [8.8, 89.5], 17.5]],
    rules: [[16.2, 25.5, 74]],
  },
  'municipal-vancouver-commercial-1982': {
    lines: [
      ['1982', 'serial-bold', 11.5, 5.1, 24.2, 10.1, 74.1],
      ['COMMERCIAL PERMIT', 'medium', 'across', 19.3, 21.6, 93.8, 33.2],
      ['VANCOUVER', 'wide-heavy', 'across', 24.9, 65.5, 87.2, 76.6],
    ],
    serial: ['1745', 'block-round', 38.5, 38.7, 74.9, 60.3],
    holes: [['slot', [18, 82], [9, 90.5], 19]],
    rules: [[15, 23.5, 75]],
  },
  'municipal-vancouver-commercial-1993': {
    lines: [
      ['1993', 'print-gothic', 12, 6, 16.9, 10.1, 82.3],
      ['COMMERCIAL PERMIT', 'print-gothic', 'across', 18.9, 15, 94.4, 26.6],
      ['VANCOUVER, B.C.', 'print-gothic', 'across', 25.1, 69.8, 89.5, 82.7],
    ],
    serial: ['2455', 'municipal-vancouver-embossed', 23.7, 36.4, 74.5, 61.4],
    holes: [['slot', [11, 89], [9, 90], 11]],
    rules: [[13.5, 15.5, 83, 1.6]],
  },
  'municipal-vancouver-commercial-1994': {
    lines: [
      ['1994', 'print-gothic', 13, 4.2, 16.4, 8.8, 86],
      ['COMMERCIAL PERMIT', 'print-gothic', 'across', 17.1, 11.8, 85.1, 24.9],
      ['VANCOUVER, B.C.', 'print-gothic', 'across', 22.8, 69.9, 81.7, 84],
    ],
    serial: ['1266', 'municipal-vancouver-embossed', 33.4, 31.5, 81.3, 58],
    holes: [],
    rules: [[12, 14, 85]],
  },
  'municipal-vancouver-commercial-2004': {
    lines: [
      ['COMMERCIAL PERMIT', 'print-roman', 'across', 9, 15.4, 88.8, 23.6],
      ['VANCOUVER', 'print-grotesque', 'across', 3.5, 75.4, 20.4, 79.8],
      ['B.C.', 'print-gothic', 'across', 7.7, 82.8, 14, 87.2],
    ],
    serial: ['7086', 'tall-light', 26.2, 26.8, 76.7, 65.3],
    holes: [['slot', [15.5, 85], [9.5, 90.5], 10], ['round', [5.5, 94.5], [8.8, 90.5], 1.2]],
  },
  'municipal-vancouver-junk-1965': {
    lines: [
      ['1965', 'serial-bold', 14, 5.8, 16.5, 11, 84],
      ['JUNK PEDDLER', 'medium', 'across', 20.3, 13.1, 90.7, 32.9],
      ['VANCOUVER', 'wide', 'across', 25, 71, 87.5, 87],
    ],
    serial: ['8', 'block-medium', 52.8, 36.2, 60.5, 66],
    holes: [['slot', [11, 89], [10, 90], 6.5]],
    rules: [[15.7, 16, 85]],
  },
  'municipal-vancouver-junk-1989': {
    lines: [
      ['1989', 'print-gothic', 11, 7.2, 16.9, 11.5, 83.2],
      ['JUNK PEDDLER', 'print-gothic', 'across', 24.1, 15.7, 76.5, 27.7],
      ['VANCOUVER, B.C.', 'print-gothic', 'across', 18.8, 70.6, 83.7, 83.5],
    ],
    serial: ['1', 'municipal-vancouver-embossed', 44.5, 35, 56, 65],
    holes: [['slot', [11.5, 89.5], [9, 90], 11]],
    rules: [[15.6, 16, 82, 1.7], [86.5, 16, 82, 1.7]],
  },
  'municipal-vancouver-funeral-cab-1983': {
    lines: [
      ['1983', 'serial-bold', 11.5, 5.9, 24.5, 11, 75],
      ['FUNERAL CAB', 'wide-heavy', 'across', 22, 22.6, 92, 35.4],
      ['VANCOUVER', 'wide-heavy', 'across', 25.3, 65.6, 87.4, 76.9],
    ],
    serial: ['15', 'block-round', 48.2, 39, 65.8, 60.6],
    holes: [['slot', [12.8, 87], [10.5, 87], 6.3]],
    rules: [[15.5, 24, 76, 1.7]],
  },
  'bicycle-cranbrook': {
    lines: [
      ['BICYCLE', 'medium', 'across', 7.9, 9.9, 56.5, 26.5],
      ['1948', 'date-narrow', 'across', 69.5, 10.5, 92.5, 24.5, '{yyyy}'],
      ['CRANBROOK', 'condensed', 'across', 19.5, 73.5, 81, 88],
    ],
    serial: ['525', 'serial-open', 35.5, 34, 81, 64.5],
    holes: [['round', [20.3], [50], 4.3], ['round', [5.5, 93.5], [8, 90], 1.2]],
  },
  'bicycle-esquimalt': {
    lines: [
      ['ESQUIMALT,B.C.', 'condensed', 'across', 5.5, 21.9, 97.3, 35],
      ['BICYCLE', 'roman', 'across', 22.9, 65.7, 77.4, 75.5],
      ['LICENSE', 'roman-fat', 'across', 32.4, 78.7, 68.5, 83.5],
    ],
    serial: ['686', 'didone', 29.9, 39.9, 74.4, 61.8],
    holes: [['round', [12, 88], [47], 3.6]],
  },
  'bicycle-fernie-1949': {
    lines: [
      ['BICYCLE', 'medium', 'across', 8.4, 10.3, 56.5, 26.9],
      ['1949', 'date-narrow', 'across', 66.9, 11.2, 91.7, 26.6],
      ['FERNIE', 'condensed', 'across', 17.2, 75.5, 51.8, 90.4],
      ['B.C.', 'condensed-bold', 'across', 64.2, 75.2, 83.1, 90],
    ],
    serial: ['434', 'serial-open', 39, 34.5, 81, 66],
    holes: [['round', [20], [50], 4.3], ['slot', [23.5, 77.5], [8.5], 12.5]],
  },
  'bicycle-fernie': {
    lines: [
      ['BICYCLE', 'medium', 'across', 8, 10.8, 57.5, 26.1],
      ['1966', 'date-narrow', 'across', 72, 10.5, 92.5, 26, '{yyyy}'],
      ['FERNIE', 'condensed', 'across', 22.9, 74, 75.7, 90.3],
    ],
    serial: ['41', 'block-round', 43.1, 33.4, 73.1, 65.5],
    holes: [['round', [20.5], [51.5], 4.3], ['slot', [23.5, 78.5], [8], 12.5]],
  },
  'bicycle-kelowna-1964': {
    lines: [
      ['1964', 'date-box-plain', 'up', 6.9, 17.3, 17.8, 82.6],
      ['BICYCLE', 'arched-wide', 'across', 23.5, 14, 93, 27],
      ['KELOWNA', 'medium', 'across', 25.3, 73.3, 91.1, 87.8],
    ],
    serial: ['1394', 'block-medium', 32.1, 36.6, 84.7, 64.6],
    holes: [['round', [24.3], [48.5], 4.7], ['slot', [18.7, 81], [10], 14], ['round', [50], [10], 1.6]],
  },
  'bicycle-kelowna-1970': {
    lines: [
      ['1970', 'date-box-plain', 'up', 7.2, 19.1, 17.8, 84],
      ['BICYCLE', 'arched-wide', 'across', 23.5, 15, 91.9, 29.4],
      ['KELOWNA', 'medium', 'across', 25.1, 73.5, 90.1, 87.5],
    ],
    serial: ['5', 'block-medium', 53, 36.9, 63.4, 64.7],
    holes: [['round', [24.3], [48.5], 4.7], ['slot', [18.7, 81], [10], 14], ['round', [50], [10], 1.6]],
  },
  'bicycle-nelson-1942': {
    lines: [
      ['BICYCLE LICENSE', 'condensed', 'across', 9.5, 15.5, 91.9, 34.3],
      ['19', 'date-box', 'across', 10, 40, 24.5, 59.5],
      ['42', 'condensed', 'across', 76.3, 39.4, 91.2, 60.3],
      ['NELSON-B.C.', 'wide', 'across', 10.5, 66.2, 88.5, 83],
    ],
    serial: ['537', 'clarendon', 37.1, 40.4, 63.3, 60.2],
    holes: [['round', [27, 72], [49.5], 2.8]],
  },
  'bicycle-nelson-1943': {
    lines: [
      ['BICYCLE LICENSE', 'tall-light', 'across', 2.7, 19.7, 97.3, 34.6],
      ['NELSON', 'spurred', 'across', 22.7, 64.3, 76.8, 78.2],
      ['1943', 'date-bold', 'across', 34.7, 80.2, 64.3, 89.4],
    ],
    serial: ['289', 'didone', 28.1, 38.5, 70.1, 59.2],
    holes: [['round', [16.8, 85.3], [47.5], 3]],
  },
  'bicycle-nelson-1944': {
    lines: [
      ['BICYCLE', 'tall-light', 'across', 24, 14.3, 79.3, 29],
      ['LICENSE', 'narrow', 'across', 31, 30.9, 70.5, 39.9],
      ['NELSON', 'roman', 'across', 28.3, 68.9, 72.9, 77.6],
      ['1944', 'date-bold', 'across', 35.4, 80.3, 65.6, 89.2],
    ],
    serial: ['96', 'didone', 37.2, 43.3, 66, 64.4],
    holes: [],
  },
  'bicycle-nelson-1945': {
    lines: [
      ['BICYCLE', 'spurred', 'across', 21.6, 14.4, 77.9, 28.4],
      ['LICENSE', 'roman', 'across', 25.5, 30.3, 73.3, 38.9],
      ['NELSON', 'spurred', 'across', 20.6, 67.7, 79.3, 82.4],
      ['1945', 'date-bold', 'across', 34.7, 83.5, 63.6, 92.7],
    ],
    serial: ['206', 'didone', 29.4, 43, 69.4, 63.5],
    holes: [['round', [19.5, 84], [50], 3]],
  },
  'bicycle-nelson-1946': {
    lines: [
      ['NELSON,B.C.', 'spurred', 'across', 6.4, 20.1, 95.3, 35.2],
      ['BICYCLE', 'roman', 'across', 24.9, 63, 78, 72.4],
      ['LICENSE', 'roman-fat', 'across', 34.1, 73.8, 71.3, 79],
      ['1946', 'date-bold', 'across', 36.5, 81, 66.2, 89.7],
    ],
    serial: ['110', 'didone', 30.8, 38.2, 73, 59.2],
    holes: [],
  },
  'bicycle-nelson-1947': {
    lines: [
      ['NELSON', 'spurred', 'across', 19.2, 14.3, 81.3, 31.5],
      ['19', 'date-bold', 10, 5.2, 39.5, 11, 66.9],
      ['47', 'date-bold', 10, 89.8, 38.7, 95.7, 67.4],
      ['BICYCLE LICENSE', 'narrow', 'across', 16.4, 73.6, 84.7, 86.3],
    ],
    serial: ['161', 'didone', 33.8, 40.3, 66.9, 65.6],
    holes: [['round', [19, 81.5], [51], 2.6]],
  },
  'bicycle-nelson-1951': {
    lines: [
      ['1951', 'serial', 'up', 8.1, 12.8, 21.2, 87.2],
      ['BICYCLE', 'medium', 'across', 28.8, 13.2, 90.8, 30],
      ['NELSON', 'medium', 'across', 30.8, 72.8, 91.4, 87.2],
    ],
    serial: ['424', 'block-round', 39.9, 35.5, 80, 66.8],
    holes: [['slot', [18.5, 81.7], [10.5], 8.7], ['round', [49], [10], 1.5]],
  },
  'bicycle-nelson-1952': {
    lines: [
      ['1952', 'serial', 'up', 8, 13.5, 21, 86],
      ['BICYCLE', 'medium', 'across', 28.1, 12.8, 89.6, 28.8],
      ['NELSON', 'medium', 'across', 29.7, 70.9, 90.3, 86],
    ],
    serial: ['38', 'block-round', 45.2, 34, 70.3, 65.4],
    holes: [['slot', [18.5, 81.7], [10.5], 8.7], ['round', [5.8, 94], [9, 88], 1.2]],
  },
  'bicycle-nelson-hex-1956': {
    lines: [
      ['NELSON', 'wide', 'across', 16.2, 12, 81.9, 30],
      ['19', 'serial-bold', 'across', 12.4, 37.4, 34.2, 58.5],
      ['56', 'serial-bold', 'across', 64, 36.5, 85.1, 60.7, '{yy}'],
    ],
    serial: ['475', 'clarendon', 30.4, 62.5, 67.3, 89.1],
    holes: [['round', [50], [49], 4]],
  },
  'bicycle-nelson-hex-1974': {
    lines: [
      ['NELSON', 'wide', 'across', 15.3, 10.6, 82.8, 28.4],
      ['19', 'serial', 'across', 10.2, 36.5, 28.5, 59.2],
      ['74', 'serial-bold', 'across', 69.7, 35.6, 90.1, 58.8, '{yy}'],
    ],
    serial: ['32', 'serial-bold', 37.9, 64.9, 59.2, 86.2],
    holes: [['round', [50.3], [50.5], 4]],
  },
  'bicycle-oak-bay-1948': {
    lines: [
      ['BICYCLE LICENSE', 'condensed', 'across', 9.4, 16.3, 91.1, 36],
      ['19', 'date-box', 'across', 8, 42, 21.5, 60.5],
      ['48', 'date-narrow', 'across', 77.8, 41.7, 92.2, 59.9],
      ['OAK BAY', 'wide-heavy', 'across', 9.9, 66.1, 88.3, 86.7],
    ],
    serial: ['1460', 'block-round', 32.8, 41.8, 67, 61.8],
    holes: [['round', [27, 73.5], [51], 2.8]],
  },
  'bicycle-oak-bay-hex': {
    lines: [
      ['OAK BAY', 'medium', 'across', 17.5, 13.5, 81.9, 30.9],
      ['19', 'serial-bold', 'across', 13.9, 38.2, 35, 57.1],
      ['55', 'serial-bold', 'across', 64.9, 37.1, 85.7, 59.2, '{yy}'],
    ],
    serial: ['1618', 'clarendon', 26, 62.2, 73.7, 88.2],
    holes: [['round', [50.7], [51.5], 4]],
  },
  'bicycle-oak-bay-shield': {
    lines: [
      ['OAK', 'light', 'across', 7.5, 14.8, 31.1, 28.8],
      ['BAY, B.C.', 'light', 'across', 37.2, 14.8, 93.1, 28],
      ['BICYCLE', 'light', 'across', 32.6, 57.5, 72.1, 67.3],
      ['LICENSE', 'light', 'across', 32.4, 68.9, 73.1, 79.4],
    ],
    serial: ['4805', 'didone-narrow', 37.1, 37.7, 65.5, 50.1],
    holes: [['round', [13.5, 88.5], [41.5], 3]],
  },
  'bicycle-penticton-1947': {
    lines: [
      ['BICYCLE', 'medium', 'across', 8.5, 11.5, 58, 26],
      ['1947', 'serial-open', 'across', 67.5, 11.5, 94, 26, '{yyyy}'],
      ['PENTICTON', 'condensed', 'across', 7.4, 73.1, 65.8, 89],
      ['B.C.', 'narrow', 'across', 76.5, 74, 94.5, 88.5],
    ],
    serial: ['375', 'serial-open', 36.7, 34.7, 82.4, 65.6],
    holes: [['round', [21], [50], 4.3], ['round', [6, 95], [9, 90], 1.2]],
  },
  'bicycle-penticton-1955': {
    lines: [
      ['1955', 'serial', 'up', 8.3, 13.9, 21.5, 86.7],
      ['BICYCLE', 'medium', 'across', 29, 13.1, 90.3, 30.2],
      ['PENTICTON', 'medium', 'across', 27.6, 72.8, 91.5, 87.2],
    ],
    serial: ['27', 'block-round', 46.5, 35.6, 71.5, 65.7],
    holes: [['slot', [24, 76.5], [8.5], 13.5]],
  },
  'bicycle-penticton-1958': {
    lines: [
      ['1958', 'serial', 'up', 8.5, 13, 22, 87],
      ['BICYCLE', 'medium', 'across', 29, 13, 90.5, 29],
      ['PENTICTON', 'medium', 'across', 28, 73, 91, 87],
    ],
    serial: ['858', 'block-medium', 39.9, 35.7, 79.7, 64.9],
    holes: [['slot', [23.5, 77.5], [8.5], 14]],
  },
  'bicycle-port-coquitlam': {
    lines: [
      ['BICYCLE LICENSE', 'light', 'across', 12.9, 11.4, 89, 20.8],
      ['PORT', 'light', 'across', 41, 59.4, 63.5, 68.3],
      ['COQUITLAM', 'light', 'across', 28.1, 70.2, 78.1, 80.1],
      ['1960', 'light', 'across', 41.8, 82.1, 64.2, 91.1],
    ],
    serial: ['30', 'light', 40.8, 32.3, 62.8, 44.8],
    holes: [['round', [13.3, 87.5], [44], 3]],
  },
  'bicycle-prince-george-1953': {
    lines: [
      ['19', 'condensed', 'across', 7.1, 41.7, 21.3, 59.5],
      ['53', 'date-narrow', 'across', 77.5, 39.6, 93.8, 59],
    ],
    serial: ['580', 'clarendon', 35, 40.7, 64.4, 59.5],
    holes: [['round', [26, 75], [49], 2], ['round', [12.5, 87], [28, 73], 1.3]],
  },
  'bicycle-prince-george-1958': {
    lines: [
      ['19', 'condensed', 'across', 7.6, 40.9, 21.1, 59.1],
      ['58', 'condensed', 'across', 77.9, 40.9, 93.9, 58.6],
    ],
    serial: ['333', 'clarendon', 36, 40.4, 64.5, 59.1],
    holes: [['round', [26, 75], [49], 2], ['round', [12.5, 87], [28, 73], 1.3]],
  },
  'bicycle-prince-george-1959': {
    lines: [
      ['19', 'condensed', 'across', 7.1, 40.5, 21.3, 58.4],
      ['59', 'date-box', 'across', 77.5, 39.4, 95, 57.9],
    ],
    serial: ['86', 'block-round', 40.5, 39.1, 60.6, 59.1],
    holes: [['round', [26, 75], [49], 2], ['round', [12.5, 87], [28, 73], 1.3]],
  },
  'bicycle-trail-1935': {
    lines: [
      ['BICYCLE LICENSE', 'condensed', 'across', 9.9, 16, 90.4, 33.5],
      ['19', 'date-box', 'across', 10.1, 40.2, 24.4, 58.1],
      ['42', 'condensed', 'across', 76.5, 39.7, 90, 59, '{yy}'],
      ['TRAIL-B.C.', 'wide', 'across', 11.3, 65.2, 90.3, 82.5],
    ],
    serial: ['373', 'clarendon', 37.1, 40, 63.1, 58.9],
    holes: [['round', [27.8, 72.7], [49], 2.8]],
  },
  'bicycle-trail-oval': {
    lines: [
      ['19', 'condensed', 'across', 7, 41.3, 20.3, 59.4],
      ['49', 'date-box', 'across', 79.7, 39.8, 95.6, 57.9, '{yy}'],
    ],
    serial: ['305', 'clarendon', 35.7, 39.4, 65.3, 58.9],
    holes: [['round', [26.5, 74.5], [50.5], 2.8]],
  },
  'bicycle-trail-1955': {
    lines: [
      ['BICYCLE', 'medium', 'across', 19, 8.1, 83, 27.5],
      ['TRAIL', 'extended', 'across', 21, 53.4, 79.4, 69.8],
      ['1956', 'date-wide', 'across', 24.4, 75.1, 76.7, 91.6, '{yyyy}'],
    ],
    serial: ['561', 'serial', 37.7, 32.4, 62.9, 48.8],
    holes: [['round', [9, 92], [15, 85.5], 2.2]],
  },
  'bicycle-trail-1962': {
    lines: [
      ['1962', 'date-wide', 'across', 25.1, 9.9, 75, 26.7, '{yyyy}'],
      ['TRAIL', 'extended', 'across', 20.3, 34.1, 78.9, 50.8],
      ['BICYCLE', 'arched-wide', 'across', 18, 73.5, 81, 89.5],
    ],
    serial: ['36', 'serial', 41.5, 54.3, 58.1, 69.7],
    holes: [['round', [9.5, 90.5], [14.5, 83], 2.2]],
  },
  'bicycle-trail-1967': {
    lines: [
      ['1964', 'date-box-plain', 'up', 6.8, 15.9, 17.8, 82.3],
      ['BICYCLE', 'condensed', 'across', 22.9, 13.4, 57.8, 28.7],
      ['LICENSE', 'condensed', 'across', 59.2, 13.4, 94.4, 28.7],
      ['TRAIL', 'extended', 'across', 32.6, 73.5, 82.7, 87.5],
    ],
    serial: ['31', 'block-medium', 45.6, 36.8, 67.6, 64.9],
    holes: [['round', [24.3], [50], 4.7], ['slot', [18.5, 81], [9.5], 14], ['round', [50], [10], 1.6]],
  },
  'bicycle-valemount': {
    lines: [
      ['VALEMOUNT', 'condensed', 'across', 17, 11.2, 83.3, 27.4],
      ['BICYCLE LICENSE', 'condensed', 'across', 20.3, 30.8, 80.3, 38.4],
      ['1969', 'date-bold', 'across', 40.6, 77.8, 63.5, 88],
    ],
    serial: ['74', 'date-bold', 41.9, 50.2, 60.4, 66.4],
    holes: [['round', [8.5, 92], [10], 2], ['round', [18.7, 80.7], [52], 2.4]],
  },
  'bicycle-vancouver-1904': {
    lines: [
      ['C.B.T.P.O', 'light', 'across', 15, 19, 81, 30.3],
      ['VANCOUVER', 'light', 'across', 17.5, 62.8, 81.5, 70.3],
      ['B.C.', 'light', 'across', 42, 73.5, 60, 79],
      ['1904', 'light', 'across', 29, 88.3, 68.6, 96.4, '{yyyy}'],
    ],
    serial: ['991', 'didone', 22, 40.5, 70.4, 53.8],
    holes: [],
  },
  'bicycle-vancouver-1940s': {
    lines: [
      ['VANCOUVER', 'medium', 'across', 15, 72.1, 85.5, 90.4],
    ],
    serial: ['K220', 'block', 11.4, 5.4, 87.1, 64.6],
    holes: [['round', [10, 90], [79.5], 1.6]],
  },
  'bicycle-vancouver-courier-1989': {
    lines: [
      ['VANCOUVER', 'print-grotesque', 'across', 18.1, 10.8, 72.4, 26.5],
      ['COURIER', 'condensed-bold', 6.5, 79.5, 20.8, 83.1, 85.8],
      ['BICYCLE', 'condensed-bold', 6.5, 87.4, 21.2, 90.8, 86.3],
    ],
    serial: ['314', 'tall-light', 13.5, 27.3, 63.4, 75.3],
    holes: [['slot', [10.5, 89.5], [9.5, 90], 11]],
    rules: [[76, 11, 95, 1.6]],
  },
  'bicycle-victoria-1946': {
    lines: [
      ['VICTORIA', 'condensed', 'across', 18.1, 10.3, 82.4, 32.4],
      ['46', 'serial-bold', 'across', 10.2, 38.1, 34.4, 59.3],
      ['47', 'serial-bold', 'across', 66.2, 38.1, 88.7, 59.3],
    ],
    serial: ['4289', 'block-round', 25.8, 63.2, 73.5, 87.1],
    holes: [['round', [50.3], [48], 4]],
  },
  'bicycle-victoria-1952': {
    lines: [
      ['VICTORIA', 'wide', 'across', 14.4, 11, 82.6, 31.7],
      ['19', 'serial-bold', 'across', 13.8, 38, 36.2, 59.3],
      ['52', 'serial-bold', 'across', 64.5, 39.4, 86, 59.1],
    ],
    serial: ['5171', 'clarendon', 26, 63.3, 73.5, 89.9],
    holes: [['round', [50], [54], 4]],
  },
  'bicycle-west-vancouver-licence': {
    lines: [
      ['BICYCLE', 'light', 'across', 21.9, 11.9, 81.8, 28],
      ['LICENCE', 'light', 'across', 30, 28.5, 73.8, 38.9],
      ['WEST VANCOUVER', 'light', 'across', 18.7, 70, 82.9, 77.8],
      ['B.C.', 'light', 'across', 42.2, 79.5, 56.8, 87.8],
    ],
    serial: ['852', 'didone', 27.8, 42.5, 76, 65.3],
    holes: [['round', [7, 87], [43], 3]],
  },
  'bicycle-west-vancouver-license': {
    lines: [
      ['BICYCLE', 'light', 'across', 19.2, 12.6, 79.9, 26.8],
      ['LICENSE', 'light', 'across', 30.1, 29.5, 68.6, 38.5],
      ['WEST', 'light', 'across', 37.6, 62.5, 61.4, 70.8],
      ['VANCOUVER', 'light', 'across', 23.5, 73.9, 74.8, 83.2],
      ['B.C.', 'light', 'across', 39.9, 85.4, 57.8, 93.7],
    ],
    serial: ['2397', 'light', 27, 44.8, 69.9, 57.3],
    holes: [['round', [13.7, 85.8], [45.5], 3]],
  },
  'bicycle-williams-lake': {
    lines: [
      ['BICYCLE', 'medium', 'across', 32.4, 10.4, 66.4, 20.3],
      ['19', 'serial-bold', 'across', 20.9, 27.6, 34.7, 41.4],
      ['77', 'serial-bold', 'across', 65.4, 28, 80.1, 41.8, '{yy}'],
      ['WILLIAMS LAKE', 'medium', 'across', 14.4, 80.8, 87.5, 89.9],
    ],
    serial: ['29', 'serial', 36.7, 47.7, 62.7, 76.5],
    holes: [['round', [50], [33], 6], ['slot', [15, 86], [11.5], 20]],
  },
  'municipal-city-nanaimo': {
    lines: [
      ['NANAIMO', 'nanaimo', 'across', 24.4, 9.2, 75.6, 25.2],
      ['LICENSED VEHICLE', 'condensed', 'across', 15.2, 26.4, 85.6, 38],
      ['FEE $1.00', 'roman-fat', 'across', 33.1, 39.5, 67.2, 45.9],
      ['1946', 'date-bold', 'across', 37.4, 79.2, 62.5, 89.8],
    ],
    serial: ['77', 'didone-narrow', 39, 49.8, 61.5, 74.1],
    holes: [['round', [4.5, 93], [49], 1.6]],
  },
};
