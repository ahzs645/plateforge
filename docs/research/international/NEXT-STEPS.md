# Next steps for the plate review

Start with [the coverage sheet](coverage.csv) or open `#/library/world`. Use *Revisit* for unresolved cases and export JSON before changing browser or device. The committed sheet describes the app at this snapshot. A review label records a person’s progress.

## 1. Resolve the Iraqi evidence conflicts

| Priority | Question | Evidence needed to change the editor |
|---|---|---|
| 1 | Wasit 29 or 31 | A dated Wasit traffic directorate allocation or a legible fitted plate with independently documented governorate. Compare the [2022 chart and 2024 Najaf pair](west-asia-follow-up.json). Keep both Wasit values searchable until then. |
| 2 | Federal bilingual letters and class colours | Obtain Iraqi Gazette 4162 from p. 54 and check any amendments, including the lead in issue 4500. The [transcription](iraq-federal.json) loses the English table and some row spans. Check the 14-letter rule against the broader 17-pair diagram list. |
| 3 | KRG temporary entry in 2026 | Find a clear white temporary entry plate. Compare it with instruction 13/2025. The yellow export example `IQ310` establishes `123EX` for export only. Confirm the marker placements against [the ministry drawings](iraq-krg.json). |
| 4 | Earlier Baghdad plates | Compare `IQ033` and its crop `IQ034`, both showing BD 566. Verify the 1930s attribution and lower line. Locate the signed 1970 regulation and a contemporary 24 × 18 cm specimen before filling the 1970–72 gap. |

Update [the code table](../../../src/regions/asia/iraq-data.ts), [federal studies](../../../src/regions/asia/iraq-2010.tsx) or [KRG studies](../../../src/regions/asia/iraq-krg.tsx) only for the class and date established by the new material.

## 2. Check the remaining Iranian series

1. Find the red government example from the 2017 Qeshm pilot. The launch board supports white and yellow examples. Later red examples belong to other zones.
2. Match Incheh Borun 61, 62 and 63 to specific classes using dated photographs or an issuing circular. Confirm the airport’s display code 10 and public example 20 independently of each other.
3. Check ordinary Tehran 70, 80 and 90 against an authoritative county and letter schedule. The hybrid launch example alone does not resolve general allocations. Preserve the 32, 42 and 64 exceptions.
4. Investigate `IR195` (Tehran ط ۱۲۲۴), `IR196` (Bushehr) and `IR198` (motorcycle 368). Follow the [Iran Daily book review](https://newspaper.irandaily.ir/8243/7/27457) to the museum publication. Keep filename dates provisional until authenticated.

After any rule change, run `node scripts/build-iran-number-audit.mjs`. Check both lines of each bilingual example with Persian, Arabic-Indic and Western input.

## 3. Continue the international review

- **Classify the indexed albums.** Work in [album order](collector/albums.json). For each [view ID](collector/views.json), record every plate, reading, class, palette, date basis, credit, duplicates, related preset and unresolved details. Use [the Iraqi archive](iraq-archive.json) as a model. Keep suspected fakes, samples, regional signs and unrelated traffic separate. Preserve repeated views without treating each crop as a new plate.
- **Review the five source-only areas.** Check BV, GS, HM, PN and TK for a local issuer or documented vehicle markings. A lack of evidence is a valid outcome. Keep AQ, IO, TF and UM limited to the individual operations described.
- **Expand depth in existing entries.** Filter *Gaps or uncertain presets*. Start with one ordinary series per area, then add documented motorcycles, taxis, government, diplomatic, regional and historical variants. Resolve the Guam and Tonga reading ambiguities against clearer views. Keep [catalogue sign disagreements](indices.json) distinct from local plate rules.
- **Recheck external projects and licences.** The [repository index](../../../src/library/world/repositories.json) tracks the reviewed README blobs. [Plate Atlas](https://github.com/timii/plate-atlas) is a useful comparison for signs, [pelak](https://github.com/RezaGooner/pelak) for Iranian codes and [the Iraqi recognition project](https://github.com/S-mohannad/license-plate-detector-iraq) for field segmentation. Verify the source material and rights independently before incorporating assets.

## 4. Check each change before release

Follow the [reconstruction workflow](../../plate-reconstruction-workflow.md). Keep dated issue rules separate from photographs, event dates and renewal tabs. Add a reference URL, source ID and limitations, then test valid and rejected values. Use `node scripts/build-world-review.mjs` to regenerate the CSVs and rerun the [verification commands](README.md#reproduce-the-checks).

For the integrated browser check, serve the production build with `BASE_PATH=/plateforge/ npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. In another terminal run `python3 scripts/world-smoke.py` with Playwright, Pillow and Chromium available. This checks the desktop and phone layouts, review exports, gallery navigation and real file downloads.

Before a public release, review the inherited source-study restrictions and the large initial JavaScript bundle flagged by Vite. Profile loading on a slow connection before moving additional fonts or regional data into lazy-loaded modules. No public deployment is part of this snapshot.
