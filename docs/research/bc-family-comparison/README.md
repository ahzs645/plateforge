# B.C. plate families in photographs

The guide covers all 455 formats in the 16 PofBC plate families. Each row pairs the selected catalogue design with one photographed example where available. The viewer offers 497 selectable examples, including the detailed Industrial Vehicle gallery. Photographs are credited to BCpl8s and the named collections in the individual records, except for the project contributor’s 1972 Motor Carrier photograph.

[Six illustrated examples](examples.jpg) · [Independent decal review and PDF](../bc-industrial-related/decals.md) · [Industrial Vehicle gallery](../bc-industrial/README.md)

![Six examples with original photographs, rectified views and overlays where available](examples.jpg)

## Visual guide

Open a family PDF to see every format. Each row shows the original photograph with the shell outlined, the rectified photograph, the PlateForge reconstruction and their 50% overlay. Rows without a reliable registration show the available original and reconstruction. A title links to the historical chapter. The photograph links to the original whenever it is hosted online.

| Family PDF | Formats | Matched photos | Overlays | Serials measured |
| --- | ---: | ---: | ---: | ---: |
| [Passenger](passenger.pdf) | 87 | 86 | 84 | 69 |
| [Commercial truck](commercial.pdf) | 20 | 19 | 19 | 16 |
| [Farm tractor & farm truck](farm.pdf) | 15 | 15 | 13 | 12 |
| [Trailers](trailer.pdf) | 27 | 27 | 27 | 21 |
| [Motorcycle](motorcycle.pdf) | 12 | 12 | 12 | 12 |
| [Dealer & trade](trade.pdf) | 19 | 18 | 18 | 16 |
| [Industrial & logging](industrial.pdf) | 23 | 23 | 23 | 19 |
| [Carrier & prorate](carrier.pdf) | 31 | 31 | 29 | 22 |
| [Specialty & optional](specialty.pdf) | 34 | 33 | 33 | 23 |
| [Consular](consular.pdf) | 5 | 5 | 5 | 5 |
| [Amateur radio](ham-radio.pdf) | 13 | 13 | 12 | 12 |
| [Government & official](official.pdf) | 27 | 25 | 22 | 12 |
| [Events & ceremonial](events.pdf) | 17 | 17 | 15 | 8 |
| [Municipal & exempt](municipal.pdf) | 67 | 67 | 62 | 49 |
| [Bicycle](bicycle.pdf) | 40 | 40 | 19 | 18 |
| [Samples, prototypes & props](samples.pdf) | 18 | 17 | 17 | 14 |
| **Total** | **455** | **448** | **410** | **328** |

## Lettering and spacing

Fourteen painted character shapes were traced from motorcycle plates 1542 and 127000 and amateur-radio plate VE7APF. Those faces apply to the matching 1949 motorcycle layout, 1973 motorcycle issue and ACME amateur-radio base. Unobserved characters retain the existing profile. On motorcycle 127000, the rectified photograph also locates the wider B.C.-73 inscription above the digits and the raised baseline of MOTORCYCLE below them. The 1936 commercial CA-57 uses its wide dash and the extra space on either side visible in the original. The 1979 commercial reconstruction now shows the two raised dots on 15·17·FB. The Cominco example CL·786 has its photographed centre dot. The logging expiry stamp or printed strip follows the registration block and stays independent of any renewal sticker. [Glyph crop ledger](glyph-crops.json) · [Originals and registration corners](../../../src/regions/canada/bc-family-specimens.json)

Offsets below measure the distance between corresponding character centres. One unit is one three-hundredth of the plate width. These are fits to the same source photograph before and after each correction.

| Plate | Before | After |
| --- | ---: | ---: |
| Commercial 1936–48 · C · CA-57 | 29.02 | 2.95 |
| Trailer floater 1979 base · 66-358 | 22.14 | 5.61 |
| Motorcycle 1949–72 · 1542 | 20.55 | 0.86 |
| Motorcycle 1973 · 127000 | 8.42 | 0.79 |
| 1984 Logging · quarterly expiry · T01-601 | 20.81 | 3.04 |
| 1979–80 Prorate · 19 PRORATE yy · P13-143 | 16.33 | 5.97 |
| 1948 · government E · E-836 | 24.49 | 1.19 |
| Chilliwhack · 1955 · black on yellow · 00 | 19.4 | 5.84 |
| 1979 Special Agreement · CL-786 | 10.05 | 2.3 |

The measurement script paired 1,591 visible characters across 328 representative plates. Median centre displacement across those characters is 5.9 units on a 300-unit plate width. Character shape overlap is measured after centring each mask and normalizing its height. It compares painted outlines separately from letter position. The ledger records signed offsets, bounding boxes and mask intersection-over-union for every accepted pair. [Measurements](measurements.json) · [Calibration results](calibration.json)

## Limits of the comparison

Registration uses a projective transform from the original photograph to the drawing’s aspect ratio. The four points are intersections of the visible outer shell edges, estimated along their straight portions when the corners are rounded. An applied sticker, embossed rim, mounting frame or photograph boundary can fall at a different position. Points are stored clockwise from the upper left in a 300 × 150 coordinate system on the original image. Both the interactive viewer and the PDF show their positions on the original. Each rectified output retains its own design’s aspect ratio, including loose vertical tabs. Where the original dimensions are unknown, the comparison inherits the catalogue’s proportions. Reflections, borders, perspective, paint loss and contact between a glyph and nearby artwork can move a mask edge. Quarterly logging strips differ in colour, punctuation and overprinting between runs. The strip model uses the blue variant and the punctuation on the selected March 1987 example. The script keeps a serial only if the count, height and position of its segmented characters agree with the editable registration. An overlap is a visual comparison, not evidence of a particular manufacturer. Colour is uncalibrated.

38 representative photographs are available for visual inspection only. These include curved and damaged shells, framed plates, small in-service views and shaped bicycle or municipal tags without four established rectangular landmarks. The individual rows explain these limits. Seven formats have no confirmed matching photograph in this review.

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

Use Node with the repository dependencies, Inkscape, and Python with OpenCV, NumPy, Pillow and ReportLab. The PDF generator uses DejaVu Sans for the illustrated overview. The reference cache is external to the repository. The fetch option verifies the recorded SHA-256 digest of every original used in a registered comparison. The same hash verification covers the photo-only rows.

```sh
node scripts/render-bc-family-comparisons.mjs /tmp/bc-family-renders
python scripts/compare-bc-families.py --fetch --photos /tmp/bc-family-photos --renders /tmp/bc-family-renders --ledger docs/research/bc-family-comparison/measurements.json
python scripts/report-bc-families.py /tmp/bc-family-renders /tmp/bc-family-photos docs/research/bc-family-comparison --offline /tmp/bc-overlays.html
```

To regenerate the three measured die profiles and the fourteen crop records, run the command below after registration and then repeat the export and comparisons.

```sh
python scripts/trace-bc-family-glyphs.py /tmp/bc-family-renders
```
