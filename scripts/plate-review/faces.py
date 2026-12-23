"""Which lettering is one face and which is not, judged on the photographs alone.

    python scripts/plate-review/faces.py <work>     (after overlap.py)

Every photographed letter is compared with every other photograph of the same letter, allowing a small
shift and change of size. How alike two strikes of one die look, and how alike two different faces
look, is learned per letter: a 1 or an I says little, a 2, 3, R or S a good deal. The evidence is
summed over the letters two lines share, in units where 0 is no evidence, + is one face, - is two.
<work>/faces.json: `pairs` of dies, `lines` that sit better with another die than with their own.
"""
import itertools
import json
import sys
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np

WORK = Path(sys.argv[1])
SIZE = 36  # px box; caps are 24 px in it
cv2.setNumThreads(2)

plates = json.loads((WORK/'overlap.json').read_text())
glyphs = np.load(WORK/'overlap-glyphs.npz')
lines = defaultdict(list)
for p in plates:
    for l in p['letters']:
        if 'iou' in l and l['char'] and l['score'] > .8 and p['enlarged'] > .45:
            lines[(p['format'], l['role'], l['die'])].append(l)

samples = []  # char, line index, image
keys = [k for k, v in lines.items() if len({l['char'] for l in v}) >= 2]


def box(img, cap, wx=1., wy=1., dx=0, dy=0):
    s = 24/cap
    h, w = img.shape
    m = np.float32([[s*wx, 0, SIZE/2-w/2*s*wx+dx], [0, s*wy, SIZE/2-h/2*s*wy+dy]])
    return cv2.warpAffine(img, m, (SIZE, SIZE), flags=cv2.INTER_AREA, borderValue=0)


for i, k in enumerate(keys):
    cap = 40*float(np.median([l['sy'] for l in lines[k]]))
    for l in lines[k]:
        patch = np.clip((glyphs[f"{k[0]}|{l['n']}"].astype(np.float32)-40)/160, 0, 1)
        drawn = np.unpackbits(glyphs[f"d|{k[0]}|{l['n']}"])[:patch.size].reshape(patch.shape)
        # Neighbouring letters are not this one's evidence.
        near = cv2.dilate(drawn, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))).astype(np.float32)
        patch = cv2.GaussianBlur(patch*near, (0, 0), 1.1)
        samples.append((l['char'], i, patch, cap, cv2.GaussianBlur(drawn.astype(np.float32), (0, 0), 1.1)))


def unit(x):
    x = x.reshape(len(x), -1)
    x = x-x.mean(1, keepdims=True)
    return x/np.maximum(np.linalg.norm(x, axis=1, keepdims=True), 1e-6)


def similarity(group, which):
    """Best agreement of each pair under small moves and size changes."""
    base = unit(np.stack([box(g[which], g[3]) for g in group]))
    best = np.full((len(group), len(group)), -1., np.float32)
    for wx, wy in ((1, 1), (.95, 1), (1.05, 1), (.95, .95), (1.05, 1.05), (1, .95), (1, 1.05)):
        for dx, dy in itertools.product((-1, 0, 1), (-1, 0, 1)):
            np.maximum(best, unit(np.stack([box(g[which], g[3], wx, wy, dx, dy) for g in group])) @ base.T, out=best)
    return np.maximum(best, best.T)


die = [k[2] for k in keys]
n = len(keys)
total, weight = np.zeros((n, n)), np.zeros((n, n))
drawn_total, drawn_n = np.zeros((n, n)), np.zeros((n, n))
learned = {}
by = defaultdict(list)
for s in samples:
    by[s[0]].append(s)
for char, group in sorted(by.items()):
    if len(group) < 6:
        continue
    owner = np.array([g[1] for g in group])
    sim, sketch = similarity(group, 2), similarity(group, 4)
    a, b = np.triu_indices(len(group), 1)
    v, twins = sim[a, b], owner[a] == owner[b]
    faces = np.array([hash(die[o]) for o in owner])
    kin = (faces[a] == faces[b]) & ~twins
    other = faces[a] != faces[b]
    # Strikes on one plate share a photograph, so they flatter; other plates with the same die are the fairer guide.
    same = np.concatenate([v[twins], v[kin][v[kin] > np.quantile(v[kin], .2)]]) if kin.sum() > 10 else v[twins]
    if len(same) < 5 or other.sum() < 10:
        continue
    z = lambda x: np.arctanh(np.clip(x, -.99, .995))
    ms, ss, mo, so = z(same).mean(), z(same).std()+.08, z(v[other]).mean(), z(v[other]).std()+.08
    power = (ms-mo)/np.hypot(ss, so)
    learned[char] = {'same': round(float(np.tanh(ms)), 3), 'other': round(float(np.tanh(mo)), 3), 'power': round(float(power), 2), 'n': len(group)}
    if power < .25:
        continue
    # Log likelihood ratio, held within bounds so one bad photograph cannot decide.
    x = np.minimum(z(v), ms)
    llr = np.clip(-(x-ms)**2/(2*ss**2)-np.log(ss)+(np.minimum(x-mo, 0*x+9)**2*np.where(x > mo, 1, 0))/(2*so**2)+np.log(so), -4, 4)
    for i, j, value, w, d in zip(owner[a], owner[b], llr, np.full(len(v), power), sketch[a, b]):
        if i != j:
            for p, q in ((i, j), (j, i)):
                total[p, q] += value*w
                weight[p, q] += w
                drawn_total[p, q] += d
                drawn_n[p, q] += 1
mean = np.where(weight > 1.2, total/np.maximum(weight, 1e-9), np.nan)
drawn = np.where(drawn_n > 0, drawn_total/np.maximum(drawn_n, 1), np.nan)
np.savez_compressed(WORK/'faces.npz', mean=mean, weight=weight, drawn=drawn, keys=np.array(['|'.join(k) for k in keys]))
names = sorted(set(die))
index = {d: [i for i, x in enumerate(die) if x == d] for d in names}
pairs = []
for a, b in itertools.combinations_with_replacement(names, 2):
    m, w, d = mean[np.ix_(index[a], index[b])], weight[np.ix_(index[a], index[b])], drawn[np.ix_(index[a], index[b])]
    ok = ~np.isnan(m)
    if ok.any():
        pairs.append({'a': a, 'b': b, 'evidence': round(float(np.average(m[ok], weights=w[ok])), 2), 'letters': round(float(w[ok].sum()), 1), 'lines': int(ok.sum()), 'drawn': round(float(np.nanmean(d)), 3)})
(WORK/'faces.json').write_text(json.dumps({'letters': learned, 'pairs': pairs, 'lines': ['|'.join(k) for k in keys]}, indent=1)+'\n')
print(len(samples), 'letters,', n, 'lines,', len(names), 'dies')
