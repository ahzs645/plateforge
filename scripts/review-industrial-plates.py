"""Measure and compare the industrial serials. Run render-industrial-specimens.mjs first.

Requires Python, OpenCV, NumPy, Pillow, ReportLab and Inkscape. Original photos
can be cached locally; SHA-256 verification precedes all image processing.
"""
import argparse
import hashlib
import io
import json
import subprocess
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from reportlab import rl_config
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://www.bcpl8s.ca/images/IndustrialVehicles/'
INVENTORY = ROOT / 'src/regions/canada/bc-industrial-specimens.json'


def shell_points(photo, corners):
    height, width = photo.shape[:2]
    return (np.float32(corners).reshape(4, 2) * [width / 300, height / 150]).astype(np.float32)


def rectify(photo, corners, width, height):
    target = np.float32([[0, 0], [width, 0], [width, height], [0, height]])
    transform = cv2.getPerspectiveTransform(shell_points(photo, corners), target)
    return cv2.warpPerspective(photo, transform, (width, height))


def serial_signal(image, row):
    year = int(Path(row['source']).name[:4])
    blue, green, red = cv2.split(image.astype(np.int16))
    if row['format'].endswith('1979'):
        return np.minimum(green - red, green - blue), (23, 111)
    if row['format'].endswith('flag'):
        return blue - red, (36, 112)
    if year == 1958:
        return green - red, (36, 121)
    if year == 1959:
        return green - red, (18, 108)
    if year in (1962, 1963, 1965, 1969, 1971):
        signal = red
    elif year in (1964, 1966, 1970):
        signal = blue - red
    elif year in (1967, 1972, 1974, 1975, 1976):
        signal = red - blue
    else:
        signal = -red
    return signal, (18, 108) if year < 1964 else (30, 112)


def faces(image, row):
    signal, (top, bottom) = serial_signal(image, row)
    height, width = signal.shape
    sx, sy = width/300, height/150
    left, top = round(8*sx), round(top*sy)
    band = signal[top:round(bottom*sy), left:round(292*sx)]
    lo, hi = np.percentile(band, [3, 97])
    scaled = np.uint8(np.clip(255 * (band-lo) / max(hi-lo, 1), 0, 255))
    _, mask = cv2.threshold(scaled, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    _, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    result = []
    for k, (x, y, w, h, area) in enumerate(stats[1:], 1):
        if 7*sx <= w < 50*sx and 48*sy <= h < 90*sy and area > 112.5*sx*sy:
            result.append(([x+left, y+top, w, h], labels[y:y+h, x:x+w] == k))
    return sorted(result, key=lambda face: face[0][0])


def normalized(mask):
    # Centre each face and match height uniformly, retaining its aspect ratio.
    height, width = mask.shape
    fitted = cv2.resize(np.uint8(mask), (max(1, round(100*width/height)), 100),
                        interpolation=cv2.INTER_NEAREST)
    result = np.zeros((100, 128), dtype=bool)
    left = (128 - fitted.shape[1]) // 2
    result[:, left:left+fitted.shape[1]] = fitted
    return result


def metrics(photo, render, row):
    chars = row['parts']['serial'].replace('-', '')
    observed, model = faces(photo, row), faces(render, row)
    if len(observed) != len(chars) or len(model) != len(chars):
        return {'measured': False, 'reason': 'Could not isolate every full-size letter and digit in both images.'}
    unit = photo.shape[1]/300  # One unit is 1/300 of the physical plate width on both axes.
    records = []
    for i, (char, (a, face), (b, drawing)) in enumerate(zip(chars, observed, model)):
        obs, fitted = normalized(face), normalized(drawing)
        dx = (b[0] + b[2]/2 - a[0] - a[2]/2)/unit
        dy = (b[1] + b[3]/2 - a[1] - a[3]/2)/unit
        records.append({'index': i, 'char': char, 'sourceBox': [round(int(v)/unit, 2) for v in a],
                        'renderBox': [round(int(v)/unit, 2) for v in b], 'centerOffset': [round(dx,2),round(dy,2)],
                        'heightMatchedIoU': round(np.count_nonzero(obs & fitted)/np.count_nonzero(obs | fitted),3)})
    return {'measured': True, 'occurrences': records}


def draw_plate(pdf, image, x, y, width):
    rgb = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    rgb.thumbnail((540, 470), Image.Resampling.LANCZOS)
    data = io.BytesIO()
    rgb.save(data, 'JPEG', quality=88)
    pdf.drawImage(ImageReader(io.BytesIO(data.getvalue())), x, y, width, 108, preserveAspectRatio=True)


def make_report(args):
    rows = json.loads(INVENTORY.read_text())
    renders = json.loads((args.renders / 'index.json').read_text())
    # Store native JPEG streams directly in the PDF.
    rl_config.useA85 = 0
    pdf = Canvas(str(args.pdf), pagesize=(940, 805), invariant=1)
    pdf.setTitle('British Columbia Industrial Vehicle plates | photo comparison')
    seen, ledger = {}, []
    # Put the in-service photograph with the other flag-base examples.
    rows = rows[1:] + rows[:1]
    for number, row in enumerate(rows):
        serial = row['parts']['serial']
        image = args.photos / Path(row['source']).name
        if not image.exists() and args.fetch:
            with urllib.request.urlopen(SOURCE + row['source'], timeout=30) as response:
                image.write_bytes(response.read())
        if hashlib.sha256(image.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError('Reference bytes changed: ' + str(image))
        original = cv2.imread(str(image))
        key = (row['format'], serial)
        ordinal = seen.get(key, 0)
        seen[key] = ordinal + 1
        item = [r for r in renders if (r['format'], r['parts']['serial']) == key][ordinal]
        svg = args.renders / item['file']
        raster = svg.with_suffix('.png')
        subprocess.run(['inkscape', str(svg), '-w', '1200', '-b', '#ffffff', '-y', '1',
                        '-o', str(raster)], capture_output=True, check=True)
        render = cv2.imread(str(raster))
        height, width = render.shape[:2]
        photo = rectify(original, row['corners'], width, height)
        points = np.rint(shell_points(original, row['corners'])).astype('int32')
        cv2.polylines(original, [points], True, (158, 11, 225), max(1, round(original.shape[1]/250)), cv2.LINE_AA)
        measurement = metrics(photo, render, row)
        if serial == 'X5-4650':
            measurement = {'measured': False, 'reason': 'In-service plate is too small and oblique for contour metrics.'}
        ledger.append({'id': item['id'], 'format': row['format'], 'source': row['source'], **measurement})
        slot = number % 5
        if slot == 0:
            pdf.setFont('Helvetica-Bold', 20)
            pdf.drawString(22, 774, 'Industrial Vehicle plates')
            pdf.setFont('Helvetica', 10)
            pdf.drawRightString(917, 776, f'BCpl8s / PlateForge     {number//5 + 1} of {(len(rows)+4)//5}')
            for j, label in enumerate(['Original and shell corners', 'Rectified photograph', 'PlateForge reconstruction', '50% overlay']):
                pdf.drawString(22+228*j, 752, label)
        y = 616 - slot * 146
        for j, panel in enumerate([original, photo, render, cv2.addWeighted(photo,.5,render,.5,0)]):
            draw_plate(pdf, panel, 22+228*j, y, 215)
        pdf.setFont('Helvetica-Bold', 11)
        pdf.drawString(22, y+114, item['title'].replace('·', ' / '))
        pdf.setFont('Helvetica', 8)
        pdf.drawString(22, y-10, (row['credit'] + ' / ' if row['credit'] else '') + 'BCpl8s. Open original photograph')
        pdf.linkURL(item['image'], (22,y-13,239,y-1))
        pdf.drawString(250, y-10, row['format'])
        pdf.linkURL('https://projects.ahmadjalil.com/PofBC/?view=plates&plate=' + row['format'] +
                    '&specimen=' + item['id'], (250,y-13,467,y-1))
        if slot == 4 or number == len(rows)-1:
            pdf.setFont('Helvetica',8)
            pdf.drawString(22,13,'Reference photos credited to BCpl8s and the named collections. Approximate corner registration. Uncalibrated colours.')
            pdf.showPage()
    pdf.save()
    args.measurements.write_text(json.dumps(ledger, ensure_ascii=False, indent=1)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('photos','renders','pdf','measurements'):
        parser.add_argument('--'+name, required=True, type=Path)
    parser.add_argument('--fetch', action='store_true', help='Fetch missing originals from their credited source')
    args = parser.parse_args()
    args.photos.mkdir(parents=True, exist_ok=True)
    make_report(args)
