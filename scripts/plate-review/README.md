# Plate review

What this work found, what it assumes and how it got there: [B.C. font sets](../../docs/bc-font-sets.md).

Checks every B.C. plate against its photograph. One command renders all the designs, fetches and
rectifies the photographs, measures layout and stroke weight, and writes contact sheets:

```sh
python3 -m venv /tmp/venv && /tmp/venv/bin/pip install opencv-python-headless numpy pillow
PYTHON=/tmp/venv/bin/python scripts/plate-review/review.sh /tmp/review              # all, about 40 s
PYTHON=/tmp/venv/bin/python scripts/plate-review/review.sh /tmp/review 1952 1967    # a few, larger
```

| Output | What it holds |
| --- | --- |
| `sheets/*.jpg` | Photograph beside reconstruction, by family (or `selection-*.jpg` for named formats) |
| `measurements.json` | Per plate: how far the serial's left edge, right edge and baseline are from the photograph, in 1/300 of the plate width; cap-height ratio; mean outline overlap |
| `runs.json` | Stroke weight of every letter, and the words whose letters disagree |

## Which letters are off: the overlap

`measurements.json` judges a plate by its serial. The overlap judges every letter: each one is drawn in a
colour of its own, looked for in the photograph near where it was drawn, and compared outline to outline.

```sh
elements.mjs <work>/renders 1440     # one coloured label image per plate, and what each colour is
overlap.py <work>                    # per letter: how far off, how much larger or smaller, heavier, or differently shaped
corrections.py <work>                # the list to correct, worst line first (corrections.json)
```

A line is off when it sits more than 2.5/300 of the plate width from its photograph, is more than 4% off in
width or 6% in height, more than 16% off in weight, or when its outlines stray more than 2.4% of the letter
height. Those are middle values, so single letters are judged too: one that sits apart from its line, or does not
match while the rest of the line reads clearly, puts the line on the list (`letters`, named in `odd`). A line marked
`unclear` was not confirmed either way. Plates with no recorded corners are found by their outline, or by the frames in `frames.json`.

## Which letters are the same: the faces

`families.py <work> grouped` asks, line by line, which alphabet a photographed line resembles most, leaving
that plate's own photograph out of the alphabets it is compared with. Two dies share a face when their lines
cannot be told apart. `src/templates/dies/faces.json` records the answer, and `families-grouped.json` lists the
lines that look more like another face than like their own.

`trace-faces.py <work> src/templates/dies/face-outlines.json proof.png` then draws each letter of a face once,
from the median of all its photographs. A letter needs three photographs that agree, or two that agree closely.

`trace-serials.py <photos> src/templates/dies/face-outlines.json [measure]` draws the flag-era serials the same way,
but from about 400 BCpl8s photographs of plates, most of them not in the review. `serial-photos.json` lists them under
the alphabet each plate shows. With `measure` it prints how far every plate's letters lie from each of the four
alphabets, as a percentage of the letter height; a plate marked `!!` lies nearer another one than its own.
`trace-faces.py` leaves these faces alone.

`early-figures.py src/templates/dies` draws the 1924–32 slanted serial, the 1918, 1920 and 1924–39 dates and the 1923 BC, by hand over
their photographs: too few clean plates survive to average the wear away. `trace-faces.py` leaves these faces alone.

`trace-oakalla.py <work> src/templates/dies/face-outlines.json [proof.png]` draws the Oakalla serials of 1955–78 at three
times that size, so their millimetre-round corners survive: the full-size set, and the finer set of the small municipal,
motorcycle and motor-carrier plates. `trace-years.py <photos> src/templates/dies/face-outlines.json [proof.png]` cuts the
small year figures straight from the paint of the plates listed in `year-photos.json`; `src/templates/bc/year-figures.ts`
says which set each year was struck with. `trace-faces.py` leaves both alone.

## Where each line sits: the placements

`place.py <work>` turns the overlap into `src/templates/dies/placements.json`: per line, a shift, a size, and
each letter's own place (wording) or the spread and gaps (serials, which people edit). Repeat render, elements,
overlap and `place.py <work> selection` with the plates listed in `moving.txt`; then `place.py <work> settle`
keeps the best round of each line, or none at all if the recipe already matched best. To start again, empty
the table to `{}` and remove `<work>/history.json`. Placements are tied to the recipe's own anchor: move a
line in a recipe and its placement no longer applies, so measure it again.

## Crisp or soft: the pressing

`press-edges.py <work> [--write]` measures how gently the sheet bends round each plate's serial, by asking whether
a tight or a gentle bend explains more of the photograph's shading. It checks itself against the plates whose pressing BCpl8s records,
says nothing where the photograph is unclear, and writes `src/model3d/photographed-pressing.json`. Run it after `elements.mjs`.
It needs `scipy` as well.

## Other scripts

`weigh-research.mjs` weighs the traced research outlines into `src/templates/dies/research-weights.json`.
The renderer uses those weights to keep a word in one stroke weight: it rejects traces whose counters
filled in, borrows letters only from a source of similar weight, and draws anything still missing at the
weight of the letters beside it. Run it again when the research registry is rebuilt.

`trace-stamps.py` turns characters on squared-up photographs into filled die outlines; `municipal-stamps.json`
is the spec behind `src/templates/dies/municipal-stamp-outlines.json` (needs `potracer` as well).

A photograph is one plate. Correct a recipe when several plates, or a plate and its neighbours in the
same die family, agree; do not chase one plate's stamping error.
