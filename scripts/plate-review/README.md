# Plate review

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

`weigh-research.mjs` weighs the traced research outlines into `src/templates/dies/research-weights.json`.
The renderer uses those weights to keep a word in one stroke weight: it rejects traces whose counters
filled in, borrows letters only from a source of similar weight, and draws anything still missing at the
weight of the letters beside it. Run it again when the research registry is rebuilt.

`trace-stamps.py` turns characters on squared-up photographs into filled die outlines; `municipal-stamps.json`
is the spec behind `src/templates/dies/municipal-stamp-outlines.json` (needs `potracer` as well).

A photograph is one plate. Correct a recipe when several plates, or a plate and its neighbours in the
same die family, agree; do not chase one plate's stamping error.
