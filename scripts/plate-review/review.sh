#!/bin/sh
# Render every B.C. plate, then compare them (or only the named formats) with their photographs.
#   scripts/plate-review/review.sh <work dir> [format ids...]
# PYTHON needs opencv-python-headless, numpy and pillow.
set -e
work=$1; shift
cd "$(dirname "$0")/../.."
node scripts/render-bc-family-comparisons.mjs "$work/renders"
node scripts/plate-review/raster.mjs "$work/renders" 720 "$@"
"${PYTHON:-python3}" scripts/plate-review/compare.py "$work" "$@"
node scripts/plate-review/measure-runs.mjs "$work/renders" "$work/runs.json"
