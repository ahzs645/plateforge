/**
 * The supplied 1972 Motor Carrier 2-816 has its own small-plate lettering.
 * Roles stay independent; this is not an attribution to a named manufacturer.
 * Legend outlines are regularized face-paint reconstructions. The large serial
 * uses clean geometric masters, avoiding reflected highlights in the photo.
 * Unobserved characters use visibly disclosed constructed skeleton fallbacks.
 */
import type {DieProfile} from './engine';
import type {SkeletonGlyph} from './skeleton';
import outlines from './bc-carrier-1972-outlines.json';

const source = {title:'User-supplied 1972 B.C. Motor Carrier 2-816 · source and occurrence ledger',
  url:'https://github.com/ahzs645/plateforge/blob/main/docs/research/bc-trailer-carrier-2026-11-28/carrier-source-ledger.json'};
const related = {title:'BCpl8s · Motor Carrier photograph gallery',url:'https://www.bcpl8s.ca/MotorCarrier.htm'};
const legendNotes = 'Role-specific pale face-paint outlines from the supplied 1972 2-816 photograph, with small chips removed, contour simplification and mild corner rounding. Each repeated occurrence remains in the comparison ledger. These approximate the photographed lettering, not recovered die punches. Provisional perspective normalization is not dimensional measurement. Adjacent-year reuse is visually supported at layout level only; no maker is assigned. Unobserved glyphs remain constructed. See docs/research/bc-trailer-carrier-2026-11-28/carrier-README.md.';

const province: DieProfile = {
  id:'bc-carrier-province-1972',label:'Motor Carrier · wide province letters (1972 specimen)',
  params:{width:73,stroke:14,curve:'box',boxRadius:12,tracking:20,narrow:.23,wide:1.34,a:'pointed'},
  overrides:outlines.province,allowResearchReplacement:false,
  evidence:{status:'legend-approximation',specimens:[source,related],notes:legendNotes},
};
const classLetters: DieProfile = {
  id:'bc-carrier-class-1972',label:'Motor Carrier · narrow CARRIER / year letters (1972 specimen)',
  params:{width:46,stroke:10,curve:'oval',tracking:10,narrow:.4,wide:1.4,one:'flag',three:'round',four:'closed',seven:'curved',nine:'curved'},
  overrides:{...outlines.motor,...outlines.class},allowResearchReplacement:false,
  evidence:{status:'legend-approximation',specimens:[source,related],notes:legendNotes+' The CARRIER R has a narrower advance than the MOTOR R; its own photographed form is retained.'},
};
const motor: DieProfile = {
  ...classLetters,id:'bc-carrier-motor-1972',label:'Motor Carrier · MOTOR word letters (1972 specimen)',
  params:{...classLetters.params,tracking:7},overrides:{...outlines.class,...outlines.motor},
  evidence:{status:'legend-approximation',specimens:[source,related],notes:legendNotes+' MOTOR is positioned separately so its wider R is not forced onto the three narrower CARRIER R occurrences.'},
};
const commission: DieProfile = {
  id:'bc-carrier-commission-1972',label:'Motor Carrier · Public Utilities Commission letters (1972 specimen)',
  params:{width:52,stroke:18,curve:'stadium',tracking:11.2,narrow:.4,wide:1.34},
  overrides:outlines.commission,allowResearchReplacement:false,
  evidence:{status:'legend-approximation',specimens:[source,related],notes:legendNotes+' The LI and CO paint bridges are explicitly separated at visible inter-letter valleys in the analysis script.'},
};

/** Clean reconstruction of only the four observed large digits and dash. */
const serialGlyphs: Readonly<Record<string,SkeletonGlyph>> = {
  '1':{advance:60,fill:true,paths:[
    'M4 0 H36 Q38 0 38 3 V85 Q38 88 41 88 H57 Q60 88 60 91 V97 Q60 100 57 100 H3 Q0 100 0 97 V91 Q0 88 3 88 H20 Q24 88 24 84 V17 Q24 13 20 13 H4 Q2 13 2 10 V3 Q2 0 4 0 Z',
  ]},
  '2':{advance:60,fill:true,paths:[
    'M0 22 C0 7 10 0 29 0 H34 C53 0 60 10 60 26 C60 42 50 50 33 61 L23 68 C15 74 14 80 14 87 H57 Q60 87 60 90 V97 Q60 100 57 100 H3 Q0 100 0 97 V84 C0 69 6 62 20 53 L39 39 C46 34 47 30 47 24 C47 17 43 14 32 14 H27 C19 14 14 17 14 22 Q14 26 11 26 H3 Q0 26 0 22 Z',
  ]},
  '6':{advance:60,fill:true,paths:[
    'M19 0 H40 C54 0 60 6 60 21 V25 Q60 28 57 28 H49 Q46 28 46 24 C46 18 43 14 36 14 H25 C17 14 14 19 14 26 V44 C20 39 26 38 34 38 H39 C53 38 60 46 60 62 V80 C60 95 54 100 39 100 H20 C5 100 0 94 0 79 V24 C0 8 5 0 19 0 Z M23 54 H36 Q46 54 46 65 V79 Q46 87 37 87 H24 Q14 87 14 78 V65 Q14 54 23 54 Z',
  ]},
  '8':{advance:59,fill:true,paths:[
    'M17 0 H42 C54 0 59 6 59 20 V36 C59 43 56 47 53 50 C57 54 59 59 59 67 V82 C59 95 53 100 41 100 H17 C5 100 0 94 0 82 V66 C0 58 3 53 6 50 C2 46 0 41 0 34 V20 C0 7 5 0 17 0 Z M21 14 H38 Q44 14 44 22 V34 Q44 41 38 41 H21 Q14 41 14 34 V22 Q14 14 21 14 Z M22 55 H37 Q45 55 45 64 V79 Q45 87 37 87 H22 Q14 87 14 79 V64 Q14 55 22 55 Z',
  ]},
  '-':{advance:40,fill:true,paths:['M3 40 H36 Q39 40 39 43 V52 Q39 55 36 55 H3 Q0 55 0 52 V43 Q0 40 3 40 Z']},
};
const serial: DieProfile = {
  id:'bc-carrier-serial-1972',label:'Motor Carrier · small serial (1972 2-816 reconstruction)',
  params:{width:60,stroke:14,curve:'box',boxRadius:12,tracking:15,narrow:1,wide:1,
    one:'flag-base',two:'curved',three:'round',four:'open',six:'curved',seven:'curved',nine:'curved',dash:{width:40,y:47.5,weight:15}},
  overrides:serialGlyphs,allowResearchReplacement:false,
  evidence:{status:'specimen-matched',specimens:[source,related],
    notes:'Only large 1, 2, 6, 8 and the dash are independently reconstructed from the supplied 2-816. Their dimensions are normalized to cap height, without a physical-size or manufacturer attribution. Clean filled outlines preserve the flat flag/base 1, open curved 2, rounded box counters and short high dash while omitting glare, chips and embossing shoulders. Large 0, 3, 4, 5, 7 and 9 are constructed fallbacks; year digits are a different role and do not validate those large serial glyphs. Reuse for nearby 1970–74 examples remains approximate. The full 1974 overrun has a much larger serial and is represented separately.'},
};

const overrun: DieProfile = {
  id:'bc-carrier-overrun-1974',label:'Motor Carrier · 1974 overrun large serial (approximation)',
  params:{width:58,stroke:9,curve:'box',boxRadius:12,tracking:16,narrow:.8,wide:1,
    one:'flag-base',two:'curved',three:'round',four:'open',six:'curved',seven:'straight',nine:'straight',dash:{width:27,y:50,weight:10}},
  allowResearchReplacement:false,
  evidence:{status:'legend-approximation',specimens:[{title:'BCpl8s · 1974 overrun 19-435 (Dave Hollins Collection)',url:'https://www.bcpl8s.ca/images/MotorCarrier/1974-19435(mid).jpg'}],
    notes:'Geometric approximation of the large, lighter serial on the full-size 1974 overrun layout. The photographed 19-435 establishes arrangement and relative scale; all glyphs remain constructed, without a recovered alphabet, exact contour, measured physical size or manufacturer attribution. This does not reuse the small heavy 1972 serial as if it were the same tooling.'},
};

export const BC_CARRIER_1970S_PROFILES: readonly DieProfile[] = [province,motor,classLetters,commission,serial,overrun];
