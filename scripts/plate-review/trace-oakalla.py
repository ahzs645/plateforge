"""Draw the Oakalla serial alphabet, 1955–78, at the full sharpness of its photographs.

    python scripts/plate-review/trace-oakalla.py <work> src/templates/dies/face-outlines.json [proof.png]
                                                                         (after overlap.py on the Oakalla plates)

trace-faces.py takes the median of every photograph at 120 pixels a letter. That is right for small wording, but the
serial's corners are only a millimetre round, and the shop had several stamps of each figure (the middle of a 5 or the
bar of a 4 sits higher on some), so averaging them all rounds the corners off. Here each character is cut at 360 pixels,
and the median is taken of the few photographs that agree best, round whichever pattern
lies nearest all of them.
Photographs stay in <work>; only outlines are written.
"""
import importlib.util
import json
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import potrace

HERE, WORK, OUT = Path(__file__).resolve().parent, Path(sys.argv[1]), Path(sys.argv[2])
PROOF = sys.argv[3] if len(sys.argv) > 3 else None
sys.argv = ['overlap.py', str(WORK)]
spec = importlib.util.spec_from_file_location('overlap', HERE/'overlap.py')
overlap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(overlap)
cv2.setNumThreads(1)
NAME, SMALL = 'serial-oakalla', 'serial-oakalla-small'
LIBRARY = json.loads((HERE.parents[1]/'src/templates/dies/faces.json').read_text())
FACE, FINE = LIBRARY[NAME], LIBRARY[SMALL]
WORN = {'motorcycle-1974'}  # N28-405: chipped to the metal
CAP, W, H, UNIT, NEAREST, LEAST = 360, 420, 480, overlap.W/300, 9, .8


def small(plate, die):
    return plate in FINE['plates'] or die in FINE['dies']


def pool_of(die, char, plate):
    if char in {**FACE['own'], **FINE['own']}.get(die, '') and plate not in FINE['plates']:
        # The slab-topped 1 of the motorcycles came to the exempt plates in 1973.
        return SMALL if plate == 'municipal-exempt-1973' else die
    return SMALL if small(plate, die) else NAME


def disc(n):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def cut(job):
    row, letters = job
    photo = overlap.rectified(row)
    # The small plates' photographs are smaller too, and some of their figures are on soft ones only.
    if photo is None or photo[1] < (.09 if small(row['format'], letters[0]['die']) else LEAST):
        return []
    labels, out = cv2.imread(str(WORK/f"renders/{row['format']}.labels.png"), cv2.IMREAD_UNCHANGED), []
    elements = {e['n']: e for e in json.loads((WORK/f"renders/{row['format']}.elements.json").read_text())}
    s = CAP/(np.median([l['cap']*l['sy'] for l in letters])*UNIT)
    for l in letters:
        r, g, b = elements[l['n']]['colour']
        m = ((labels[:, :, 2] == r) & (labels[:, :, 1] == g) & (labels[:, :, 0] == b)).astype(np.float32)
        cx, cy = (l['at'][0]-l['dx'])*UNIT, (l['at'][1]-l['dy'])*UNIT
        view = cv2.warpAffine(photo[0], np.float32([[s, 0, W/2-cx*s], [0, s, H/2-cy*s]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        fx, fy = s*l['sx'], s*l['sy']
        drawn = (cv2.warpAffine(m, np.float32([[fx, 0, W/2-l['at'][0]*UNIT*fx], [0, fy, H/2-l['at'][1]*UNIT*fy]]), (W, H)) > .5).astype(np.uint8)
        ink, ground = cv2.erode(drawn, disc(25)) > 0, (cv2.dilate(drawn, disc(101)) > 0) & (cv2.dilate(drawn, disc(41)) == 0)
        if ink.sum() < 400 or ground.sum() < 400:
            continue
        a, b = np.median(view[ink], 0), np.median(view[ground], 0)
        axis = np.linalg.solve(np.cov(view[ink].T)+np.cov(view[ground].T)+np.eye(3)*10, a-b)
        field = np.clip(((view-b) @ axis)/max(1e-6, float((a-b) @ axis)), 0, 1).astype(np.float32)
        # The figure alone: not its neighbours, nor the rim or wording beside it.
        n, parts = cv2.connectedComponents((field > .5).astype(np.uint8))
        main = 1+int(np.argmax([((parts == i) & (drawn > 0)).sum() for i in range(1, n)])) if n > 1 else 0
        field *= cv2.dilate((parts == main).astype(np.uint8), disc(7))
        ys = np.where(field > .5)[0]
        if len(ys) and .9*CAP < np.ptp(ys) < 1.12*CAP:
            out.append((l['die'], l['char'], row['format'], (field*255).astype(np.uint8), photo[1] > .35 and row['format'] not in WORN))
    return out


def settle(img, ref):
    """`img` laid over `ref`: shifted, stretched and squared up, as two views of one stamp differ."""
    soft = [cv2.GaussianBlur(i, (0, 0), 4)[::2, ::2] for i in (ref, img)]
    warp = np.eye(2, 3, dtype=np.float32)
    try:
        _, warp = cv2.findTransformECC(*soft, warp, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-4), None, 5)
    except cv2.error:
        return 0, img
    warp[:, 2] *= 2
    laid = cv2.warpAffine(img, warp, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    return float(np.minimum(laid, ref).sum()/np.maximum(laid, ref).sum()), laid


def outline(mask, few, straight):
    big = cv2.GaussianBlur(cv2.resize(mask, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC), (0, 0), 8)
    if few:
        # Too few photographs to vote out a chip or a run of paint: mend the first and trim the second.
        big = cv2.copyMakeBorder((big > .5).astype(np.uint8), 60, 60, 60, 60, cv2.BORDER_CONSTANT)
        big = cv2.morphologyEx(cv2.morphologyEx(big, cv2.MORPH_CLOSE, disc(few)), cv2.MORPH_OPEN, disc(37))
        if straight:
            sides = [cv2.approxPolyDP(c, 11, True) for c in cv2.findContours(big, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(c) > 5000]
            big = cv2.fillPoly(np.zeros_like(big), sides, 1)
        big = cv2.GaussianBlur(big[60:-60, 60:-60].astype(np.float32), (0, 0), 9)
    n, lab, stats, _ = cv2.connectedComponentsWithStats((big > .5).astype(np.uint8))
    m = (lab == 1+int(np.argmax(stats[1:, 4]))).astype(np.uint8)
    n, holes, stats, _ = cv2.connectedComponentsWithStats(1-m)
    for j in range(1, n):
        if stats[j, 4] < 5000:
            m[holes == j] = 1
    ys, xs = np.where(m)
    m = m[ys.min():ys.max()+1, xs.min():xs.max()+1]
    k, d = 100/m.shape[0], []

    def at(q):
        return f'{(q.x-4)*k:.1f} {(q.y-4)*k:.1f}'
    # potracer reads True as paper here, as in trace-stamps.py.
    for c in potrace.Bitmap(~np.pad(m.astype(bool), 4)).trace(turdsize=800, alphamax=1.0, opticurve=True, opttolerance=4):
        d.append('M'+at(c.start_point)+''.join(f' L{at(s.c)} L{at(s.end_point)}' if s.is_corner else f' C{at(s.c1)} {at(s.c2)} {at(s.end_point)}' for s in c.segments)+'Z')
    thick = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    return {'advance': round(m.shape[1]*k, 1), 'paths': [' '.join(d)]}, 4*float(thick[m > 0].mean())*k


def ratio(mask):
    ys, xs = np.where(mask > .5)
    return np.ptp(xs)/np.ptp(ys)


def overlay(img, ref):
    """How much of `img` and `ref` coincide where they lie best, neither stretched."""
    a, b = cv2.copyMakeBorder(img, 24, 24, 24, 24, cv2.BORDER_CONSTANT)[::3, ::3], ref[::3, ::3]
    both = cv2.matchTemplate(a, b, cv2.TM_CCORR).max()
    return float(both/((a*a).sum()+(b*b).sum()-both))


def draw(job):
    (name, char), samples = job
    imgs = [s[3].astype(np.float32)/255 for s in samples]
    small = np.stack([cv2.GaussianBlur(i, (0, 0), 6)[::6, ::6].ravel() for i in imgs])
    small -= small.mean(1, keepdims=True)
    small /= np.linalg.norm(small, axis=1, keepdims=True)
    # The shop had several stamps of most figures. Try the likeliest photographs as the pattern, each with those that agree
    # with it, and keep the drawing that lies nearest all the photographs.
    best, wide = None, float(np.median([ratio(i) for i in imgs]))
    for first in np.argsort(-np.median(small @ small.T, 1))[:10]:
        fits = sorted((settle(i, imgs[first]) for i in imgs), key=lambda f: -f[0])[:NEAREST]
        ref = np.median([f[1] for f in fits], 0).astype(np.float32)
        # The width the photographs agree on, rather than this one's.
        k = wide/ratio(ref)
        ref = cv2.warpAffine(ref, np.float32([[k, 0, W/2*(1-k)], [0, 1, 0]]), (W, H))
        near = float(np.mean([overlay(i, ref) for i in imgs]))
        if best is None or near > best[0]:
            best = near, fits, ref
    near, fits, ref = best
    return name, char, len(samples), len(fits), near, *outline(ref, 0 if len(fits) > 4 else 41 if len(fits) > 1 else 71 if samples[0][2] in WORN else 25, len(fits) == 1 and char in '4N'), ref


if __name__ == '__main__':
    rows, jobs, pool = {r['format']: r for r in json.loads((WORK/'renders/index.json').read_text())}, [], defaultdict(list)
    for p in json.loads((WORK/'overlap.json').read_text()):
        L = [l for l in p.get('letters', []) if 'iou' in l and l['die'] in FACE['dies']+FINE['dies'] and l['char'] in (FINE if small(p['format'], l['die']) else FACE)['traced'] and l['score'] > .72]
        if L:
            jobs.append((rows[p['format']], L))
    with ProcessPoolExecutor(4) as ex:
        for part in ex.map(cut, jobs, chunksize=2):
            for s in part:
                pool[pool_of(*s[:3]), s[1]].append(s)
        # A soft photograph or a worn plate draws only what no other shows.
        for k, v in pool.items():
            pool[k] = [s for s in v if s[4]] or v
        done = list(ex.map(draw, sorted(pool.items(), key=lambda v: v[0])))
    table = json.loads(OUT.read_text())
    for name in {d[0] for d in done}:
        mine = [d for d in done if d[0] == name]
        table[name] = {'glyphs': {d[1]: d[5] for d in mine}, 'stroke': round(float(np.median([d[6] for d in mine])), 1)}
        print(name, 'stroke', table[name]['stroke'], ' '.join(f'{d[1]}:{d[3]}/{d[2]} {d[4]:.2f}' for d in mine))
    OUT.write_text(json.dumps(table, separators=(',', ':'), sort_keys=True)+'\n')
    if PROOF:
        cells = [(255*(1-d[7])).astype(np.uint8) for d in done]
        cells += [np.full((H, W), 255, np.uint8)]*(-len(cells) % 9)
        cv2.imwrite(PROOF, np.vstack([np.hstack(cells[i:i+9]) for i in range(0, len(cells), 9)])[::2, ::2])
