/**
 * Renewal decal artwork in photographed era layouts. Province, month/year,
 * control and day printing have separate constructions. Sizes are estimated;
 * control numbers are illustrative unless supplied. Code 128 encoding was confirmed on four source specimens.
 */
import { node as n, type SvgNode } from '../svg-scene';
import { buildDieText } from '../dies/engine';
import { dieProfile } from '../dies/profiles';
import { buildExpo86Logo } from './expo86-logo';
import { buildCode128 } from './decal-barcode';
import { buildDecalFlower } from './decal-flower';
import { buildDecalSun } from './decal-sun';
import { TRADE_DECALS, decalTypography, type TypographyRun } from './decal-typography';

export interface DecalArt {
  style: 'annual' | 'panel' | 'bordered' | 'solid';
  background: string;
  ink: string;
  serialInk: string;
  /** Pale centre of 1980s month / province-control / year panel decals. */
  panelCentre?: { background: string; ink: string; serialInk: string; controlBackground?: string };
  /** 1980: province spans the top, month/control/year across the lower line. */
  fullProvincePanel?: boolean;
  panelLayout?: 'vertical-sides' | 'province-bottom';
  expo86?: boolean;
  /** Three-letter month (1980 onward). */
  month?: string;
  /** Year as printed: two digits before 2014, full year from 2014. */
  year: string;
  serial?: string;
  /** Day-of-month sticker (1993 onward), drawn in its own well when the base has one. */
  day?: string;
  /** Observed month and day positions on an individual source plate. */
  placement?: {sticker: Box; day?: Box; well?: Box};
  /** Width-to-height ratio of the decal, estimated from photos. */
  aspect: number;
  /** Width of the sticker itself in millimetres, measured on photographed plates; a well may be larger. */
  widthMm?: number;
  system?: string;
  /** Individually reviewed catalogue variant for typography fitting. */
  typographyId?: string;
  controlRegular?: boolean;
  expiryYear?: number;
  issuedOn?: string;
  nominalColours?: string;
  colourEvidence?: string;
  requirementEnded?: string;
}

/** The decal's own rectangle, centred in a well: its real size, or less where the well is smaller. */
export function decalBox(art: DecalArt, well: Box, inset = 1.5): Box {
  const width = Math.max(0, Math.min(well.width - 2 * inset, (well.height - 2 * inset) * art.aspect, art.widthMm ?? Infinity));
  const height = width / art.aspect;
  return { x: well.x + (well.width - width) / 2, y: well.y + (well.height - height) / 2, width, height };
}
export interface Box { x: number; y: number; width: number; height: number }

function defaultPrinting(role: string): string {
  if (role === 'decal-month') return 'bc-decal-print-heavy-month';
  if (role === 'decal-year') return 'bc-decal-print-heavy-year';
  if (role === 'decal-serial') return 'bc-decal-print-control-bold';
  if (role === 'day-number') return 'bc-decal-print-normal';
  return 'bc-decal-print-normal';
}
function drawText(text: string, x: number, baseline: number, cap: number, maxWidth: number, ink: string, role: string, anchor: 'start' | 'middle' | 'end' = 'middle', profileId?: string, letterSpacing = 0, kerning?: Readonly<Record<string, number>>, proportion?: number): SvgNode {
  return buildDieText({ text, profile: dieProfile(profileId?.startsWith('bc-decal-print-') || profileId === 'bc-decal-1970' ? profileId : profileId === 'bc-decal-panel' ? (role === 'decal-month' ? 'bc-decal-print-heavy-month-wide' : 'bc-decal-print-heavy-year-wide') : profileId === 'bc-decal-annual' && role === 'decal-year' ? 'bc-decal-print-heavy-year' : profileId === 'bc-decal-wide' || profileId === 'bc-decal-annual' ? 'bc-decal-print-normal' : profileId === 'bc-decal-control' ? 'bc-decal-print-control' : profileId === 'bc-decal-control-bold' ? 'bc-decal-print-control-bold' : defaultPrinting(role)), x, baseline, capHeight: cap, maxWidth, anchor, ink, role, letterSpacing, kerning, proportion }).node;
}

/** A run whose first letter stands above small capitals, centred on the given point as one line. */
function drawSmallCaps(text: string, run: TypographyRun, x: number, baseline: number, cap: number, ink: string, role: string): SvgNode {
  const profile = dieProfile(`bc-decal-print-${run.profile}`), share = run.smallCaps!;
  const line = (part: string, at: number, height: number) => buildDieText({ text: part, profile, x: at, baseline, capHeight: height,
    anchor: 'start', ink, role: `${role}-part`, letterSpacing: run.tracking * cap / height, proportion: run.proportion });
  const gap = run.tracking * cap / 100 * (run.proportion ?? 1);
  const first = line(text[0], 0, cap).width + gap, left = x - (first + line(text.slice(1), 0, cap * share).width) / 2;
  return n('g', { 'data-role': role, 'data-die': profile.id, 'data-fit': 'natural', role: 'img', 'aria-label': text },
    line(text[0], left, cap).node, line(text.slice(1), left + first, cap * share).node);
}

export function buildDecal(art: DecalArt, b: Box): SvgNode {
  const { x, y, width: w, height: h } = b;
  const parts: SvgNode[] = [];
  const audit = decalTypography(art.typographyId, art.month);
  const occurrences: Record<string, number> = {};
  // Each role follows its explicit source line order. No browser word wrapping
  // or per-glyph horizontal scaling is used; alternate months retain native advances.
  const t = (...args: Parameters<typeof drawText>): SvgNode => {
    const role = args[6], index = occurrences[role] ?? 0;
    occurrences[role] = index + 1;
    const run: TypographyRun | undefined = audit?.runs[role]?.[index];
    if (!run) return drawText(...args);
    // A rotated run keeps its layout's own origin; its x and baseline are offsets along and across it.
    const at = run.local ? args[1]+h*run.x : x+w*run.x, base = run.local ? args[2]+h*run.baseline : y+h*run.baseline;
    if (run.smallCaps) return drawSmallCaps(args[0], run, at, base, h*run.cap, args[5], role);
    const profileId = run.profile === 'outline-1970' ? 'bc-decal-1970' : `bc-decal-print-${run.profile}`;
    const room = (run.local ? h : w)*run.width;
    let proportion = run.proportion;
    if (role === 'decal-month') {
      // Months of one printing share a height: a month too wide for its room is set narrower as a whole, never lower.
      // From 2000 to 2007 every photographed month fills one block, so a narrow month is set wider as well.
      const free = buildDieText({text: args[0], profile: dieProfile(profileId), x: 0, baseline: 0, capHeight: h*run.cap, ink: args[5], role,
        letterSpacing: run.tracking, kerning: run.kerning, proportion}).width;
      if (free > room || run.justify) proportion = (proportion ?? 1) * room / free;
    }
    return drawText(args[0], at, base, h*run.cap, room, args[5], role, run.anchor ?? args[7],
      profileId, run.tracking, run.kerning, proportion);
  };
  const layout = audit?.layout;
  const legendInk = layout?.legendInk ?? art.ink;

  const trade = art.system === 'year-left-trade' ? TRADE_DECALS[art.typographyId ?? ''] : undefined;
  if (trade) {
    const c = trade.colours, band = layout?.classBand, panel = layout?.controlPanel, field = layout?.field;
    const block = (from: number, to: number, fill: string, role: string) => n('rect', {x: x+w*from, y, width: w*(to-from), height: h, fill, 'data-role': role});
    if (field && !band) {
      // 1984: an orange field between two bare ends, which carry the province and the control number.
      parts.push(block(0, 1, c.paper, 'decal-sheet'), block(field.from, field.to, c.colour, 'decal-field'),
        n('g', {transform: `translate(${x+w*.045} ${y+h*.5}) rotate(-90)`}, t('BRITISH', 0, 0, h*.09, h*.6, c.provinceInk, 'decal-legend')),
        n('g', {transform: `translate(${x+w*.078} ${y+h*.5}) rotate(-90)`}, t('COLUMBIA', 0, 0, h*.09, h*.8, c.provinceInk, 'decal-legend')),
        ...(art.serial ? [n('g', {transform: `translate(${x+w*.943} ${y+h*.5}) rotate(90)`}, t(art.serial, 0, 0, h*.19, h*.7, c.control, 'decal-serial'))] : []));
    } else {
      parts.push(block(0, 1, c.colour, 'decal-sheet'));
      if (field) parts.push(block(field.from, field.to, c.paper, 'decal-centre'));
      if (band) parts.push(n('rect', {x, y: y+h*band.y, width: w, height: h*band.height, fill: c.band, 'data-role': 'decal-class-band'}));
      if (panel) parts.push(n('rect', {x: x+w*panel.x, y: y+h*panel.y, width: w*panel.width, height: h*panel.height, fill: c.paper,
        ...(layout?.controlLine ? {stroke: c.ink, strokeWidth: h*layout.controlLine.stroke} : {}), 'data-role': 'decal-control-panel'}));
      parts.push(t('BRITISH', x+w*.45, y+h*.5, h*.12, w*.3, c.provinceInk, 'decal-legend'),
        t('COLUMBIA', x+w*.45, y+h*.65, h*.12, w*.4, c.provinceInk, 'decal-legend'),
        ...(art.serial ? [t(art.serial, x+w*.45, y+h*.3, h*.15, w*.3, c.control, 'decal-serial')] : []));
    }
    parts.push(t(art.year, x+w*.15, y+h*.7, h*.6, w*.25, c.ink, 'decal-year'), t(art.month ?? '', x+w*.8, y+h*.7, h*.6, w*.34, c.ink, 'decal-month'));
    // One line of fixed wording: its measured length sets the width of the face.
    const line = trade.runs['decal-class'][0];
    const classLine = (proportion?: number) => buildDieText({text: trade.classLine, profile: dieProfile(`bc-decal-print-${line.profile}`), x: x+w*line.x,
      baseline: y+h*line.baseline, capHeight: h*line.cap, ink: c.classInk, role: 'decal-class', letterSpacing: line.tracking, proportion});
    parts.push(classLine(w*line.width/classLine().width).node);
  } else if (art.style === 'annual' && art.system === 'utility-annual') {
    // M/C TRAILER renewals have class-specific palettes and printing. These
    // four layouts are inspected on the utility chapter's 1974-base specimens;
    // the shared printed font and dogwood remain visual approximations.
    parts.push(n('rect', {x, y, width: w, height: h, fill: art.background}));
    const control = (top: number, height: number, full = false) => {
      const left = full ? 0 : .075, width = full ? 1 : .85;
      parts.push(n('rect', {x: x+w*left, y: y+h*top, width: w*width, height: h*height, fill: art.ink, 'data-role': 'decal-control-panel'}));
      if (art.serial) parts.push(t(art.serial, x+w*.5, y+h*(top+height*.77), h*height*.56, w*width*.91, art.serialInk, 'decal-serial', 'middle', 'bc-decal-control'));
    };
    const classLine = (cx: number, baseline: number, cap: number, width: number, hyphen: boolean) => {
      const left = x+w*(cx-width/2), capHeight = h*cap;
      const m = buildDieText({text: 'M', profile: dieProfile('bc-decal-print-normal'), x: left, baseline: y+h*baseline,
        capHeight, ink: art.ink, role: 'decal-class-fragment', anchor: 'start'});
      const slashX = left+m.width+capHeight*.12, cX = slashX+capHeight*.43;
      const c = buildDieText({text: 'C', profile: dieProfile('bc-decal-print-normal'), x: cX, baseline: y+h*baseline,
        capHeight, ink: art.ink, role: 'decal-class-fragment', anchor: 'start'});
      const hyphenX = cX+c.width+capHeight*.12, trailerX = hyphenX+capHeight*(hyphen ? .52 : .30);
      parts.push(n('g', {'data-role': 'decal-class', 'aria-label': hyphen ? 'M/C-TRAILER' : 'M/C TRAILER'}, m.node, c.node,
        // The slash is a simple independent printing approximation, not a
        // fabricated extension of the shared decal typeface's glyph set.
        n('path', {d: `M${slashX} ${y+h*baseline} l${capHeight*.28} ${-capHeight}`, stroke: art.ink, strokeWidth: capHeight*.10, 'data-role': 'decal-class-slash'}),
        ...(hyphen ? [n('path', {d: `M${hyphenX} ${y+h*baseline-capHeight*.43} h${capHeight*.35}`, stroke: art.ink, strokeWidth: capHeight*.10, 'data-role': 'decal-class-hyphen'})] : []),
        t('TRAILER', trailerX, y+h*baseline, capHeight,
          w*width-(trailerX-left), art.ink, 'decal-class-fragment', 'start')));
    };
    if (art.year === '75') {
      parts.push(t('BRITISH', x+w*.5, y+h*.16, h*.085, w*.72, art.ink, 'decal-legend'),
        t('COLUMBIA', x+w*.5, y+h*.28, h*.085, w*.86, art.ink, 'decal-legend'));
      control(.34, .19, true);
      classLine(.5, .66, .085, .91, false);
      parts.push(t('1975', x+w*.5, y+h*.94, h*.22, w*.88, art.ink, 'decal-year'));
    } else if (art.year === '76') {
      parts.push(t('BRITISH', x+w*.32, y+h*.21, h*.12, w*.51, art.ink, 'decal-legend'),
        t('COLUMBIA', x+w*.34, y+h*.39, h*.12, w*.56, art.ink, 'decal-legend'),
        buildDecalFlower(x+w*.80, y+h*.25, h*.37, art.ink),
        t('76', x+w*.12, y+h*.58, h*.12, w*.15, art.ink, 'decal-year'));
      classLine(.60, .58, .12, .70, true);
      control(.66, .27);
    } else if (art.year === '77') {
      parts.push(t('B', x+w*.10, y+h*.25, h*.12, w*.10, art.ink, 'decal-class'),
        t('C', x+w*.10, y+h*.43, h*.12, w*.10, art.ink, 'decal-class'),
        t('77', x+w*.44, y+h*.43, h*.34, w*.44, art.ink, 'decal-year'),
        buildDecalFlower(x+w*.81, y+h*.25, h*.34, art.ink));
      classLine(.5, .61, .115, .85, true);
      control(.67, .27);
    } else if (art.year === '78') {
      parts.push(t('78', x+w*.38, y+h*.64, h*.51, w*.45, art.ink, 'decal-year', 'middle', 'bc-decal-print-normal'),
        t('B', x+w*.68, y+h*.34, h*.22, w*.18, art.ink, 'decal-class'),
        t('C', x+w*.68, y+h*.63, h*.22, w*.18, art.ink, 'decal-class'));
      for (const [text, column] of [['MC', .08], ['TRLR', .94]] as const) {
        [...text].forEach((char, i) => parts.push(t(char, x+w*column, y+h*(.24+i*.13), h*.10, w*.065, art.ink, 'decal-class')));
      }
      control(.72, .28, true);
    }
  } else if (art.style === 'annual' && art.year === '78') {
    parts.push(n('rect', { x, y, width: w, height: h, fill: art.background }),
      t('78', x+w*.35, y+h*.71, h*.55, w*.43, art.ink, 'decal-year', 'middle', 'bc-decal-print-normal'),
      t('B', x+w*.635, y+h*.395, h*.22, w*.19, art.ink, 'decal-class', 'middle', 'bc-decal-province'),
      t('C', x+w*.635, y+h*.70, h*.22, w*.19, art.ink, 'decal-class', 'middle', 'bc-decal-province'));
    for (const [text, column] of [['PASS', .075], ['COMM', .845]] as const) {
      [...text].forEach((char, i) => parts.push(t(char, x+w*column, y+h*(.25+i*.13), h*.105, w*.08, art.ink, 'decal-class', 'middle', 'bc-decal-province')));
    }
    if (art.serial) parts.push(t(art.serial, x+w*.5, y+h*.91, h*.16, w*.77, art.serialInk, 'decal-serial', 'middle', 'bc-decal-control'));
  } else if (art.style === 'annual' && art.year === '70') {
    parts.push(n('rect', { x, y, width: w, height: h, fill: art.background }),
      t('70', x+w*.5, y+h*.57, h*.48, w*.66, art.ink, 'decal-year', 'middle', 'bc-decal-1970'),
      t('BRITISH', x+w*.5, y+h*.76, h*.12, w*.74, art.ink, 'decal-legend'),
      t('COLUMBIA', x+w*.5, y+h*.92, h*.12, w*.86, art.ink, 'decal-legend'));
  } else if (art.style === 'annual' && ['71', '74', '75', '76', '77'].includes(art.year)) {
    parts.push(n('rect', { x, y, width: w, height: h, fill: art.background }));
    const province = (cx: number, top: number, width: number, cap = .12) => [
      t('BRITISH', x+w*cx, y+h*(top+cap), h*cap, w*width, legendInk, 'decal-legend'),
      t('COLUMBIA', x+w*cx, y+h*(top+cap*2.5), h*cap, w*width, legendInk, 'decal-legend'),
    ];
    const control = (left: number, top: number, width: number, height: number) => {
      const panel = audit?.layout?.controlPanel ?? {x: left, y: top, width, height};
      return art.serial ? [
        n('rect', { x:x+w*panel.x, y:y+h*panel.y, width:w*panel.width, height:h*panel.height,
          fill: art.year==='74'?art.background:art.ink, stroke:art.year==='74'?art.ink:'none', strokeWidth:h*(layout?.controlLine?.stroke ?? .008), 'data-role':'decal-control-panel' }),
        t(art.serial, x+w*(panel.x+panel.width/2), y+h*(panel.y+panel.height*.78), h*panel.height*.50,
          w*panel.width*.88, art.serialInk, 'decal-serial', 'middle', 'bc-decal-control'),
      ] : [];
    };
    const mark = layout?.emblem;
    const flower = (cx: number, cy: number, diameter=.30) => buildDecalFlower(x+w*(mark?.x ?? cx), y+h*(mark?.y ?? cy), h*(mark?.size ?? diameter), art.ink);
    if (art.year === '71') {
      parts.push(...province(.30,.08,.52),
        t('71',x+w*.79,y+h*.84,h*.40,w*.38,art.ink,'decal-year','middle','bc-decal-wide'),
        ...control(.07,.51,.49,.31), buildDecalSun(x+w*(mark?.x ?? .79), y+h*(mark?.y ?? .22), h*(mark?.size ?? .40), art.ink));
    } else if (art.year === '74') {
      parts.push(...province(.39,.08,.57,.11),
        t('7',x+w*.85,y+h*.42,h*.34,w*.18,art.ink,'decal-year','middle','bc-decal-wide'),
        t('4',x+w*.85,y+h*.86,h*.34,w*.18,art.ink,'decal-year','middle','bc-decal-wide'),
        ...control(.09,.43,.62,.28),
        t('PASSENGER',x+w*.41,y+h*.9,h*.12,w*.65,legendInk,'decal-class'));
    } else if (art.year === '75') {
      parts.push(...province(.30,.09,.52),
        t('75',x+w*.77,y+h*.36,h*.30,w*.42,art.ink,'decal-year','middle','bc-decal-wide'),
        ...control(.075,.42,.85,.30),
        t('PASS. COMM.',x+w*.5,y+h*.9,h*.12,w*.86,legendInk,'decal-class'));
    } else if (art.year === '76') {
      parts.push(...province(.35,.07,.59), flower(.80,.26,.40),
        t('76',x+w*.125,y+h*.52,h*.12,w*.16,art.ink,'decal-year'),
        t('PASS. COMM.',x+w*.57,y+h*.52,h*.12,w*.73,legendInk,'decal-class'),
        ...control(.07,.61,.86,.31));
    } else {
      parts.push(t('B',x+w*.1,y+h*.21,h*.13,w*.12,legendInk,'decal-class'),
        t('C',x+w*.1,y+h*.39,h*.13,w*.12,legendInk,'decal-class'),
        t('77',x+w*.44,y+h*.4,h*.29,w*.46,art.ink,'decal-year','middle','bc-decal-wide'),
        flower(.82,.22),t('PASS. COMM.',x+w*.50,y+h*.55,h*.12,w*.83,legendInk,'decal-class'),
        ...control(.09,.62,.84,.29));
    }
  } else if (art.style === 'annual') {
    parts.push(n('rect', { x, y, width: w, height: h, fill: art.background }),
      t(art.year, x + w * 0.23, y + h * 0.86, h * 0.72, w * 0.38, art.ink, 'decal-year', 'middle', 'bc-decal-annual'),
      t('BRITISH', x + w * 0.71, y + h * 0.64, h * 0.14, w * 0.49, art.ink, 'decal-legend'),
      t('COLUMBIA', x + w * 0.71, y + h * 0.84, h * 0.14, w * 0.49, art.ink, 'decal-legend'),
      ...(art.serial ? [n('rect',{x:x+w*(layout?.controlPanel?.x ?? .40),y:y+h*(layout?.controlPanel?.y ?? .14),width:w*(layout?.controlPanel?.width ?? .54),height:h*(layout?.controlPanel?.height ?? .33),
        rx:h*(layout?.controlLine?.radius ?? 0),fill:'none',stroke:art.ink,strokeWidth:h*(layout?.controlLine?.stroke ?? .015),'data-role':'decal-control-panel'}),
        t(art.serial, x+w*.69, y+h*.34, h*.17, w*.44, art.serialInk, 'decal-serial','middle','bc-decal-control-bold')] : []));
  } else if (art.fullProvincePanel) {
    const controlPanel = audit?.layout?.controlPanel ?? {x: .44, y: .55, width: .3, height: .31};
    parts.push(n('rect', {x,y,width:w,height:h,fill:art.background}),
      t('BRITISH COLUMBIA',x+w*.5,y+h*.3,h*.22,w*.94,art.ink,'decal-legend','middle','bc-decal-print-regular'),
      t(art.month ?? '',x+w*.02,y+h*.88,h*.44,w*.4,art.ink,'decal-month','start','bc-decal-wide'),
      t(art.year,x+w*.98,y+h*.88,h*.44,w*.25,art.ink,'decal-year','end','bc-decal-wide'),
      ...(art.serial ? [n('rect',{x:x+w*controlPanel.x,y:y+h*controlPanel.y,width:w*controlPanel.width,height:h*controlPanel.height,fill:'none',stroke:art.serialInk,strokeWidth:h*(layout?.controlLine?.stroke ?? .007),'data-role':'decal-control-panel'}),t(art.serial,x+w*.59,y+h*.78,h*.17,w*.27,art.serialInk,'decal-serial','middle','bc-decal-control')] : []));
  } else if (art.panelLayout==='vertical-sides') {
    // The month, year and both ends are the same bare sheeting.
    const field = layout?.field ?? {from: .09, to: .9};
    parts.push(n('rect',{x,y,width:w,height:h,fill:art.ink,'data-role':'decal-sheet'}),
      n('rect',{x:x+w*field.from,y,width:w*(field.to-field.from),height:h,fill:art.background,'data-role':'decal-field'}),
      n('g',{transform:`translate(${x+w*.045} ${y+h*.5}) rotate(-90)`},t('BRITISH',0,0,h*.065,h*.78,art.background,'decal-legend')),
      n('g',{transform:`translate(${x+w*.078} ${y+h*.5}) rotate(-90)`},t('COLUMBIA',0,0,h*.065,h*.78,art.background,'decal-legend')),
      t(art.month??'',x+w*.36,y+h*.81,h*.7,w*.49,art.ink,'decal-month','middle','bc-decal-panel'),
      t(art.year,x+w*.76,y+h*.81,h*.7,w*.23,art.ink,'decal-year','middle','bc-decal-panel'),
      ...(art.serial?[n('g',{transform:`translate(${x+w*.943} ${y+h*.5}) rotate(90)`},t(art.serial,0,0,h*.13,h*.91,art.serialInk,'decal-serial','middle','bc-decal-control'))]:[]));
  } else if (art.panelLayout==='province-bottom') {
    parts.push(n('rect',{x,y,width:w,height:h,fill:art.background}),
      t(art.month??'',x+w*.23,y+h*.73,h*.6,w*.4,art.ink,'decal-month','middle','bc-decal-panel'),
      t(art.year,x+w*.83,y+h*.73,h*.6,w*.28,art.ink,'decal-year','middle','bc-decal-panel'),
      t('BRITISH COLUMBIA',x+w*.66,y+h*.9,h*.12,w*.56,art.ink,'decal-legend'),
      ...(art.serial?[t(art.serial,x+w*.57,y+h*.48,h*.17,w*.27,art.serialInk,'decal-serial','middle','bc-decal-control')]:[]));
  } else if (art.expo86) {
    parts.push(n('rect',{x,y,width:w,height:h,fill:art.background}),
      t('BRITISH COLUMBIA',x+w*.3,y+h*.22,h*.13,w*.53,art.ink,'decal-legend'),
      t(art.month ?? '',x+w*.3,y+h*.87,h*.61,w*.42,art.ink,'decal-month','middle','bc-decal-control'),
      buildExpo86Logo(layout?.emblem ? {x:x+w*layout.emblem.x-w*.145,y:y+h*(layout.emblem.y-layout.emblem.size/2),width:w*.29,height:h*layout.emblem.size} : {x:x+w*.59,y,width:w*.30,height:h*.97},'#1c4597'),
      ...(art.serial ? [n('g',{transform:`translate(${x+w*.95} ${y+h*.5}) rotate(90)`},
        t(art.serial,0,0,h*.12,h*.84,art.serialInk,'decal-serial','middle','bc-decal-control'))] : []));
  } else if (art.style === 'panel' && art.panelCentre) {
    const centre = art.panelCentre;
    const field = layout?.field ?? {from: .38, to: .73};
    const left = w * field.from, middle = w * (field.to - field.from);
    const panel = layout?.controlPanel ?? {x: .38, y: art.year === '82' ? .20 : .47, width: .38, height: art.year === '82' ? .32 : .31};
    const right = w - left - middle;
    const controlAbove = art.year === '82';
    parts.push(n('rect', { x, y, width: w, height: h, fill: art.background }),
      n('rect', { x: x+left, y, width: middle, height: h, fill: centre.background, 'data-role': 'decal-centre' }),
      ...(centre.controlBackground ? [n('rect', { x: x+w*panel.x, y: y+h*panel.y, width: w*panel.width, height: h*panel.height, fill: centre.controlBackground, 'data-role': 'decal-control-panel' })] : []),
      t(art.month ?? '', x+left/2, y+h*.82, h*.64, left-h*.13, art.ink, 'decal-month', 'middle', 'bc-decal-panel'),
      t(art.year, x+left+middle+right/2, y+h*.82, h*.64, right-h*.1, art.ink, 'decal-year', 'middle', 'bc-decal-panel'),
      t('BRITISH', x+left+middle/2, y+h*(controlAbove ? .72 : .26), h*.10, middle-h*.08, centre.ink, 'decal-legend', 'middle', 'bc-decal-province'),
      t('COLUMBIA', x+left+middle/2, y+h*(controlAbove ? .88 : .41), h*.10, middle-h*.08, centre.ink, 'decal-legend', 'middle', 'bc-decal-province'),
      ...(art.serial ? [t(art.serial, x+left+middle/2, y+h*(controlAbove ? .41 : .81), h*.14, middle-h*.1, centre.serialInk, 'decal-serial', 'middle', 'bc-decal-control')] : []));
  } else if (art.year.length === 4) {
    const cap=Number(art.year)>=2018?.47:.59;
    parts.push(n('rect', {x, y, width:w, height:h, rx:h*(audit?.layout?.cornerRadius ?? (Number(art.year)>=2018?.10:.035)), fill:art.background}),
      t(art.month ?? '', x+w*.04, y+h*.65, h*cap, w*.34, art.ink, 'decal-month', 'start'),
      t(art.year, x+w*.96, y+h*.65, h*cap, w*.46, art.ink, 'decal-year', 'end'),
      n('g', {transform:`translate(${x+w*(audit?.layout?.provinceColumns?.[0] ?? .445)} ${y+h*(audit?.layout?.provinceCentre ?? .36)}) rotate(-90)`},
        t('BRITISH', 0, 0, h*.065, h*.45, art.ink, 'decal-legend', 'middle', 'bc-decal-print-vertical-province')),
      n('g', {transform:`translate(${x+w*(audit?.layout?.provinceColumns?.[1] ?? .485)} ${y+h*(audit?.layout?.provinceCentre ?? .36)}) rotate(-90)`},
        t('COLUMBIA', 0, 0, h*.065, h*.45, art.ink, 'decal-legend', 'middle', 'bc-decal-print-vertical-province')),
      ...(art.serial ? [t(art.serial, x+w*.765, y+h*.89, h*.16, w*.43, art.serialInk, 'decal-serial')] : []));
    if (art.serial) {
      const barcode = audit?.layout?.barcode;
      parts.push(buildCode128(art.serial, barcode ? { x:x+w*barcode.x, y:y+h*barcode.y, width:w*barcode.width, height:h*barcode.height } : {x:x-w*.015,y:y+h*.75,width:w*.59,height:h*.16},art.ink));
    }
  } else if (art.year === '04') {
    parts.push(n('rect', {x,y,width:w,height:h,rx:h*(audit?.layout?.cornerRadius ?? 0),fill:art.background}),
      t(art.month ?? '', x+w*.025, y+h*.80, h*.73, w*.37, art.ink, 'decal-month', 'start'),
      t(art.year, x+w*.595, y+h*.59, h*.51, w*.26, art.ink, 'decal-year'),
      t('BRITISH', x+w*.43, y+h*.38, h*.085, w*.12, art.ink, 'decal-legend'),
      t('COLUMBIA', x+w*.43, y+h*.49, h*.085, w*.15, art.ink, 'decal-legend'),
      ...(art.serial ? [t(art.serial,x+w*.51,y+h*.95,h*.16,w*.5,art.serialInk,'decal-serial')] : []));
  } else if (art.style === 'solid' && Number(art.year) >= 5 && Number(art.year) <= 13) {
    const barcodeEra = Number(art.year) >= 9;
    parts.push(n('rect',{x,y,width:w,height:h,rx:h*(audit?.layout?.cornerRadius ?? .035),fill:art.background}),
      t(art.month ?? '',x+w*.025,y+h*(barcodeEra ? .70 : .80),h*(barcodeEra ? .64 : .73),w*.46,art.ink,'decal-month','start'),
      t(art.year,x+w*.975,y+h*.68,h*(barcodeEra ? .62 : .55),w*.26,art.ink,'decal-year','end'),
      t('BRITISH',x+w*.59,y+h*.35,h*.085,w*.16,art.ink,'decal-legend'),
      t('COLUMBIA',x+w*.59,y+h*.48,h*.085,w*.16,art.ink,'decal-legend'),
      ...(art.serial ? [t(art.serial,x+w*.765,y+h*.91,h*.16,w*.43,art.serialInk,'decal-serial')] : []));
    if (barcodeEra && art.serial) {
      const barcode = audit?.layout?.barcode;
      parts.push(buildCode128(art.serial, barcode ? {x:x+w*barcode.x,y:y+h*barcode.y,width:w*barcode.width,height:h*barcode.height}
        : {x:x-w*.015,y:y+h*.75,width:w*.59,height:h*.16},art.ink));
    }
  } else {
    const border = art.style === 'bordered' ? layout?.border ?? {x: .1, y: .1} : undefined;
    const frame = art.style === 'solid' ? layout?.frame : undefined;
    const edge = border ? h * border.y : 0;
    parts.push(n('rect', { x, y, width: w, height: h, rx: h*(layout?.cornerRadius ?? 0), fill: border ? art.ink : art.background, 'data-role': border ? 'decal-border' : 'decal-sheet' }));
    if (border) parts.push(n('rect', { x: x + h*border.x, y: y + h*border.y, width: w - 2*h*border.x, height: h*(1 - 2*border.y), fill: art.background, 'data-role': 'decal-sheet' }));
    if (frame) parts.push(n('rect', { x: x + h*frame.x, y: y + h*frame.y, width: w - 2*h*frame.x, height: h*(1 - 2*frame.y),
      rx: h*frame.radius, fill: 'none', stroke: art.ink, strokeWidth: h*frame.stroke, 'data-role': 'decal-frame' }));
    const inner = { x: x + edge, w: w - 2 * edge, top: y + edge, h: h - 2 * edge };
    parts.push(
      t(art.month ?? '', inner.x + inner.w * 0.02, inner.top + inner.h * 0.86, inner.h * 0.72, inner.w * 0.38, art.ink, 'decal-month', 'start', 'bc-decal-panel'),
      t(art.year, inner.x + inner.w * 0.98, inner.top + inner.h * 0.86, inner.h * 0.72, inner.w * 0.28, art.ink, 'decal-year', 'end', 'bc-decal-panel'),
      t('BRITISH', inner.x + inner.w * 0.53, inner.top + inner.h * 0.25, inner.h * 0.105, inner.w * 0.28, art.ink, 'decal-legend'),
      t('COLUMBIA', inner.x + inner.w * 0.53, inner.top + inner.h * 0.45, inner.h * 0.105, inner.w * 0.28, art.ink, 'decal-legend'),
      ...(art.serial ? [t(art.serial, inner.x + inner.w * 0.53, inner.top + inner.h * 0.78, inner.h * 0.16, inner.w * 0.28, art.serialInk, 'decal-serial', 'middle', art.controlRegular ? 'bc-decal-control' : 'bc-decal-control-bold')] : []));
  }
  return n('g', { 'data-role': 'renewal-decal', 'data-accuracy': 'photograph-reviewed reconstruction; font and colour approximate',
    ...(art.system ? {'data-printing-system':art.system}:{}),
    ...(audit ? {'data-typography-review': art.typographyId!, 'data-font-evidence': 'visual candidates; historical font identity unconfirmed'} : {}),
    ...(art.expiryYear ? { 'data-expiry-year': art.expiryYear } : {}),
    ...(art.issuedOn ? { 'data-issued-on': art.issuedOn } : {}),
    ...(art.colourEvidence ? { 'data-colour-evidence': art.colourEvidence } : {}),
    ...(art.nominalColours ? { 'data-nominal-colours': art.nominalColours } : {}),
    ...(art.requirementEnded ? { 'data-required-until': art.requirementEnded } : {}), 'data-placement': 'rear',
  }, ...parts);
}

/** White day-of-month sticker with a black number. */
export function buildDaySticker(day: string, b: Box, capRatio = 0.46): SvgNode {
  return n('g', { 'data-role': 'day-decal' },
    n('rect', { x: b.x, y: b.y, width: b.width, height: b.height, rx: 1.5, fill: '#eef3f5', stroke: '#c9cfd4', strokeWidth: 0.4 }),
    drawText(day, b.x + b.width / 2, b.y + b.height * (0.51 + capRatio / 2), b.height * capRatio, b.width * 0.7, '#111111', 'day-number'));
}
