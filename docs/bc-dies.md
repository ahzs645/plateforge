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
| `specimen-matched` | Width, stroke and digit shapes read from BCpl8s straight-on 0–9 digit comparisons (measured ratios ±0.02). | ACME 1978 and 1979, Hi-Signs 1982 |
| `photo-averaged` | Filled outlines traced from the average of many labelled photo samples (see [scripts/trace-bc-dies](../scripts/trace-bc-dies/README.md)). | 1915–16 MacDonald and 1916–17 Tacey tin numerals; the 1924–39 slanted (1924–27, 1931–32), straight (1928–29, 1933–35) and slimline (1936–39) serial and legend dies; the 1930 Thompson serial and legend; each 1924–39 year's date stamp; the 1940–54 serial digits and A/B/F, BRITISH COLUMBIA legend, 1940–51 stacked year, 1952 52 and 1951 strip; the 1953/54 passenger and 1953 commercial tab years (centrelines drawn over the averages); the four Astrographic forms (male/female, neoprene-top, non-passenger, Classic) and Waldale |
| `legend-approximation` | Read from gallery plate photographs; BCpl8s has no digit comparison for these years. | 1913–14 porcelain, 1918–23 block, Oakalla 1955–77, other legend dies, and constructed fallbacks for characters the photos don't cover (most prefix letters) |

Letters on every profile use the same construction as its digits. They were checked against plate photos only, so they are less certain than the digits.

## The flag-era serials

Plates from 1985 on are struck from four alphabets. `scripts/plate-review/trace-serials.py` drew each one from the median of every usable BCpl8s photograph, about 400 plates in all:

| Alphabet | Dies | Plates |
|---|---|---|
| Classic | `bc-astro-4`; also the male/female and neoprene-top dies, `bc-astro-1` and `bc-astro-2` | Most Astrographic flag plates, full size and small |
| Non-passenger | `bc-astro-3` | N/P-block passenger plates, personalized plates from 1979, most ham plates, early industrial X, farm tractor F, transporter, special agreement, consular 178, Expo 86, and samples 0000-MB and B00-000 |
| Waldale | `bc-waldale` | Waldale's full-size plates |
| Waldale, small | `bc-waldale` with `waldaleSmall()` | Waldale's motorcycle, utility-trailer, off-road and collector-motorcycle plates |

A plate was put with an alphabet by measuring its letters against all four. Letters of one alphabet lie within about 1.5–2.5% of the letter height of each other, and 4–12% from the others.

- **N**: about half as wide as it is high, with rounded notches that stop near the middle. The rule-built N was narrower, with notches running almost the full height.
- **A and M of the first plates** (`bc-astro-1`, `bc-astro-2`): heavier than on the Classic plates. These two dies share every other letter with Classic.
- **Letters seen on one photograph only**: K of the non-passenger set, U of Waldale, J of the small set, Q of Classic, and the early M.
- **Letters not seen**: Q and Z of both Waldale sets and Z of the non-passenger set are built by rule at the set's weight. O is the set's own 0. I of every set but the non-passenger one is a plain bar with short feet.

The September 2026 study in [studies/bc-font-comparison-2026](studies/bc-font-comparison-2026/README.md) compared an earlier, rule-built Waldale die. That construction now stands behind the unseen letters only.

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
| Oakalla serial, 1955–78 | 1955–77 serials and the 1963–81 MUNICIPAL plate. The 1955, 1970 and 1973 presses differ in spacing | `bc-oakalla-1955`, `bc-oakalla-1970`, `bc-oakalla-1973` | 0–9 and most letters from photographs; 6 of `bc-oakalla-1970` and 1 of `bc-oakalla-1973` from their own photographs; D and the unseen letters built by rule |
| Oakalla serial, small plates, 1963–82 | Exempt, 1979–82 municipal, 1973–74 motorcycle, 1973 motorcycle dealer and 1975 motor carrier serials. Thinner and wider, with a closed 4 | `municipal-stamp-exempt`, `municipal-stamp-exempt-1973`; other dies on those plates | 0–9 and N from photographs; 1 of `municipal-stamp-exempt` from its own photograph |
| Small capitals, 1924–54 | 1924–54 wording, and the province line of the 1958 plates | `bc-legend-1924`, `bc-legend-1928`, `bc-legend-1936`, `bc-legend-1940`, `bc-commercial-1952-legend` | median of photographs |
| Small capitals, 1955–63 | 1955–63 wording | `bc-legend-1955`, `bc-class-1955`, `bc-industrial-earlyProvince`, `bc-year-1961` | median of photographs; 1 of `bc-year-1961` from its own |
| Small capitals, 1930 and 1964–78 | 1964–78 wording and year figures; also the 1930 plates and the commercial-trailer lines of 1976 and 1979 | `bc-legend-1964`, `bc-class-1964`, `bc-legend-1930`, `bc-industrial-annualProvince`, `bc-industrial-annualSlogan`, `bc-class-1964-year`, `bc-year-1964`, `bc-year-1972` | median of photographs; 4, 5, 6, 7, 9 of `bc-year-1964` and 1 of `bc-year-1972` from their own |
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
| Astrographic Classic serial, 1985 on | Most Astrographic flag plates; slanted 6 | `bc-astro-4`, `bc-astro-1`, `bc-astro-2` | median of photographs; A, M of `bc-astro-1` and `bc-astro-2` from their own photographs |
| Astrographic non-passenger serial | N/P-block, personalized and most class plates; curled 6 | `bc-astro-3`, `bc-personalized-astro`, `bc-personalized-acme` | median of photographs |
| Waldale serial, 1998 on | Waldale's full-size plates | `bc-waldale` | median of photographs |
| Waldale serial, small plates | Waldale's small plates | `bc-waldale` on those plates | median of photographs |
| ACME serial, 1979–81 | 1979–81 serials | `bc-acme-1979` | 2, 4, 8 from photographs, the rest each die’s own |
| Hi-Signs serial, 1982–85 | 1982–85 serials | `bc-hisigns-1982` | 2, 3, 5 from photographs, the rest each die’s own |
| Upright serial, 1928–35 | 1928–30 and 1933–35 serials | `bc-straight-1928` | 2, 4, 5, 6, 7, 8 from photographs, the rest each die’s own |
| Slanted serial, 1924–32 | 1924–27 and 1931–32 serials | `bc-tacey-1924` | drawn by hand over photographs |
| Plain date, 1924 and 1926 | 1924 and 1926 dates | `bc-date-1924`, `bc-date-1926` | drawn by hand over photographs |
| Date of 1925 | 1925 date | `bc-date-1925` | drawn by hand over photographs |
| Ball-ended date, 1927–35 | 1927–29 and 1931–35 dates | `bc-date-1927` to `bc-date-1929`, `bc-date-1931` to `bc-date-1935` | drawn by hand over photographs; 1931 keeps its own 3 |
| Thin date of 1930 | 1930 date | `bc-date-1930` | drawn by hand over photographs |
| Thin BC of 1923 | 1923 BC | `bc-legend-bc-1923` | drawn by hand over plate 17412 |

For what is known, what is assumed and how the sets were worked out, see [bc-font-sets.md](bc-font-sets.md).

Close, but **not** the same, so kept apart:

- **1955 and 1964 wording.** The 1955 letters are narrower and heavier.
- **1973 wording and everything else.** Its A and M have round shoulders.
- **1978 ACME and 1982 Hi-Signs wording.** Alike in shape, but Hi-Signs is heavier.
- **Astrographic Classic, non-passenger and Waldale serials.** The 6 is curled on the non-passenger dies (`bc-astro-3`) and has a straight slanted tail on the Classic ones (`bc-astro-4`). The Expo 86 plates, once drawn as Classic with a curled 6, are non-passenger throughout.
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
- **1953/54 tabs** (`bc-tab-1953`): 33.5 mm year digits, an even 4 mm line with round ends, from 12.5 mm across to 70 (the 3) or 74 (the 4). The holes, digits and leaf centre about 41.5 mm across, because only the right side has a rim, a painted band of about 4 mm. The corners are rounder, and the colours were sampled from the photographs. Four 1953 tabs and twelve of 1954, numbered from 100,081 to 351,154, show one die: only the last figure changes.
- **1953 commercial tab** (`bc-commercial-tab-1953`): a different die. Its 53 is smaller (32 mm), narrower, a little heavier and closer together, on all four tabs photographed (443161, 454991, 459961, 483609).
- **How the tabs were pressed**: the figures and border are rounded beads. Paint covers only the crest, and the slope ends in a clear line 3.1–3.4 mm outside it. `beadOf` in `src/model3d/pressing.ts` draws this for the parts marked `data-relief-profile="bead"`, on these tabs only. The photographs do not show how high the figures stand.
- **Not yet drawn**: the tab's leaf is less regular than ours and joined to the totem at the feet, and the commercial totem is another cutting. Both emblems are shared with the 1952 bases.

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
  never used again. The average comes from seven plates. None of them shows an 8;
  that one is drawn from the single photograph that does, 1930 48·244.
- **Separators**: a raised dot on 1930 and 1936–39 plates; a dash on the other years.
- **Date stamps** (`bc-date-<year>`): the small date was struck with its own dies, which changed from year to year,
  so it is not a scaled-down serial die. The photographs of 1924–35 show four sets, not one a year: a plain one
  (1924, 1926), 1925's own, a ball-ended one (1927–29, 1931–35) and Thompson's of 1930. The stacked dates are three more:
  1936's own small, heavy pair, a slim set shared by 1937 and 1938, and 1939's, whose 3 is another one on all six plates checked.
  1918 and 1920 also share a set, wider and heavier than the serial's figures, though 1920 struck a slimmer 1. Each year used to carry a tracing
  of its own worn plates; `scripts/plate-review/early-figures.py` now draws the shared figures cleanly.
- **Layout**: serial, legend and date positions are medians measured over the photographed plates
  (`scripts/trace-bc-dies/layout.py`).

The weakest averages have few samples, such as the 1936–39 serial 7 (three photos) and 1924's date 4. The 0–9 die charts for each era, the
averaged glyphs with sample counts, and photo overlays are in [research/bc-lettering](research/bc-lettering/README.md); the method is in
[scripts/trace-bc-dies](../scripts/trace-bc-dies/README.md). The era survey
across every BCpl8s page is in [bc-font-eras.md](bc-font-eras.md).
