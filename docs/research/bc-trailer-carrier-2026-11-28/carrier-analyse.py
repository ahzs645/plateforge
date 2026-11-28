"""Reproduce source crops and role-specific carrier paint reconstructions.

Run from repository root with Python, Pillow, NumPy, OpenCV and CairoSVG.
The 200:130 drawing canvas is provisional, not a measured physical size.
This homography corrects the visible oblique view to that provisional canvas;
the original remains the evidence for any future dimensional remeasurement.
"""
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
SOURCE = ROOT / 'src/assets/reference-specimens/bc-carrier/1972-2-816-original.png'
PHOTO = 'src/assets/reference-specimens/bc-carrier/1972-2-816-original.png'
# Intersections inferred from the straight physical shell edges, outside the
# rounded corners. Edge wear and shell bending limit their precision.
CORNERS = [[18, 44], [1512, 28], [1554, 1031], [29, 1008]]
CANVAS = [1500, 975]
ROWS = [
    ('province', 'BRITISHCOLUMBIA', [175, 115, 1350, 235]),
    ('class-year', 'MOTORCARRIER1972', [90, 245, 1400, 420]),
    ('serial', '2-816', [440, 455, 1160, 695]),
    ('commission', 'PUBLICUTILITIESCOMMISSION', [65, 730, 1430, 870]),
]


def regularized_mask(image):
    rgb = np.asarray(image).astype(float)
    # Pale face paint, excluding most blue reflections and embossed shadows.
    mask = ((rgb[:, :, 0] > 142) & (rgb[:, :, 1] > 139)
            & (rgb[:, :, 0] > rgb[:, :, 2] * .87)).astype('uint8') * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8'))
    return cv2.threshold(cv2.GaussianBlur(mask, (5, 5), .9), 127, 255, cv2.THRESH_BINARY)[1]


def path_from_contour(contour, box, cap_height):
    x, y, _, _ = box
    # Simplification and small corner rounding suppress paint-edge pixels.
    epsilon = max(.7, cap_height * .006)
    points = cv2.approxPolyDP(contour, epsilon, True)[:, 0, :].astype(float)
    points = (points - np.array([x, y])) * (100 / cap_height)
    def p(point): return f'{point[0]:.2f} {point[1]:.2f}'
    blend = .16
    before = [v + (points[(i - 1) % len(points)] - v) * blend for i, v in enumerate(points)]
    after = [v + (points[(i + 1) % len(points)] - v) * blend for i, v in enumerate(points)]
    segments = [f'M{p(after[-1])}']
    for i, v in enumerate(points):
        segments.extend([f'L{p(before[i])}', f'Q{p(v)} {p(after[i])}'])
    return ' '.join(segments) + ' Z'


def main():
    source = Image.open(SOURCE).convert('RGB')
    transform = cv2.getPerspectiveTransform(np.float32(CORNERS), np.float32([[0, 0], [CANVAS[0], 0], CANVAS, [0, CANVAS[1]]]))
    normalized = Image.fromarray(cv2.warpPerspective(np.asarray(source), transform, tuple(CANVAS)))
    normalized.save(OUT / 'carrier-photo-normalized.png')
    mask = regularized_mask(normalized)
    occurrences = []
    row_data = []
    profiles = {'province': {}, 'motor': {}, 'class': {}, 'commission': {}, 'serial': {}}
    drawing = normalized.copy()
    draw = ImageDraw.Draw(drawing)
    for role, text, roi in ROWS:
        rx, ry, right, bottom = roi
        cropped_mask = mask[ry:bottom, rx:right].copy()
        if role == 'commission':
            # Embossed/painted bridges touch across LI and CO in this specimen.
            # Explicit one-pixel separation at the visible between-letter
            # valleys avoids silently assigning either pair to one glyph.
            for divider in [618, 919]: cropped_mask[:, divider - rx] = 0
        count, labels, stats, _ = cv2.connectedComponentsWithStats(cropped_mask)
        components = []
        for label in range(1, count):
            x, y, w, h, area = map(int, stats[label])
            tall_enough = (h > 150 or (w > h * 1.8 and 520 < y + ry < 600)) if role == 'serial' else h > (100 if role == 'class-year' else 45)
            if area > (350 if role == 'serial' else 100) and tall_enough:
                components.append((x + rx, y + ry, w, h, label))
        components.sort()
        if len(components) != len(text):
            Image.fromarray(cropped_mask).save(OUT / f'carrier-debug-{role}.png')
            raise ValueError(f'{role}: expected {len(text)} glyphs, found {len(components)}: {components}')
        extents = [min(b[0] for b in components), min(b[1] for b in components), max(b[0]+b[2] for b in components), max(b[1]+b[3] for b in components)]
        row_data.append({'role':role, 'text':text, 'roi':roi, 'paintBounds':extents})
        for i, (char, component) in enumerate(zip(text, components)):
            x, y, w, h, label = component
            item_role = ('year' if i >= 12 else 'class') if role == 'class-year' else role
            profile_role = 'motor' if role == 'class-year' and i < 5 else 'class' if item_role == 'year' else item_role
            # Isolate this connected face-paint component. Small interior chips
            # are removed; large negative counters are retained.
            item_mask = np.zeros_like(mask)
            item_mask[ry:bottom, rx:right] = (labels == label).astype('uint8') * 255
            contours, hierarchy = cv2.findContours(item_mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
            cap = h if char != '-' else np.median([b[3] for c, b in zip(text, components) if c != '-'])
            box_y = y if char != '-' else float(np.median([b[1] for c, b in zip(text, components) if c != '-']))
            paths = []
            for contour, relationship in zip(contours, hierarchy[0]):
                if relationship[3] != -1 and cv2.contourArea(contour) < cap * cap * .012:
                    continue
                paths.append(path_from_contour(contour, [x, box_y, w, h], cap))
            master = char not in profiles[profile_role]
            if master:
                profiles[profile_role][char] = {'advance':round(w / cap * 100, 3), 'fill':True, 'paths':[' '.join(paths)]}
            occurrences.append({'id':f'1972-2816-{item_role}-{i:02d}-{char}', 'role':item_role,
                'runIndex':i,'character':char,'source':PHOTO,'normalizedCrop':[x,y,w,h],
                'sourcePlanePolygon':cv2.perspectiveTransform(np.float32([[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]]),np.linalg.inv(transform))[0].round(2).tolist(),
                'selectedForMaster':master,'masterProfile':f'bc-carrier-{profile_role}-1972',
                'widthAtCap100':round(w/cap*100,3),
                'evidence':'photographed occurrence; pale face-paint segmentation; embossing and wear remain uncertain'})
            draw.rectangle((x-2,y-2,x+w+2,y+h+2),outline='#ffdb34',width=2)
            draw.text((x,y-13),f'{i}:{char}',fill='#ffdb34')
    drawing.save(OUT / 'carrier-source-occurrences.png')
    # Spaces are authored advances, not photographed shapes. These values are
    # chosen by role; placement comparisons retain their consequences.
    for role, advance in [('province',35),('motor',38),('class',38),('commission',37)]:
        profiles[role][' ']={'advance':advance,'paths':[],'fill':True}
    (OUT / 'carrier-derived-outlines.json').write_text(json.dumps(profiles,indent=2)+'\n')
    # Runtime legends only. The large serial's glints are unsuitable for a
    # reusable outline; its clean geometric masters are authored separately.
    (ROOT / 'src/templates/dies/bc-carrier-1972-outlines.json').write_text(json.dumps(
        {role:glyphs for role,glyphs in profiles.items() if role != 'serial'},indent=2)+'\n')
    ledger = {'specimenId':'bc-carrier-1972-2-816','source':PHOTO,
        'sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(), 'originalPixels':list(source.size),
        'sourceAttribution':'User supplied photograph; authorization in this task to archive and implement comparisons. No broad redistribution licence inferred.',
        'normalization':{'physicalDimensionEvidence':'unmeasured','drawingUnits':[200,130], 'canvasPixels':CANVAS,
            'physicalShellEdgeIntersectionsApproximate':CORNERS,'homography':transform.tolist(),
            'warning':'Provisional aspect ratio from the visible shell; not calibrated physical dimensions. Corners, wear and bending limit precision.'},
        'runs':row_data,'occurrences':occurrences,
        'masterMethod':'First legible occurrence per role/character; pale face paint threshold, morphological closing, small-chip exclusion, contour simplification and mild corner rounding. Separate serial, province, class/year and commission profiles. Not a recovered punch or a photographic average.'}
    (OUT / 'carrier-source-ledger.json').write_text(json.dumps(ledger,indent=2)+'\n')
    print(f'Archived {len(occurrences)} occurrence records and {sum(len(v) for v in profiles.values())} role-specific outline/space entries.')


if __name__ == '__main__': main()
