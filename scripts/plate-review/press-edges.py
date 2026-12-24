"""How gently the sheet bends round the letters of every photographed plate: crisp, or soft.

    python scripts/plate-review/press-edges.py <work> [--write]     (after elements.mjs; about a minute on four cores)

Each serial is cut out of its rectified photograph and its paint found. A pressed slope is built over that paint twice,
bent as tightly as between steel dies (0.8 mm) and as gently as against rubber (1.5 mm). The light in the photograph is
unknown, so it is fitted on half the letters and each slope is scored on the other half: how much more of the shading it
explains than paint alone. `lean` is the gentle score less the tight one.
Plates whose pressing BCpl8s records set the limits, CRISP and SOFT; between them the photograph does not tell, and this
does not guess. Six early flag plates pressed between steel dies lean -0.026 to -0.007, and nine in ten of 73 later ones
pressed against rubber lean +0.015 or more.
Writes <work>/press-edges.json, and with --write src/model3d/photographed-pressing.json.
"""
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import cv2
import numpy as np
from scipy import ndimage as nd

sys.argv, ARGS = sys.argv[:2], sys.argv[2:]
from overlap import W, WORK, rectified

ROOT = Path(__file__).resolve().parents[2]
PX = 4.  # samples per mm
SHOULDER, STEEL, RUBBER = 3, .8, 1.5  # the best fits to photographs; pressing.ts draws both a little tighter
CRISP, SOFT = 0., .015


def paint(lab, drawn):
    """Soft coverage of the paint, found by the colours under the drawn letters and beside them."""
    v = cv2.GaussianBlur(lab, (0, 0), 1).reshape(-1, 3)*[.6, 1, 1]
    on = drawn.ravel()
    if on.sum() < 400 or (~on).sum() < 400:
        return None
    ink, sheet = np.median(v[on], 0), np.median(v[~on], 0)
    axis = ink-sheet
    if np.linalg.norm(axis) < 14:
        return None
    m = np.clip((v-sheet) @ axis/(axis @ axis)*3-1, 0, 1).reshape(drawn.shape).astype(np.float32)
    for value, area in ((0, 15), (1, 8)):  # drop specks, then fill scratches, by area in mm2
        n, parts, stats, _ = cv2.connectedComponentsWithStats(((m <= .5) if value else (m > .5)).astype(np.uint8))
        for i in range(1, n):
            if stats[i, 4] < area*PX*PX:
                m[parts == i] = value
    return m


def distance(m):
    """mm from the paint's edge, negative inside it."""
    b = cv2.GaussianBlur(m, (0, 0), .8) > .5
    d = (nd.distance_transform_edt(~b)-nd.distance_transform_edt(b)).astype(np.float32)
    return cv2.GaussianBlur(d, (0, 0), .8).astype(np.float64)/PX


def shading(d, soft):
    """What light can do to this shape: its slopes, and how far its neighbours stand over it."""
    h = 1.5*np.clip(cv2.GaussianBlur(np.clip(.8-d/SHOULDER, 0, 1), (0, 0), soft*PX), 0, 1)
    s = cv2.GaussianBlur(h, (0, 0), .25*PX)
    gx, gy = (cv2.Sobel(s, cv2.CV_64F, *a, ksize=3)/8*PX for a in ((1, 0), (0, 1)))
    n = 1/np.sqrt(1+gx*gx+gy*gy)
    x, y = -gx*n, -gy*n
    sky = [cv2.GaussianBlur(h, (0, 0), r*PX)-h for r in (.8, 2, 4)]
    return np.stack([x, y, 1-n, x*x-y*y, x*y, x*n-x, y*n-y, *sky], -1)


def explained(d, light, soft):
    H, X = d.shape
    yy, xx = np.mgrid[0:H, 0:X]
    use = (np.abs(d) > .32) & (d < 5) & (d > -4) & ((yy+xx) % 2 == 0)  # not the blurred edge of the paint itself
    b = int(3*PX)
    use[:b] = use[-b:] = False
    use[:, :b] = use[:, -b:] = False
    shape, half = shading(d, soft), (xx/X*8).astype(int) % 2
    lost = flat = 0
    for side in (d < 0, d >= 0):
        q = use & side
        a = np.concatenate([np.ones((q.sum(), 1)), (xx/X)[q][:, None], (yy/H)[q][:, None], shape[q]], 1)
        v = np.clip(light[q], *np.percentile(light[q], [1, 99]))
        for fold in (0, 1):
            t = half[q] == fold
            w = np.ones(t.sum())
            for _ in range(4):  # rust and scratches count for less each time
                c = np.linalg.solve((a[t]*w[:, None]).T @ a[t]+1e-3*np.eye(a.shape[1]), (a[t]*w[:, None]).T @ v[t])
                e = v[t]-a[t] @ c
                w = 1/(1+(e/(3*1.48*np.median(np.abs(e))+1e-9))**2)
            c0 = np.linalg.lstsq(a[t][:, :3], v[t], rcond=None)[0]
            loss = lambda e: np.minimum(np.abs(e)/np.std(v), 2.).sum()
            lost += loss(v[~t]-a[~t] @ c)
            flat += loss(v[~t]-a[~t][:, :3] @ c0)
    return 1-lost/flat


def measure(row):
    key = row['format']
    serial = [e for e in json.loads((WORK/f'renders/{key}.elements.json').read_text()) if e['role'].startswith('serial') and e['char'] not in '-· ']
    got = rectified(row) if serial and row.get('corners') else None
    if got is None or got[1] < .6:  # too few pixels in the photograph
        return None
    lab, mm = got[0], row['size']['width']
    pad, k = 5*W/mm, PX*mm/W
    x0, y0 = (max(0, int(min(e['box'][i] for e in serial)-pad)) for i in (0, 1))
    x1, y1 = (int(max(e['box'][i]+e['box'][i+2] for e in serial)+pad) for i in (0, 1))
    drawn = cv2.imread(str(WORK/f'renders/{key}.labels.png'), cv2.IMREAD_UNCHANGED)[:lab.shape[0], :, 3]
    lab, drawn = lab[y0:y1, x0:x1], (drawn[y0:y1, x0:x1] > 127).astype(np.uint8)
    size = round(lab.shape[1]*k), round(lab.shape[0]*k)
    lab, drawn = (cv2.resize(a, size, interpolation=cv2.INTER_AREA) for a in (lab, drawn))
    m = paint(lab, drawn > 0)
    if m is None or ((m > .5) & (drawn > 0)).sum() < .6*((m > .5) | (drawn > 0)).sum():
        return None
    light = (cv2.cvtColor(cv2.cvtColor(lab.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), cv2.COLOR_BGR2GRAY)/255.)**2.2
    d = distance(m[:, :760])
    crisp, soft = (float(explained(d, light[:, :760], s)) for s in (STEEL, RUBBER))
    if max(crisp, soft) < .12:  # the photograph shows no relief to speak of
        return None
    return {'format': key, 'die': serial[0].get('die'), 'crisp': round(crisp, 3), 'soft': round(soft, 3), 'lean': round(soft-crisp, 3)}


if __name__ == '__main__':
    rows = [r for r in json.loads((WORK/'renders/index.json').read_text()) if r.get('image')]
    with ProcessPoolExecutor(int(os.environ.get('JOBS', os.cpu_count()))) as pool:
        found = [r for r in pool.map(measure, rows, chunksize=4) if r]
    (WORK/'press-edges.json').write_text(json.dumps(found, indent=1))
    told = lambda r: 'steel' if r['lean'] <= CRISP else 'rubber' if r['lean'] >= SOFT else None
    recorded = dict(re.findall(r"'([\w-]+)': \{ method: '(\w+)', basis: 'recorded'", (ROOT/'src/model3d/pressing.ts').read_text()))
    known = [r for r in found if r['die'] in recorded]
    print(f"{len(found)} plates measured: {sum(told(r) == 'steel' for r in found)} crisp, {sum(told(r) == 'rubber' for r in found)} soft, {sum(told(r) is None for r in found)} undecided")
    print(f"of {len(known)} whose pressing is recorded, {sum(told(r) == recorded[r['die']] for r in known)} agree; against:", *[f"{r['format']} {r['lean']:+}" for r in known if told(r) not in (None, recorded[r['die']])])
    if '--write' in ARGS:
        lines = [f'  {json.dumps(r["format"])}: {json.dumps([r["die"], told(r)])}' for r in sorted(found, key=lambda r: r['format']) if told(r) and r['die'] and r['die'] not in recorded]
        (ROOT/'src/model3d/photographed-pressing.json').write_text('{\n'+',\n'.join(lines)+'\n}\n')
        print(len(lines), 'written')
