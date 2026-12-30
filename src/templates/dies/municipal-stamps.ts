/**
 * Stamping alphabets of the municipal and bicycle plates.
 *
 * The photographs show the same few drawings over and over, whatever the town:
 * a round-ended monoline gothic struck in several widths, its square-shouldered
 * twin, a wide boxed date numeral, plain and heavy serial figures, and a small
 * number of engraved or printed faces with thick and thin strokes. The monoline
 * ones are built here once and cut to the measured widths; the contrast faces
 * are outlines traced from the photographs (scripts/plate-review/trace-stamps.py).
 * Cap height is 100 units, ink box to ink box, baseline y = 100. Sharing a die
 * says the lettering looks alike, not that one maker's tools were identified.
 */
import type { DieEvidence, DieProfile } from './engine';
import { registerDieProfile } from './profiles';
import type { SkeletonGlyph } from './skeleton';
import traced from './municipal-stamp-outlines.json';

type Glyphs = Record<string, SkeletonGlyph>;
const f = (v: number) => Math.round(v * 100) / 100;
const DIGITS = [...'0123456789'], LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** Ink widths of the medium letters, medians over the photographed legends (cap height = 100). */
const LETTER_WIDTH: Record<string, number> = {
  A: 81, B: 66, C: 67, D: 66, E: 60, F: 58, G: 68, H: 66, J: 52, K: 70, L: 60, M: 80, N: 71, O: 67, P: 64, Q: 68, R: 66,
  S: 64, T: 64, U: 67, V: 77, W: 95, X: 72, Y: 77, Z: 64, '&': 72, $: 60,
};

export interface Cut {
  /** Width relative to the medium letters (or to a 62-unit figure). */
  width: number;
  stroke: number;
  /** `round`: bowls turn on the widest radius that fits; a number is the corner radius of a boxed bowl. */
  bowl: 'round' | number;
  /** `arch`: a flat-topped A with rounded shoulders. */
  a?: 'arch';
  /** Ink width of the 1 with its foot; `plain` drops the foot. */
  one?: number;
  plainOne?: boolean;
  /** The 1 is a bare stem, without flag or foot. */
  stickOne?: boolean;
  /** How far the 1's flag drops below the top of the stem. */
  flag?: number;
  three?: 'flat';
  /** Straight legs on 2, 6 and 9. */
  leg?: 'straight';
  /** `flat`: the slope starts from a flat top; `open`: the slope and the short stem do not meet; `slim`: the same, leaning in at the top. Otherwise a closed point. */
  four?: 'flat' | 'open' | 'slim';
  /** 3 and 5 end in a cut stroke at the baseline instead of turning up into a hook. */
  sabre?: boolean;
}

/** Path builder on one plane; `turn` draws the figure rotated half a turn (a 9 is a turned 6). */
function pen(width: number, turn = false) {
  const at = (x: number, y: number) => turn ? `${f(width - x)} ${f(100 - y)}` : `${f(x)} ${f(y)}`;
  return {
    M: (x: number, y: number) => `M${at(x, y)}`,
    L: (x: number, y: number) => `L${at(x, y)}`,
    A: (rx: number, ry: number, x: number, y: number, sweep: 0 | 1 = 1) => `A${f(rx)} ${f(ry)} 0 0 ${sweep} ${at(x, y)}`,
    C: (a: number, b: number, c: number, d: number, x: number, y: number) => `C${at(a, b)} ${at(c, d)} ${at(x, y)}`,
  };
}

function letter(char: string, cut: Cut): SkeletonGlyph {
  const s = cut.stroke, m = s / 2, w = LETTER_WIDTH[char] * cut.width, { M, L, A } = pen(w);
  const l = m, r = w - m, t = m, b = 100 - m, x = w / 2;
  const corner = (width: number, height: number) => Math.min(cut.bowl === 'round' ? Infinity : cut.bowl, width / 2, height / 2);
  const q = corner(r - l, b - t), mid = 49;
  const g = (...paths: string[]): SkeletonGlyph => ({ advance: f(w), paths, cap: 'round' });
  /** Stem-side bowl: along the top from `from`, round the right, back along the bottom. */
  const bowl = (top: number, bottom: number, right = r) => {
    const k = corner((right - l) * 2, bottom - top);
    return M(l, top) + L(right - k, top) + A(k, k, right, top + k) + L(right, bottom - k) + A(k, k, right - k, bottom) + L(l, bottom);
  };
  switch (char) {
    case 'A': {
      if (cut.a !== 'arch') { const y = 68, inset = (r - x) * (b - y) / (b - t); return g(M(l, b) + L(x, t) + L(r, b), M(l + inset, y) + L(r - inset, y)); }
      const lean = w * 0.05, k = Math.min(22, (r - l) / 2 - lean);
      return g(M(l, b) + L(l + lean, t + k) + A(k, k, l + lean + k, t) + L(r - lean - k, t) + A(k, k, r - lean, t + k) + L(r, b), M(l + lean / 2, 64) + L(r - lean / 2, 64));
    }
    case 'B': return g(M(l, t) + L(l, b), bowl(t, mid, r - w * 0.04), bowl(mid, b));
    case 'C': return g(M(r, t + Math.max(q * 0.72, 12)) + A(q, q, r - q, t, 0) + L(l + q, t) + A(q, q, l, t + q, 0) + L(l, b - q) + A(q, q, l + q, b, 0) + L(r - q, b) + A(q, q, r, b - Math.max(q * 0.72, 12), 0));
    case 'D': return g(M(l, t) + L(l, b), bowl(t, b));
    case 'E': return g(M(r, t) + L(l, t) + L(l, b) + L(r, b), M(l, mid) + L(r - w * 0.12, mid));
    case 'F': return g(M(r, t) + L(l, t) + L(l, b), M(l, mid + 1) + L(r - w * 0.12, mid + 1));
    case 'G': return g(M(r, t + Math.max(q * 0.72, 12)) + A(q, q, r - q, t, 0) + L(l + q, t) + A(q, q, l, t + q, 0) + L(l, b - q) + A(q, q, l + q, b, 0) + L(r - q, b) + A(q, q, r, b - q, 0) + L(r, 56) + L(x + 2, 56));
    case 'H': return g(M(l, t) + L(l, b), M(r, t) + L(r, b), M(l, mid) + L(r, mid));
    case 'J': { const k = Math.min(q, 26); return g(M(r, t) + L(r, b - k) + A(k, k, r - k, b) + L(l + k, b) + A(k, k, l, b - k)); }
    case 'K': return g(M(l, t) + L(l, b), M(r, t) + L(l, 62), M(l + (r - l) * 0.34, 46) + L(r, b));
    case 'L': return g(M(l, t) + L(l, b) + L(r, b));
    case 'M': return g(M(l, b) + L(l, t) + L(x, 72) + L(r, t) + L(r, b));
    case 'N': return g(M(l, b) + L(l, t) + L(r, b) + L(r, t));
    case 'O': case 'Q': {
      const loop = M(x, t) + L(r - q, t) + A(q, q, r, t + q) + L(r, b - q) + A(q, q, r - q, b) + L(l + q, b) + A(q, q, l, b - q) + L(l, t + q) + A(q, q, l + q, t) + 'Z';
      return char === 'O' ? g(loop) : g(loop, M(x + w * 0.05, 70) + L(r, b));
    }
    case 'P': return g(M(l, t) + L(l, b), bowl(t, 56));
    case 'R': return g(M(l, t) + L(l, b), bowl(t, 54), M(x, 54) + L(r, b));
    case 'S': {
      const k1 = corner(r - l, mid - t), k2 = corner(r - l, b - mid);
      // Heavy cuts open the hooks early, or the S closes up into an 8.
      const hook = (k: number) => Math.min(k * 1.08, Math.max(2, mid - t - s - 11));
      return g(M(r, t + hook(k1)) + A(k1, k1, r - k1, t, 0) + L(l + k1, t) + A(k1, k1, l, t + k1, 0) + L(l, mid - k1) + A(k1, k1, l + k1, mid, 0)
        + L(r - k2, mid) + A(k2, k2, r, mid + k2) + L(r, b - k2) + A(k2, k2, r - k2, b) + L(l + k2, b) + A(k2, k2, l, b - hook(k2)));
    }
    case 'T': return g(M(l, t) + L(r, t), M(x, t) + L(x, b));
    case 'U': return g(M(l, t) + L(l, b - q) + A(q, q, l + q, b, 0) + L(r - q, b) + A(q, q, r, b - q, 0) + L(r, t));
    case 'V': return g(M(l, t) + L(x, b) + L(r, t));
    case 'W': return g(M(l, t) + L(l + (r - l) * 0.24, b) + L(x, 34) + L(r - (r - l) * 0.24, b) + L(r, t));
    case 'X': return g(M(l, t) + L(r, b), M(r, t) + L(l, b));
    case 'Y': return g(M(l, t) + L(x, 54) + L(r, t), M(x, 54) + L(x, b));
    case 'Z': return g(M(l, t) + L(r, t) + L(l, b) + L(r, b));
    case '&': {
      const { C } = pen(w);
      return g(M(r, b) + L(l + w * 0.13, 30) + C(l + w * 0.02, t - 3, r - w * 0.16, t - 3, r - w * 0.2, 26) + C(r - w * 0.22, 42, l, 50, l, 73) + C(l, b + 3, r - w * 0.14, b + 3, r, 60));
    }
    default: { // $
      const base = letter('S', cut);
      return { ...base, paths: [...base.paths, `M${f(base.advance / 2)} 0 V100`] };
    }
  }
}

function figure(char: string, cut: Cut): SkeletonGlyph {
  const s = cut.stroke, m = s / 2, round = cut.bowl === 'round';
  const w = char === '1' ? (cut.stickOne ? s : cut.plainOne ? s + 15 : cut.one ?? 55) : (char === '4' ? 65 : 62) * cut.width;
  const l = m, r = w - m, t = m, b = 100 - m, x = w / 2;
  const rx = (width: number) => round ? width / 2 : Math.min(cut.bowl as number, width / 2);
  const ry = (width: number, height: number) => round ? Math.min(height / 2, rx(width) * 1.25) : Math.min(rx(width), height / 2);
  const g = (...paths: string[]): SkeletonGlyph => ({ advance: f(w), paths, cap: 'round' });
  const { M, L, A, C } = pen(w, char === '9');
  const loop = (left: number, top: number, right: number, bottom: number) => {
    const i = rx(right - left), j = ry(right - left, bottom - top);
    return M(right - i, top) + A(i, j, right, top + j) + L(right, bottom - j) + A(i, j, right - i, bottom) + L(left + i, bottom) + A(i, j, left, bottom - j) + L(left, top + j) + A(i, j, left + i, top) + 'Z';
  };
  /** Lower bowl of 3 and 5, from its top edge round to the hook at the lower left. */
  const lower = (top: number) => {
    const i = rx(r - l), j = ry(r - l, b - top);
    return L(r - i, top) + A(i, j, r, top + j) + L(r, b - j) + A(i, j, r - i, b) + L(l + i, b) + A(i, j, l, b - j * 0.8);
  };
  const SABRE = C(r, 83, x + w * 0.08, b - 1, l, b);
  switch (char) {
    case '0': return g(loop(l, t, r, b));
    case '1': {
      if (cut.stickOne) return g(M(m, t) + L(m, b));
      const stem = cut.plainOne ? r : l + (r - l) * 0.52;
      return g(M(Math.max(l, stem - 19), t + (cut.flag ?? 4)) + L(stem - 5, t + (cut.flag ?? 4) * 0.6) + L(stem, t) + L(stem, b), ...(cut.plainOne ? [] : [M(l, b) + L(r, b)]));
    }
    case '2': {
      const i = rx(r - l), j = ry(r - l, 52);
      if (cut.leg === 'straight') return g(M(l, t + j * 0.85) + A(i, j, l + i, t) + A(i, j, r, t + j) + C(r - w * 0.01, 40, r - w * 0.08, 46, r - w * 0.18, 56) + L(l, b) + L(r, b));
      if (!round) return g(M(l, t + Math.max(j * 0.8, 10)) + A(i, j, l + i, t) + L(r - i, t) + A(i, j, r, t + j) + L(r, 28) + C(r, 39, r - w * 0.05, 40, r - w * 0.14, 44) + L(l + w * 0.1, 63) + C(l + w * 0.02, 67, l, 71, l, 78) + L(l, b) + L(r, b));
      return g(M(l, t + Math.max(j * 0.8, 10)) + A(i, j, l + i, t) + L(r - i, t) + A(i, j, r, t + j) + C(r, 42, x + w * 0.12, 45, x - w * 0.06, 54) + C(l + w * 0.06, 62, l, 69, l, b) + L(r, b));
    }
    case '3': {
      if (cut.three === 'flat') return g(M(l + w * 0.05, t) + L(r - w * 0.04, t) + L(x - w * 0.04, 40) + C(r - w * 0.05, 38, r, 52, r, 65) + (cut.sabre ? SABRE : C(r, 86, r - w * 0.2, b, x - w * 0.05, b) + C(l + w * 0.12, b, l, b - 7, l, b - 14)));
      const waist = 48, i = rx(r - l) * (round ? 0.95 : 1), j = ry(r - l, waist - t), right = r - w * 0.03;
      return g(M(l + w * 0.02, t + j * 0.8) + A(i, j, l + w * 0.02 + i, t) + L(right - i, t) + A(i, j, right, t + j) + L(right, waist - j) + A(i, j, right - i, waist) + L(l + w * 0.3, waist), M(l + w * 0.3, waist) + lower(waist));
    }
    case '4': {
      const stem = r - w * 0.16, bar = 70;
      if (cut.four === 'open') return g(M(l + w * 0.18, t) + L(l, bar) + L(r, bar), M(stem, 30) + L(stem, b));
      if (cut.four === 'slim') return g(M(l + w * 0.56, t) + L(l, bar) + L(r, bar), M(stem, 48) + L(stem, b));
      if (cut.four === 'flat') return g(M(stem, b) + L(stem, t) + L(l + w * 0.24, t) + L(l, bar) + L(r, bar));
      return g(M(stem, b) + L(stem, t) + L(l, bar) + L(r, bar));
    }
    case '5': return g(round
      ? M(r - w * 0.03, t) + L(l + w * 0.06, t) + L(l + w * 0.02, 47) + C(l + w * 0.14, 38, l + w * 0.3, 36, x, 36) + C(r - w * 0.08, 38, r, 50, r, 65) + (cut.sabre ? SABRE : C(r, 84, r - w * 0.16, b, x - w * 0.04, b) + C(l + w * 0.12, b, l, b - 6, l, b - 14))
      : M(r - w * 0.02, t) + L(l + w * 0.05, t) + L(l, 44) + lower(44));
    case '6': case '9': {
      if (cut.leg === 'straight') return g(loop(l, 42, r, b), M(r - w * 0.27, t) + L(l + w * 0.06, 58));
      if (round) return g(loop(l, 47, r, b), M(r - w * 0.04, t + 4) + C(r - w * 0.3, t - 2, l, t + 6, l, 68));
      const k = rx(r - l), top = 51, j = Math.min(k, (b - top) / 2);
      return g(M(r - w * 0.02, t + k * 0.75) + A(k, k, r - k, t, 0) + L(l + k, t) + A(k, k, l, t + k, 0) + L(l, b - j) + A(k, j, l + k, b, 0) + L(r - k, b) + A(k, j, r, b - j, 0) + L(r, top + j) + A(k, j, r - k, top, 0) + L(l, top));
    }
    case '7': return g(M(l, t) + L(r, t) + C(r - w * 0.24, 38, x - w * 0.06, 66, l + w * 0.32, b));
    default: return g(loop(l + w * 0.03, t, r - w * 0.03, 47), loop(l, 47, r, b));
  }
}

/** Points, dash and word space of a monoline cut. */
function marks(stroke: number, dash = 46): Glyphs {
  const dot = f(stroke * 1.2);
  return {
    '.': { advance: dot, stroke: dot, cap: 'round', paths: [`M${f(dot / 2)} ${f(100 - dot / 2)} h0.01`] },
    ',': { advance: dot, stroke: f(stroke * 0.9), cap: 'round', paths: [`M${f(dot * 0.65)} ${f(100 - stroke * 0.6)} L${f(dot * 0.35)} 110`] },
    '-': { advance: dash, cap: 'round', paths: [`M${f(stroke / 2)} 51 H${f(dash - stroke / 2)}`] },
    ' ': { advance: 26, paths: [] },
  };
}

const lettersOf = (cut: Cut): Glyphs => Object.fromEntries([...LETTERS.filter((c) => c !== 'I').map((c) => [c, letter(c, cut)]),
  ['&', letter('&', cut)], ['$', letter('$', cut)], ['I', { advance: cut.stroke, cap: 'round', paths: [`M${f(cut.stroke / 2)} ${f(cut.stroke / 2)} V${f(100 - cut.stroke / 2)}`] }]]);
export const figuresOf = (cut: Cut): Glyphs => Object.fromEntries(DIGITS.map((c) => [c, figure(c, cut)]));

const photo = (path: string, title: string) => ({ title: `BCpl8s · ${title}`, url: `https://www.bcpl8s.ca/${path}` });
const CITY = photo('Municipal-City-Issues.htm', 'Municipal city issues'), VAN = photo('Municipal-Vancouver.html', 'City of Vancouver');
const BIKE = photo('Bicycle.html', 'Bicycle plates'), PROV = photo('Municipal-Provincial.html', 'Municipal (provincial issue)');

function die(key: string, label: string, stroke: number, overrides: Glyphs, evidence: Omit<DieEvidence, 'status'> & { status?: DieEvidence['status'] }): DieProfile {
  return { id: `municipal-stamp-${key}`, label: `Municipal stamp · ${label}`, params: { width: 64, stroke, curve: 'stadium', tracking: 16 }, overrides,
    allowConstructedFallback: false, allowResearchReplacement: false, evidence: { status: 'legend-approximation', ...evidence } };
}

/** One monoline cut: letters at one width, figures at another, sharing a stroke. */
function gothic(key: string, label: string, letters: Cut, figures: Cut, specimens: DieEvidence['specimens'], seen: string): DieProfile {
  return die(key, label, letters.stroke, { ...lettersOf(letters), ...figuresOf({ ...figures, stroke: letters.stroke }), ...marks(letters.stroke) },
    { specimens, notes: `Monoline construction with round ends; widths and weight are medians measured on the photographed plates. ${seen} Characters not on those plates follow the same construction.` });
}

const SERIAL: Cut = { width: 1.08, stroke: 11.5, bowl: 'round', one: 65, three: 'flat', flag: 14 };
const letters = (width: number, stroke: number, more: Partial<Cut> = {}): Cut => ({ width, stroke, bowl: 'round', ...more });

export const MUNICIPAL_STAMPS: DieProfile[] = [
  // ── Round gothic, six widths of one drawing ───────────────────────────────
  gothic('narrow', 'round gothic, narrow', letters(0.6, 12), { ...SERIAL, width: 0.8, one: 40 }, [CITY, BIKE], 'Agassiz, PT.ALBERNI, SECOND (Port Moody), PENTICTON B.C., Nelson 1944/47.'),
  gothic('condensed', 'round gothic, condensed', letters(0.75, 14), { ...SERIAL, width: 0.9, one: 45 }, [CITY, BIKE], 'PORT COQUITLAM, DIST.COQUITLAM, VALEMOUNT, BICYCLE LICENSE of Trail, Nelson and Oak Bay.'),
  gothic('condensed-bold', 'round gothic, condensed bold', letters(0.87, 18), { ...SERIAL, width: 0.95, one: 48 }, [CITY, VAN], 'EXPRESS & DRAY (1934, 1938), NEW WESTMINSTER, WEST VANCOUVER, POWELL RIVER.'),
  gothic('medium', 'round gothic, medium', letters(1, 16), { ...SERIAL, width: 1.05 }, [PROV, CITY, VAN], 'MUNICIPAL and B.C.-EXEMPT of the provincial plates, VEHICLE, MAPLE RIDGE, SAANICH, COMMERCIAL PERMIT, NELSON, KELOWNA.'),
  gothic('wide', 'round gothic, wide', letters(1.25, 17), { ...SERIAL, width: 1.25, one: 74 }, [VAN, CITY], 'VANCOUVER (1947–72), ALBERNI, DELTA, TAXI CAB, CONVEYANCE; the year pairs of the Nelson, Oak Bay and Victoria hexagons.'),
  gothic('extended', 'round gothic, extended', letters(1.5, 13.5), { ...SERIAL, width: 1.3 }, [CITY, BIKE], 'MISSION, TRAIL (1955–64), NELSON-B.C. and TRAIL-B.C.'),
  gothic('wide-heavy', 'round gothic, wide heavy', letters(1.25, 24), { ...SERIAL, width: 1.2 }, [VAN, BIKE], 'FUNERAL CAB and VANCOUVER (1982–83), OAK BAY (1948).'),
  gothic('light', 'light gothic hand stamps', letters(0.76, 9), { ...SERIAL, width: 0.98, one: 50 }, [BIKE], 'Port Coquitlam 1960, West Vancouver and Oak Bay shields; figures 1960 and 1904.'),
  gothic('light-wide', 'light gothic hand stamps, wide figures', letters(0.9, 9), { ...SERIAL, width: 1.25, one: 50 }, [BIKE], '30 (Port Coquitlam 1960) and 2397 (West Vancouver).'),
  // ── Flat-topped A ─────────────────────────────────────────────────────────
  gothic('arched', 'arched-A gothic, medium', letters(0.9, 15, { a: 'arch' }), SERIAL, [CITY], 'BURNABY, DIST.SUMAS, MATSQUI.'),
  gothic('arched-wide', 'arched-A gothic, wide', letters(1.2, 14, { a: 'arch' }), { width: 1.2, stroke: 14, bowl: 'round', one: 70 }, [CITY], 'The half-year line 1ST.HALF / 2ND.HALF shared by Delta, Maple Ridge, Matsqui, Mission, Richmond and Sumas; TAHSIS; BICYCLE of Kelowna and Trail 1962, which has no A to tell the two apart.'),
  // ── Square-shouldered gothic ──────────────────────────────────────────────
  gothic('box', 'square gothic', letters(1.1, 17, { bowl: 18 }), { width: 1.05, stroke: 17, bowl: 17, one: 55 }, [CITY, VAN], 'SECOND HALF (Langley, Surrey, Port Coquitlam), TOWNSHIP OF CHILLIWHACK, VEHICLE LICENSE (1950).'),
  gothic('box-wide', 'square gothic, wide', letters(1.42, 18, { bowl: 20 }), { width: 1.2, stroke: 18, bowl: 18, one: 60 }, [CITY], 'LANGLEY LICENSE, SURREY LICENSE, CITY OF (New Westminster).'),
  gothic('box-heavy', 'square gothic, wide heavy', letters(1.42, 23, { bowl: 21 }), { width: 1.2, stroke: 23, bowl: 18, one: 62 }, [CITY], 'SURREY, TRAIL-B.C., PRINCE GEORGE (1959).'),
  // ── Figures ───────────────────────────────────────────────────────────────
  gothic('date-wide', 'wide boxed date figures', letters(1.42, 14, { bowl: 22 }), { width: 1.54, stroke: 14, bowl: 24, one: 94 }, [CITY, BIKE], '1952, 1956, 1957, 1958, 1959 and 1962 across Alberni, Coquitlam, Delta, Matsqui, Mission, Richmond, Sumas and Trail: every figure but 0, 3 and 4.'),
  gothic('date-wide-bold', 'wide boxed date figures, bold', letters(1.42, 19, { bowl: 22 }), { width: 1.5, stroke: 19, bowl: 24, one: 90 }, [CITY, VAN], 'The engraved 1946 of New Westminster, 1935 of North Vancouver and 1659 of the 1931 Vancouver disc.'),
  gothic('date-box', 'boxed date figures', letters(1, 13.5, { bowl: 18 }), { width: 1.07, stroke: 13.5, bowl: 18, one: 54 }, [CITY, BIKE], '19/36, 19/41, 19/49 and 19/56 pairs, 1955 (Chilliwhack), 1958 (Victoria).'),
  gothic('date-box-plain', 'boxed date figures, plain 1', letters(1, 13.5, { bowl: 18 }), { width: 1.07, stroke: 13.5, bowl: 18, plainOne: true }, [BIKE], 'The turned years 1964 and 1970 of Kelowna and Trail.'),
  gothic('date-narrow', 'narrow date figures', letters(0.8, 15), { width: 0.9, stroke: 15, bowl: 'round', one: 42, plainOne: true, three: 'flat' }, [CITY, BIKE], '1947, 1948, 1949, 1953, 1966 and the 19/61, 19/66 pairs.'),
  gothic('serial', 'round serial figures', letters(1, 11.5), SERIAL, [CITY, BIKE], '109, 279, 154, 169, 100, 428, 221, 30, 561, 36, and the stacked or turned years.'),
  gothic('serial-bold', 'round serial figures, bold', letters(1, 16), { ...SERIAL, width: 1.25, one: 66 }, [BIKE, CITY], '1460 (Oak Bay), 4289 (Victoria), 30 (Tahsis), stacked years, and the year pair of Williams Lake.'),
  gothic('serial-open', 'large open figures', letters(1, 12), { width: 1.14, stroke: 12, bowl: 'round', one: 45, plainOne: true, three: 'flat' }, [CITY, BIKE], '33 (Agassiz), 525, 434, 375 and 29: flat-topped 3, open bowls.'),
  gothic('geometric', 'open figures with straight legs', letters(1, 9.5), { width: 1, stroke: 9.5, bowl: 'round', one: 45, plainOne: true, three: 'flat', leg: 'straight' }, [BIKE], '29 of Williams Lake: 2 and 9 stand on straight diagonals.'),
  gothic('block', 'heavy block figures', letters(0.92, 16.5, { bowl: 17 }), { width: 1, stroke: 16.5, bowl: 12, one: 40, plainOne: true, flag: 12, four: 'flat' }, [CITY, VAN, BIKE], '00, 000, 6 (Langley), 3 (Surrey), 218, 86, 228, D 489, 64, 8, 5, 1394, 858, 31, 27, 38 and K220; the 1 has no foot.'),
  gothic('block-slab', 'heavy figures, slab-footed 1', letters(0.95, 17.5), { width: 1, stroke: 18, bowl: 'round', one: 62, four: 'open', sabre: true }, [CITY, VAN, BIKE], '111, 146, 3133, 1745, 15, 19 and 41.'),
  gothic('block-flat3', 'heavy figures, flat-topped 3', letters(0.87, 17), { width: 0.95, stroke: 17, bowl: 'round', one: 52, three: 'flat', sabre: true }, [CITY, VAN], '333 (Port Moody), 232 (Saanich), 424 (Nelson 1951), 2522 (1958) and 9386 (Vancouver 1962).'),
  gothic('exempt', 'provincial exempt figures', letters(0.8, 12), { width: 0.88, stroke: 12, bowl: 14, one: 41 }, [PROV], 'The five-figure numbers of the B.C.-EXEMPT MUNICIPAL plates, 1963–73, and 9999 and 5300: the passenger drawing, but every figure about a tenth wider.'),
  gothic('exempt-1973', 'provincial figures from 1973, slab-topped 1', letters(0.8, 12), { width: 0.88, stroke: 12, bowl: 14, one: 41 }, [PROV], 'The exempt figures with the slab-topped 1 seen on the 1973 plate 14521 and the 1982 plate 019426.'),
  gothic('tall-light', 'tall light figures', letters(0.7, 8.5), { width: 0.71, stroke: 8.5, bowl: 'round', one: 42, four: 'slim' }, [VAN, BIKE], '7086 on the flat 2004 permit and 314 on the 1989 courier plate; BICYCLE LICENSE of the 1943–44 Nelson shields.'),
  gothic('broad', 'round gothic, twice as wide', letters(2.5, 19), { ...SERIAL, width: 1.5 }, [CITY], 'NEW of New Westminster 1955, half the height of the line below it and as wide.'),
  gothic('box-broad', 'square gothic, extra wide', letters(1.72, 21, { bowl: 20 }), { width: 1.2, stroke: 21, bowl: 18, one: 62 }, [CITY], 'MATSQUI (1935) and MISSION (1937).'),
  gothic('date-stick', 'light date figures, bare 1', letters(0.95, 10.5), { width: 0.97, stroke: 10.5, bowl: 'round', stickOne: true, three: 'flat' }, [CITY], '1961 of Matsqui.'),
  gothic('date-stick-wide', 'wide date figures, bare 1', letters(1.2, 15), { width: 1.35, stroke: 15, bowl: 'round', stickOne: true, three: 'flat' }, [BIKE], 'The stacked 1953 of Cranbrook.'),
  gothic('serial-narrow', 'narrow figures, open 4', letters(0.76, 10.5), { width: 0.77, stroke: 10.5, bowl: 'round', one: 40, four: 'slim', three: 'flat' }, [CITY], '34 of Matsqui 1961: flat-topped 3 and a 4 leaning in at the top.'),
];

// ── Contrast faces traced from photographs ──────────────────────────────────
const outlines = traced as unknown as Record<string, Glyphs>;
/** The same figure on a narrower body, for the numbers a condensed stamp set is not photographed with. */
const narrowed = (glyph: SkeletonGlyph, by: number): SkeletonGlyph => ({ ...glyph, advance: f(glyph.advance * by),
  paths: glyph.paths.map((d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${f(+x * by)} ${y}`)) });
const space: Glyphs = { ' ': { advance: 26, paths: [] } };
const TRACE = 'Outlines traced from the squared photographs with scripts/plate-review/trace-stamps.py; wear is smoothed, so edges are not the punch’s own.';
function tracedDie(key: string, label: string, glyphs: Glyphs, specimens: DieEvidence['specimens'], notes: string): DieProfile {
  return die(key, label, 14, { ...space, ...glyphs }, { specimens, notes: `${notes} ${TRACE}` });
}
/** VANCOUVER of the 1940 square plate: narrow capitals on thin bracketed serifs, redrawn over the photograph
 *  because its engraved strokes are too bright inside for the tracer. */
const SLAB: Glyphs = Object.fromEntries(([
  ['V', 70, 'M0 0H27V2.5Q22 4 22.5 9L38 72L49.5 9Q50 4 43 2.5V0H70V2.5Q62 4 61 9L50 90Q50 95 55 97.5V100H22V97.5Q28 95 27.5 90L9 9Q8 4 0 2.5Z'],
  ['A', 69, 'M15 0H48V2.5Q43 4 43.5 9L58 90Q60 95.5 69 97.5V100H41V97.5Q46 95 45 90L44 83Q43 80 40 80H27Q24 80 23.7 83L22.5 90Q23 95.5 31 97.5V100H0V97.5Q9 95.5 11 90L20 9Q20.5 4 15 2.5Z M33 24L26 71H42Z'],
  ['N', 69.5, 'M0 0H27V2.5Q22 4 24 9L47 63V9Q47 4 37 2.5V0H68V2.5Q60.5 4 60.5 9V90Q61 96 69.5 97.5V100H42V97.5Q46 96 44 90L20.5 38V90Q21 96 31 97.5V100H1V97.5Q9 96 8.5 90V9Q8 4 0 2.5Z'],
  ['C', 52, 'M48.5 0V25Q45 20 43 17Q40 13.5 34 13.5H24Q13 13.5 13 25V75Q13 88 24 88H36Q42 88 45 84L52 76V100Q48 98 44 99.5H22Q0.5 99.5 0.5 76V24Q0.5 1.5 22 1.5H44Q47 1.5 48.5 0Z'],
  ['O', 62, 'M22 0H40Q62 0 62 24V76Q62 100 40 100H22Q0 100 0 76V24Q0 0 22 0Z M24 12.5Q13 13 13 26V74Q13 87.5 24 87.5H38Q49 87.5 49 74V26Q49 12.5 38 12.5Z'],
  ['U', 58.5, 'M0 0H24V2.5Q19 4 19 9V72Q19 88 30.5 88Q42 88 42 72V9Q42 4 36 2.5V0H58.5V2.5Q53.5 4 53.5 9V76Q53.5 100 30.5 100Q7.5 100 7.5 76V9Q7.5 4 0 2.5Z'],
  ['E', 54, 'M0 0H51V20Q47 12.5 38 12H21V44H33Q40 44 44 39V61Q41 54 33 53H21V88H40Q48 88 54 80V100H2V97.5Q9 96 9 90V9Q8 4 0 2.5Z'],
  ['R', 60.5, 'M0 0H40Q58 0 58 20V40Q58 56 48 60L52 90Q53 96 60.5 97.5V100H38V97.5Q42 95 41 90L38 62H20V90Q21 96 30 97.5V100H2V97.5Q8 96 8 90V9Q8 4 0 2.5Z M20 12H37Q46 12 46 21V42Q46 51 37 51H20Z'],
] as const).map(([char, advance, path]) => [char, { advance, fill: true, paths: [path] }]));
const { didone, date } = outlines;
MUNICIPAL_STAMPS.push(
  tracedDie('clarendon', 'bracketed serif figures', outlines.clarendon, [CITY, BIKE], 'Raised figures of Burnaby 1500 (0, 1) and 201 (2), Trail 373 (3, 7), Nelson 475 (4, 5), Oak Bay 1618 (6, 8) and Port Alberni 39 (9).'),
  tracedDie('didone', 'engraved thick-and-thin figures', didone, [CITY, VAN, BIKE], 'New Westminster 448 (4), Vancouver 1655 (5) and 300 (0, 3), Nelson 206 (2), 161 (1, 6) and 96 (9), Esquimalt 686 (8), Nanaimo 77 (7).'),
  tracedDie('date-bold', 'bold engraved date figures', date, [BIKE, CITY], '1944 (1, 4, 9) and 1945 (5) of Nelson, Valemount 1969 and 74 (6, 7), New Westminster 448 (8). 0, 2 and 3 are the lighter engraved figures thickened to this weight.'),
  tracedDie('didone-narrow', 'condensed engraved figures', { ...Object.fromEntries(DIGITS.map((c) => [c, narrowed(didone[c], 0.78)])), ...outlines.narrow }, [BIKE, CITY], 'Oak Bay shield 4805 (0, 4, 5, 8) and Nanaimo 77 (7). The other figures are the wider engraved set drawn on this narrower body.'),
  tracedDie('fat-oval', 'fat oval figures', { ...date, ...outlines['fat-oval'] }, [CITY], 'Only the 0 of the Chilliwhack 00 specimen is photographed; the other figures are the bold engraved dates.'),
  tracedDie('spurred', 'spurred condensed capitals', outlines.spurred, [BIKE], 'NELSON, BICYCLE and B.C. of the 1945–47 Nelson plates; only those letters exist.'),
  tracedDie('roman', 'engraved roman capitals', outlines.roman, [BIKE], 'BICYCLE (Esquimalt, Nelson 1946) and NELSON (1944); only those letters exist.'),
  tracedDie('roman-fat', 'fat roman capitals', outlines.fat, [BIKE, CITY], 'LICENSE (Esquimalt, Nelson 1946) and FEE $1.00 (Nanaimo 1946); only those characters exist.'),
  tracedDie('nanaimo', 'Nanaimo 1946 heading', outlines.nanaimo, [CITY], 'The word NANAIMO; only its letters exist.'),
  tracedDie('print-gothic', 'printed bold gothic', outlines['print-gothic'], [VAN], 'Vancouver COMMERCIAL PERMIT (1993), VANCOUVER, B.C. and JUNK PEDDLER (1989), with their stacked years; only those characters exist. The printing typeface is not identified.'),
  tracedDie('print-grotesque', 'printed condensed grotesque', outlines['print-grotesque'], [BIKE], 'The word VANCOUVER of the 1989 bicycle-courier plate; only its letters exist. The typeface is not identified.'),
  tracedDie('print-roman', 'printed roman capitals', outlines['print-roman'], [VAN], 'COMMERCIAL PERMIT of the flat 2004 plate, a Times-like roman; only those letters exist.'),
  tracedDie('mission-roman', 'Mission 1950 roman capitals', outlines.mission, [CITY], 'The words MISSION, B. C.; only those characters exist.'),
  tracedDie('mission-roman-wide', 'Mission 1950 wide roman capitals', outlines['mission-wide'], [CITY], 'The words FIRST HALF; only those letters exist.'),
  tracedDie('mission-date', 'Mission 1950 date figures', outlines['mission-date'], [CITY], 'The year 1950; only its figures exist.'),
  die('roman-slab', 'narrow capitals on thin serifs', 12, SLAB, { specimens: [VAN], notes: 'The word VANCOUVER of the 1940 square plate, redrawn by hand over the squared photograph; only its letters exist.' }),
);
registerDieProfile(...MUNICIPAL_STAMPS);
