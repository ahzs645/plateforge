"""Groups the dies into faces, by whether photographs of their lettering can be told apart.

    python scripts/plate-review/families.py <work> [grouped]     (after overlap.py)

Each photographed line is matched against the averaged letters of every die, its own plate left out of
the average. Dies whose lines cannot be told from one another are one face. With `grouped`
the same test is run between the faces of src/templates/dies/faces.json, which shows whether they hold
and names the lines that belong with another, or that mix two faces. A plate usually carries several
faces, so nothing here assumes that its lines agree; fonts.py lists what each plate carries. Writes <work>/families.json.
"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import cv2
import numpy as np

cv2.setNumThreads(3)
WORK = Path(sys.argv[1])
GROUPS = {f: v['dies'] for f, v in json.loads((Path(__file__).resolve().parents[2]/'src/templates/dies/faces.json').read_text()).items()} if 'grouped' in sys.argv else {}
GROUP = {d: g for g, dies in GROUPS.items() for d in dies}
SIZE, CAP = 48, 30
plates = json.loads((WORK/'overlap.json').read_text())
glyphs = np.load(WORK/'overlap-glyphs.npz')
turns = {p['format']: {e['n']: e.get('turn', 0) for e in json.loads((WORK/f"renders/{p['format']}.elements.json").read_text())} for p in plates}

rows = []  # (line, char, image)
lines, width = [], []
for p in plates:
    groups = defaultdict(list)
    for l in p['letters']:
        if 'iou' in l and l['char'].isalnum() and l['score'] > .82 and p['enlarged'] > .4:
            groups[(l['role'], l['die'])].append(l)
    for (role, die), L in groups.items():
        cap = 40*float(np.median([l['sy'] for l in L]))
        lines.append({'format': p['format'], 'role': role, 'die': die, 'face': GROUP.get(die, die), 'n': len(L)})
        for l in L:
            name = f"{p['format']}|{l['n']}"
            patch = np.clip((glyphs[name].astype(np.float32)-40)/160, 0, 1)
            drawn = np.unpackbits(glyphs['d|'+name])[:patch.size].reshape(patch.shape)
            patch = patch*cv2.dilate(drawn, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
            s, (h, w) = CAP/cap, patch.shape
            m = cv2.getRotationMatrix2D((w/2, h/2), turns[p['format']][l['n']], s)
            m[:, 2] += (SIZE-w)/2, (SIZE-h)/2
            rows.append((len(lines)-1, l['char'], cv2.GaussianBlur(cv2.warpAffine(patch, m, (SIZE, SIZE), flags=cv2.INTER_AREA), (0, 0), .8), l['score']))


def unit(x):
    x = x.reshape(len(x), -1)-x.reshape(len(x), -1).mean(1, keepdims=True)
    return x/np.maximum(np.linalg.norm(x, axis=1, keepdims=True), 1e-6)


faces = sorted({l['face'] for l in lines})
at = {f: i for i, f in enumerate(faces)}
score, count = np.zeros((len(lines), len(faces))), np.zeros((len(lines), len(faces)))
moves = [(dx, dy, k) for dx in (-1, 0, 1) for dy in (-1, 0, 1) for k in (.96, 1, 1.04)]
by, letters = defaultdict(list), defaultdict(list)
for r in rows:
    by[r[1]].append(r)
for char, group in by.items():
    owner, img = np.array([g[0] for g in group]), np.stack([g[2] for g in group])
    U = unit(img)
    versions = np.stack([unit(np.stack([cv2.warpAffine(g, np.float32([[k, 0, SIZE/2*(1-k)+dx], [0, k, SIZE/2*(1-k)+dy]]), (SIZE, SIZE)) for g in img])) for dx, dy, k in moves])
    face, plate = np.array([at[lines[o]['face']] for o in owner]), np.array([lines[o]['format'] for o in owner])
    table = np.full((len(group), len(faces)), np.nan)
    for f in set(face):
        members = np.where(face == f)[0]
        lead = members[np.argmax((U[members] @ U[members].T).sum(1))]
        # Register the members on the most typical one, then average.
        pick = np.einsum('mnd,d->mn', versions[:, members], U[lead]).argmax(0)
        reg = versions[pick, members]
        total = reg.sum(0)
        for name in set(plate):
            who, own = np.where(plate == name)[0], plate[members] == name
            rest = len(members)-own.sum()
            if not rest:
                continue
            t = total-reg[own].sum(0)
            t = t/max(np.linalg.norm(t), 1e-6)
            table[who, f] = np.einsum('mnd,d->mn', versions[:, who], t).max(0)
    # Judge each letter by how it ranks among the faces that have it.
    for o, row in zip(owner, table):
        ok = ~np.isnan(row)
        score[o, ok] += np.arctanh(np.clip(row[ok], -.9, .995))
        count[o, ok] += 1
    for o, row in zip(owner, table):
        letters[o].append((char, row))
result = np.where(count > 0, score/np.maximum(count, 1), np.nan)
confusion = defaultdict(Counter)
margin = defaultdict(list)
for i, l in enumerate(lines):
    own = at[l['face']]
    l['letters'] = int(count[i].max())
    if count[i, own] < 2:
        continue
    fair = np.where(count[i] >= max(2, .7*count[i, own]))[0]
    # Compare on the letters both have, as nearly as the counts allow.
    best = fair[np.nanargmax(result[i, fair])]
    l |= {'own': round(float(np.tanh(result[i, own])), 3), 'best': faces[best], 'bestScore': round(float(np.tanh(result[i, best])), 3), 'gap': round(float(result[i, best]-result[i, own]), 3)}
    confusion[l['face']][faces[best]] += 1
    for f in fair:
        margin[(l['face'], faces[f])].append(float(result[i, own]-result[i, f]))
# A line can mix faces within itself: some letters clearly another face's, while the others are clearly its own.
mixed = []
for i, l in enumerate(lines):
    own = at[l['face']]
    known = [(c, np.arctanh(np.clip(row, -.9, .995))) for c, row in letters[i] if not np.isnan(row[own])]
    for f in range(len(faces)):
        both = [(c, v[f]-v[own], np.tanh(v[f])) for c, v in known if f != own and not np.isnan(v[f])]
        other, mine = [c for c, d, t in both if d > .4 and t > .95], [c for c, d, _ in both if d < -.15]
        if len(set(other)) >= 2 and len(mine) >= 2 and len(other) >= .25*len(both):
            mixed.append({'format': l['format'], 'role': l['role'], 'face': l['face'], 'other': faces[f], 'letters': ''.join(other), 'own': ''.join(mine)})
between = [{'from': a, 'to': b, 'lines': len(m), 'margin': round(float(np.median(m)), 3), 'lost': sum(x < 0 for x in m)} for (a, b), m in margin.items() if a != b]
(WORK/f"families{'-grouped' if GROUPS else ''}.json").write_text(json.dumps({'lines': lines, 'between': between, 'mixed': mixed}, indent=1)+'\n')
for f in sorted(confusion, key=lambda f: -sum(confusion[f].values())):
    n = sum(confusion[f].values())
    if n > 2 or GROUPS:
        near = sorted((b for b in between if b['from'] == f and b['lines'] >= .5*n), key=lambda b: b['margin'])[:5]
        print(f"{f:34s} {n:3d} lines, {confusion[f][f]/n:4.0%} own |", ', '.join(f"{b['to']} {b['margin']:+.2f}" for b in near))
print('lines that may mix two faces:', len(mixed))
for m in mixed:
    print('  {format} {role}: {letters} as {other}, {own} as {face}'.format(**m))
