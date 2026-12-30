import type { DieProfile } from './engine';
import nativeOutlines from './decal-late-printing.json';
import glyphOutlines from './decal-glyph-printing.json';

/** Candidates for the separately observed 2008 and late two-digit printing. */
export const DECAL_LATE_PRINTING_PROFILES: DieProfile[] = [
  {
    id: 'bc-decal-print-bebasneue-400',
    label: 'Decal print · native Bebas Neue candidate',
    params: {width:60,stroke:0,curve:'oval',tracking:0},
    overrides:nativeOutlines['bebasneue-400'],
    allowConstructedFallback:false,allowResearchReplacement:false,
    evidence:{status:'legend-approximation',specimens:[{title:'2008 AUG passenger decal',url:'https://www.bcpl8s.ca/images/Decals/Passenger/2008.jpg'}],
      notes:'Native Bebas Neue Regular outlines, unchanged from the archived open-font comparison candidate. The 2008 AUG photograph supports a lighter print, more open counters, rounded U, and G without a projecting spur. Candidate proportions are substantially closer than the compressed heavy profile; A aperture and terminal details remain approximate. Only AUG has been compared; other letters are native unverified coverage. Historical font identity unconfirmed. Font source/hash and equal-height evidence are in docs/research/bc-late-two-digit-printing.'},
  },
  {
    id: 'bc-decal-print-oswald-400',
    label: 'Decal print · native Oswald Regular candidate',
    params: {width:60,stroke:0,curve:'oval',tracking:0},
    overrides:nativeOutlines['oswald-400'],
    allowConstructedFallback:false,allowResearchReplacement:false,
    evidence:{status:'legend-approximation',specimens:[{title:'2008 year 08',url:'https://www.bcpl8s.ca/images/Decals/Passenger/2008.jpg'}],
      notes:'Native Oswald at weight400, unchanged from the archived candidate. The clean source year ROI excludes adjacent COLUMBIA ink. The lighter stroke and open 0/8 counters improve the previous heavy compressed year. The source0 has a more continuously oval outer bowl; this native candidate remains an approximation. Only 0/8 were compared for this assignment. Historical font identity unconfirmed. See docs/research/bc-late-two-digit-printing.'},
  },
  {
    id:'bc-decal-print-late-oct-reconstruction',
    label:'2013 OCT decal · observed narrow construction',
    params:{width:37,stroke:0,curve:'oval',tracking:0},
    overrides:{
      O:{advance:40.5,fill:true,paths:['M18.75 0 C32 0 37.5 15 37.5 50 C37.5 85 32 100 18.75 100 C5.5 100 0 85 0 50 C0 15 5.5 0 18.75 0 Z M18.75 17 C14 17 13.5 29 13.5 50 C13.5 71 14 83 18.75 83 C23.5 83 24 71 24 50 C24 29 23.5 17 18.75 17 Z']},
      C:{advance:37,fill:true,paths:['M35.5 34 H22 V27 C22 19 21 15 18 15 C14.5 15 13.5 24 13.5 50 C13.5 76 14.5 85 18 85 C21 85 22 80 22 72 V58 H35.5 V74 C35.5 92 29 100 18 100 C5 100 0 86 0 50 C0 15 5 0 18 0 C30 0 35.5 10 35.5 29 Z']},
      T:{advance:37,fill:true,paths:['M0 0 H34.5 V22 H24 V100 H10.25 V22 H0 Z']},
    },
    allowConstructedFallback:false,allowResearchReplacement:false,
    evidence:{status:'legend-approximation',specimens:[{title:'2013 OCT passenger decal',url:'https://www.bcpl8s.ca/images/Decals/Passenger/2013.jpg'}],
      notes:'Independent O/C/T constructions from the clean 59-pixel-high source. Preserves observed narrow outer widths, O counter, C opening and T stem; no font x scaling. Only the exact 2013 OCT selection is supported. Other months must retain their prior profile. Fine curves remain uncertain at this source resolution; no historical font identity claimed. See docs/research/bc-late-two-digit-printing.'},
  },
  {
    id: 'bc-decal-print-decal-2009-reconstruction',
    label: '2009 decal · month and year reconstruction',
    params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 },
    overrides: {
      ...nativeOutlines['bebasneue-400'],
      J: { advance: 43.9, fill: true, paths: [
        'M24 0 H38.5 V76 C38.5 94 33 101.5 20.4 101.5 C7.5 101.5 2 93.5 2 78 V67 H14.75 V77.5 C14.75 83 16.3 85.5 19.4 85.5 C22.5 85.5 24 83 24 77.5 Z',
      ] },
      A: { advance: 57.286, fill: true, paths: [
        'M18 0 H39.286 L55.571 100 H39.857 L36.1 73.8 H20.1 L16.286 100 H1.714 Z M33.93 58.3 L28.143 17.429 H27.857 L22.17 58.3 Z',
      ] },
      G: { advance: 57.3, fill: true, paths: [
        'M38.5 33 V25 C38.5 18 35.5 14 29.2 14 C22.5 14 19.5 18.5 19.5 27 V72 C19.5 81 22.5 85.5 29 85.5 C35.5 85.5 38.5 80.5 38.5 74 V62 H30 V45.5 H53.25 V99.5 H43.7 L42.3 92.5 C39 98.5 33.5 101.5 26.8 101.5 C12 101.5 5.5 90 5.5 70 V30 C5.5 8 13 -2 29 -2 C45 -2 53 7 53 25 V33 Z',
      ] },
      S: { advance: 53.143, fill: true, paths: [
        'M3.143 76.286V66H18.0V77.429Q18.0 87.143 26.143 87.143Q30.143 87.143 32.2145 84.786Q34.286 82.429 34.286 77.143Q34.286 70.857 31.4285 66.0715Q28.571 61.286 20.857 54.571Q11.143 46.0 7.2860000000000005 39.0715Q3.429 32.143 3.429 23.429Q3.429 11.571 9.429 5.071Q15.429 -1.429 26.857 -1.429Q38.143 -1.429 43.9285 5.071Q49.714 11.571 49.714 23.714V32.5H34.857V22.714Q34.857 17.571 32.857 15.214Q30.857 12.857 27.0 12.857Q19.143 12.857 19.143 22.429Q19.143 27.857 22.0715 32.5715Q25.0 37.286 32.714 44.0Q42.571 52.571 46.2855 59.571Q50.0 66.571 50.0 76.0Q50.0 88.286 43.9285 94.8575Q37.857 101.429 26.286 101.429Q14.857 101.429 9.0 94.929Q3.143 88.429 3.143 76.286Z',
      ] },
      '9': { advance: 57.143, fill: true, paths: [
        'M37 63 C34 66.5 30.5 67.9 26 67.9 C11 67.9 5 57 5 38 V30 C5 8 12.5 -1.43 28.6 -1.43 C45 -1.43 52.2 9 52.2 30 V68 C52.2 92 45.5 101.4 28.5 101.4 C14.5 101.4 7 93.5 7 80 V77.5 H23 V78 C23 83 25.3 85.7 29.8 85.7 C35 85.7 37 82 37 75 Z M28.7 12.8 C23 12.8 20.25 16.5 20.25 24 V41 C20.25 48.5 23 52.6 28.7 52.6 C34.3 52.6 37 48.5 37 41 V24 C37 16.5 34.3 12.8 28.7 12.8 Z',
      ] },
    },
    allowConstructedFallback: false, allowResearchReplacement: false,
    evidence: { status: 'legend-approximation', specimens: [
      { title: '2009 JAN passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2009.jpg' },
      { title: '2009 JUL passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2009-56293749.jpg' },
      { title: '2009 AUG passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2009-57190513.jpg' },
    ],
      notes: 'All twelve 2009 months are photographed. Bebas Neue fits most of their letters. J (hooked), A (higher crossbar), G (foot), S and 9 differ and are drawn from the mean of every photograph that shows them. Historical font identity unconfirmed.' },
  },
  {
    id: 'bc-decal-print-decal-2008-reconstruction',
    label: '2008 decal · month reconstruction',
    params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 },
    overrides: {
      ...glyphOutlines['archivonarrow-700'],
      M: { advance: 114.1, fill: true, paths: [
        'M7.7 0 H39.2 L57.05 80 L74.9 0 H106.4 V100 H88.8 V8 L67.1 100 H47 L25.3 8 V100 H7.7 Z',
      ] },
      R: { advance: 82, fill: true, paths: [
        'M8.75 0 H48.75 C65.75 0 77.75 11.5 77.75 28 C77.75 38 72.75 46 60.25 49.3 C68.75 51.5 73.55 57.5 73.75 66 C74.05 77 74.55 87 79.25 100 H60.05 C57.35 92 56.95 83 56.25 73 C55.55 63.5 52.25 59 43.75 59 H27.15 V100 H8.75 Z M27.15 16.5 H42.75 C53.25 16.5 59.25 21 59.25 30 C59.25 38.5 53.25 42.5 42.75 42.5 H27.15 Z',
      ] },
      G: { advance: 93.003, fill: true, paths: [
        'M43.586 101.749 Q25.219 101.749 15.088 89.213 Q4.956 76.676 4.956 50 Q4.956 23.469 16.035 10.86 Q27.114 -1.749 47.376 -1.749 Q57.434 -1.749 66.181 2.479 Q74.927 6.706 80.248 14.869 Q85.569 23.032 85.569 34.985 H66.472 Q66.472 24.781 60.714 19.534 Q54.956 14.286 46.793 14.286 Q35.131 14.286 29.665 22.814 Q24.198 31.341 24.198 46.356 V53.644 Q24.198 68.95 29.738 77.332 Q35.277 85.714 46.939 85.714 Q59 85.714 66.472 81 V61.662 H50 V45.627 H85.569 V94 Q67 101.749 43.586 101.749 Z',
      ] },
    },
    allowConstructedFallback: false, allowResearchReplacement: false,
    evidence: { status: 'legend-approximation', specimens: [
      { title: '2008 MAR passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2008-42276570.jpg' },
      { title: '2008 APR passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2008-43250315.jpg' },
      { title: '2008 MAY passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2008-44062066.jpg' },
      { title: '2008 AUG passenger decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/2008-47144166.jpg' },
    ],
      notes: 'Archivo Narrow fits the other letters of the eleven photographed months. M, R and G differ. M is drawn from the MAR and MAY photographs: the same stems set further apart, straight diagonals and a flat foot. R is drawn from the MAR and APR photographs, which agree: its leg curves down out of the bowl. G has a straight stem that runs into the bowl, with no notch at the foot. Historical font identity unconfirmed. See docs/research/decal-photo-match-2026-12.' },
  },
  {
    id: 'bc-decal-print-decal-1971-columbia-reconstruction',
    label: '1971 decal · COLUMBIA with a narrow C',
    params: { width: 60, stroke: 0, curve: 'oval', tracking: 0 },
    overrides: {
      ...glyphOutlines['archivo-900-wdth100'],
      C: { advance: 85.1, fill: true, paths: [
        'M78.5 4.5 V31.5 Q69.5 23.5 60 23.5 C45.5 23.5 36.5 34 36.5 50 C36.5 66 45.5 76.5 60 76.5 Q69.5 76.5 78.5 68.5 V95.5 Q68 101.744 55.5 101.744 C25 101.744 6.5 80 6.5 50 C6.5 20 25 -1.744 55.5 -1.744 Q68 -1.744 78.5 4.5 Z',
      ] },
    },
    allowConstructedFallback: false, allowResearchReplacement: false,
    evidence: { status: 'legend-approximation', specimens: [
      { title: '1971 decal', url: 'https://www.bcpl8s.ca/images/Decals/Passenger/1971.jpg' },
    ],
      notes: 'The photographed C is about two thirds the width of the O, with short arms cut upright. The other letters keep the Archivo outlines. The source is about 190 pixels wide, so fine curves stay uncertain. Historical font identity unconfirmed. See docs/research/decal-photo-match-2026-12.' },
  },
];
