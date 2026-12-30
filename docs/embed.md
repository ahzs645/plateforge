# Embedding PlateForge plates

`src/embed/` exposes PlateForge's renderer and gallery data to other sites, without the PlateForge
app around them. [PofBC](https://github.com/ahzs645/PofBC) uses it for its **Plates** view, with
this repository as a git submodule at `vendor/plateforge`.

## Entry points

| Import | File | What it does |
|---|---|---|
| `plateforge/bc` | `src/embed/bc.ts` | Registers the B.C. template and region only, and exports `BRITISH_COLUMBIA`. |
| `plateforge` | `src/embed/index.ts` | The component and data API (below). It registers nothing itself. |
| `plateforge/model` | `src/embed/model.ts` | Builds a plate in 3D from its drawing (see "Plates in 3D"). Needs the host's `three`; import it lazily. |

There is no package build. A host aliases those specifiers to the source files, as PofBC's
`vite.config.js` does, and Vite compiles the TypeScript. A region entry has to be imported before
any plate renders, so the host bundles only the templates, region data and fonts it draws. Another
region would get its own entry (`src/embed/<region>.ts`) that registers its template and region.

```js
import { BRITISH_COLUMBIA } from 'plateforge/bc'
import { PlateView, regionFamilies, regionSections, samplePlate, setupPlates } from 'plateforge'

setupPlates()  // once per page: @font-face rules, and the B.C. research lettering starts loading
const [family] = regionFamilies(BRITISH_COLUMBIA)
for (const section of regionSections(BRITISH_COLUMBIA, { family: family.id })) {
  // section.heading, section.period, section.summary, section.gap, section.cards[i].format
}
<PlateView plate={samplePlate(BRITISH_COLUMBIA, family.formats[0])} className="thumb" />
```

| Export | Use |
|---|---|
| `setupPlates(doc?)` | Declares the bundled faces (a browser fetches a face only when a plate uses it) and starts loading the research lettering. Idempotent. |
| `PlateView` | Renders any `Plate` through its template as `<div><svg/></div>`. Redraws when fonts or research glyphs arrive. Bring your own CSS; the SVG scales to its container. |
| `PlateDrawing` | A B.C. plate's drawing, embossed by its own 3D shape (see "Embossed drawings"). `embossed={false}` gives the flat artwork, `detail` the pixels of light along the longer side (1400; use fewer for a thumbnail). Plates of other regions are drawn as by `PlateView`. |
| `whenLit(svg)` | Settles once that light is on. `exportPlate` waits for it itself. |
| `samplePlate(region, format)` | A stable, seeded example (the same format always shows the same serial), for thumbnails. |
| `makePlate`, `generatePlate`, `createRng` | Build a plate from edited parts, or a random one. `format.fields` describes the editable parts; `format.validate(parts)` returns an error message or `null`. |
| `regionFamilies`, `regionSections`, `gallerySectionsFor`, `buildTimeline`, `stepTimeline`, `formatPeriod`, `statusBadge` | The same family → era → design grouping PlateForge's gallery uses (`src/core/gallery.ts`), with documented gaps kept in place. |
| `formatsForFamily(region, family?, {subtype?, includeRelated?})`, `regionSubtypes(region, family?)` | Shared subtype labels and filtered formats. Explicit family browsing includes cross-listed formats by default; no format is copied. |
| `SpecimenEvidence` | Source photograph, observations, provenance and issuing-authority link from `format.specimens`. The `onUse(specimen)` callback applies its recorded `parts` in the host editor. What is known of the photograph (observations, provenance, limits, issuing authority) opens from an “i”, in PlateForge's `InfoDialog` or in the host's own given as `Info` (`{title, children}`). Includes its own scoped CSS. |
| `exportPlate(svg, plate, 'svg' \| 'png')`, `exportName`, `download` | A portable file with its fonts embedded and checked against their recorded SHA-256. Rejects an invalid serial. |
| `plateforgeLink(region, format?)` | The design in the full editor (`#/ca-bc/1953`), or the region's gallery. |
| `researchDiesEnabled`, `setResearchDiesEnabled`, `useResearchDiesVersion` | The research-lettering switch PlateForge's inspector shows. |

From `plateforge/bc`, for a host's own gallery of the passenger renewal decals (1970–2023):

| Export | Use |
|---|---|
| `renewalDecals` | Every decal in order of year: `id`, `label`, `year`, `variant`, `colours`, `style`, its photograph's page (`image`) and `specimen` (photographed month, control number, review note). |
| `DecalDrawing` | One decal as an SVG, with its photographed month and control number unless given `month` or `control`. |
| `decalPhoto(decal)` | URL of the reviewed photograph, bundled by the host's build. |
| `wornBy(formats, decal)` | The designs that took that decal. Set `parts.decal` to its `id` to show it on one. |
| `BC_DECAL_SOURCE` | The BCpl8s chapter the records come from. |

## Classification and photographed specimens

PlateForge owns format recipes, validation, subtype definitions and specimen metadata. PofBC keeps
its historical institutions and links to the shared format/specimen IDs. It does not maintain a
second plate catalogue or another copy of a specimen photograph.

`regionFamilies` reports **canonical membership**: summing its counts gives the unique total.
`regionSections(region)` also lists every design once. When a family is explicitly requested,
`regionSections(region, {family: 'trailer', subtype: 'trailer-utility'})` includes related designs
such as the existing Olympic UYM utility plate. The same format object remains in its primary
specialty family. A host that loops over all families should pass `includeRelated: false` to each
`regionSections` call to retain one occurrence per design. `buildTimeline` retains canonical
membership by default; pass `includeRelated: true` for an explicit discovery timeline.

Subtype controls should use `regionSubtypes`, not another local list. Blank subtypes include the
whole family. Early common trailer plates remain separate from the later commercial/utility split.

`format.specimens` describes actual photographed objects independently of the editable model. For
example, `carrier-mc-1972` contains `bc-carrier-1972-2-816`. To apply the photographed example:

```jsx
<SpecimenEvidence format={format} onUse={specimen =>
  setParts({...samplePlate(region, format).parts, ...specimen.parts})} />
```

The photo URL is resolved from the library's asset at build time, including in a subpath deployment;
hosts should not copy it into their own public directory. Provisional physical dimensions, inferred
lettering and unknown serial meaning remain explicit in the specimen's limits and SVG metadata.

## Embossed drawings

`PlateDrawing` does not draw embossing by hand. It takes the height map the 3D model is cut from
(`src/model3d/assemble.ts`, `layPieces`), lights it straight on from the upper left (`light.ts`) and lays that light over
the flat vector artwork, as one `<image data-role="light">` inside the SVG. Flat metal comes out clear, so paint
keeps its exact colour and letters stay vectors; only slopes, edges and shadows are lit. The way the plate was
pressed, its material and its separate tabs all show, because they are the model's. A wrong die, slope or frame
therefore looks wrong beside the photograph instead of being hidden by drawn shading. `SpecimenEvidence` uses it for
**Overlay**, where **Show only the differences** subtracts the reconstruction from the photograph.

The flat drawing shows until the light is ready, and stays if it cannot be made. Plates are lit one at a time, and the
code for it loads with the first one. No three.js is involved.

A pressed letter bends as one sheet, with no flat top and set slope: `reliefField` lays a 2.2 mm slope that starts inside the paint
and bends the whole shape, so edges, corners, narrow strokes and closed centres curve into each other. Of ten shapes tried on
photographs of 15 plates from 1938 to 1989, this explained the most shading. The photographs fit a slope of 2.5 to 3 mm; it is drawn a little tighter so that letters keep
clear edges at screen size. That, the height (2.3 mm) and the gloss are by eye: a
photograph taken straight on does not show height. The flag base's field is one raised panel (`data-relief="panel"`, `KitRecipe.panel`), with its
decal wells as notches in the lower edge; its height is an estimate.

The older drop shadow (`finish: 'embossed'` in `renderBcSvg`) remains for SVGs made without a browser.

## Plates in 3D

`plateforge/model` turns a plate's own SVG into a solid: a sheet of the recorded material with the
lettering raised from it, and any renewal tab, strip, bolt or attached letter as a separate piece.
There is no second description of the plate, so an edited serial or a corrected die shows in 3D too.

```js
import { createPlateModel, modelPlate, plateConstruction } from 'plateforge/model'

// Mount the plate without its drawn shading; the element must be laid out (off screen is fine).
<div ref={holder}><PlateView plate={modelPlate(plate)} /></div>

const model = await createPlateModel(holder.querySelector('svg'), plate)          // as it was made
const other = await createPlateModel(svg, plate, { material: 'porcelain' })       // or remade in
                                                                                  // leather, porcelain, pressed, flat
const { group, textures } = model.build()   // a THREE.Group in millimetres; dispose of both together
const file = model.stl()                    // one solid with a flat back, millimetres, for printing

model.pressing                              // { method: 'steel' | 'rubber', basis, note, source } or null
model.dies?.build()                         // the dies that would strike it: same shape as model.build()
await createPlateModel(svg, plate, { pressing: 'rubber' })   // pressed the other way, for comparison
```

How it works, in `src/model3d/`:

0. Each layer is an SVG image with the other parts hidden. Hide them on the root's children, never on the
   root: Safari draws nothing of an image whose root `<svg>` is hidden, and the plate vanishes.
1. `pieces.ts` splits the exported SVG by the marks the scene builders put on it: `data-piece`
   (`tab`, `sticker`, `letters`, `fastener`) on a separately made part, `data-relief` (`raised`,
   `rim`, `groove`) on what stands up or is cut in.
2. `raster.ts` paints each piece once in colour and once per mark as plain coverage.
3. `field.ts` turns coverage into distance from the edge, distance into a slope, and bends the sheet
   over it. The bend starts inside the painted shape, because a roller also covers the start of it.
4. `sheet.ts` meshes the outline and height into a closed solid, with bolt holes as real openings.
   `assemble.ts` stacks the pieces, and `three.ts` gives them materials.

`pressing.ts` says how the letters were pressed. A raised steel die pushed the sheet into a matching
hollow die (a tight bend with a clear edge) or into rubber (a gentle, rounded one). BCpl8s names the
method for Astrographic's four die sets, and describes only the result for ACME and Waldale. Where no
method is recorded and the design's photograph clearly shows a tight or a gentle bend, the plate is drawn
that way (`basis: 'photograph'`, from `photographed-pressing.json`); the rest are drawn as steel. `pressing.note`
says which it is. It follows the die of the number, so choosing another die changes the pressing too. `dies.ts` builds the dies from the same drawing: a block for each
character of the number, one for each line of wording or emblem, and the hollow set or rubber sheet.
Block sizes and depths are estimates. Metal stretch, paint spread and wear are not modelled.

`construction.ts` says what each design was made of: leather with nickel numerals, porcelain, tin,
cardboard, fibreboard, brass, plastic, or pressed or flat metal. The material comes from the design's
record. **Thickness, relief height and the back are typical of the material, not measured**, and
`construction.note` says so; show it beside the model. The leather plates' drawings have no physical
size, so their models have no true size either.

## React and fonts

The embed uses no React 19 API, so React 18 hosts work. The host's React must be the only copy
(Vite's `resolve.dedupe: ['react', 'react-dom']`).

Fonts are imported with `?url` from the `@fontsource` packages, so the host must install the same
pinned versions PlateForge lists in `package.json`: `barlow-condensed`, `noto-sans`, `noto-serif`,
`pinyon-script` and `noto-sans-canadian-aboriginal` (all 5.3.0). The export checks each face's bytes
against `src/templates/font-manifest.json`, so a different version fails the export rather than
embedding an unrecorded face.

`scripts/typography-build-manifest.py` writes the face list in two parts: `font-assets-core.ts`
(everything but the Chinese, Japanese and Korean subsets) and `font-assets-cjk.ts`, recombined by
`font-assets.ts`. `templates/fonts.ts` imports only the core list. A `?url` import is emitted into a
build as soon as its module is in the graph, so a B.C.-only host ships about 2 MB of fonts instead
of about 94 MB. PlateForge's own app passes the whole list (`FONT_ASSETS`) to `installPlateFonts`
and to the exporter.

## Limits

The embed shows what PlateForge draws, with the same reconstruction status, period and source
links. It does not add evidence. `src/embed/embed.test.ts` checks that the B.C. entry registers B.C.
alone, that every B.C. design appears exactly once across its families, that each design's sample
is valid, and that the shared font module never imports the CJK subsets.
