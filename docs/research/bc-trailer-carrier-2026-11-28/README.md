# B.C. utility trailer and motor-carrier implementation

Focused implementation following comparison of the BCpl8s utility-trailer history, motor-carrier
photographs and the supplied 1972 Motor Carrier **2-816**. The original family inventory is not an
exhaustive photographic review; this directory records the narrower evidence and remaining limits.

## Added formats

| Format | Evidence represented |
|---|---|
| `carrier-mc-1972` | 1972–73 year-after-class PUC arrangement, annual palettes and dashed/five-digit serials |
| `carrier-mc-1974-overrun` | Full shell with a larger serial and province at bottom, separate from the cut-down issue |
| `trailer-utility-1968-error` | Exact `101105` error specimen, missing TRAILER and different repeated numeral 1 forms |
| `trailer-utility-1969-six-digit` | Six-digit Type II, alongside the existing stacked-date Type I |
| `trailer-utility-flag-2000-astro` | Astrographic U-series with a single renewal well |
| `trailer-utility-flag-waldale-single` | Waldale U-series with a single well, separate from its later dual-well form |

Legacy IDs remain valid. The old `carrier-mc-1970` is now specifically 1970–71; `carrier-mc-1974`
represents the cut-down shell. The old `trailer-utility-flag-2000` identifies the Waldale dual-well
variant, and `trailer-utility-2016` retains its ID while displaying the source's 2015 introduction.
Utility validation now admits the documented six-digit annuals, five-digit 1974-base block and
E-prefix overflow. Four source-specific 1975–78 M/C TRAILER renewals preserve their own printing.

## One model, two applications

PlateForge owns the recipes, serial validation, subtype definitions, image, specimen metadata and
shared specimen component. PofBC consumes `src/embed/` through its pinned `vendor/plateforge`
submodule and owns the institutional history. It stores a route to the specimen, not another plate
record or photograph. See [the embed contract](../../embed.md) for the discovery API.

Canonical family totals remain unique. Explicit trailer browsing cross-lists the existing Olympic
utility/commercial formats. Utility, commercial, floater and early/common subtypes are shared data.
Specimen titles and serials are searchable through the shared `formatSearchText` helper.

## Evidence and checks

- [Carrier source, reconstruction and limitations](carrier-README.md), including all 61 photographed
  character occurrences and independent shape/placement comparisons.
- [Utility source coverage and serial regression ledger](utility-coverage.md).
- [Seven carrier fixture renders](carrier-render-verification.json) and
  [15 utility fixture renders](utility-render-verification.json).
- [Actual Chromium carrier raster verification](carrier-raster-verification.json), including
  transparent mounting slots. The utility contact sheet's earlier CairoSVG inspection is limited
  to lettering and geometry; browser tests exercise the production renderer separately.
- Full application suite: **2,019 tests**. B.C. output audit: **659 cases**, no structural errors,
  selection mismatches or invalid generated samples.
- `scripts/trailer-carrier-smoke.mjs` exercises actual photographed serials, the bundled source
  image, the issuing-authority link, SVG/PNG exports, Olympic discovery and desktop/mobile layouts.
  It is included in the plate-systems CI workflow.
- [Additional font comparison scope](font-comparison-scope.json) records exactly six additions and
  eight affected pre-existing cases. The earlier eight 1985 selection/focus checks remain enforced;
  unlisted changes still fail. Generated-input changes are not presented as font-accuracy scores.

## Practical limits

The supplied plate establishes its inscriptions and arrangement, not its physical dimensions,
maker, vehicle, owner or the meaning of its leading digit. Carrier geometry is explicitly
provisional, colours are uncalibrated, and unobserved glyphs remain constructed. Annual utility
legend/serial dies and early hole variations still need further physical evidence. U-series chapter
dates overlap; renewal stickers cannot establish manufacture dates or exact die changeovers.
Validation checks documented syntax/allocation subsets, not registration authenticity.
