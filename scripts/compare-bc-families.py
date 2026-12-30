"""Register BC family reference photographs and compare their serials with exported SVGs.

First run scripts/render-bc-family-comparisons.mjs. Requires Inkscape, OpenCV,
NumPy, Pillow and ReportLab. Original photos are hash-checked in a local cache.
"""
import argparse
import concurrent.futures
import hashlib
import json
import math
import statistics
import subprocess
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
WIDTH = 720
cv2.setNumThreads(1)


def originals():
    sources = json.loads((ROOT/'src/regions/canada/bc-family-specimens.json').read_text())
    industrial = json.loads((ROOT/'src/regions/canada/bc-industrial-specimens.json').read_text())
    for row in industrial:
        row['image'] = 'https://www.bcpl8s.ca/images/IndustrialVehicles/' + row['source']
    by_url = {row['image']: row for row in sources + industrial}
    by_url['src/assets/reference-specimens/bc-carrier/1972-2-816-original.png'] = {
        'sha256': '1d74f7259acf7d841fe93616d965a6ea28f351773bfdc99b5e0ae8c21f497e49'}
    return by_url


def cached_source(url, row, cache, fetch):
    name = hashlib.sha256(url.encode()).hexdigest()[:24]
    file = ROOT/url if url.startswith('src/assets/reference-specimens/') else cache/name
    if not file.exists() and fetch:
        request = urllib.request.Request(quote(url, safe=':/%()'), headers={'Referer': row.get('chapter', 'https://www.bcpl8s.ca/')})
        file.write_bytes(urllib.request.urlopen(request, timeout=30).read())
    if hashlib.sha256(file.read_bytes()).hexdigest() != row['sha256']:
        raise ValueError('Original photograph differs from recorded SHA-256: ' + url)
    return cv2.cvtColor(np.asarray(Image.open(file).convert('RGB')), cv2.COLOR_RGB2BGR)


def register(img, corners, height):
    h, w = img.shape[:2]
    source = np.float32(corners).reshape(4, 2) * [w/300, h/150]
    target = np.float32([[0, 0], [WIDTH, 0], [WIDTH, height], [0, height]])
    return cv2.warpPerspective(img, cv2.getPerspectiveTransform(source.astype(np.float32), target),
                               (WIDTH, height), borderMode=cv2.BORDER_CONSTANT, borderValue=(221, 221, 221))


def serial_layer(svg):
    # Keep ancestor transforms, masks and all SVG definitions. The centre flag
    # uses its own role and is excluded from the serial ink.
    def strip(node, inside=False):
        keep = False
        for child in list(node):
            tag = child.tag.split('}')[-1]
            if tag == 'defs':
                continue
            role = child.get('data-role', '')
            active = inside or role in {'serial', 'serial-left', 'serial-right', 'serial-number', 'serial-prefix'}
            if role == 'serial-separator' or (not active and not strip(child)):
                node.remove(child)
            else:
                if active:
                    strip(child, True)
                keep = True
        return keep
    strip(svg)
    return svg


def raster(svg, png):
    subprocess.run(['inkscape', str(svg), '-w', str(WIDTH), '-o', str(png)], check=True, capture_output=True)


def boxes(mask, typical, min_y=0):
    _, labels, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8))
    parts = []
    for key, (x, y, w, h, area) in enumerate(stats[1:], 1):
        if (.59*typical < h < 1.39*typical and .06 < w/h < 1.35 and area > .06*w*h
                and w > 2 and area > 15):
            parts.append(((int(x), int(y+min_y), int(w), int(h)), labels[y:y+h, x:x+w] == key))
    return sorted(parts, key=lambda item: item[0][0])


def centre(box):
    x, y, w, h = box
    return (x+w/2, y+h/2)


def unit_mask(mask):
    h, w = mask.shape
    scaled = cv2.resize(mask.astype('uint8'), (max(1, round(w*80/h)), 80), interpolation=cv2.INTER_NEAREST)
    image = np.zeros((80, 130), dtype=bool)
    x = (130-scaled.shape[1])//2
    image[:, x:x+scaled.shape[1]] = scaled
    return image


def measure(photo, render, alpha, serial):
    ys, xs = np.where(alpha > 127)
    if not len(ys):
        return []
    typical = int(ys.max()-ys.min()+1)
    model = boxes(alpha > 127, typical)
    chars = [c for c in serial.upper() if c.isalnum()]
    if len(model) != len(chars) or not chars:
        return []
    y0 = max(0, int(ys.min()-.22*typical))
    y1 = min(len(alpha), int(ys.max()+.23*typical)+1)
    # Direction between the serial ink and its local background in the *render*
    # supplies a colour axis. Otsu determines the threshold in the photograph.
    mask = alpha[y0:y1] > 127
    ref = cv2.cvtColor(render[y0:y1], cv2.COLOR_BGR2Lab).astype(np.float32)
    axis = np.median(ref[mask], axis=0) - np.median(ref[~mask], axis=0)
    if np.linalg.norm(axis) < 12:
        return []
    pixels = cv2.cvtColor(photo[y0:y1], cv2.COLOR_BGR2Lab).astype(np.float32) @ axis
    lo, hi = np.percentile(pixels, [2, 98])
    scaled = np.uint8(np.clip((pixels-lo) * 255/max(hi-lo, 1), 0, 255))
    _, ink = cv2.threshold(scaled, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    objects = boxes(ink != 0, typical, y0)
    # Stacked province/year legends outside the serial can be as tall as digits.
    # Ignore components beyond the serial's bounds plus one third of a cap.
    objects = [p for p in objects if xs.min()-.33*typical < centre(p[0])[0] < xs.max()+.33*typical]
    if len(objects) != len(chars):
        return []
    result = []
    for char, (a, model_mask), (b, photo_mask) in zip(chars, model, objects):
        dx, dy = np.subtract(centre(a), centre(b))
        if math.hypot(dx, dy) > .54*typical:
            return []
        m, p = unit_mask(model_mask), unit_mask(photo_mask)
        result.append({'character': char, 'sourceBox': [round(v*300/WIDTH,2) for v in b],
                       'renderBox': [round(v*300/WIDTH,2) for v in a],
                       'offset': [round(dx*300/WIDTH,2), round(dy*300/WIDTH,2)],
                       'shapeIoU': round(np.count_nonzero(m & p)/np.count_nonzero(m | p),3)})
    return result


def compare(row, sources, args):
    key = row['format']
    folder = args.renders
    path = folder/(key+'.svg')
    raster(path, folder/(key+'.png'))
    result = {'format': key, 'family': row['family'], 'chapter': row['chapter'], 'status': 'Chapter reference'}
    url = row.get('image')
    if not url:
        return result
    result.update(image=url, status='Source photograph', specimen=row.get('specimen'))
    if url not in sources:
        return result
    photo = cached_source(url, sources[url], args.photos, args.fetch)
    if not row.get('corners'):
        return result
    render = cv2.imread(str(folder/(key+'.png')), cv2.IMREAD_UNCHANGED)
    h = render.shape[0]
    rgb = render[:, :, :3]
    if render.shape[2] == 4:
        a = render[:, :, 3:4]/255
        rgb = (rgb*a + 244*(1-a)).astype(np.uint8)
    source = register(photo, row['corners'], h)
    cv2.imwrite(str(folder/(key+'.source.jpg')), source, [cv2.IMWRITE_JPEG_QUALITY, 87])
    cv2.imwrite(str(folder/(key+'.overlay.jpg')), cv2.addWeighted(source,.5,rgb,.5,0),
                [cv2.IMWRITE_JPEG_QUALITY, 87])
    result['status'] = 'Registered overlay'
    mask_svg = folder/(key+'.mask.svg')
    ET.ElementTree(serial_layer(ET.parse(path).getroot())).write(mask_svg, encoding='utf-8')
    png = mask_svg.with_suffix('.png')
    raster(mask_svg, png)
    layer = cv2.imread(str(png), cv2.IMREAD_UNCHANGED)
    if layer.shape[2] == 4:
        matched = measure(source, rgb, layer[:,:,3], row['parts'].get('serial',''))
        if matched:
            result['glyphs'] = matched
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('photos','renders','ledger'):
        parser.add_argument('--'+name, type=Path, required=True)
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--only', nargs='+', help='Restrict output to named formats, using a separate ledger.')
    args = parser.parse_args()
    args.photos.mkdir(parents=True, exist_ok=True)
    data = json.loads((args.renders/'index.json').read_text())
    if args.only:
        data = [r for r in data if r['format'] in args.only]
    sources = originals()
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        result = list(pool.map(lambda row: compare(row, sources, args), data))
    args.ledger.write_text('[\n' + ',\n'.join(' ' + json.dumps(row, ensure_ascii=False, separators=(',',':')) for row in result) + '\n]\n')
    glyphs = [g for r in result for g in r.get('glyphs',[])]
    print(len(result),'formats;',len(glyphs),'paired glyphs')
    if glyphs:
        print('Median centre offset:',round(statistics.median(math.hypot(*g['offset']) for g in glyphs),2))
