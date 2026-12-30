/**
 * Measured layouts of the plates in bc-municipal-more.ts, in the same terms as bc-municipal-layouts.ts:
 * the ink box of each run as percentages of a photograph squared to the plate edge.
 */
import type { PlateLayout } from './bc-municipal-layouts';

export const MORE_MUNICIPAL_LAYOUTS: Readonly<Record<string, PlateLayout>> = {
  'municipal-city-burnaby-1937': {
    lines: [
      ['2', 'clarendon', 'across', 6, 16.7, 9.4, 31.2],
      ['ND', 'narrow', 'across', 10.2, 16.6, 15.9, 26.3],
      ['HALF', 'extended', 10.2, 8.1, 34.4, 14.2, 85.2],
      ['BURNABY', 'medium', 'across', 19, 15.6, 79.8, 34.8],
      ['VEHICLE LICENSE', 'narrow', 'across', 17.7, 65.1, 81.3, 84.3],
      ['1937', 'wide', 14.4, 83.9, 15.3, 90.8, 84],
    ],
    serial: ['201', 'clarendon', 35.6, 40.5, 62.3, 59.6],
    holes: [['round', [20.3, 79.7], [50], 0.9]],
    bars: [[11.4, 14.6, 29.4, 1.6]],
  },
  'municipal-city-burnaby-1940': {
    lines: [
      ['1940', 'wide', 13.2, 8.1, 15.3, 14.7, 83.2],
      ['BURNABY', 'medium', 'across', 20.6, 14.8, 79.9, 33.3],
      ['1', 'bc-oakalla-1955', 'across', 84.8, 15.9, 87.8, 29.3],
      ['ST', 'condensed', 'across', 88, 15.7, 93.1, 24.4],
      ['HALF', 'extended', 9.1, 85.9, 33.7, 91.5, 83.3],
      ['VEHICLE LICENSE', 'narrow', 'across', 19.2, 64.4, 81.3, 82.7],
    ],
    serial: ['360', 'clarendon', 36.9, 39.4, 63.4, 57.9],
    holes: [['round', [20.4, 78.7], [46.8], 0.9]],
    bars: [[89.2, 91.2, 29, 1.5]],
  },
  'municipal-city-burnaby-vehicle-1954': {
    lines: [
      ['1956', 'serial-bold', 14.6, 6, 12, 10.5, 82.7],
      ['VEHICLE', 'arched-wide', 'across', 29.4, 11.4, 82.2, 29.9],
      ['BURNABY', 'medium', 'across', 25.9, 65.3, 86.2, 84.6],
    ],
    serial: ['1141', 'serial', 44.2, 39.5, 68.7, 56.6],
    holes: [['round', [12.8, 88], [9.5, 88], 1.6]],
    rules: [[15, 13, 83, 0.9]],
  },
  'municipal-city-burnaby-vehicle-1958': {
    lines: [
      ['1958', 'wide', 14, 4.1, 13.8, 10.1, 84.4],
      ['VEHICLE', 'arched-wide', 'across', 28.1, 11.7, 82.2, 29.4],
      ['2', 'condensed-bold', 'across', 18.2, 43, 22.1, 57.1],
      ['ND', 'condensed', 'across', 23.3, 42.4, 30.7, 57],
      ['HALF', 'medium', 'across', 76, 42, 94.7, 55.5],
      ['BURNABY', 'wide', 'across', 24.6, 68.2, 85.8, 86],
    ],
    serial: ['660', 'block-slab', 38.3, 34.2, 65.9, 63.9],
    holes: [['slot', [10.2, 90], [10, 90], 6]],
    rules: [[15, 14.5, 84, 0.8]],
  },
  'municipal-city-burnaby-gas-oil-1958': {
    lines: [
      ['1958', 'wide', 13.7, 4.8, 14.5, 9.7, 84.5],
      ['GAS & OIL DEL.', 'medium', 'across', 20.9, 13.5, 89.4, 30.3],
      ['1', 'serial-bold', 'across', 18.4, 43.5, 21.5, 56.7],
      ['ST', 'medium', 'across', 22.4, 43.3, 30, 56.5],
      ['HALF', 'medium', 'across', 75.7, 42.2, 94.7, 56.4],
      ['BURNABY', 'wide', 'across', 24.1, 69.7, 85.6, 87],
    ],
    serial: ['117', 'block-slab', 38.1, 35.5, 65.7, 64.3],
    holes: [['slot', [10.5, 89.6], [10, 90], 6]],
    rules: [[14.6, 14.8, 83.7, 0.5]],
  },
  'municipal-city-burnaby-cab-1959': {
    lines: [
      ['1961', 'date-wide-bold', 14, 4.2, 16.7, 10.8, 84.4],
      ['CAB', 'date-wide-bold', 'across', 36.3, 9.5, 71.2, 31.3],
      ['1', 'serial-bold', 'across', 19.1, 44.8, 22.6, 60.2],
      ['ST', 'condensed-bold', 'across', 23.2, 44.4, 31.3, 60],
      ['HALF', 'medium', 'across', 74, 42.5, 95, 58.5],
      ['BURNABY', 'wide', 'across', 23.1, 70.3, 84.2, 88.7],
    ],
    serial: ['23', 'block-slab', 43.1, 34.3, 63, 69.8],
    holes: [['slot', [10.8, 89.8], [10.3, 86.7], 7.6]],
    rules: [[14.4, 14, 83.5, 1.1]],
  },
  'municipal-city-new-westminster-1955': {
    lines: [
      ['1955', 'serial', 'up', 8.1, 11.4, 21.5, 86.4],
      ['NEW', 'broad', 'across', 43.1, 9.1, 74.6, 16.1],
      ['WESTMINSTER', 'medium', 'across', 26.2, 20.6, 91.4, 30.7],
      ['2', 'bc-oakalla-1955', 'across', 29, 70.4, 34.3, 85.7],
      ['ND', 'condensed-bold', 'across', 36.2, 70.4, 46.1, 82.1],
      ['HALF', 'medium', 'across', 52.1, 70, 88, 85.5],
    ],
    serial: ['599', 'serial', 45.1, 40.4, 72, 56.9],
    holes: [['round', [6, 94.3], [9, 91], 1]],
  },
  'municipal-city-new-westminster-1957': {
    lines: [
      ['NEW', 'wide', 'across', 30.3, 9.1, 68.8, 27.6],
      ['WESTMINSTER', 'condensed-bold', 'across', 5.2, 32, 94.6, 51.9],
      ['19', 'condensed-bold', 'across', 4.8, 55.9, 17.2, 73.8],
      ['57', 'condensed-bold', 'across', 82.8, 57, 95.3, 74.9],
      ['1ST. HALF', 'wide', 'across', 14.1, 78.9, 85.6, 96.4],
    ],
    serial: ['157', 'serial-bold', 37.1, 58.4, 62.4, 75.2],
    holes: [['round', [9.2, 91], [15.5, 87], 2.4]],
  },
  'municipal-city-north-vancouver-district-1960': {
    lines: [
      ['DIST. NORTH', 'medium', 'across', 13.5, 9.2, 86.9, 27.3],
      ['VANCOUVER', 'medium', 'across', 7.1, 31.1, 92.3, 49],
      ['19', 'condensed-bold', 'across', 5.6, 53.1, 17.4, 69.9],
      ['61', 'condensed', 'across', 83.7, 52.5, 94.4, 68.7],
      ['1ST. HALF', 'wide', 'across', 14.9, 75.3, 85.6, 91.5],
    ],
    serial: ['330', 'serial-bold', 37.6, 55, 62.4, 70.5],
    holes: [['round', [9.2, 90.1], [14.6, 86], 2.4]],
  },
  'municipal-city-north-vancouver-1962': {
    lines: [
      ['CITY NORTH', 'medium', 'across', 14.7, 9.1, 87.8, 26.3],
      ['VANCOUVER', 'medium', 'across', 6.1, 31.1, 92.2, 48.1],
      ['19', 'condensed-bold', 'across', 4.4, 52, 16.5, 68.7],
      ['62', 'condensed', 'across', 82.6, 53, 94.6, 70.5],
      ['1ST. HALF', 'wide', 'across', 13.8, 74.4, 84.9, 92.1],
    ],
    serial: ['260', 'serial-bold', 36.5, 55.2, 61.9, 71.2],
    holes: [['round', [9.1, 90.3], [14.5, 85], 2.4]],
  },
  'municipal-city-north-vancouver-taxicab': {
    lines: [
      ['TAXICAB', 'box-wide', 'across', 26, 12, 87.8, 29.9],
      ['CITY NORTH VAN', 'medium', 'across', 18.1, 68.9, 95.5, 87.5],
    ],
    serial: ['98', 'block-slab', 48.8, 34.9, 66.3, 63.8],
    holes: [['slot', [11.2, 89.8], [9.7, 90.7], 6.3]],
    rules: [[15.4, 15.3, 84, 1.1]],
  },
  'municipal-city-matsqui-1935': {
    lines: [
      ['MATSQUI', 'box-broad', 'across', 9.4, 12.4, 90.8, 23.9],
      ['LICENSE', 'extended', 'across', 17.6, 28.5, 82.8, 40.5],
      ['19', 'date-box', 'across', 7.2, 49.4, 25.7, 68],
      ['35', 'block', 'across', 74.9, 49.6, 91.9, 68.6],
      ['SECOND HALF', 'box', 'across', 8.5, 77.3, 90.8, 89.2],
    ],
    serial: ['30', 'block', 36.3, 43.7, 63.3, 74.3],
    holes: [['round', [8.2, 92], [10.3, 89.8], 0.7]],
  },
  'municipal-city-matsqui-1961': {
    lines: [
      ['2', 'condensed', 'across', 10.8, 11.4, 15.8, 26.6],
      ['ND.', 'date-box-plain', 'across', 20.3, 11.7, 33.8, 26],
      ['HALF', 'medium', 'across', 40.4, 10, 65.3, 25.4],
      ['1961', 'date-stick', 'across', 72.7, 11.2, 89.5, 25.8],
      ['MATSQUI', 'arched', 'across', 28.2, 72.1, 71.3, 87.7],
    ],
    serial: ['34', 'serial-narrow', 40.1, 35.1, 59.8, 62.5],
    holes: [['round', [6, 94], [11.6, 87.6], 1.5]],
  },
  'municipal-city-mission-1937': {
    lines: [
      ['MISSION', 'box-broad', 'across', 9.7, 10.4, 89.4, 23.2],
      ['MOTOR TRUCK LICENSE', 'narrow', 'across', 7.3, 26.6, 91.6, 39.9],
      ['19', 'date-box', 'across', 6.9, 48.9, 25.4, 67.1],
      ['37', 'date-box', 'across', 74.6, 48.1, 91.9, 66.5],
      ['FIRST HALF', 'wide', 'across', 8.2, 76, 91.1, 87.1],
    ],
    serial: ['00', 'block', 36, 42.9, 63.1, 72.9],
    holes: [['round', [7.8, 92.5], [10.6, 88.8], 0.8]],
  },
  'municipal-city-mission-1950': {
    lines: [
      ['VEHICLE LICENSE', 'condensed-bold', 'across', 12, 6, 87.6, 22.7],
      ['19', 'mission-date', 'across', 9.4, 29.7, 27.4, 55.7],
      ['50', 'mission-date', 'across', 71.7, 29.5, 91.2, 54.3],
      ['FIRST HALF', 'mission-roman-wide', 'across', 23.8, 64, 78.5, 73.3],
      ['MISSION, B. C.', 'mission-roman', 'across', 12.5, 75.4, 89.9, 90.7],
    ],
    holes: [['round', [7.4, 94.2], [13.8, 86.2], 1.2]],
  },
  'municipal-city-chilliwack-1935': {
    lines: [
      ['TOWNSHIP OF', 'box', 'across', 10.7, 10.7, 88.5, 24.1],
      ['CHILLIWHACK', 'box', 'across', 11.2, 26.4, 88.5, 40],
      ['19', 'date-box', 'across', 7.4, 48.3, 25.8, 66.7],
      ['35', 'block', 'across', 74.9, 47.8, 92.2, 67.1],
      ['MOTOR TRUCK LICENSE', 'narrow', 'across', 8.1, 74.9, 91.7, 87.9],
    ],
    serial: ['00', 'block', 36.5, 42.3, 63.7, 72.7],
    holes: [['round', [8.2, 92.7], [11.4, 88.8], 0.7]],
  },
  'municipal-city-chilliwack-1937': {
    lines: [
      ['TOWNSHIP OF', 'medium', 'across', 8.8, 9.5, 75.7, 22],
      ['CHILLIWHACK', 'medium', 'across', 8.3, 24.9, 76, 38.6],
      ['1937', 'bc-oakalla-1955', 'across', 8.3, 44.3, 40.1, 69.5],
      ['MOTOR TRUCK LICENSE', 'narrow', 'across', 6.6, 73.6, 79.9, 87.5],
      ['2', 'serial-bold', 'across', 83.1, 11.5, 90.5, 21.8],
      ['ND', 'wide', 'across', 81.7, 25.5, 92.3, 34],
      ['HALF', 'extended', 10, 83.8, 37.3, 91, 87.6],
    ],
    serial: ['00', 'fat-oval', 50.9, 41.9, 74.1, 73.2],
    holes: [],
  },
  'municipal-city-coquitlam-1962': {
    lines: [
      ['1962', 'date-wide', 'across', 24.8, 8.9, 74.5, 25.4],
      ['DIST.COQUITLAM', 'condensed', 'across', 6.2, 33.7, 93.1, 51.2],
      ['1ST. HALF', 'arched-wide', 'across', 13.7, 74.9, 84.9, 90.8],
    ],
    serial: ['4', 'serial-bold', 45.8, 55.7, 52.6, 70.1],
    holes: [['round', [9.2, 91], [14, 86.4], 2.3]],
  },
  'municipal-city-delta-1952': {
    lines: [
      ['1952', 'serial-bold', 'up', 8.1, 12.2, 21.1, 85.8],
      ['DELTA', 'wide', 'across', 29.5, 10.5, 89.6, 30.5],
      ['1', 'date-narrow', 'across', 29.9, 69.2, 33.2, 84.7],
      ['ST', 'condensed-bold', 'across', 35.4, 69.2, 45.4, 81.4],
      ['HALF', 'medium', 'across', 52.1, 69, 87.9, 84.9],
    ],
    serial: ['113', 'clarendon', 47.8, 40.7, 72.9, 56.7],
    holes: [['round', [6.6, 93.3], [9, 88.6], 0.9]],
  },
  'municipal-city-delta-1957': {
    lines: [
      ['DELTA', 'condensed', 'across', 6.7, 9.3, 54.3, 24.3],
      ['1957', 'narrow', 'across', 68.1, 10.1, 92.6, 24.7],
      ['FIRST HALF', 'date-narrow', 'across', 18.3, 72.8, 80.7, 87.9],
    ],
    serial: ['682', 'serial', 27, 33.8, 72.4, 64.7],
    holes: [['round', [4.6, 95.5], [7.2, 90.7], 1.2], ['slot', [21.8, 78.2], [6.6], 12.8]],
  },
  'municipal-city-langley-1956': {
    lines: [
      ['1956', 'serial', 'up', 7.9, 14.7, 20.7, 86.8],
      ['LANGLEY', 'block-slab', 'across', 25.8, 15.4, 93.6, 33.1],
      ['1', 'date-narrow', 'across', 29.9, 71.6, 33.1, 86.2],
      ['ST', 'condensed-bold', 'across', 35.3, 71.2, 45.3, 83.1],
      ['HALF', 'medium', 'across', 51.9, 71, 88.5, 87.2],
    ],
    serial: ['45', 'block', 46.9, 37.7, 72.6, 66.8],
    holes: [['round', [5.2, 94.8], [9.3, 91.3], 1.2], ['slot', [20.7, 79], [10], 13.6]],
  },
  'municipal-city-alberni-1953': {
    lines: [
      ['1956', 'serial-bold', 'up', 8.1, 12, 21.5, 87.1],
      ['ALBERNI', 'condensed-bold', 'across', 29.7, 10.3, 90.6, 31],
    ],
    serial: ['00', 'clarendon', 51.2, 40.4, 68.3, 57.4],
    holes: [['round', [6.4, 93.4], [10, 89.7], 0.9]],
  },
  'municipal-city-port-coquitlam-1960': {
    lines: [
      ['1961', 'wide', 15, 4.9, 11.7, 11.2, 84.3],
      ['CITY OF', 'wide', 'across', 29.8, 12, 83.2, 28.7],
      ['SECOND', 'condensed', 'across', 18.3, 41.3, 42.7, 57.5],
      ['HALF', 'medium', 'across', 74.5, 40.4, 94.4, 57.9],
      ['PORT COQUITLAM', 'condensed-bold', 'across', 19.8, 69, 95.2, 87.7],
    ],
    serial: ['36', 'block-flat3', 47.6, 31.9, 66.7, 65.6],
    holes: [['slot', [11.1, 89.2], [9.5, 90.5], 6]],
    rules: [[15.6, 13, 82.3, 0.7]],
  },
  'municipal-city-powell-river-1958': {
    lines: [
      ['VEHICLE', 'extended', 'across', 21.7, 9.7, 81.2, 26],
      ['POWELL', 'condensed-bold', 'across', 3.9, 47, 32.4, 63.1],
      ['RIVER', 'medium', 'across', 70.7, 48.9, 94.7, 63.9],
      ['EXP.', 'box-wide', 'across', 5.3, 71.7, 25.7, 86.7],
      ['JULY', 'box-wide', 'across', 28.3, 72.1, 51.9, 86],
      ['15-', 'serial-bold', 'across', 55, 71.7, 68.7, 86.7],
      ['1958', 'serial-bold', 'across', 74.5, 71.7, 94, 86.7],
    ],
    serial: ['19', 'block-slab', 42.1, 32.1, 60.5, 63.9],
    holes: [['round', [10.3, 89], [9.5], 1.3]],
  },
  'municipal-city-richmond-taxi-cab': {
    lines: [
      ['RICHMOND', 'medium', 'across', 22.8, 21, 78.3, 36.6],
      ['TAXI CAB', 'wide-heavy', 'across', 20.8, 67, 79.4, 81.5],
    ],
    serial: ['555', 'block-slab', 35.7, 39.2, 64.2, 63.9],
    holes: [['slot', [12.4, 87.7], [10, 89.8], 6.5]],
    rules: [[13.9, 23.8, 77, 1.6], [86.3, 23.3, 77, 1.8]],
  },
  'municipal-city-richmond-peddler': {
    lines: [
      ['RICHMOND', 'block-slab', 'across', 22.9, 18.4, 77.3, 34.8],
      ['PEDDLER', 'wide', 'across', 24.4, 66.1, 77.1, 80.8],
    ],
    holes: [['slot', [12.1, 87.6], [6.3, 92.6], 6.5]],
    rules: [[15.4, 20.5, 76.5, 1], [84.6, 21, 76.5, 1]],
  },
  'municipal-city-surrey-1955': {
    lines: [
      ['1956', 'date-wide', 'across', 24.2, 7.4, 76.7, 25.1],
      ['SURREY', 'wide', 'across', 14.1, 31.8, 87.5, 49.3],
      ['1ST. HALF', 'arched-wide', 'across', 14.3, 76.1, 86.2, 92.8],
    ],
    serial: ['602', 'serial', 37.8, 56.4, 62.6, 72.4],
    holes: [['round', [9.1, 91.3], [14.4, 85.8], 2.3]],
  },
  'municipal-tahsis-undated': {
    lines: [
      ['TAHSIS', 'wide', 'across', 21.5, 12.5, 78.8, 29.1],
      ['B.C.', 'wide', 'across', 35.6, 72.1, 63.8, 89.2],
    ],
    serial: ['225', 'block', 30.4, 35.9, 70.2, 65.3],
    holes: [['round', [7.2, 93.7], [11.3, 87.2], 2.1]],
  },
  'municipal-city-trail-peddler-1950': {
    lines: [
      ['PEDDLER', 'box-heavy', 'across', 9.3, 15.4, 90.8, 33.4],
      ['19', 'date-box', 'across', 7.2, 40.8, 21, 59.4],
      ['53', 'block', 'across', 78.1, 39, 92.6, 59.1],
      ['TRAIL-B.C.', 'wide', 'across', 10.3, 65.1, 91.2, 83.9],
    ],
    serial: ['25', 'clarendon', 41.4, 39.5, 59.1, 58.9],
    holes: [['round', [7.4, 92.9], [13.4, 85.7], 0.7]],
  },
  'municipal-city-victoria-1971': {
    lines: [
      ['1971', 'date-wide', 11.7, 5.2, 24.4, 11.2, 75.3],
      ['1971', 'date-wide', 11.7, 89.6, 22, 95.6, 73],
      ['CAB', 'box-broad', 'across', 32.8, 20.6, 67.9, 33.2],
      ['VICTORIA B.C.', 'wide', 'across', 21.5, 65.5, 81.1, 78],
    ],
    serial: ['61', 'block-slab', 41.3, 37.2, 59, 59.9],
    holes: [['slot', [12.3, 87], [8.2, 91.6], 6.2]],
    rules: [[15.5, 22.5, 77.5, 0.8], [84.7, 22, 76, 0.8]],
  },
  'municipal-city-west-vancouver-taxicab-1972': {
    lines: [
      ['1972', 'wide', 14.2, 5.3, 15.8, 10.3, 82.5],
      ['TAXICAB', 'box-wide', 'across', 24.8, 12.3, 88.7, 29.7],
      ['WEST VANCOUVER', 'condensed-bold', 'across', 20, 68.3, 94, 85.6],
    ],
    serial: ['16', 'block-slab', 48.1, 34.8, 65.3, 62.8],
    holes: [['slot', [11, 89], [9.7, 89.3], 6.3]],
    rules: [[15.3, 14.5, 81.5, 1]],
  },
  'municipal-vancouver-disc-1924': {
    lines: [
      ['LICENSE', 'condensed', 'across', 25.5, 29.1, 77.4, 40],
    ],
    serial: ['205', 'didone', 27.1, 46, 74.4, 69.8],
    holes: [['round', [6.4, 93], [47.6], 1.8]],
  },
  'municipal-vancouver-vehicle-1940': {
    lines: [
      ['VANCOUVER', 'roman-slab', 'across', 13.5, 8.6, 88, 22.6],
      ['VEHICLE', 'condensed', 'across', 25.1, 28.3, 53.4, 38],
      ['LICENSE', 'condensed', 'across', 57.7, 28, 85.5, 36.1],
      ['1940', 'date-bold', 7.7, 14.9, 35.3, 21.5, 67.7],
    ],
    serial: ['2442', 'didone', 31.9, 42.2, 83.3, 62.4],
    holes: [['round', [6.5, 92.6], [41.8], 1.1]],
  },
  'municipal-vancouver-vehicle-1944': {
    lines: [
      ['1945', 'serial-bold', 'up', 5.8, 13.9, 16.7, 87.6],
      ['VEHICLE LICENSE', 'narrow', 'across', 22.9, 12.6, 93.5, 27.9],
      ['VANCOUVER', 'medium', 'across', 23.3, 74.7, 96.2, 91],
    ],
    serial: ['2323', 'block-slab', 31, 35.2, 85.5, 68.3],
    holes: [['slot', [25.4, 76.4], [92.7], 11]],
  },
  'municipal-vancouver-motor-cycle-1951': {
    lines: [
      ['MOTOR CYCLE', 'extended', 'across', 6.9, 12.2, 79.2, 27.2],
      ['VANCOUVER', 'wide', 'across', 14, 73.2, 74.5, 87.6],
      ['1951', 'wide', 15.2, 90.6, 14.9, 95.8, 87.4],
    ],
    serial: ['00', 'block', 34.3, 34.4, 52.8, 65.9],
    holes: [['slot', [11.4, 88.7], [9, 91.6], 6]],
    rules: [[85.6, 14.7, 84.7, 0.9]],
  },
  'municipal-vancouver-u-drive-truck-1960': {
    lines: [
      ['1960', 'date-wide-bold', 12.3, 4.7, 18.1, 10.2, 82],
      ['U-DRIVE TRUCK', 'medium', 'across', 21.7, 12.1, 93.1, 31.6],
      ['VANCOUVER', 'medium', 'across', 23.9, 71.5, 85.6, 89.4],
    ],
    serial: ['84', 'block-slab', 48.1, 35.9, 66.5, 68.4],
    holes: [['slot', [10.8, 89.4], [11.4, 88.4], 7.6]],
    rules: [[14.6, 15, 84, 0.8]],
  },
  'municipal-vancouver-trailer-1953': {
    lines: [
      ['1953', 'wide', 14.4, 5.1, 15.8, 9.8, 86.8],
      ['TRAILER', 'box-wide', 'across', 23.3, 11.7, 90.7, 27.2],
      ['VANCOUVER', 'wide', 'across', 27.9, 72.7, 89.2, 88],
    ],
    serial: ['00', 'block', 48.3, 34.1, 66.5, 66],
    holes: [['slot', [11.2, 88.8], [9.3, 91.2], 5.8]],
    rules: [[14.4, 14.8, 84.5, 1]],
  },
  'bicycle-west-vancouver-license': {
    lines: [
      ['BICYCLE', 'light-wide', 'across', 12.3, 13.6, 47, 20.5],
      ['LICENSE', 'light-wide', 'across', 53.1, 13.7, 87.6, 20.5],
      ['WEST', 'light-wide', 'across', 36.7, 64.1, 61, 72.9],
      ['VANCOUVER', 'tall-light', 'across', 22.4, 74.5, 73.9, 83.3],
      ['B.C.', 'light-wide', 'across', 38.5, 85.1, 58.1, 93.8],
    ],
    serial: ['4330', 'light-wide', 28.7, 25.8, 71.8, 38.9],
    holes: [['round', [48.7], [50.8], 5.8]],
  },
  'bicycle-cranbrook-1953': {
    lines: [
      ['BICYCLE', 'wide', 'across', 13.2, 16.9, 79.7, 32.2],
      ['CRANBROOK', 'condensed-bold', 'across', 15.3, 71, 79.2, 84.9],
      ['1953', 'date-stick-wide', 13, 87.1, 12.2, 94.8, 84],
    ],
    serial: ['50', 'medium', 37.6, 40.8, 61, 62.2],
    holes: [['round', [15.6], [52.4], 4.4]],
  },
  'bicycle-oak-bay-hex-1949': {
    lines: [
      ['OAK BAY', 'medium', 'across', 17.8, 11.8, 81.9, 30.6],
      ['1950', 'serial-bold', 'across', 31, 36.1, 69.1, 56],
    ],
    serial: ['160', 'clarendon', 32.1, 61.2, 67.4, 84.9],
    holes: [['round', [19.2, 83.3], [52.6], 2.6]],
  },
};
