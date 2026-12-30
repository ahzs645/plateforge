"""Draw the flag-era serial alphabets from the median of every photograph of each character.

    python scripts/plate-review/trace-serials.py <photos> src/templates/dies/face-outlines.json [measure]

`serial-photos.json` lists the BCpl8s photographs each alphabet is drawn from; <photos> holds them under the same
paths. Letters are cut from the paint of the straight-on photographs, levelled, and scaled so that the flat-topped
ones run from 0 to 100. A plate belongs to an alphabet when its characters lie nearer that alphabet's than any
other's; `measure` prints that distance for every plate, leaving the plate itself out of the averages.
Photographs stay in <photos>; only outlines are written. trace-faces.py leaves these faces alone.
"""
import json
import re
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import potrace

HERE = Path(__file__).resolve().parent
PLATES = json.loads((HERE/'serial-photos.json').read_text())
FLAT = 'ABDEFHKLMNPRTVWXYZ1457'
SCALE, TOP, W, H = 200, 25, 300, 250


def marks(mask, h, w):
    """Blobs the size and place of a serial character, left to right."""
    n, labels, box, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=4)
    keep = [i for i in range(1, n) if .28*h < box[i, 3] < .58*h and .012*w < box[i, 2] < .2*w and box[i, 1] > .17*h
            and box[i, 1]+box[i, 3] < .88*h and box[i, 0] > .015*w and box[i, 0]+box[i, 2] < .985*w]
    return sorted(keep, key=lambda i: box[i, 0]), labels, box


def letters(photo, serial):
    """One mask per character of `serial`, or None when the paint does not come apart into that many."""
    q = 2400/photo.shape[1]
    photo = cv2.resize(photo, None, fx=q, fy=q, interpolation=cv2.INTER_AREA if q < 1 else cv2.INTER_CUBIC)
    h, w = photo.shape[:2]
    lab = cv2.cvtColor(cv2.GaussianBlur(photo, (0, 0), 1.6), cv2.COLOR_BGR2LAB).astype(np.float32)
    middle = lab[int(.3*h):int(.7*h):4, int(.06*w):int(.94*w):4].reshape(-1, 3)
    sheet = np.median(middle[middle[:, 0] > np.percentile(middle[:, 0], 45)], 0)
    away, best = np.linalg.norm(lab-sheet, axis=2), None
    for reach in (45, 60, 75, 35):
        found, labels, _ = marks(away > reach, h, w)
        if len(found) < 3:
            continue
        ink = np.median(np.concatenate([lab[labels == i][::7] for i in found]), 0)
        # 0 on the sheet, 1 on the paint.
        paint = ((lab-sheet) @ (ink-sheet))/((ink-sheet) @ (ink-sheet))
        for level in (.5, .6, .42):
            found, labels, box = marks(paint > level, h, w)
            tall = np.median([box[i, 3] for i in found]) if found else 0
            found = [i for i in found if abs(box[i, 3]/tall-1) < .07]
            if best is None or abs(len(found)-len(serial)) < abs(len(best[0])-len(serial)):
                best = (found, labels, box, paint, level)
            if len(found) == len(serial):
                break
        if len(best[0]) == len(serial):
            break
    if best is None or len(best[0]) != len(serial):
        return None
    found, labels, box, paint, level = best
    x = np.array([box[i, 0]+box[i, 2]/2 for i in found])
    top, foot = (np.array([box[i, 1]+f*box[i, 3] for i in found], float) for f in (0, 1))
    line = [j for j, c in enumerate(serial) if c in FLAT]
    if len(line) < 3 or np.ptp(x[line]) < .25*w:
        line = range(len(serial))
    line = list(line)
    upper, lower = np.polyfit(x[line], top[line], 1), np.polyfit(x[line], foot[line], 1)
    lean, soft, out = (np.polyfit(x, top, 1)[0]+np.polyfit(x, foot, 1)[0])/2, np.clip((paint-level)*2.2+.5, 0, 1).astype(np.float32), []
    for i in found:
        a, b, c, d = box[i, :4]
        x0, y0, x1, y1 = max(0, a-14), max(0, b-14), min(w, a+c+14), min(h, b+d+14)
        m = soft[y0:y1, x0:x1]*cv2.dilate((labels[y0:y1, x0:x1] == i).astype(np.uint8), np.ones((5, 5)))
        m = cv2.warpAffine(m, np.array([[1, 0, 0], [-lean, 1, lean*(x1-x0)/2]], float), (x1-x0, y1-y0))
        xs = np.where(m > .5)[1]
        t, f = np.polyval(upper, a+c/2)-y0, np.polyval(lower, a+c/2)-y0
        s = SCALE/(f-t)
        out.append(cv2.warpAffine(m, np.array([[s, 0, W/2-s*(xs.min()+xs.max()+1)/2], [0, s, TOP-s*t]], float), (W, H)))
    return out


def by_hand(photo, piece):
    """A dark character whose top runs into the printed mountains of a personalized plate, from a given box."""
    photo = cv2.resize(photo, (1600, int(photo.shape[0]*1600/photo.shape[1])))
    h, (x0, y0, x1, y1) = photo.shape[0], piece['box']
    light = cv2.cvtColor(cv2.GaussianBlur(photo[int(y0*h):int(y1*h), x0:x1], (0, 0), 1.3), cv2.COLOR_BGR2LAB)[:, :, 0].astype(np.float32)
    m = cv2.morphologyEx((light < 97).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((piece.get('close', 7),)*2))
    n, labels, box, _ = cv2.connectedComponentsWithStats(m)
    m = labels == 1+int(np.argmax(box[1:, 4]))
    ys, xs = np.where(m)
    s = SCALE/(ys.max()+1-ys.min())
    return cv2.warpAffine(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5), np.array([[s, 0, W/2-s*(xs.min()+xs.max()+1)/2], [0, s, TOP-s*ys.min()]], float), (W, H))


def shifted(m, ref):
    def slid(dx, dy):
        return np.roll(np.roll(m, dx, 1), dy, 0)
    return max((slid(dx, dy) for dx in range(-9, 10) for dy in (-3, -1, 0, 1, 3)), key=lambda r: np.minimum(r, ref).sum()/np.maximum(r, ref).sum())


def median(masks):
    ref = np.median(masks, 0)
    for _ in range(3 if len(masks) > 1 else 0):
        ref = np.median([shifted(m, ref) for m in masks], 0)
    return ref


def outline(mask):
    big = cv2.GaussianBlur(cv2.resize(mask.astype(np.float32), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC), (0, 0), 2.2)
    n, labels, box, _ = cv2.connectedComponentsWithStats((big > .5).astype(np.uint8))
    m = (labels == 1+int(np.argmax(box[1:, 4]))).astype(np.uint8)
    n, holes, box, _ = cv2.connectedComponentsWithStats(1-m)
    for j in range(1, n):
        if box[j, 4] < 1200:
            m[holes == j] = 1
    xs, k, d = np.where(m)[1], 50/SCALE, []
    left = xs.min()

    def at(q):
        return f'{(q.x-4)*k:.1f} {(q.y-4-2*TOP)*k:.1f}'
    # potracer reads True as paper here, as in trace-stamps.py.
    for c in potrace.Bitmap(~np.pad(m[:, left:xs.max()+1].astype(bool), 4)).trace(turdsize=200, alphamax=1.05, opticurve=True, opttolerance=.8):
        d.append('M'+at(c.start_point)+''.join(f' L{at(s.c)} L{at(s.end_point)}' if s.is_corner else f' C{at(s.c1)} {at(s.c2)} {at(s.end_point)}' for s in c.segments)+'Z')
    thick = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    return {'advance': round((xs.max()+1-left)*k, 1), 'paths': [' '.join(d)]}, 4*float(thick[m > 0].mean())*k


def bar(stroke):
    """The I with short feet, as CHRIS and CHRIS G show it on Waldale's personalized plates; the feet are 1.65 strokes wide."""
    w, a = round(1.65*stroke, 1), round(.325*stroke, 1)
    b = round(w-a, 1)
    return {'advance': w, 'paths': [f'M1 0 L{w-1:.1f} 0 Q{w} 0 {w} 1 L{w} 4 Q{w} 5 {w-1:.1f} 5 L{b} 6.5 L{b} 93.5 L{w-1:.1f} 95 Q{w} 95 {w} 96 L{w} 99 Q{w} 100 {w-1:.1f} 100 '
                                    f'L1 100 Q0 100 0 99 L0 96 Q0 95 1 95 L{a} 93.5 L{a} 6.5 L1 5 Q0 5 0 4 L0 1 Q0 0 1 0Z']}


def cut(job):
    face, path, folder = job
    photo, serial = cv2.imread(str(Path(folder)/path)), re.sub(r'\W', '', re.search(r'(?:(?:19|20)\d\d-?)?([A-Z0-9-]+)', path.rsplit('/', 1)[1])[1])
    if photo is None:
        return face, path, serial, None
    return face, path, serial, letters(photo, serial)


def draw(job):
    face, char, masks = job
    return (face, char, len(masks), median(masks[:40]), *outline(median(masks[:40])))


def gap(a, b):
    """Mean distance between two outlines, as % of the letter height."""
    b = shifted(b, a)
    edge = [cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3))) for m in (a, b)]
    far = [cv2.distanceTransform(1-e, cv2.DIST_L2, 5) for e in edge]
    return 100/SCALE*(far[1][edge[0] > 0].mean()+far[0][edge[1] > 0].mean())/2


def judge(job):
    path, face, mine, refs = job
    return path, face, {f: round(float(np.median([gap(m, r[c]) for c, m in mine if c in r])), 1) for f, r in refs.items() if any(c in r for c, _ in mine)}


if __name__ == '__main__':
    cv2.setNumThreads(1)
    folder, target, measure = sys.argv[1], Path(sys.argv[2]), 'measure' in sys.argv
    pool, plates = defaultdict(list), []
    with ProcessPoolExecutor() as ex:
        for face, path, serial, found in ex.map(cut, [(f, p, folder) for f, v in PLATES.items() for p in v['photos']], chunksize=4):
            if found is None:
                print('not cut:', path)
                continue
            plates.append((path, face, list(zip(serial, found))))
            for char, mask in zip(serial, found):
                # `early` letters belong to the first presses of the face and are drawn for those alone.
                early = PLATES[face].get('early', {})
                name = early['name'] if path in early.get('photos', ()) and char in early['chars'] else face
                pool[name, char].append(mask)
        for face, v in PLATES.items():
            for piece in v.get('pieces', []):
                pool[face, piece['char']].append(by_hand(cv2.imread(str(Path(folder)/piece['photo'])), piece))
        drawn = list(ex.map(draw, [(f, c, m) for (f, c), m in sorted(pool.items())], chunksize=2))
        if measure:
            refs = defaultdict(dict)
            for face, char, _, mask, *_ in drawn:
                refs[face][char] = mask
            for path, face, near in ex.map(judge, [(*p, {f: refs[f] for f in PLATES}) for p in plates], chunksize=4):
                print('' if min(near, key=near.get) == face else '!!', path, face, near)
    out, faces, count = json.loads(target.read_text()), defaultdict(lambda: {'glyphs': {}, 'stroke': []}), defaultdict(dict)
    for face, char, n, _, glyph, stroke in drawn:
        faces[face]['glyphs'][char] = glyph
        faces[face]['stroke'].append(stroke)
        count[face][char] = n
    for face, v in faces.items():
        v['stroke'] = round(float(np.median(v['stroke'])), 1)
        if face in PLATES:
            # No separate letter O was seen beside a different zero; a face that shows none uses its 0.
            v['glyphs'].setdefault('O', v['glyphs']['0'])
            v['glyphs'].setdefault('I', bar(v['stroke']))
        out[face] = v
        print(face, 'stroke', v['stroke'], ' '.join(f'{c}:{n}' for c, n in count[face].items()))
    early = {e['name']: e['dies'] for v in PLATES.values() if (e := v.get('early'))}
    for name, dies in early.items():
        made = out.pop(name)
        out.update({die: made for die in dies})
    target.write_text(json.dumps(out, separators=(',', ':'), sort_keys=True)+'\n')
