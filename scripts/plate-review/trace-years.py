"""Draw the small year figures from the photographs that show them.

    python scripts/plate-review/trace-years.py <work> src/templates/dies/face-outlines.json [proof.png]
                                                                       (after render.mjs and elements)

trace-faces.py looks for a letter where, and as, the library already draws it. The year figures were drawn from the
wrong alphabet, so it never found them. Here the year is cut from the paint itself: every blob of the right height
where the plate carries its year, in reading order. `year-photos.json` names the photographs each figure is drawn
from. Photographs stay in <work>; only outlines are written, and every other outline is left as it was.
"""
import importlib.util
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

HERE, WORK, OUT = Path(__file__).resolve().parent, Path(sys.argv[1]), Path(sys.argv[2])
PROOF = sys.argv[3] if len(sys.argv) > 3 else None


def load(name, argv):
    keep, sys.argv = sys.argv, argv
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), HERE/f'{name}.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    sys.argv = keep
    return module


overlap, faces = load('overlap', ['overlap.py', str(WORK)]), load('trace-faces', ['trace-faces.py', str(WORK), str(OUT)])
cv2.setNumThreads(1)
FIGURES = json.loads((HERE/'year-photos.json').read_text())
ROWS = {r['format']: r for r in json.loads((WORK/'renders/index.json').read_text())}
ZOOM = 4
# How far round the drawn year to look, in cap heights: left, right, above, below. A nearby slot spoils some views.
MARGINS = ((.4, .45, .4, .4), (.25, .25, .3, .3), (.1, .5, .3, .3), (.5, .1, .3, .3), (.35, .35, .15, .45), (.18, .18, .18, .18))


def cut(line):
    """The figures of one year: each as a paint mask, with its box on the 300 mm plate."""
    plate, role = line.split(' ')
    drawn = sorted((e for e in json.loads((WORK/f'renders/{plate}.elements.json').read_text()) if e['role'] == role), key=lambda e: e['box'][0])
    lab, box, best = overlap.rectified(ROWS[plate])[0].astype(np.float32), np.array([e['box'] for e in drawn], float), None
    x0, y0, x1, y1 = box[:, 0].min(), box[:, 1].min(), (box[:, 0]+box[:, 2]).max(), (box[:, 1]+box[:, 3]).max()
    cap, middles = y1-y0, box[:, 0]+box[:, 2]/2
    for left, right, above, below in MARGINS:
        X, Y = int(max(0, x0-left*cap)), int(max(0, y0-above*cap))
        view = cv2.GaussianBlur(cv2.resize(lab[Y:int(y1+below*cap), X:int(x1+right*cap)], None, fx=ZOOM, fy=ZOOM, interpolation=cv2.INTER_CUBIC), (0, 0), 3)
        for k in (2, 3, 4, 5):
            _, label, centre = cv2.kmeans(view[::3, ::3].reshape(-1, 3), k, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS)
            most = np.bincount(label[:, 0], minlength=k).argmax()
            for i in set(range(k))-{most}:
                axis = centre[i]-centre[most]
                paint = ((view-centre[most]) @ axis)/(axis @ axis)
                for level in (.5, .62, .4, .75):
                    n, labels, s, _ = cv2.connectedComponentsWithStats((paint > level).astype(np.uint8))
                    h, w = paint.shape
                    found = sorted((j for j in range(1, n) if .6*cap*ZOOM < s[j, 3] < 1.35*cap*ZOOM and .12*cap*ZOOM < s[j, 2] < 1.1*cap*ZOOM
                                    and s[j, 0] > 2 and s[j, 1] > 2 and s[j, 0]+s[j, 2] < w-2 and s[j, 1]+s[j, 3] < h-2), key=lambda j: s[j, 0])
                    for a in range(len(found)-len(drawn)+1):
                        S = s[found[a:a+len(drawn)]]
                        at, foot = (S[:, 0]+S[:, 2]/2)/ZOOM+X, S[:, 1]+S[:, 3]
                        # Figures of one height on one line, near where the year is drawn, in the strongest paint.
                        off = 4*np.std(S[:, 3])/cap/ZOOM+2*np.std(foot)/cap/ZOOM+np.abs(at-middles).mean()/cap+.05*(level != .5)-.002*np.linalg.norm(axis)
                        if best is None or off < best[0]:
                            best = off, S, paint, labels, found[a:a+len(drawn)], level, X, Y
    if best is None:
        raise SystemExit(f'{line}: the year does not come apart from the photograph')
    _, S, paint, labels, found, level, X, Y = best
    out = []
    for e, j, (x, y, w, h, _) in zip(drawn, found, S):
        soft = np.clip((paint-level)*2+.5, 0, 1)*cv2.dilate((labels == j).astype(np.uint8), np.ones((7, 7)))
        s = faces.CAP/h
        mask = cv2.warpAffine(soft.astype(np.float32), np.float32([[s, 0, faces.BOX/2-s*(x+w/2)], [0, s, faces.BOX/2-s*(y+h/2)]]), (faces.BOX, faces.BOX), flags=cv2.INTER_AREA)
        out.append((e['char'], mask, [round(float(v), 1) for v in ((x/ZOOM+X)/4.8, (y/ZOOM+Y)/4.8, w/ZOOM/4.8, h/ZOOM/4.8)]))
    return line, out


def draw(job):
    face, char, masks = job
    ref = np.median(masks, 0)
    for _ in range(3):
        ref = np.median([faces.settle(m, cv2.GaussianBlur(ref, (0, 0), 1.2))[1] for m in masks], 0).astype(np.float32)
    if len(masks) == 1:
        # With no second photograph to outvote it, a chip in the paint would become part of the figure.
        ref = cv2.morphologyEx(ref.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    glyph, stroke, _ = faces.outline(ref)
    return face, char, len(masks), glyph, stroke, ref


if __name__ == '__main__':
    lines = sorted({l for f in FIGURES.values() for v in f.values() for l in v})
    with ProcessPoolExecutor(4) as ex:
        cuts = dict(ex.map(cut, lines))
        for l in lines:
            print(l, [(c, b) for c, _, b in cuts[l]])
        done = list(ex.map(draw, [(f, c, [m for l in v for ch, m, _ in cuts[l] if ch == c]) for f, w in FIGURES.items() for c, v in w.items()]))
    table = json.loads(OUT.read_text())
    for face, char, n, glyph, stroke, _ in done:
        print(face, char, 'photographs', n, 'width', glyph['advance'], 'stroke', round(stroke, 1))
        if face not in table:
            table[face] = {'glyphs': {}, 'stroke': round(float(np.median([d[4] for d in done if d[0] == face])), 1)}
        table[face]['glyphs'][char] = glyph
    OUT.write_text(json.dumps(table, separators=(',', ':'), sort_keys=True)+'\n')
    if PROOF:
        cv2.imwrite(PROOF, np.vstack([np.hstack([(255*(1-m)).astype(np.uint8)[24:192, 24:192] for m in ([r]+[m for l in FIGURES[f][c] for ch, m, _ in cuts[l] if ch == c]+[np.zeros_like(r)]*11)[:11]]) for f, c, *_, r in done]))
