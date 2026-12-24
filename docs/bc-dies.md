# B.C. die library

British Columbia presets default to **Source die** lettering. The serial, province legend, slogan, date and tab numbers are drawn from die profiles for the plate's period and maker, instead of a stand-in font squeezed to fit.

## How a die works

A die profile is a set of monoline glyph skeletons (`src/templates/dies/skeleton.ts`) plus the parameters that distinguish one die from another:

- advance width and stroke weight
- bowl construction: stadium, oval or rounded box
- diagnostic shapes: open or closed 4, a flag or foot on the 1 (long or short flag), a flat or pointed A, a spur on the J, flat-topped or round 3, straight, curved or bent 7, bowl styles for single glyphs such as the 0 and P, and the tails of 6 and 9
- the separator: dash, square or round dot, or the long leading bar used 1933–39

`src/templates/dies/engine.ts` places glyphs at their own advances and scales a run **uniformly**. If a run cannot fit, the whole run is reduced and marked `data-fit="reduced"`; glyphs are never stretched individually. Legends that were stamped across the full plate width are spread with letter spacing, not by widening letters.

Serial characters of one press were cut on equal blocks, so a profile can give a `cell`: the centre-to-centre room each character takes. A narrow 1 sits in the middle of the same block as an 8, which is why runs such as 1929 41-311, 1949 121·464 or 2025 A17·5AA are as long as any other number. `separatorCell` does the same for the dash or dot. A crowded run (the six-figure long bases) first closes its blocks up, as far as the ordinary tracking, and is only then reduced. A recipe with its own `spacing` was fitted character by character and does not use blocks; one with `cell` overrides the die's. ACME and Hi-Signs blocks apply to the passenger bases only (`src/templates/bc/dies.ts`), since their ham, carrier and dealer plates are set closer. Cells were measured on the rectified photographs.

The serial remains an editable string. The drawing is vector paths, and the text is kept in `<title>`, `aria-label` and the SVG metadata.

## Evidence levels

Each profile records how it was derived (`evidence.status`):

| Status | Meaning | Profiles |
|---|---|---|
| `specimen-matched` | Width, stroke and digit shapes read from BCpl8s straight-on 0–9 digit comparisons (measured ratios ±0.02). | ACME 1978 and 1979, Hi-Signs 1982, the four Astrographic forms (male/female, neoprene-top, non-passenger, Classic), Waldale |
| `photo-averaged` | Filled outlines traced from the average of many labelled photo samples (see [scripts/trace-bc-dies](../scripts/trace-bc-dies/README.md)). | 1915–16 MacDonald and 1916–17 Tacey tin numerals; the 1924–39 slanted (1924–27, 1931–32), straight (1928–29, 1933–35) and slimline (1936–39) serial and legend dies; the 1930 Thompson serial and legend; each 1924–39 year's date stamp; the 1940–54 serial digits and A/B/F, BRITISH COLUMBIA legend, 1940–51 stacked year, 1952 52, 1951 strip and 1953/54 tab year |
| `legend-approximation` | Read from gallery plate photographs; BCpl8s has no digit comparison for these years. | 1913–14 porcelain, 1918–23 block, Oakalla 1955–77, other legend dies, and constructed fallbacks for characters the photos don't cover (most prefix letters, and the committed, synthesized 1930 8) |

Letters on every profile use the same construction as its digits. They were checked against plate photos only, so they are less certain than the digits.

## Waldale glyph fixes (September 2026)

The study in [studies/bc-font-comparison-2026](studies/bc-font-comparison-2026/README.md) compared the Waldale die with BCpl8s photographs of 098 SJF, 976 SKP and JA7 91L. Open `output/bc-font-comparison.html` in that folder for the side-by-side comparison. The study's scripts use a transcription of the die as it was before these changes. They record the evidence and are not tests of the current code.

The Waldale die now changes these glyphs:

- **0**: straight sides (`glyphCurve: { '0': 'stadium' }`). The other bowls stay oval. Switching the whole profile to stadium bowls would also have changed 6, 8, 9 and P, and that was not an improvement.
- **7**: `bent`. The bar turns down early, and the stem ends almost vertical. The older `curved` 7 leaves the bar too steeply.
- **P**: a rounded-rectangle bowl (`glyphCurve: { P: 'box' }`, `boxRadius: 16`), with a straight top, right side and bottom.
- **J**: a short spur to the left at the top of the stem (`j: 'spur'`).
- **A**: the legs meet in a short flat top, and the bar is lower, at 70 (`a: 'flat'`).
- **1**: a short, shallow flag (`one: 'short-flag'`) instead of the long diagonal one.

Every other glyph, advance and stroke weight is unchanged (`src/templates/dies/waldale.test.ts`). The 7's bend and the letter details are set by eye from the photos, not fitted.

The study also compared published Driver Gothic and License Plate specimens. Their upright, hooked 6 and 9 do not match the sweeping B.C. forms, so neither font replaces the die.

The narrower Waldale **"Mississippi"** die on Memorial Cross plates was checked against MC000R, MC1000 and MC127R. It has straight-sided bowls throughout (O, 0, C and R), so the whole profile is `stadium`. Its 1 has a flag and a base, and its 7 is close to a straight diagonal.

## Which die a plate uses

`src/templates/bc/dies.ts` maps the original 1940–1985 presets to their dies by year and base:

| Plates | Serial die | Separator |
|---|---|---|
| 1940–51 | early rounded | raised round dot |
| 1952–54 | early rounded | short, thick dash |
| 1955–69 | Oakalla block | square dot |
| 1970–77 | Oakalla (open 4 from 1973) | square dot |
| 1978 ACME subset | ACME 1978 | dash |
| 1979 AAA and AAL blocks | ACME 1979 | dash |
| 1982 ALL block and 1985 fourth block | Hi-Signs | dash |

Plates built with the plate kit name their dies in their recipes. Flag-base plates let you choose the die, because several dies were used within one serial generation.

## Which dies share a face

A die here is one maker's setting: its spacing, its separator, the plates it was used on. A face is the alphabet it strikes. Several dies turned out to strike the same alphabet, and some lines were set in another year's letters than the rest of their plate. `scripts/plate-review/families.py` tests this on photographs: each line is compared with every face, always leaving out the plate being judged, and two dies share a face only when their lines cannot be told apart. The result is `src/templates/dies/faces.json`.

| Face | Where it appears | Dies | Letters drawn from |
|---|---|---|---|
| Rounded serial, 1936–54 | 1936–54 serials | `bc-tacey-1936`, `bc-early-1940`, `bc-commercial-1952-serial` | each die’s own; 4, 6 of `bc-tacey-1936` from its own photographs |
| Oakalla serial, 1955–78 | 1955–77 serials. The 1955, 1970 and 1973 presses differ in spacing and in which 4 they used | `bc-oakalla-1955`, `bc-oakalla-1970`, `bc-oakalla-1973`, `municipal-stamp-exempt` | each die’s own; 6 of `bc-oakalla-1970` from its own photographs; 8 of `bc-oakalla-1973` from its own photographs |
| Small capitals, 1924–54 | 1924–54 wording, and the province line of the 1958 plates | `bc-legend-1924`, `bc-legend-1928`, `bc-legend-1936`, `bc-legend-1940`, `bc-commercial-1952-legend` | median of photographs |
| Small capitals, 1955–63 | 1955–63 wording | `bc-legend-1955`, `bc-class-1955`, `bc-industrial-earlyProvince` | median of photographs |
| Small capitals, 1930 and 1964–78 | 1964–78 wording and year figures; also the 1930 plates and the commercial-trailer lines of 1976 and 1979 | `bc-legend-1964`, `bc-class-1964`, `bc-legend-1930`, `bc-industrial-annualProvince`, `bc-industrial-annualSlogan`, `bc-class-1964-year` | median of photographs |
| Small capitals, 1978–85 | 1978–81 wording | `bc-legend-acme`, `bc-class-1979` | median of photographs |
| Round-shouldered capitals, 1973–77 | 1973–78 passenger wording, and BEAUTIFUL and BRITISH COLUMBIA on every 1976 base | `bc-legend-1973` | median of photographs |
| Small capitals, Hi-Signs | 1982–85 wording | `bc-legend-hisigns` | median of photographs |
| Municipal letter stamps, medium | Municipal and bicycle plates | `municipal-stamp-medium`, `municipal-stamp-arched` | median of photographs |
| Municipal letter stamps, condensed | Municipal and bicycle plates | `municipal-stamp-condensed`, `municipal-stamp-condensed-bold` | median of photographs |
| Municipal letter stamps, wide | Municipal and bicycle plates | `municipal-stamp-wide` | median of photographs |
| Municipal number stamps, light | Municipal and bicycle plates | `municipal-stamp-serial` | median of photographs |
| Municipal letter stamps, extended | Municipal and bicycle plates | `municipal-stamp-extended`, `municipal-stamp-box-wide` | median of photographs |
| Municipal number stamps, bold | Municipal and bicycle plates | `municipal-stamp-serial-bold` | median of photographs |
| Municipal letter stamps, square-shouldered | Municipal and bicycle plates | `municipal-stamp-box` | median of photographs |
| Municipal letter stamps, square-shouldered, heavy | Municipal and bicycle plates | `municipal-stamp-box-heavy` | median of photographs |
| Municipal letter stamps, wide, arched line | Municipal and bicycle plates | `municipal-stamp-arched-wide` | median of photographs |
| Municipal letter stamps, wide, heavy | Municipal and bicycle plates | `municipal-stamp-wide-heavy` | median of photographs |
| Municipal letter stamps, narrow | Municipal and bicycle plates | `municipal-stamp-narrow` | median of photographs |
| Municipal letter stamps, light, wide | Municipal and bicycle plates | `municipal-stamp-light-wide` | median of photographs |
| Municipal number stamps, block | Municipal and bicycle plates | `municipal-stamp-block` | median of photographs |
| Municipal number stamps, slab-footed | Municipal and bicycle plates | `municipal-stamp-block-slab` | median of photographs |
| Municipal number stamps, square date | Municipal and bicycle plates | `municipal-stamp-date-box` | median of photographs |
| Narrow class legend | Carrier and class wording | `bc-class-narrow` | median of photographs |
| Astrographic Classic serial, 1985 on | Flag plates with the Classic letters; slanted 6 | `bc-astro-4` | 6, 7, 9 from photographs, the rest each die’s own |
| ACME serial, 1979–81 | 1979–81 serials | `bc-acme-1979` | 2, 4, 8 from photographs, the rest each die’s own |
| Hi-Signs serial, 1982–85 | 1982–85 serials | `bc-hisigns-1982` | 2, 3, 5 from photographs, the rest each die’s own |
| Upright serial, 1928–35 | 1928–30 and 1933–35 serials | `bc-straight-1928` | 2, 4, 5, 6, 7, 8 from photographs, the rest each die’s own |
| Slanted serial, 1924–32 | 1924–27 and 1931–32 serials | `bc-tacey-1924` | 0, 1, 2, 6, 7, 8 from photographs, the rest each die’s own |
| Astrographic Classic serial with the curled 6, Expo 86 | The two EXPO 86 number plates | `events-expo86-presentation`, `events-expo86-concours` (`bc-astro-4` otherwise) | 6 from photographs, the rest each die’s own |

Close, but **not** the same, so kept apart:

- **1955 and 1964 wording.** The 1955 letters are narrower and heavier.
- **1973 wording and everything else.** Its A and M have round shoulders.
- **1978 ACME and 1982 Hi-Signs wording.** Alike in shape, but Hi-Signs is heavier.
- **Astrographic neoprene-top, Classic and Waldale serials.** The closest of the serial faces to one another. The 6 tells the two Astrographic sets apart: curled on the non-passenger dies (`bc-astro-3`), a straight slanted tail on the Classic ones (`bc-astro-4`). Both Expo 86 plates have the Classic letters with the curled 6.
- **City of Victoria 1913 porcelain.** Square-shouldered, with a hooked 6 and 2; not the 1914 provincial figures.
- **1924 Tacey and 1936–54 serials.** Both round and slanted; photographed lines match their own.
- **Municipal light and bold figures**, and the municipal letter stamps of different widths. Separate punches in one style.

A traced letter is drawn once, from the median of all its photographs, and used by every die of the face. Characters no photograph shows are still built by rule, at the face's own weight.

## Other lettering modes

The lettering control still offers editable font text and the four procedural construction categories (see [lettering.md](lettering.md)). Choosing **Source die** records `lettering.mode: "source-die"` and the profile ids in the SVG metadata.

## Limits

- These are reconstructions for illustration, not recovered tooling.
- Paint spread, wear and die damage are not modelled. The 3D view shows whether letters were pressed into steel or rubber (see [embed.md](embed.md#plates-in-3d)).
- Several documented variants are available as options:
  - the 1961 late date stamp
  - the 1964 long legend die
  - the Oakalla separator on the 1972 over-run and 1973 blocks
- The current `bc-early-1940` traced zero is already pear-shaped. The older claim that the 1940 and 1949 pear-shaped zeros were not drawn was stale; the October 2026 current-engine comparison confirms the shape. Individual-specimen differences remain unvalidated.
- The flag base's slogan is a typeface stand-in (serif, mixed case). Dies here cover capitals, digits and separators only.

## 1940–54 bases and renewal pieces, measured from photos (September 2026)

The 1940–51 stacked-year bases, the 1951 strip, the 1952 base and the 1953/54 tabs were overlaid on BCpl8s photographs (1940 99·830, 1949 71·064 and 121·464, 1950 230·229, 1951 217·639 and the loose long/short strips, 1952 42-289, 1953 148879 and loose tab, 1954 306142 and loose tab). Positions were then measured from the photos rather than estimated. The photographs are references only and are not bundled with the app; the overlays are in [research/bc-lettering](research/bc-lettering/README.md#overlay-comparisons-comparisons).

- **Separator**: 1940–51 bases carry an 11 mm raised **round dot**, not a dash (`dot: 'round'` on `bc-early-1940`). The 1952 base has a short, thick 14 × 12 mm dash.
- **Serial** (`bc-early-1940`): cap about 71 mm, W/H about 0.55, stroke about 0.145, gaps about 7.5 mm. On 1940–51 bases it spans about 13 mm to w − 29 mm on a 90 mm baseline; on the 1952 base it spans 15–258 mm on a 92.5 mm baseline.
- **Stacked year** (`bc-year-1940`): 32 mm digits 15 mm from the right edge, level with the top and baseline of the serial.
- **Legend** (`bc-legend-1940`): 20.5–21 mm bold caps with ordinary 3–6 mm gaps. Only the word gap widens on long bases.
- **Slots and rim**: 1940–51 slot centres are ±80 mm from the middle and 12.5 mm in from the edges, on both widths. The rim is a heavy raised band at the edge.
- **1951 strip** (`bc-strip-1951`): the strip top sits at about 94.5 mm and the bolts go through the lower slots. The legend has 21 mm caps about 9.5 mm in from each end, with a slightly smaller 51 set about 4 mm higher. The face is white, the ink a mid blue, and the stamped number uses small serif digits.
- **1953/54 tabs** (`bc-tab-1953`): 32.5 mm year digits paired across 14–70 mm. The holes, digits and leaf centre about 41.5 mm across, because only the right side has a rim. The corners are rounder, and the colours were sampled from the photographs.

### Traced glyphs

The 1940–54 shapes themselves are now traced from photographs rather than constructed. No published font
matches these dies, so `scripts/trace-bc-dies` averages every labelled character found in about 240 BCpl8s
photos and traces the averages into filled outlines (`src/templates/dies/traced-1940.ts`). The profiles
keep their constructed parameters as a fallback for characters the photos don't cover, such as most serial
prefix letters. The layout measurements above are unchanged.

### 1915–17: two makers, not one tin die

BCpl8s documents a change of maker partway through 1916. MacDonald Manufacturing of Toronto printed 1915 and 1916
up to No. 9,000. The over-run above 9,000, issued from late 1916, and all of 1917 came from J.R. Tacey & Sons of
Vancouver. Averaging photos by maker confirms two distinct numeral designs: MacDonald's very condensed figures
(W/H about 0.33) and Tacey's wider, heavier ones (about 0.48). They are now separate dies (`bc-tin-macdonald`,
`bc-tin-tacey`).

The over-run is its own format (`1916 · Tacey over-run`, Nos. 9,001–9,342), with a slightly longer plate and the
cruder arms. 1917 is split by coat-of-arms quality, following BCpl8s's three photographed types:

- **Type 1**: crude, blotted arms and a wire rim with crimped edging copied from MacDonald.
- **Type 2**: the fine line drawing.
- **Type 3**: a heavier rendering.

The change-over numbers (about 3,000, 10,000 and 12,000) are estimates, because photographs are missing between
3,000 and 6,500. The formats use 1–2,999, 3,000–9,999 and 10,000–13,000.

### 1924–39: three die families, a one-off 1930 set, and per-year date stamps

The same photo averaging was run over the 1924–39 passenger pages. The results, and BCpl8s's own notes, give:

- **Slanted "oval or scroll" dies** (`bc-tacey-1924`, legend `bc-legend-1924`): 1924–27, and again in 1931–32.
  1932 previously used the straight dies; the photos show the slanted ones.
- **Straight dies** (`bc-straight-1928`, legend `bc-legend-1928`): 1928–29 and 1933–35, with the long leading bar on
  four-figure numbers from 1933.
- **Slimline dies** (`bc-tacey-1936`, legend `bc-legend-1936`): 1936–39, with the date stacked at the right.
- **1930 Thompson dies** (`bc-thompson-1930`, legend `bc-legend-1930`): made by Thompson Heating & Ventilating and
  never used again. The average comes from seven plates. None of the original seven shows an 8, so the committed 8 is built from the traced
  3 and its mirror image. A new October 2026 photograph of 1930 48·244 now provides an observed 8;
  its source-led research replacement is kept separate in the research archive (`docs/research/bc-lettering/refinement-1930-eight/` in `~/Desktop/research`; see [bc-research-dies.md](bc-research-dies.md)).
- **Separators**: a raised dot on 1930 and 1936–39 plates; a dash on the other years.
- **Date stamps** (`bc-date-<year>`): the small date was struck with its own dies, which changed from year to year,
  so each year has its own traced date die rather than a scaled-down serial die.
- **Layout**: serial, legend and date positions are medians measured over the photographed plates
  (`scripts/trace-bc-dies/layout.py`).

The weakest averages have few samples, such as the 1936–39 7 (three photos) and 1924's date 4. The 0–9 die charts for each era, the
averaged glyphs with sample counts, and photo overlays are in [research/bc-lettering](research/bc-lettering/README.md); the method is in
[scripts/trace-bc-dies](../scripts/trace-bc-dies/README.md). The era survey
across every BCpl8s page is in [bc-font-eras.md](bc-font-eras.md).
