"""Letter-by-letter overlap of every B.C. plate with its photograph, serial and small wording alike.

    python scripts/plate-review/overlap.py <work> [format ids...]     (after elements.mjs)

Each line is found on the rectified photograph, then each letter in it. A letter is matched at its own
position and size first, so four different faults come apart: where it sits (dx, dy), how big it is
(sx, sy), how heavy its strokes are (weight) and, once those are set right, how far its outline runs
from the photographed one (edge) and how much of the two shapes coincide (iou). `score` is the match
itself; a low one means the photograph does not show the letter well enough to judge.
Positions are in 1/300 of the plate's width; edge is a percentage of the cap height.
<work>/overlap.json has the figures, <work>/glyphs.npz every photographed letter cut out at one size.
"""
import importlib.util
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('families', ROOT/'scripts/compare-bc-families.py')
families = importlib.util.module_from_spec(spec)
spec.loader.exec_module(families)
cv2.setNumThreads(1)
WORK = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('.')
ONLY = set(sys.argv[2:])
W, CAP, PAD = 1440, 40, 14
SOURCES = families.originals()


# Shaped or bent plates have no true corners to record; this is the frame round the plate in the photograph, read by eye.
FRAMES = json.loads(Path(__file__).with_name('frames.json').read_text())


def outline_corners(img, key):
    """Corners for a shaped plate that has none marked: the frame round its silhouette, against that of the drawing."""
    drawn = cv2.imread(str(WORK/f'renders/{key}.labels.png'), cv2.IMREAD_UNCHANGED)
    shape = cv2.imread(str(WORK/f'renders/{key}.plate.png'), cv2.IMREAD_UNCHANGED)
    if shape is None or drawn is None:
        return None
    k = 700/max(img.shape[:2])
    small = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(cv2.copyMakeBorder(small, 4, 4, 4, 4, cv2.BORDER_REPLICATE), cv2.COLOR_BGR2LAB).astype(np.float32)
    rim = np.concatenate([lab[:6].reshape(-1, 3), lab[-6:].reshape(-1, 3), lab[:, :6].reshape(-1, 3), lab[:, -6:].reshape(-1, 3)])
    ground = np.median(rim, 0)
    if np.percentile(np.linalg.norm(rim-ground, axis=1), 70) > 14:
        return None  # no plain background to tell the plate from
    m = (np.linalg.norm(cv2.GaussianBlur(lab, (0, 0), 1.2)-ground, axis=2) > 14).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, parts, stats, _ = cv2.connectedComponentsWithStats(m)
    if n < 2:
        return None
    j = 1+int(np.argmax(stats[1:, 4]))
    x, y, w, h = (stats[j, i]-(4 if i < 2 else 0) for i in range(4))
    ys, xs = np.where(shape[:, :, 3] > 40)
    a = np.array([xs.min(), ys.min(), xs.max()+1, ys.max()+1], float)
    H, X = shape.shape[:2]
    if abs(np.log((w/h)/((a[2]-a[0])/(a[3]-a[1])))) > .12:
        return None
    sx, sy = w/(a[2]-a[0]), h/(a[3]-a[1])
    left, top = x-a[0]*sx, y-a[1]*sy
    q = np.array([[left, top], [left+X*sx, top], [left+X*sx, top+H*sy], [left, top+H*sy]])/k
    return (q*[300/img.shape[1], 150/img.shape[0]]).ravel().tolist()


def rectified(row):
    if not row.get('image'):
        return None
    try:
        img = families.cached_source(row['image'], SOURCES[row['image']], WORK/'photos', False)
    except Exception:
        return None
    corners = row.get('corners') or FRAMES.get(row['format']) or outline_corners(img, row['format'])
    if corners is None:
        return None
    h, w = img.shape[:2]
    height = round(W*row['size']['height']/row['size']['width'])
    src = np.float32(corners).reshape(4, 2)*[w/300, h/150]
    # Shrink large originals first, so the warp does not alias.
    k = W/max(1, np.linalg.norm(src[1]-src[0]))
    if k < .7:
        img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        src = src*k
    m = cv2.getPerspectiveTransform(src.astype(np.float32), np.float32([[0, 0], [W, 0], [W, height], [0, height]]))
    out = cv2.warpPerspective(img, m, (W, height), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return cv2.cvtColor(out, cv2.COLOR_BGR2LAB).astype(np.float32), 1/k


FAR = bool(os.environ.get('FAR'))


def principal(lab):
    x = lab.reshape(-1, 3)-lab.reshape(-1, 3).mean(0)
    _, v = np.linalg.eigh(x.T @ x)
    return (lab-lab.reshape(-1, 3).mean(0)) @ v[:, 2]


def match(field, mask, sxs, sys_, centre, reach, near=0):
    """Best (score, sx, sy, x, y) of the mask's centre within `reach` of `centre`; the sign of score is the polarity."""
    best = (0,)
    for sx in sxs:
        for sy in sys_:
            t = cv2.GaussianBlur(cv2.resize(mask, (max(4, round(mask.shape[1]*sx)), max(4, round(mask.shape[0]*sy))), interpolation=cv2.INTER_AREA), (0, 0), .9)
            th, tw = t.shape
            x0, y0 = int(round(centre[0]-tw/2-reach[0])), int(round(centre[1]-th/2-reach[1]))
            x1, y1 = int(round(centre[0]+tw/2+reach[0])), int(round(centre[1]+th/2+reach[1]))
            x0c, y0c, x1c, y1c = max(0, x0), max(0, y0), min(field.shape[1], x1), min(field.shape[0], y1)
            if x1c-x0c < tw or y1c-y0c < th:
                continue
            r = cv2.matchTemplate(field[y0c:y1c, x0c:x1c], t, cv2.TM_CCOEFF_NORMED)
            r = np.nan_to_num(r)
            if near:  # A letter close to where the line puts it is likelier than an equal match further off.
                yy, xx = np.ogrid[:r.shape[0], :r.shape[1]]
                r = r*(1-near*(((xx+x0c+tw/2-centre[0])/CAP)**2+((yy+y0c+th/2-centre[1])/CAP)**2)).astype(np.float32)
            lo, hi, pl, ph = cv2.minMaxLoc(r)
            v, p = (hi, ph) if hi >= -lo else (lo, pl)
            if abs(v) > abs(best[0]):
                best = (v, sx, sy, x0c+p[0]+tw/2, y0c+p[1]+th/2)
    return best


def sizes(tiny, sx=1, sy=1):
    return ((sx,), (sy,)) if tiny else ([sx*v for v in (.88, .94, 1, 1.06, 1.12)], [sy*v for v in (.94, 1, 1.06)])


def stroke(mask):
    d = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5)
    return 4*float(d[mask].mean()) if mask.any() else 0


def edges(mask):
    return mask & ~cv2.erode(mask.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)


def plate(row):
    key = row['format']
    out = {'format': key, 'family': row['family'], 'letters': []}
    photo = rectified(row)
    if photo is None:
        return out | {'status': 'no registered photograph'}, []
    lab, enlarged = photo
    out['enlarged'] = round(enlarged, 2)
    labels = cv2.imread(str(WORK/f'renders/{key}.labels.png'), cv2.IMREAD_UNCHANGED)
    elements = json.loads((WORK/f'renders/{key}.elements.json').read_text())
    lines, crops = {}, []
    for e in elements:
        r, g, b = e['colour']
        lines.setdefault((e['run'], e['role']), []).append((e, (labels[:, :, 2] == r) & (labels[:, :, 1] == g) & (labels[:, :, 0] == b) & (labels[:, :, 3] > 0)))
    unit = W/300
    for (_, role), items in lines.items():
        items = [(e, m) for e, m in items if m.sum() > 30]
        if not items:
            continue
        tall = [np.ptp(np.where(m.any(1))[0])+1 for e, m in items if e['char'] not in tuple('-·.‒,/')] or [np.ptp(np.where(m.any(1))[0])+1 for _, m in items]
        cap = float(np.median(tall))
        k = CAP/cap
        union = np.any([m for _, m in items], 0)
        ys, xs = np.where(union)
        margin = int(cap*.9)
        x0, x1, y0, y1 = max(0, xs.min()-margin), min(W, xs.max()+margin), max(0, ys.min()-margin), min(len(lab), ys.max()+margin)
        if y1-y0 < 8 or lab.shape[0] < y1 or labels.shape[0] < y1:
            continue
        size = (max(8, round((x1-x0)*k)), max(8, round((y1-y0)*k)))
        area = lambda im: cv2.resize(im, size, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        view, full = area(lab[y0:y1, x0:x1]), area(union[y0:y1, x0:x1].astype(np.float32))
        yy, xx = np.where(full > .5)
        if len(yy) < 10:
            continue
        bx = (xx.min(), yy.min(), xx.max()+1, yy.max()+1)
        tight = np.pad(full[bx[1]:bx[3], bx[0]:bx[2]], 3)
        centre = ((bx[0]+bx[2])/2, (bx[1]+bx[3])/2)
        field = principal(view).astype(np.float32)
        span = (.88, .91, .94, .97, 1, 1.03, 1.06, 1.09, 1.12) if len(items) > 2 else (.94, 1, 1.06)
        up, reach = (.94, 1, 1.06), (CAP*.55, CAP*.4)
        if FAR:  # For lines the usual search could not reach: larger, smaller and further off.
            span, up, reach = np.arange(.76, 1.37, .06), np.arange(.82, 1.25, .06), (CAP*1.1, CAP*.7)
        v, sx, sy, cx, cy = (match(field, tight, span, up, centre, reach, .12 if FAR else 0)+(1, 1, *centre))[:5]
        fx, fy = (sx, sy) if FAR and abs(v) > .45 else (1, 1)
        # Second pass on the colour axis that best parts this line's ink from its ground.
        near = np.zeros(field.shape, np.float32)
        t = cv2.resize(tight, None, fx=sx, fy=sy, interpolation=cv2.INTER_AREA)
        px, py = int(round(cx-t.shape[1]/2)), int(round(cy-t.shape[0]/2))
        ax, ay = max(0, px), max(0, py)
        cut = t[ay-py:field.shape[0]-py, ax-px:field.shape[1]-px]
        near[ay:ay+cut.shape[0], ax:ax+cut.shape[1]] = cut
        ink, ground = near > .9, cv2.dilate(near, np.ones((3, 3)))[:] < .02
        ground &= cv2.dilate(near, np.ones((15, 15))) > .5
        if ink.sum() > 20 and ground.sum() > 20:
            a, b = view[ink], view[ground]
            cov = np.cov(a.T)+np.cov(b.T)+np.eye(3)*12
            axis = np.linalg.solve(cov, np.median(a, 0)-np.median(b, 0))
            field = ((view-np.median(b, 0)) @ axis).astype(np.float32)
            field = np.clip(field/max(1e-6, float((np.median(a, 0)-np.median(b, 0)) @ axis)), -1, 2)
        found = []
        for e, m in items:
            ys, xs = np.where(m)
            gx0, gx1, gy0, gy1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1
            gw, gh = max(3, round((gx1-gx0)*k)), max(3, round((gy1-gy0)*k))
            glyph = np.pad(cv2.resize(m[gy0:gy1, gx0:gx1].astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA), 3)
            own = (((gx0+gx1)/2-x0)*k, ((gy0+gy1)/2-y0)*k)
            guess = (cx+(own[0]-centre[0])*sx, cy+(own[1]-centre[1])*sy)
            tiny = e['char'] in tuple('-·.‒,/')
            found.append([e, glyph, own, tiny, match(field, glyph, *sizes(tiny, fx, fy), guess, (CAP*.42, CAP*.2), .8), (gx0, gx1, gy0, gy1)])
        # One line was set in one go: a letter far from where the others put it was matched to something else.
        firm = [f for f in found if len(f[4]) == 5 and f[4][0] > .7 and not f[3]]
        if len(firm) > 3:
            ox, tx, ty = np.array([f[2][0] for f in firm]), np.array([f[4][3] for f in firm]), np.array([f[4][4]-f[2][1] for f in firm])
            pairs = [((tx[j]-tx[i])/(ox[j]-ox[i]), i) for i in range(len(firm)) for j in range(i+1, len(firm)) if abs(ox[j]-ox[i]) > CAP]
            slope = float(np.median([q[0] for q in pairs])) if pairs else 1.
            start, level = float(np.median(tx-slope*ox)), float(np.median(ty))
            for f in found:
                want = (start+slope*f[2][0], f[2][1]+level)
                if len(f[4]) < 5 or abs(f[4][3]-want[0]) > CAP*.12 or abs(f[4][4]-want[1]) > CAP*.1:
                    again = match(field, f[1], *sizes(f[3], fx, fy), want, (CAP*.1, CAP*.07))
                    if len(again) == 5 and again[0] > .82*f[4][0]:
                        f[4] = again
        # A letter still not found while its line reads clearly may only be further off than the search reached.
        sharp = [f[4][0] for f in found if len(f[4]) == 5 and not f[3]]
        if len(sharp) > 2 and np.median(np.abs(sharp)) > .85:
            for f in found:
                if not f[3] and (len(f[4]) < 5 or abs(f[4][0]) < .78):
                    guess = (cx+(f[2][0]-centre[0])*sx, cy+(f[2][1]-centre[1])*sy)
                    again = match(field, f[1], *sizes(False, fx, fy), guess, (CAP*1.1, CAP*.15))
                    others = [g for g in found if g is not f and len(g[4]) == 5 and abs(g[4][0]) > .8]
                    taken = any(abs(again[3]-g[4][3]) < .35*(f[1].shape[1]+g[1].shape[1]) for g in others) if len(again) == 5 else True
                    order = not taken and all((again[3] < g[4][3]) == (f[2][0] < g[2][0]) for g in others)
                    if order and again[0] > .87:
                        f[4] = again
        for e, glyph, own, tiny, r, (gx0, gx1, gy0, gy1) in found:
            whole = not e['char']
            if len(r) == 1 or r[0] <= 0:
                out['letters'].append({'n': e['n'], 'char': e['char'], 'text': e['text'] if whole else '', 'role': role, 'die': e['die'], 'score': round(float(r[0]), 3)})
                continue
            v, gsx, gsy, gx, gy = r
            fine = match(field, glyph, [gsx+d for d in (-.03, 0, .03)] if not tiny else (1,), [gsy+d for d in (-.03, 0, .03)] if not tiny else (1,), (gx, gy), (2, 2))
            v, gsx, gsy, gx, gy = fine if len(fine) == 5 else r
            t = cv2.resize(glyph, (max(4, round(glyph.shape[1]*gsx)), max(4, round(glyph.shape[0]*gsy))), interpolation=cv2.INTER_AREA)
            H, X = t.shape[0]+2*PAD, t.shape[1]+2*PAD
            patch = cv2.warpAffine(field, np.float32([[1, 0, X/2-gx], [0, 1, H/2-gy]]), (X, H), borderMode=cv2.BORDER_REPLICATE)
            drawn = np.pad(t, PAD) > .5
            zone = cv2.dilate(drawn.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))).astype(bool)
            seen = (cv2.GaussianBlur(patch, (0, 0), .7) > .5) & zone
            n, parts, stats, _ = cv2.connectedComponentsWithStats(seen.astype(np.uint8), connectivity=4)
            for j in range(1, n):
                if stats[j, 4] < 12 or not (drawn & (parts == j)).any():
                    seen[parts == j] = False
            item = {'n': e['n'], 'char': e['char'], 'text': e['text'] if whole else '', 'role': role, 'die': e['die'], 'score': round(float(v), 3),
                    'dx': round((own[0]-gx)/k/unit, 2), 'dy': round((own[1]-gy)/k/unit, 2), 'sx': round(gsx, 3), 'sy': round(gsy, 3), 'cap': round(cap/unit, 1), 'at': [round((gx0+gx1)/2/unit, 1), round((gy0+gy1)/2/unit, 1)]}
            if seen.sum() > 20 and not tiny:
                a, b = edges(seen), edges(drawn)
                da, db = cv2.distanceTransform((~a).astype(np.uint8), cv2.DIST_L2, 5), cv2.distanceTransform((~b).astype(np.uint8), cv2.DIST_L2, 5)
                item |= {'iou': round(float((seen & drawn).sum()/(seen | drawn).sum()), 3), 'edge': round(100*float((da[b].mean()+db[a].mean())/2)/CAP, 2),
                         'weight': round(stroke(drawn)/max(.1, stroke(seen)), 3)}
                if not whole:
                    crops.append((f"{key}|{e['n']}", np.clip(patch*160+40, 0, 255).astype(np.uint8), drawn))
            out['letters'].append(item)
    out['status'] = 'measured'
    return out, crops


if __name__ == '__main__':
    rows = [r for r in json.loads((WORK/'renders/index.json').read_text()) if not ONLY or r['format'] in ONLY]
    done, store = [], {}
    with ProcessPoolExecutor(int(os.environ.get('JOBS', 3))) as pool:
        for result, crops in pool.map(plate, rows, chunksize=4):
            done.append(result)
            for name, patch, drawn in crops:
                store[name], store['d|'+name] = patch, np.packbits(drawn)
    name = 'overlap-selection' if ONLY else 'overlap'
    (WORK/f'{name}.json').write_text(json.dumps(done)+'\n')
    np.savez_compressed(WORK/f'{name}-glyphs.npz', **store)
    seen = [l for p in done for l in p['letters'] if 'iou' in l]
    print(len(done), 'plates,', sum(p.get('status') == 'measured' for p in done), 'registered,', len(seen), 'letters')
