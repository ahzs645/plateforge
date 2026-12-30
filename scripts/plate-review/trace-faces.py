"""Draw each stamped face once, from the median of every photograph of its letters.

    python scripts/plate-review/trace-faces.py <work> src/templates/dies/face-outlines.json [proof.png]
                                                       (after overlap.py and families.py grouped)

Letters are cut from the rectified photographs where overlap.py found them, brought to one cap height,
registered on one another and reduced to their median, so dirt, glare and worn edges drop out. The
outline is traced at the half-way point between ink and ground. Lines families.py finds nearer another
face are left out. Photographs stay in <work>; only outlines are written.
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

HERE = Path(__file__).resolve().parent
WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2])
PROOF, ADD = sys.argv[3] if len(sys.argv) > 3 else None, 'add' in sys.argv
sys.argv = ['overlap.py', str(WORK)]
spec = importlib.util.spec_from_file_location('overlap', HERE/'overlap.py')
overlap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(overlap)
cv2.setNumThreads(1)
LIBRARY = json.loads((HERE.parents[1]/'src/templates/dies/faces.json').read_text())
FACE = {d: f for f, v in LIBRARY.items() for d in v['dies']}
PLATE = {p: f for f, v in LIBRARY.items() for p in v.get('plates', [])}
OWN = {d: chars for v in LIBRARY.values() for d, chars in v.get('own', {}).items()}
# These settings lean the whole run, so their letters are stored upright.
SLANT = {'serial-tacey-1924': 5, 'bc-tacey-1936': 4}
# The flag-era serials are drawn by trace-serials.py from many more photographs than the review holds.
SERIALS = json.loads((HERE/'serial-photos.json').read_text())
SERIALS = set(SERIALS) | {d for v in SERIALS.values() for d in v.get('early', {}).get('dies', [])}
# So are the Oakalla serials, by trace-oakalla.py, at the full size of its photographs; trace-years.py draws the year figures.
SERIALS |= {n for f in ('serial-oakalla', 'serial-oakalla-small') for n in (f, *LIBRARY[f]['own'])} | {*json.loads((HERE/'year-photos.json').read_text())} - {'legend-1955', 'legend-1964'}
# early-figures.py draws these by hand; the slanted serial's other figures stay as they were traced.
SERIALS |= {'serial-tacey-1924', 'date-plain-1924', 'date-1925', 'date-ball-1927', 'date-thompson-1930', 'bc-date-1931', 'legend-bc-1923',
            'date-block-1918', 'bc-date-1920', 'date-1936', 'date-slim-1937', 'date-1939'}
# `add` keeps the outlines already in the library and only fills in faces and dies that have none.
KEPT = {k: v for k, v in (json.loads(OUT.read_text()) if OUT.exists() else {}).items() if ADD or k in SERIALS}


def named(die, char):
    """Asked for by name, because it is drawn wrong: then a poor match is what to expect."""
    traced = LIBRARY[FACE[die]]['traced'] if die in FACE else ''
    return char in OWN.get(die, '') or isinstance(traced, str) and char in traced


def pool_of(die, char, plate=None):
    """Which alphabet a photographed letter helps to draw: its face's, or its die's own where that departs from the face."""
    if plate in PLATE:
        # A plate that mixes in characters of its own: they draw those, and nothing else.
        name = PLATE[plate] if char in LIBRARY[PLATE[plate]]['traced'] else FACE.get(die)
        if name is None or name != PLATE[plate] and LIBRARY[name]['traced'] is not True and char not in (LIBRARY[name]['traced'] or ''):
            return None
    elif char in OWN.get(die, ''):
        name = die
    else:
        name = FACE.get(die)
        traced = LIBRARY[name]['traced'] if name else False
        if traced is not True and char not in (traced or ''):
            return None
    return None if name in KEPT else name


CAP, BOX, UNIT = 120, 216, overlap.W/300
SKIP = set()
grouped = WORK/'families-grouped.json'
if grouped.exists():
    SKIP = {(l['format'], l['role'], l['die']) for l in json.loads(grouped.read_text())['lines'] if l.get('gap', 0) > .06 and l['letters'] >= 4}


def cut(job):
    row, letters = job
    photo = overlap.rectified(row)
    if photo is None:
        return []
    lab, out = photo[0], []
    by = defaultdict(list)
    for l in letters:
        by[(l['role'], l['die'])].append(l)
    labels = cv2.imread(str(WORK/f"renders/{row['format']}.labels.png"), cv2.IMREAD_UNCHANGED)
    elements = {e['n']: e for e in json.loads((WORK/f"renders/{row['format']}.elements.json").read_text())}
    for (role, die), L in by.items():
        if abs(np.median([elements[l['n']].get('turn', 0) for l in L])) > 3:
            continue
        cap = np.median([l['cap'] for l in L])*UNIT*np.median([l['sy'] for l in L])
        for l in L:
            r, g, b = elements[l['n']]['colour']
            m = ((labels[:, :, 2] == r) & (labels[:, :, 1] == g) & (labels[:, :, 0] == b)).astype(np.float32)
            s, cx, cy = CAP/cap, (l['at'][0]-l['dx'])*UNIT, (l['at'][1]-l['dy'])*UNIT
            shape = (BOX, BOX)
            view = cv2.warpAffine(lab, np.float32([[s, 0, BOX/2-cx*s], [0, s, BOX/2-cy*s]]), shape, flags=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
            fx, fy = s*l['sx'], s*l['sy']
            drawn = cv2.warpAffine(m, np.float32([[fx, 0, BOX/2-l['at'][0]*UNIT*fx], [0, fy, BOX/2-l['at'][1]*UNIT*fy]]), shape) > .5
            disc = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
            ink = cv2.erode(drawn.astype(np.uint8), disc(7)).astype(bool)
            near = cv2.dilate(drawn.astype(np.uint8), disc(13)).astype(bool)
            ground = cv2.dilate(drawn.astype(np.uint8), disc(41)).astype(bool) & ~near
            if ink.sum() < 60 or ground.sum() < 60:
                continue
            a, b = np.median(view[ink], 0), np.median(view[ground], 0)
            axis = np.linalg.solve(np.cov(view[ink].T)+np.cov(view[ground].T)+np.eye(3)*10, a-b)
            field = ((view-b) @ axis)/max(1e-6, float((a-b) @ axis))
            keep = cv2.dilate(drawn.astype(np.uint8), disc(35)).astype(np.float32)
            out.append((pool_of(die, l['char'], row['format']), l['char'], row['format'], l['score'], (np.clip(field, 0, 1)*keep*255).astype(np.uint8)))
    return out


def shift(img, dx, dy, kx=1., ky=1.):
    return cv2.warpAffine(img, np.float32([[kx, 0, BOX/2*(1-kx)+dx], [0, ky, BOX/2*(1-ky)+dy]]), (BOX, BOX))


def settle(img, ref):
    best = None
    for kx in (.94, .97, 1, 1.03, 1.06):
        for ky in (.97, 1, 1.03):
            im = shift(img, 0, 0, kx, ky)
            r = cv2.matchTemplate(cv2.copyMakeBorder(im, 9, 9, 9, 9, cv2.BORDER_CONSTANT), ref, cv2.TM_CCOEFF_NORMED)
            _, v, _, (x, y) = cv2.minMaxLoc(r)
            if best is None or v > best[0]:
                best = (v, shift(im, 9-x, 9-y), kx)
    return best


def average(samples):
    samples = sorted(samples, key=lambda s: -s[3])[:36]
    imgs = [s[4].astype(np.float32)/255 for s in samples]
    small = np.stack([cv2.GaussianBlur(cv2.resize(i, (54, 54), interpolation=cv2.INTER_AREA), (0, 0), 1).ravel() for i in imgs])
    small -= small.mean(1, keepdims=True)
    small /= np.linalg.norm(small, axis=1, keepdims=True)
    ref = imgs[int(np.argmax(np.median(small @ small.T, 1)))]
    for _ in range(2):
        fits = [settle(i, cv2.GaussianBlur(ref, (0, 0), 1.2)) for i in imgs]
        good = [f for f in fits if f[0] > max(.8, np.median([f[0] for f in fits])-.06)] or fits[:1]
        ref = np.median(np.stack([f[1] for f in good]), 0).astype(np.float32)
        # The size the set agrees on, rather than the first photograph's.
        ref = shift(ref, 0, 0, 1/float(np.median([f[2] for f in good])), 1)
    return ref, len(good), float(np.median([f[0] for f in good]))


def outline(img):
    big = cv2.GaussianBlur(cv2.resize(img, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC), (0, 0), 4.5)
    m = (big > .5).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    main = 1+int(np.argmax(stats[1:, 4]))
    m = (lab == main).astype(np.uint8)
    n, holes, stats, _ = cv2.connectedComponentsWithStats(1-m)
    for j in range(1, n):
        if stats[j, 4] < .008*(3*CAP)**2:
            m[holes == j] = 1
    ys, xs = np.where(m)
    m = m[ys.min():ys.max()+1, xs.min():xs.max()+1]
    k = 100/m.shape[0]
    d = []
    at = lambda q: f'{(q.x-4)*k:.1f} {(q.y-4)*k:.1f}'
    # potracer reads True as paper here, as in trace-stamps.py.
    for c in potrace.Bitmap(~np.pad(m.astype(bool), 4)).trace(turdsize=200, alphamax=1.1, opticurve=True, opttolerance=.9):
        d.append('M'+at(c.start_point)+''.join(f' L{at(s.c)} L{at(s.end_point)}' if s.is_corner else f' C{at(s.c1)} {at(s.c2)} {at(s.end_point)}' for s in c.segments)+'Z')
    dist = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    return {'advance': round(m.shape[1]*k, 1), 'paths': [' '.join(d)]}, 4*float(dist[m > 0].mean())*k, m


def finish(job):
    (face, char), samples = job
    ref, n, agree = average(samples)
    if SLANT.get(face):
        t = np.tan(np.radians(SLANT[face]))
        ref = cv2.warpAffine(ref, np.float32([[1, t, -t*BOX/2], [0, 1, 0]]), (BOX, BOX))
    glyph, stroke, mask = outline(ref)
    return face, char, glyph, n, len({s[2] for s in samples}), agree, stroke, ref


if __name__ == '__main__':
    rows = {r['format']: r for r in json.loads((WORK/'renders/index.json').read_text())}
    jobs = []
    for p in json.loads((WORK/'overlap.json').read_text()):
        L = [l for l in p['letters'] if 'iou' in l and l['char'].isalnum() and pool_of(l['die'], l['char'], p['format']) and (l['score'] > .86 and (p['format'], l['role'], l['die']) not in SKIP or l['score'] > (.6 if p['format'] in PLATE else .72) and named(l['die'], l['char']))]
        if L and p['enlarged'] > .55:
            jobs.append((rows[p['format']], L))
    pool = defaultdict(list)
    with ProcessPoolExecutor(3) as ex:
        for part in ex.map(cut, jobs, chunksize=6):
            for s in part:
                pool[s[:2]].append(s)
        done = list(ex.map(finish, [(k, v) for k, v in sorted(pool.items()) if len(v) >= 2], chunksize=4))
    result, strips = {}, defaultdict(list)
    for face, char, glyph, n, plates, agree, stroke, ref in done:
        f = result.setdefault(face, {'glyphs': {}, 'seen': {}, 'stroke': []})
        f['glyphs'][char], f['seen'][char] = glyph, [n, plates, round(agree, 3)]
        f['stroke'].append(stroke)
        strips[face].append((char, ref))
    for f in result.values():
        f['stroke'] = round(float(np.median(f['stroke'])), 1)
    kept = {}
    for name, f in result.items():
        # A letter needs three photographs that agree, or two that agree closely.
        glyphs = {c: g for c, g in f['glyphs'].items() if f['seen'][c][0] > 1 and f['seen'][c][2] > (.9 if f['seen'][c][0] >= 3 else .955)}
        kept[name] = {'stroke': f['stroke'], 'glyphs': glyphs}
    OUT.write_text(json.dumps(KEPT | kept, separators=(',', ':'), sort_keys=True)+'\n')
    for name, f in sorted(result.items()):
        print(name, 'stroke', f['stroke'], ' '.join(f"{c}:{v[0]}" for c, v in f['seen'].items()))
    if PROOF:
        across = max(len(s) for s in strips.values())
        cv2.imwrite(PROOF, np.vstack([np.hstack([(255*(1-r)).astype(np.uint8)[24:192:1, 24:192:1] for _, r in s]+[np.full((168, 168), 235, np.uint8)]*(across-len(s)))[::2, ::2] for _, s in sorted(strips.items())]))
