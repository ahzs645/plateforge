"""Rebuild the Industrial Vehicle painted faces from reviewed source boxes.

Pass the checked photo cache used by review-industrial-plates.py. That review
also produces the photograph/render overlay and per-occurrence comparisons.
"""
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import cv2
import numpy as np

spec = importlib.util.spec_from_file_location('industrial_review', Path(__file__).with_name('review-industrial-plates.py'))
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)
cache = Path(sys.argv[1])
rows = json.loads(review.INVENTORY.read_text())
ledger = json.loads((review.ROOT/'docs/research/bc-industrial/glyph-sources.json').read_text())
# Independent measured advances, in cap-height units. Numeral 1 retains its slot.
advances = {'early':49, 'annual':48, 'acme':43, 'highSigns':50, 'flagEarly':47, 'flagMiddle':47, 'flagLate':52}
registered = {}
# These crops describe the historical 1200 x 600 tracing workspace. Keep that
# mapping with its master boxes when the display photograph is re-registered.
trace_corners = json.loads((review.ROOT/'docs/research/bc-industrial/trace-registrations.json').read_text())


def photo(row):
    path = cache/Path(row['source']).name
    if hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
        raise ValueError(f'Unexpected source image: {path}')
    return review.rectify(cv2.imread(str(path)), trace_corners[row['source']], 1200, 600)


def outlines(mask, scale, dx=0, dy=0, smooth=0):
    pad = 10
    padded = cv2.copyMakeBorder(mask, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    if smooth:
        padded = cv2.GaussianBlur(padded, (0, 0), smooth)
    contours, _ = cv2.findContours(np.uint8(padded > 127), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    paths = []
    for contour in contours:
        if abs(cv2.contourArea(contour)) < (4 if smooth == 0 else max(6, mask.size * .004)):
            continue
        points = cv2.approxPolyDP(contour, max(.65, smooth * .52), True).reshape(-1, 2)
        if len(points) < 3:
            continue
        paths.append('M' + ' L'.join(f'{(x-pad)*scale+dx:.1f} {(y-pad)*scale+dy:.1f}' for x,y in points) + ' Z')
    return ' '.join(paths)


def ink_mask(signal):
    lo, hi = np.percentile(signal, [2, 96])
    scaled = np.uint8(np.clip(255 * (signal-lo)/max(1, hi-lo), 0, 255))
    return cv2.threshold(scaled, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]


masters = {}
for master, letters in ledger.items():
    glyphs = {}
    for char, source in letters.items():
        name = source['source']
        if name not in registered:
            row = next(row for row in rows if row['source'] == name)
            registered[name] = review.serial_signal(photo(row), row)[0]
        signal = registered[name]
        x, y, w, h = [round(n*4) for n in source['plateBox']]
        # Allow for the rounding of a reviewed box, then isolate the largest face.
        margin = 4
        patch = ink_mask(signal[y-margin:y+h+margin, x-margin:x+w+margin])
        _, labels, stats, _ = cv2.connectedComponentsWithStats(patch)
        k = 1 + np.argmax(stats[1:,cv2.CC_STAT_AREA])
        l, t, width, height, _ = stats[k]
        mask = np.uint8(labels[t:t+height, l:l+width] == k) * 255
        scale = 100 / height
        advance = advances.get(master, round(width*scale, 2))
        path = outlines(mask, scale, dx=(advance-width*scale)/2, smooth=max(.65,height*.012))
        glyphs[char] = {'advance':advance, 'fill':True, 'paths':[path]}
    masters[master] = glyphs
destination = review.ROOT/'src/templates/dies/bc-industrial-outlines.json'
destination.write_text(json.dumps(masters, indent=1)+'\n')

# The screened flag-base slogan is a fixed inscription, preserving its native
# letter spacing, including the lowercase dots. Do not respace it as a new font.
row = next(row for row in rows if row['parts']['serial'] == 'X1-0265')
signal = review.serial_signal(photo(row), row)[0]
mask = ink_mask(signal[19*4:40*4, 29*4:276*4])
destination = review.ROOT/'src/templates/bc/industrial-flag-slogan.json'
destination.write_text(json.dumps({'width':247, 'height':21, 'path':outlines(mask, .25)}, indent=2)+'\n')
