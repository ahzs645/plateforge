"""Register photographed sticker edges and compare them with rendered SVG sticker substrates."""
import argparse
import hashlib
import io
import json
import subprocess
import tempfile
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from reportlab import rl_config
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas

HERE = Path(__file__).resolve().parent
PLATE_FRAME = np.float32([[0, 0], [300, 0], [300, 150], [0, 150]])
COLUMNS = ('Original and shell corners', 'Rectified plate', 'Rectified sticker detail', 'PlateForge detail', '50% overlay')
FIELDS = [('stickerBox', 'sourceStickerCorners', 'renewal-decal'), ('dayBox', 'sourceDayCorners', 'day-decal')]


def measured_box(svg, role):
    root = ET.parse(svg).getroot()
    group = root.find(f'.//*[@data-role="{role}"]')
    if group is None:
        return None
    rect = group.find('{http://www.w3.org/2000/svg}rect')
    if rect is None:
        return None
    _, _, width, height = map(float, root.get('viewBox').split())
    return [round(float(rect.get(attr)) * scale, 2)
            for attr, scale in [('x', 300/width), ('y', 150/height), ('width', 300/width), ('height', 150/height)]]


def iou(polygon, drawing):
    if drawing is None:
        return None
    x, y, w, h = drawing
    rect = np.float32([[x, y], [x+w, y], [x+w, y+h], [x, y+h]])
    intersection, _ = cv2.intersectConvexConvex(polygon, rect)
    return round(intersection / (cv2.contourArea(polygon) + w*h - intersection), 3)


def photograph(row, cache, fetch):
    target = cache / row['sourceSha256']
    if not target.exists() and fetch:
        uri = urllib.parse.quote(row['source'], safe=':/%?&=')
        req = urllib.request.Request(uri, headers={'User-Agent':'Mozilla/5.0', 'Referer':'https://www.bcpl8s.ca/'})
        target.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    if hashlib.sha256(target.read_bytes()).hexdigest() != row['sourceSha256']:
        raise ValueError(f"Source image changed: {row['source']}")
    return cv2.imread(str(target))


def panels(photo, render, row, polygons):
    h, w = photo.shape[:2]
    rh, rw = render.shape[:2]
    quad = np.float32(row['corners']).reshape(4, 2) * np.float32([w/300, h/150])
    target_scale = np.float32([rw/300, rh/150])
    matrix = cv2.getPerspectiveTransform(quad, PLATE_FRAME * target_scale)
    rectified = cv2.warpPerspective(photo, matrix, (rw, rh), borderMode=cv2.BORDER_CONSTANT, borderValue=(232, 232, 232))
    original = photo.copy()
    cv2.polylines(original, [np.rint(quad).astype('int32')], True, (158, 11, 225), max(1, round(w/240)), cv2.LINE_AA)
    points = np.concatenate(list(polygons.values()))
    x0, y0 = np.maximum(0, np.floor((points.min(axis=0)-[13, 8]) * target_scale)).astype(int)
    x1, y1 = np.minimum([rw, rh], np.ceil((points.max(axis=0)+[13, 8]) * target_scale)).astype(int)
    crop = np.s_[y0:y1, x0:x1]
    detail, drawing = rectified[crop], render[crop]
    marked = detail.copy()
    for polygon in polygons.values():
        outline = np.rint(polygon * target_scale - [x0, y0]).astype('int32')
        cv2.polylines(marked, [outline], True, (191, 162, 1), max(1, round(rw/600)), cv2.LINE_AA)
    return [original, rectified, marked, drawing, cv2.addWeighted(detail, .5, drawing, .5, 0)]


def paint(pdf, image, x, y, w, h):
    rgb = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    rgb.thumbnail((600, 350), Image.Resampling.LANCZOS)
    data = io.BytesIO()
    rgb.save(data, 'JPEG', quality=88)
    pdf.drawImage(ImageReader(io.BytesIO(data.getvalue())), x, y, width=w, height=h, preserveAspectRatio=True)


def page_heading(pdf, title, page):
    pdf.setFont('Helvetica-Bold', 19)
    pdf.drawString(18, 754, title)
    pdf.setFont('Helvetica', 9)
    pdf.drawRightString(984, 755, page)
    pdf.drawString(18, 734, 'Magenta follows the shell. Teal follows the sticker paper. All three detail views share a physical scale within each row.')
    pdf.setFont('Helvetica-Bold', 9)
    for j, caption in enumerate(COLUMNS):
        pdf.drawString(18 + j*195, 712, caption)


def pdf_row(pdf, images, row, slot, record):
    y = 588-slot*139
    for j, im in enumerate(images):
        paint(pdf, im, 18+j*195, y, 185, 91)
    pdf.setFont('Helvetica-Bold', 10)
    pdf.drawString(18, y+99, f"{row['serial']}   {row['format']}")
    pdf.setFont('Helvetica', 8)
    pdf.drawString(18, y-11, 'BCpl8s / open original photograph')
    pdf.linkURL(row['source'], (17, y-14, 195, y+1))
    for j, (field, _, _) in enumerate(FIELDS):
        if field not in record['current']:
            continue
        baseline = record.get('before', {}).get(field, {}).get('intersectionOverUnion')
        current = record['current'][field]['intersectionOverUnion']
        label = 'Month/year sticker' if field == 'stickerBox' else 'Day sticker'
        value = f'{current:.2f}' if current is not None else 'unavailable'
        if baseline is not None:
            value = f'{baseline:.2f} to {value}'
        pdf.drawString(212+j*206, y-11, f'{label} overlap   {value}')


def main(args):
    rows = [r for r in json.loads((HERE/'plate-renewals.json').read_text()) if r.get('stickerBox')]
    args.cache.mkdir(parents=True, exist_ok=True)
    rl_config.useA85 = 0
    pdf = Canvas(str(args.pdf), pagesize=(1000, 785), invariant=1)
    pdf.setTitle('B.C. renewal decals | Rectified photograph comparisons')
    results = []
    with tempfile.TemporaryDirectory() as temp:
        raster = Path(temp) / 'plate.png'
        if args.preview:
            preview_path = Path(temp) / 'examples.pdf'
            preview = Canvas(str(preview_path), pagesize=(1000, 785), invariant=1)
            page_heading(preview, 'Renewal stickers in the plate plane', 'Selected specimens')
            sample = ['D52-496', 'D5-305', 'AT-0741', 'T2-3228', '0B2700']
        for i, row in enumerate(rows):
            photo = photograph(row, args.cache, args.fetch)
            matrix = cv2.getPerspectiveTransform(np.float32(row['corners']).reshape(4, 2), PLATE_FRAME)
            polygons = {field: cv2.perspectiveTransform(np.float32(row[key]).reshape(4, 1, 2), matrix).reshape(4, 2)
                        for field, key, _ in FIELDS if field in row}
            name = row['sourceSha256']+'.svg'
            record = {'format':row['format'], 'serial':row['serial'], 'source':row['source']}
            for tag, folder in [('before',args.baseline), ('current',args.renders)]:
                if folder is None:
                    continue
                value = {}
                for field, _, role in FIELDS:
                    if field in polygons:
                        drawing = measured_box(folder/name, role)
                        value[field] = {'rendered':drawing, 'intersectionOverUnion':iou(polygons[field],drawing)}
                record[tag] = value
            results.append(record)
            subprocess.run(['inkscape', str(args.renders/name), '-w','1200','-b','#ffffff','-y','1','-o',str(raster)],
                           check=True,capture_output=True)
            images = panels(photo, cv2.imread(str(raster)), row, polygons)
            if i % 5 == 0:
                page_heading(pdf, 'B.C. renewal stickers on the plate', f'{i//5+1} / {(len(rows)+4)//5}')
            pdf_row(pdf, images, row, i%5, record)
            if args.preview and row['serial'] in sample:
                pdf_row(preview, images, row, sample.index(row['serial']), record)
            if i%5 == 4 or i == len(rows)-1:
                pdf.setFont('Helvetica', 7)
                pdf.drawString(18, 8, 'BCpl8s and the credited collections. Overlap compares the observed paper quadrilateral with the rendered paper rectangle. Corners are estimated.')
                pdf.showPage()
        if args.preview:
            preview.save()
            subprocess.run(['pdftoppm', '-singlefile', '-scale-to', '1500', '-jpeg', str(preview_path),
                            str(args.preview.with_suffix(''))], check=True)
    pdf.save()
    args.measurements.write_text(json.dumps(results,indent=1)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ('cache','renders','pdf','measurements'):
        parser.add_argument('--'+option, type=Path, required=True)
    parser.add_argument('--baseline',type=Path)
    parser.add_argument('--preview',type=Path, help='Optional .jpg contact sheet (requires pdftoppm).')
    parser.add_argument('--fetch',action='store_true')
    main(parser.parse_args())
