# British Columbia Industrial Vehicle plates

The BCpl8s Industrial Vehicle chapter has 54 distinct source images. X67-870 appears twice, and one envelope photograph shows both plates of the XH958 pair. The 55 specimen views here cover nine X and XH formats, including the plate on a road roller. Each view has its own source link in the comparison PDF. The inventory records original file hashes, collection credits, specimen settings and four registration corners. [Source gallery](https://www.bcpl8s.ca/IndustrialVehicle.htm) · [Illustrated comparison](comparison.pdf) · [Specimen inventory](../../../src/regions/canada/bc-industrial-specimens.json)

## Lettering and spacing

| Specimens | Findings used in the reconstruction |
| --- | --- |
| 1957–63 X and 1958–59 XH | The 1958 centenary inscriptions change both the serial height available and the placement of the province name. XH·896 has a prefix dot. The 1959 pair reads XH958 without a dot. The 1963 X1·122 has a wider gap around the dot. The gallery has no 1960 plate photograph. |
| 1964–71 X | The two-digit year moves from the bottom right to the top right. On the later layouts the century and year flank BEAUTIFUL, with BRITISH and COLUMBIA separated below. |
| 1972–76 X | Both 1972 and 1973 have a raised dot. The photographed 1973 X42·042 exceeds the chapter's tabulated upper bound. The 1974 orange base has a split date and lower sticker locations. The 1975 X 46041 has five consecutive figures, while the 1976 X 00·521 has a dot and paired upper sticker boxes. |
| 1979 green base | The chapter attributes X50-000 through X69-999 to ACME and X70-000 through X73-999 to High Signs. The automatic die changes with the serial block. The X70·123 photograph supplies the High Signs X, 0, 1, 2, 3 and 7. The other five digits inherit the selected die profile. The green slogan and split province lettering have their own traced faces, and the bottom sticker frame sits left of centre. |
| 1985–2015 flag specimens | The blue serial runs straddle the flag. The gallery shows several digit faces, a serif screened slogan and two arrangements of day and month/year stickers. Later photographed serials beyond the chapter's allocation table are accepted individually. |

The year attached to a gallery image can identify the renewal. For example, X70·123 belongs to the 1983 serial block and carries a February 1985 sticker. Unreadable controls are illustrative. The independent decal review records 25 sticker-bearing plates, including the 1978 sticker crossing the H of BRITISH on X40·231. [Decal observations and source guide](decals.md)

## Reading the comparison

Each PDF row shows the original with a magenta outline of the selected plate, the rectified photograph, the exported PlateForge design and a 50% overlay. Registration maps the four estimated outer shell corners to the native proportions of the exported plate. The two plates on the XH958 envelope have independent registrations. The application’s **Compare overlay** control lets the reader vary the blend. Perspective, worn or bent edges, paint spread, reflections, colour balance and small source images limit the precision of these comparisons.

The measurement ledger pairs complete serial letters and digits from left to right. It contains 283 pairs from 52 views. The median distance between corresponding centres is 2.50 units on a 300-unit plate width. After centring each glyph and uniformly scaling it to the same height, the median intersection-over-union of the two ink masks is 0.868. This latter measure describes shape and omits position. Some of the same photographs supplied the master outlines, so these values describe fit within this gallery. The photographs of rusted X481, reflective X3·011 and the road roller were reviewed visually. Their image quality prevented reliable automated measurement. [Per-occurrence measurements](measurements.json) · [Source boxes for the outlines](glyph-sources.json)

## Reproduce the evidence

Install the repository's npm dependencies, Python with OpenCV, NumPy, Pillow and ReportLab, and an Inkscape executable. Run the following from the repository root. The fetch option populates a local cache and checks each original against the recorded SHA-256 digest.

```sh
node scripts/render-industrial-specimens.mjs /tmp/industrial-renders
python scripts/review-industrial-plates.py --fetch \
  --photos /tmp/industrial-photos --renders /tmp/industrial-renders \
  --pdf /tmp/industrial-comparison.pdf --measurements /tmp/industrial-measurements.json
```

The historical tracing frame is recorded with the master crops so the serial and inscription outlines reproduce from the original photographs. The comparison above uses the revised shell registration. [Master trace registrations](trace-registrations.json)

To regenerate the outlines in the source tree, run `python scripts/trace-industrial-faces.py /tmp/industrial-photos`, then repeat the rendering and comparison commands above.
