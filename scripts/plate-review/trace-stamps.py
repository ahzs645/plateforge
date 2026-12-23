"""Trace stamped or printed characters from plate photographs into filled die outlines.

  python trace-stamps.py <spec.json> <photos> <out.json>

`photos` holds one image per plate, `<format id>.png`, already squared up and cropped
to the plate edge (photographs are never committed). The spec names runs of
characters by plate and box, then says which piece of which run is which character:

  runs: { name: [format id, [left, top, right, bottom] as fractions, options?] }
        options: smooth (px at 260 px cap), at (ink threshold 0–1), stack, turn (90 | -90)
  sets: { set: { char: [run, piece, options?] } }
        options: cut [from, to] part of a piece that touches its neighbour,
                 clean (px of wear smoothed away, default 5; less for hairlines),
                 grow (cap units added all round, for a bolder stamp of the same figure)

Every outline is scaled uniformly so its own height is 100 units (a low point or
comma keeps its size relative to the run). Needs opencv-python, numpy, potracer.
"""
import json, sys
import cv2, numpy as np, potrace

CAP = 260  # working cap height, px


def ink(photo, box, opt):
    h, w = photo.shape[:2]
    turn = opt.get('turn')
    pad = 8
    x1, y1, x2, y2 = (int(round(v)) for v in (max(0, box[0] * w - pad), max(0, box[1] * h - pad), min(w, box[2] * w + pad), min(h, box[3] * h + pad)))
    crop = photo[y1:y2, x1:x2]
    if turn: crop = cv2.rotate(crop, cv2.ROTATE_90_CLOCKWISE if turn == 90 else cv2.ROTATE_90_COUNTERCLOCKWISE)
    cap = opt.get('cap', crop.shape[0] - 2 * pad)
    lab = cv2.cvtColor(crop, cv2.COLOR_BGR2Lab).astype(np.float32)
    k = CAP / cap
    lab = cv2.GaussianBlur(cv2.resize(lab, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC), (0, 0), opt.get('smooth', 3))
    _, label, c = cv2.kmeans(lab.reshape(-1, 3), 2, None, (3, 40, 0.3), 4, cv2.KMEANS_PP_CENTERS)
    label = label.reshape(lab.shape[:2])
    edge = np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]])
    ground = int(edge.mean() > 0.5)
    axis = c[1 - ground] - c[ground]
    return ((((lab - c[ground]) @ axis) / (axis @ axis)) > opt.get('at', 0.5)).astype(np.uint8)


def pieces(mask, stack):
    n, label, stats, _ = cv2.connectedComponentsWithStats(mask)
    found = [(int(x), int(y), int(w), int(h), i) for i, (x, y, w, h, a) in enumerate(stats) if i
             and a > 0.004 * CAP * CAP and h > 0.08 * CAP and not (y == 0 and h < 0.3 * CAP) and not (y + h == mask.shape[0] and h < 0.3 * CAP and not stack)]
    return sorted(found, key=lambda p: p[1] if stack else p[0]), label


def outline(glyph, unit):
    p = potrace.Bitmap(~np.pad(glyph.astype(bool), 4)).trace(turdsize=150, alphamax=1.15, opticurve=True, opttolerance=0.8)
    return p, lambda q, dy=0: f'{(q.x - 4) * unit:.1f} {(q.y - 4) * unit + dy:.1f}'


def trace(run, opt):
    mask, found, label, piece = run['mask'], run['found'], run['label'], opt['piece']
    x, y, w, h, i = found[piece]
    glyph = (label == i).astype(np.uint8)[:, x:x + w]
    if 'cut' in opt:
        a, b = (int(v * w) for v in opt['cut'])
        glyph = glyph[:, a:b]
        n, part, stats, _ = cv2.connectedComponentsWithStats(glyph)
        glyph = (part == 1 + int(np.argmax(stats[1:, 4]))).astype(np.uint8)
    disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    glyph, clean = np.pad(glyph, 24), opt.get('clean', 5)
    glyph = cv2.morphologyEx(cv2.morphologyEx(glyph, cv2.MORPH_CLOSE, disc(clean)), cv2.MORPH_OPEN, disc(clean))
    if opt.get('grow'): glyph = cv2.dilate(glyph, disc(int(round(opt['grow'] * CAP / 100))))
    # Pinholes are wear; real counters are far larger.
    holes, inside = cv2.connectedComponentsWithStats(1 - glyph)[1:3]
    for j in range(1, len(inside)):
        if inside[j][4] < 0.012 * CAP * CAP: glyph[holes == j] = 1
    rows, cols = np.where(glyph.any(1))[0], np.where(glyph.any(0))[0]
    top, height = rows.min(), rows.max() + 1 - rows.min()
    glyph = glyph[top:top + height, cols.min():cols.max() + 1]
    low = height < 0.5 * run['cap']
    unit = 100 / (run['cap'] if low else height)
    curves, at = outline(glyph, unit)
    dy = (top - 24 - run['top']) * unit if low else 0
    d = []
    for c in curves:
        d.append('M' + at(c.start_point, dy))
        for s in c.segments:
            d.append(f'L{at(s.c, dy)} L{at(s.end_point, dy)}' if s.is_corner else f'C{at(s.c1, dy)} {at(s.c2, dy)} {at(s.end_point, dy)}')
        d.append('Z')
    return {'advance': round(float(glyph.shape[1] * unit), 1), 'fill': True, 'paths': [' '.join(d)]}


def main():
    spec, photos, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    runs = {}
    for name, (plate, box, *rest) in spec['runs'].items():
        opt = rest[0] if rest else {}
        photo = cv2.imread(f'{photos}/{plate}.png')
        if photo is None: raise SystemExit(f'No photograph for {plate}')
        mask = ink(photo, box, opt)
        found, label = pieces(mask, opt.get('stack'))
        tall = [p for p in found if p[3] > 0.7 * CAP] or found
        runs[name] = {'mask': mask, 'found': found, 'label': label, 'top': float(np.median([p[1] for p in tall])), 'cap': float(np.median([p[3] for p in tall]))}
    result = {s: {c: trace(runs[r], {'piece': i, **(o[0] if o else {})}) for c, (r, i, *o) in chars.items()} for s, chars in spec['sets'].items()}
    json.dump(result, open(out, 'w'), separators=(',', ':'), ensure_ascii=False)
    for s, g in result.items(): print(s, {c: v['advance'] for c, v in g.items()})


main()
