"""Photograph beside reconstruction, for every B.C. plate or a few: contact sheets and layout measurements.

    scripts/plate-review/review.sh <work> [format ids...]

Photographs are fetched once into <work>/photos and checked against their recorded SHA-256. Each sheet
row pairs the rectified photograph (or the whole one, where no corners are recorded) with the render.
<work>/measurements.json lists, per format, each serial character's box in the photograph and in the
render, in units of 1/300 of the plate width, and the summary a recipe can act on: how far the run's
left edge, right edge, baseline and cap height are from the photographed plate. Nothing here is bundled.
"""
import concurrent.futures as cf
import hashlib
import importlib.util
import json
import statistics as st
import sys
import urllib.request
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('families', ROOT/'scripts/compare-bc-families.py')
families = importlib.util.module_from_spec(spec)
spec.loader.exec_module(families)

WORK, ONLY = Path(sys.argv[1]), set(sys.argv[2:])
RENDERS, PHOTOS, SHEETS = WORK/'renders', WORK/'photos', WORK/'sheets'
for folder in (PHOTOS, SHEETS):
    folder.mkdir(parents=True, exist_ok=True)
SOURCES = families.originals()
CELL = (430, 250) if ONLY else (330, 200)


def flatten(img, ground=235):
    if img.ndim == 3 and img.shape[2] == 4:
        a = img[:, :, 3:]/255
        return (img[:, :, :3]*a + ground*(1-a)).astype(np.uint8)
    return img


def photograph(row):
    url = row.get('image')
    if not url:
        return None, 'no photograph'
    try:
        if url in SOURCES:
            img = families.cached_source(url, SOURCES[url], PHOTOS, True)
        else:
            file = PHOTOS/hashlib.sha256(url.encode()).hexdigest()[:24]
            if not file.exists():
                file.write_bytes(urllib.request.urlopen(url, timeout=30).read())
            img = cv2.imread(str(file))
    except Exception as error:  # one missing photograph must not stop the sheet
        return None, f'photograph unavailable: {error}'
    if not row.get('corners'):
        return img, 'photograph only'
    return families.register(img, row['corners'], round(720*row['size']['height']/row['size']['width'])), 'registered'


def compare(row):
    key = row['format']
    photo, status = photograph(row)
    render = flatten(cv2.imread(str(RENDERS/f'{key}.png'), cv2.IMREAD_UNCHANGED))
    out = {'format': key, 'family': row['family'], 'serial': row['parts'].get('serial', ''), 'status': status}
    if photo is not None:
        cv2.imwrite(str(RENDERS/f'{key}.source.jpg'), photo, [1, 90])
    if status == 'registered':
        mask = cv2.imread(str(RENDERS/f'{key}.mask.png'), cv2.IMREAD_UNCHANGED)
        h = min(len(photo), len(render), len(mask))
        glyphs = families.measure(photo[:h], render[:h], mask[:h, :, 3], out['serial'])
        if glyphs:
            a, b = [g['sourceBox'] for g in glyphs], [g['renderBox'] for g in glyphs]
            low, tall = lambda s: st.median(y+h for _, y, _, h in s), lambda s: st.median(h for *_, h in s)
            out |= {'left': round(b[0][0]-a[0][0], 2), 'right': round(b[-1][0]+b[-1][2]-a[-1][0]-a[-1][2], 2),
                    'baseline': round(low(b)-low(a), 2), 'cap': round(tall(b)/tall(a), 3),
                    'shape': round(st.mean(g['shapeIoU'] for g in glyphs), 3), 'glyphs': glyphs}
    return out, photo, render


def cell(img):
    w, h = CELL
    canvas = np.full((h, w, 3), 235, np.uint8)
    if img is not None:
        k = min((w-6)/img.shape[1], (h-6)/img.shape[0])
        img = cv2.resize(img, (max(1, int(img.shape[1]*k)), max(1, int(img.shape[0]*k))), interpolation=cv2.INTER_AREA)
        y, x = (h-img.shape[0])//2, (w-img.shape[1])//2
        canvas[y:y+img.shape[0], x:x+img.shape[1]] = img
    return canvas


rows = [r for r in json.loads((RENDERS/'index.json').read_text()) if not ONLY or r['format'] in ONLY]
groups, measured = {}, []
with cf.ThreadPoolExecutor(4) as pool:
    for row, (out, photo, render) in zip(rows, pool.map(compare, rows)):
        measured.append(out)
        title = np.full((20, 2*CELL[0], 3), 255, np.uint8)
        note = f" L{out['left']:+} R{out['right']:+} B{out['baseline']:+} cap{out['cap']}" if 'left' in out else ''
        cv2.putText(title, f"{row['format']} {out['serial']}{note}", (4, 14), 0, .42, (0, 0, 0), 1, cv2.LINE_AA)
        groups.setdefault('selection' if ONLY else row['family'], []).append(np.vstack([title, np.hstack([cell(photo), cell(render)])]))
for name, cells in groups.items():
    for k in range(0, len(cells), 15):
        page = cells[k:k+15]
        across = 2 if ONLY else 3
        page += [np.full_like(page[0], 255)]*(-len(page) % across)
        cv2.imwrite(str(SHEETS/f'{name}-{k//15+1}.jpg'), np.vstack([np.hstack(page[j:j+across]) for j in range(0, len(page), across)]), [1, 88])
(WORK/('selection.json' if ONLY else 'measurements.json')).write_text(json.dumps(measured, indent=1)+'\n')
done = [m for m in measured if 'left' in m]
print(len(measured), 'plates,', len(done), 'measured.', *(f"median |{k}| {st.median(abs(m[k]) for m in done):.2f}" for k in ('left', 'right', 'baseline') if done),
      f"shape {st.mean(m['shape'] for m in done):.3f}" if done else '')
