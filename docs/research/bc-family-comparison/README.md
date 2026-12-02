# B.C. plate families in photographs

The guide covers all 455 formats in the 16 PofBC plate families. Each row pairs the selected catalogue design with one photographed example where available. The viewer offers 497 selectable examples, including the detailed Industrial Vehicle gallery. Photographs are credited to BCpl8s and the named collections in the individual records, except for the project contributor’s 1972 Motor Carrier photograph.

[Six illustrated examples](examples.jpg) · [Independent decal review and PDF](../bc-industrial-related/decals.md) · [Industrial Vehicle gallery](../bc-industrial/README.md)

![Six plates with registered photograph, reconstruction and 50% overlay](examples.jpg)

## Visual guide

Open a family PDF to see every format. Each row shows the source, the exported PlateForge reconstruction and a 50% overlay when the shell can be registered. A title links to the historical chapter. The photograph links to the original whenever it is hosted online.

| Family PDF | Formats | Matched photos | Overlays | Serials measured |
| --- | ---: | ---: | ---: | ---: |
| [Passenger](passenger.pdf) | 87 | 86 | 86 | 67 |
| [Commercial truck](commercial.pdf) | 20 | 19 | 19 | 15 |
| [Farm tractor & farm truck](farm.pdf) | 15 | 15 | 13 | 11 |
| [Trailers](trailer.pdf) | 27 | 27 | 27 | 20 |
| [Motorcycle](motorcycle.pdf) | 12 | 12 | 12 | 11 |
| [Dealer & trade](trade.pdf) | 19 | 18 | 18 | 15 |
| [Industrial & logging](industrial.pdf) | 23 | 23 | 23 | 19 |
| [Carrier & prorate](carrier.pdf) | 31 | 31 | 30 | 22 |
| [Specialty & optional](specialty.pdf) | 34 | 33 | 33 | 22 |
| [Consular](consular.pdf) | 5 | 5 | 5 | 5 |
| [Amateur radio](ham-radio.pdf) | 13 | 13 | 13 | 13 |
| [Government & official](official.pdf) | 27 | 25 | 25 | 12 |
| [Events & ceremonial](events.pdf) | 17 | 17 | 16 | 9 |
| [Municipal & exempt](municipal.pdf) | 67 | 67 | 67 | 55 |
| [Bicycle](bicycle.pdf) | 40 | 40 | 39 | 27 |
| [Samples, prototypes & props](samples.pdf) | 18 | 17 | 17 | 14 |
| **Total** | **455** | **448** | **443** | **337** |

## Lettering and spacing

Fourteen painted character shapes were traced from motorcycle plates 1542 and 127000 and amateur-radio plate VE7APF. Those faces apply to the matching 1949 motorcycle layout, 1973 motorcycle issue and ACME amateur-radio base. Unobserved characters retain the existing profile. The 1936 commercial CA-57 uses its wide dash and the extra space on either side visible in the original. The 1979 commercial reconstruction now shows the two raised dots on 15·17·FB. The Cominco example CL·786 has its photographed centre dot. The logging expiry stamp or printed strip follows the registration block and stays independent of any renewal sticker. [Glyph crop ledger](glyph-crops.json) · [Originals and registration corners](../../../src/regions/canada/bc-family-specimens.json)

Offsets below measure the distance between corresponding character centres. One unit is one three-hundredth of the plate width. These are fits to the same source photograph before and after each correction.

| Plate | Before | After |
| --- | ---: | ---: |
| Commercial 1936–48 · C · CA-57 | 26.92 | 2.76 |
| Commercial 1979 · 99-99-AA · 15-17-FB | 18.62 | 6.51 |
| Trailer 1949–71 · TRAILER · 7366 | 19.1 | 3.33 |
| Trailer floater 1979 base · 66-358 | 24.17 | 6.63 |
| Motorcycle 1949–72 · 1542 | 20.55 | 0.86 |
| Motorcycle 1973 · 127000 | 8.61 | 0.8 |
| 1984 Logging · quarterly expiry · T01-601 | 19.51 | 4.2 |
| 1979–80 Prorate · 19 PRORATE yy · P13-143 | 18.98 | 8.79 |
| 1948 · government E · E-836 | 23.61 | 1.89 |
| Chilliwhack · 1955 · black on yellow · 00 | 18.44 | 6.68 |
| 1979 Special Agreement · CL-786 | 8.63 | 1.68 |

The measurement script paired 1,603 visible characters across 337 representative plates. Median centre displacement across those characters is 5.9 units on a 300-unit plate width. Character shape overlap is measured after centring each mask and normalizing its height. It compares painted outlines separately from letter position. The ledger records signed offsets, bounding boxes and mask intersection-over-union for every accepted pair. [Measurements](measurements.json) · [Calibration results](calibration.json)

## Limits of the comparison

Registration aligns four estimated shell corners to the drawing’s aspect ratio. Where the original dimensions are unknown, the comparison inherits the catalogue’s proportions. Reflections, borders, perspective, paint loss and contact between a glyph and nearby artwork can move a mask edge. Quarterly logging strips differ in colour, punctuation and overprinting between runs. The strip model uses the blue variant and the punctuation on the selected March 1987 example. The script keeps a serial only if the count, height and position of its segmented characters agree with the editable registration. An overlap is a visual comparison, not evidence of a particular manufacturer. Colour is uncalibrated.

Five photographs support an identification but lack reliable planar registration. They show a framed farm tractor, a framed farm truck, a carrier vehicle in service, a royal limousine and a curved Trail bicycle tag. Seven formats have no confirmed matching photograph in this review.

| Format | Evidence gap |
| --- | --- |
| 1908 · porcelain (doubtful) | Identification and complete registration of the damaged porcelain object are uncertain. |
| Commercial flag 2008 · AA-9999 | BCpl8s reports the single well by AL-8433. Its illustrated AL-1132 has separate wells. |
| Flag Repairer · REPAIRER | The chapter illustrates REPAIRMAN. A corresponding REPAIRER photograph is unconfirmed. |
| 1936–37 · doctor 19-000 | The reserved number block is documented. A matching 1936–37 doctor plate is unconfirmed. |
| 1930 · red-bordered (Golden) | The Golden allocation is documented. The illustrated 1930 example is an Alberta plate. |
| Veteran · passenger (divided well) | A correctly dated, issued passenger example with both matching wells is unconfirmed. |
| 1920 · Thai reproduction | The original catalogue citation is unavailable. A matching Thai-made example is unconfirmed. |

## Reproduce the guide

Use Node with the repository dependencies, Inkscape, and Python with OpenCV, NumPy, Pillow and ReportLab. The PDF generator uses DejaVu Sans for the illustrated overview. The reference cache is external to the repository. The fetch option verifies the recorded SHA-256 digest of every original used in a registered comparison. The five unregistered originals are also verified and cached for their PDF rows.

```sh
node scripts/render-bc-family-comparisons.mjs /tmp/bc-family-renders
python scripts/compare-bc-families.py --fetch --photos /tmp/bc-family-photos --renders /tmp/bc-family-renders --ledger docs/research/bc-family-comparison/measurements.json
python scripts/report-bc-families.py /tmp/bc-family-renders /tmp/bc-family-photos docs/research/bc-family-comparison
```

To regenerate the three measured die profiles and the fourteen crop records, run the command below after registration and then repeat the export and comparisons.

```sh
python scripts/trace-bc-family-glyphs.py /tmp/bc-family-renders
```
