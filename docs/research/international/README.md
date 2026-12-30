# International plate directory

**29 December 2026 research snapshot** · [Coverage by country and area](coverage.csv) · [Reference values](examples.csv) · [Repository catalogue](../../../src/library/world/repositories.json) · [Next steps](NEXT-STEPS.md)

Open **Library → World directory** in PlateForge or go to `#/library/world`. Search by name, local spelling, country code, M49 number or vehicle sign. Select a design and choose **Edit this example**. When the inspector offers **Use reference value**, it loads the transcribed fields. **Generate** creates illustrative values that follow the selected editor’s rules. It cannot confirm that a number was issued.

## What the counts cover

| Measure | Snapshot | How to read it |
|---|---:|---|
| Directory | 250 | 248 entries from the [UN M49 overview](https://unstats.un.org/unsd/methodology/m49/overview/) plus separate research entries for Taiwan and Kosovo. XK and XKX are local project keys. |
| With an editor | 245 | Includes all 193 UN members and both observer states. A single study may cover just one class, place or period. |
| Source records only | 5 | Bouvet Island, South Georgia and the South Sandwich Islands, Heard Island and McDonald Islands, Pitcairn and Tokelau. The evidence reviewed was insufficient for a dedicated layout. |
| Limited operating examples | 4 | Antarctica, British Indian Ocean Territory, French Southern Territories and US Minor Outlying Islands. These cover specific expeditions, stations or fleets. |
| Editable presets counted | 1,244 | Excludes the Iran compatibility shortcut and all stand-in images. Includes earlier work, reconstructions, uncertain cases and special categories. |
| New international studies outside Iraq and Iran | 287 | 213 additional directory entries. The [image ledger](layout-sources.json) distinguishes 137 photographs, 82 illustrations and 68 other references. |
| Reference-value actions | 336 | The 287 international examples plus selected Iraqi and Iranian cases. The [CSV](examples.csv) records the route, reading, source ID and links. |
| Resource directory | 1,632 | Country-level links across eight providers. Separate indexes contain 1,456 archive panel placements, 177 regional or historical entries and 4,843 regional code links across 87 areas. |
| Public repositories | 34 | Searchable under `#/library/world/projects` with purpose, scope, README blob ID and licence evidence when available. |

Set **My review** to *To review*, *Revisit* or *Reviewed* as you go. It is stored locally in this browser. **Save CSV** and **Save JSON** export the filtered selection and your labels. JSON also preserves the nested links and timeline questions. The committed CSV starts with all reviews open. Import codes and M49 as text to preserve leading zeros.

## Iraq

Use `#/library/world/IQ` for the 19 governorate entries, older Kurdistan number conversion and sources. `#/gallery/iraq` includes **96 layouts**.

| Family | Count | Evidence and scope |
|---|---:|---|
| Federal and Kurdistan flat editor | 38 | Existing [flat presets](../iraq-customizer/README.md) with jurisdiction checks. Federal bilingual serials can be shorter than five figures. |
| Federal instructions | 14 | [Instruction 2 of 2009](https://laws.mohamyiq.com/summary/8b58f25f0144d9fa7fd1886c9345df08), published 30 August 2010. The [transcription](https://wiki.dorar-aliraq.net/iraqilaws/law/21317.html) gives 320 × 160 mm and 200 × 120 mm, fixed letter positions and the 1–99999 sequence. [Article notes](iraq-federal.json) identify missing table cells. |
| Kurdistan Region instructions | 17 | [Six ministry documents](iraq-krg.json) cover ordinary, mission, official, temporary and export classes. The dimensioned layouts and later amendments are separate from the earlier drawings. |
| Archive | 27 | [Specimen ledger](iraq-archive.json) covers 11 World License Plates panels. It reconciles 53 panel occurrences and 45 retrospective occurrences to 54 records, including exclusions and a shared observer example. |

- Try `#/iraq/instruction-2010-private` with A 344 and `#/iraq/instruction-2010-un` with 307 over 1. The 90 mm centre band on the UN and diplomatic examples follows article 10. The 2024 photo album date alone cannot establish introduction.
- In **Convert an older Kurdistan number**, try `123456` with Erbil. The documented second-digit rule gives `22 D 13456`. The [converter](../../../src/regions/asia/iraq-transition.ts) includes the multiple-of-100,000 and repeated-digit exceptions. It covers reported transitions only.
- An Erbil export photo reads `22-26 / 123EX`. The separate 2026 temporary entry study has provisional letter order. Ordinary KRG examples keep five positions.
- The [code comparison](west-asia-follow-up.json) retains the 2022 chart, which places Najaf at 30 and Wasit at 31. A 2024 Najaf pair shows 28. The working table uses 29 for Wasit and keeps 31 searchable as disputed.

## Iran

Use `#/library/world/IR` for **299 lookup entries** across 86 car codes, 183 motorcycle codes, 28 unified free-zone examples and two launch vehicles. Codes can recur across systems. Search `۷۲` to see Mazandaran and Sarakhs. The ordinary editor has **83 presets** plus the `free-zone-study` compatibility route.

- The seven earlier local designs remain available. The [2017 launch board and fitting](../../../src/templates/iran-unified-zones.ts) support seven white examples and one yellow Qeshm example. The board does not show a red government example.
- The [2026 evidence ledger](iran-2026.json) records 22 pages, 29 images and 42 selected occurrences alongside the earlier [follow-up ledger](west-asia-follow-up.json). The 20 later zone layouts use observed or illustrated zone and use combinations. Fitting, display and illustration dates are distinguished.
- The electric and hybrid designs record the [3 February 2026 unveiling](../../../src/templates/iran-energy.ts). The hybrid example’s 70 is confined to that study. The ordinary car table includes 50 and 60 even though one external index omits them.
- Persian and Latin zone rows share one serial. Leading zeroes survive where the layout permits them. See the [numbering audit](../iran-customizer/numbering-audit.json) and [registry notes](../../iran-region-integration.md).

## How the evidence is organised

1. [Directory records](../../../src/library/world/directory.json) hold names, aliases, geographic keys, external indexes and vehicle signs. Geneva and Vienna columns are separate treaty notifications. Catalogues can give historical alternatives. An empty cell means no direct match. See [source identities and unmatched names](indices.json).
2. [Country checks](source-checks.json) contain 1,391 retrieved records with titles and SHA-256 digests. The remaining 241 Europlate directory references are discovery links. [Frame checks](frame-checks.json) and [regional checks](regional-checks.json) retain the 115 frame destinations and 346 additional URLs. Retrieval establishes a snapshot, with no guarantee of future availability or accuracy.
3. [Layout sources](layout-sources.json) pair with [editor views](../../../src/regions/international/views.json) by stable ID. Related notes live in each [format](../../../src/regions/international/) and in [Qatar’s event ledger](qatar.json). The [examples export](examples.csv) joins the identifiers to actual routes and readings.
4. [Francoplaque albums](collector/albums.json) and [image records](collector/views.json) index the public [Iraq](https://francoplaque.fr/as/159-irq) and [Iran](https://francoplaque.fr/as/158-ir) albums. The 143 pages contain 1,289 placements of 899 image paths and 889 distinct file hashes. Each path is relative to `https://francoplaque.fr`. Filenames and captions preserve attribution clues. `identicalTo` is based on matching bytes. Crops, front and rear views, composites, purported fakes and contextual images still need human classification. **This is a discovery inventory.** Only selected readings have editor mappings.
5. [Font manifest](fonts/manifest.json) and [shaping report](shaping.json) record the additional fonts, hashes and word outlines. The [shared study template](../../../src/templates/study.tsx) uses self-contained paths. Connected legends are shaped as units. Colour, geometry, emblem and font choices are approximations unless a dimension is explicitly sourced. No production tooling is certified.

Photos and diagrams remain with their publishers and contributors. The new research files store links and metadata. A repository’s root licence does not automatically grant rights to its artwork, fonts or data. See the adjacent font licences and the earlier [Iran rights notes](../iran-customizer/README.md#rights-and-reuse).

## Reproduce the checks

Run from the repository root with Node 24 and dependencies installed using `npm ci`.

```sh
npm test -- --maxWorkers=2
BASE_PATH=/plateforge/ npm run build
node scripts/build-world-review.mjs --check
node scripts/build-iran-number-audit.mjs
```

Use `node scripts/build-world-review.mjs` after changing the registry to refresh both CSVs. The script reads the app through Vite and validates each reference value. It makes no network requests. The tests also compare source IDs and renders, exercise regional ranges, check mixed-script input and validate gallery and export behaviour.

For font changes, `python3 scripts/build-study-words.py` needs FontTools and system HarfBuzz. The optional `python3 scripts/build-collector-index.py /path/to/cache` checks a local archive using lxml and Pillow. It expects `data/<album slug>.html` and `photos/<first 22 hex digits of SHA-256 of the UTF-8 image path>.image`. It does not fetch files. Use `--write` only when intentionally refreshing those two indexes. The private working cache is excluded from version control.
