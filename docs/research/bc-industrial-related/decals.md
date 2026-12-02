# B.C. renewal stickers on the plate

This independent review follows the 25 sticker-bearing X/XH specimens in the earlier Industrial Vehicle study. The new intake contains 94 selected whole-plate photographs from presets with a provincial renewal selector, plus ten additional gallery examples. Across these 104 photographs, 68 show a readable renewal matched to a format, 32 have no applied renewal visible, three show a label or shell the selected configuration cannot match, and one is a press photograph of two registration products. The provincial decal-face review already compares 68 separate reference cases. Those loose-sticker comparisons are recorded separately from the application measurements here. [Whole-plate source ledger](plate-renewals.json) · [Earlier X/XH review](../bc-industrial/decals.md) · [Provincial decal-face review](../bc-decal-residuals/README.md)

## Where the sticker sits

- On Restricted AT-0741 the short OCT 06 renewal is followed by day **10 on its right**, inside a single long well. The nearby bottom-right mounting slot remains exposed. On Off-Road 0B2700, day **17 is left** of NOV 2015, between BC and the provincial wordmark. A separate numbered adhesive Off-Road registration can cover the same area as a metal plate. Its full face is distinct from the small annual insurance renewal. [AT-0741](https://www.bcpl8s.ca/images/ATV/2006-AT0741%28XL%29.jpg) · [0B2700](https://www.bcpl8s.ca/images/Off-Road/2015-0B2700.jpg) · [Off-Road gallery](https://www.bcpl8s.ca/Off-Road.html)
- Utility trailer UAN-14H carries day 29 beside the serial, above the flag, and OCT 01 at bottom centre. UES-03W carries day 2 to the left of FEB 06 at the bottom. On amateur-radio VE7QF the day 24 is at the lower right beyond the month/year sticker. Personalized BCPL8S has its day 8 at the left edge of the serial. These placements are scoped to the photographed serial, renewal year and month. [Trailer gallery](https://www.bcpl8s.ca/Trailer.htm) · [Amateur-radio gallery](https://www.bcpl8s.ca/HamRadio.htm)
- Dealer D52-496 has a green **82 APR** sticker. Repairman R11-980 has **80 NOV** and motorcycle dealer D5·305 carries **84 OCT** in its upper well. The class line identifies demonstration, repairer, transporter, manufacturer and trailer floater. It also appears on the Special Agreement CL and GR examples. The ten recorded trade-class faces use the observed year-left order, including the 1982 class band above the date and the 1984 vertical side panels. Small lettering, backgrounds and cap heights remain reconstructed. [Dealer D52-496](https://www.bcpl8s.ca/images/Dealer/1982-D52496%28XL%29.jpg) · [Special Agreement gallery](https://www.bcpl8s.ca/SpecialAgreement.htm)
- Logging T94·077 has a stamped 31 December 1984 expiry and a separate **DEC 85** renewal in the bottom frame. On T2·3228 and T6·6565 the **MAR 88** and **SEP 88** stickers sit below the serial while the printed quarterly expiry remains above it. Some 1987 photos also show one coloured expiry strip laid over another. These overlays document different operations. [T94·077](https://www.bcpl8s.ca/images/Logging/1985-T94077.jpg) · [Logging gallery](https://www.bcpl8s.ca/Logging.htm)
- The white **NON-EXP** label on commercial trailer 00715J has no equivalent in the annual passenger catalogue. The photograph filed as flag amateur-radio VE7AU shows an older blue shell, and the month/year on the oblique VA7ZWZ image is unresolved. The Restricted gallery repeats the AT1712 full-image target under a second thumbnail actually showing AT4818. The four sample and souvenir photographs in the selected intake show bare renewal positions. [Trailer gallery](https://www.bcpl8s.ca/Trailer.htm) · [Restricted gallery](https://www.bcpl8s.ca/Restricted.html)

## Measured overlap

![Trade, logging and restricted renewals, each shown as a photograph, reconstruction and registered overlay](trade-sticker-comparison.jpg)

The six-page illustrated comparison uses 36 manually registered month/year sticker rectangles, including 13 separate day stickers. It shows the source, the actual rendered plate, and a registered 50% blend at the same scale. Across the 34 stickers selectable in both revisions, median rectangle intersection-over-union increased from **0.695 to 0.970**. The two additional logging examples have no selectable sticker in the baseline. Eight day stickers appeared in the baseline renders and all 13 appear in the new renders. The source boxes were also used to place the measured applications, so this is an in-sample registration check. Plate-corner estimation, rotation, curl and the precision of the manual sticker edges limit the measurement. The rectangle includes the sticker's paper and says nothing about the accuracy of ink inside it. [Illustrated overlays](decal-overlays.pdf) · [Per-specimen measurements](decal-measurements.json)

## Catalogue coverage

“Eligible” counts presets with a provincial annual renewal field at intake, before the two Logging additions. “Read” includes only matched readable renewals. Where an intake has no photographic pair, the row records the gap. Passenger Carrier badges, local vehicle permits, bicycle tags, printed expiry strips, municipal stickers and metal renewal tabs have their own rules and cannot be inferred from the count of annual ICBC fields. Source coverage varies by class. [Provincial catalogue scope](../province-decal-gallery/README.md)

| PofBC family | Eligible at intake | Photos inspected | Read | Sticker boxes measured |
| --- | ---: | ---: | ---: | ---: |
| Passenger | 14 | 13 | 10 | 2 |
| Commercial truck | 5 | 4 | 2 | 1 |
| Farm tractor and farm truck | 8 | 8 | 7 | 3 |
| Trailers | 14 | 14 | 10 | 4 |
| Motorcycle | 5 | 5 | 4 | 3 |
| Dealer and trade | 11 | 10 | 8 | 3 |
| Industrial and logging | 10 | 14 | 13 | 11 |
| Carrier and prorate | 2 | 2 | 1 | 1 |
| Specialty and optional | 25 | 18 | 8 | 5 |
| Consular | 4 | 5 | 1 | 1 |
| Amateur radio | 7 | 7 | 4 | 2 |
| Government and official | 0 | 0 | 0 | 0 |
| Events and ceremonial | 0 | 0 | 0 | 0 |
| Municipal and exempt | 0 | 0 | 0 | 0 |
| Bicycle | 0 | 0 | 0 | 0 |
| Samples, prototypes and props | 7 | 4 | 0 | 0 |

## Reproducing the comparison

Use Node with the repository dependencies, Python with OpenCV, NumPy, Pillow and ReportLab, and Inkscape. The photograph cache uses the ledger's SHA-256 hashes as filenames. For a before comparison, use a checkout of commit `4d265c34297e4b6e1445a77eb855b2ed67e76b24` with the same npm dependencies available. Run from the current repository root.

```sh
node docs/research/bc-industrial-related/render-renewals.mjs /tmp/renewal-current
node docs/research/bc-industrial-related/render-renewals.mjs /tmp/renewal-before /path/to/baseline
python docs/research/bc-industrial-related/compare-renewals.py --fetch \
  --cache /tmp/renewal-photos --renders /tmp/renewal-current --baseline /tmp/renewal-before \
  --pdf /tmp/renewal-overlays.pdf --measurements /tmp/renewal-measurements.json
```
