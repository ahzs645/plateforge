"""Compare photographed sticker edges to the rendered SVG substrate in the registered plate plane."""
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


def iou(reference, drawing):
    if drawing is None:
        return None
    x, y, w, h = reference
    u, v, a, b = drawing
    intersection = max(0, min(x+w, u+a) - max(x, u)) * max(0, min(y+h, v+b) - max(y, v))
    return round(intersection / (w*h + a*b - intersection), 3)


def photograph(row, cache, fetch):
    target = cache / row['sourceSha256']
    if not target.exists() and fetch:
        uri = urllib.parse.quote(row['source'], safe=':/%?&=')
        req = urllib.request.Request(uri, headers={'User-Agent':'Mozilla/5.0', 'Referer':'https://www.bcpl8s.ca/'})
        target.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    if hashlib.sha256(target.read_bytes()).hexdigest() != row['sourceSha256']:
        raise ValueError(f"Source image changed: {row['source']}")
    photo = cv2.imread(str(target))
    h, w = photo.shape[:2]
    corners = np.float32(row['corners']).reshape(4, 2) * [w/300, h/150]
    transform = cv2.getPerspectiveTransform(corners.astype(np.float32), np.float32([[0,0],[1200,0],[1200,600],[0,600]]))
    return cv2.warpPerspective(photo, transform, (1200,600))


def paint(pdf, image, x, y, w, h):
    rgb = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
    rgb.thumbnail((480, 240), Image.Resampling.LANCZOS)
    data = io.BytesIO()
    rgb.save(data, 'JPEG', quality=87)
    pdf.drawImage(ImageReader(io.BytesIO(data.getvalue())), x, y, width=w, height=h, preserveAspectRatio=True)


def main(args):
    rows = [r for r in json.loads((HERE/'plate-renewals.json').read_text()) if r.get('stickerBox')]
    args.cache.mkdir(parents=True, exist_ok=True)
    rl_config.useA85 = 0
    pdf = Canvas(str(args.pdf), pagesize=(780,750), invariant=1)
    pdf.setTitle('B.C. renewal decals | Registered plate application comparisons')
    results = []
    with tempfile.TemporaryDirectory() as temp:
        raster = Path(temp) / 'plate.png'
        for i, row in enumerate(rows):
            photo = photograph(row, args.cache, args.fetch)
            name = row['sourceSha256']+'.svg'
            record = {'format':row['format'], 'serial':row['serial'], 'source':row['source']}
            for tag, folder in [('before',args.baseline), ('current',args.renders)]:
                if folder is None:
                    continue
                value = {}
                for field, role in [('stickerBox','renewal-decal'), ('dayBox','day-decal')]:
                    if field not in row:
                        continue
                    drawing = measured_box(folder/name, role)
                    value[field] = {'rendered':drawing, 'intersectionOverUnion':iou(row[field],drawing)}
                record[tag] = value
            results.append(record)
            subprocess.run(['inkscape', str(args.renders/name), '-w','1200','-b','#ffffff','-y','1','-o',str(raster)],check=True,capture_output=True)
            render = cv2.resize(cv2.imread(str(raster)), (1200,600))
            # Retain nearby printed letters, hardware and wells in the close-up.
            boxes = [row['stickerBox']] + ([row['dayBox']] if row.get('dayBox') else [])
            x0 = max(0, int((min(b[0] for b in boxes)-13)*4))
            y0 = max(0, int((min(b[1] for b in boxes)-9)*4))
            x1 = min(1200, int((max(b[0]+b[2] for b in boxes)+13)*4))
            y1 = min(600, int((max(b[1]+b[3] for b in boxes)+8)*4))
            if i % 6 == 0:
                pdf.setFont('Helvetica-Bold',19)
                pdf.drawString(20,718,'B.C. renewal stickers on the plate')
                pdf.setFont('Helvetica',9)
                pdf.drawString(20,699,'Photographed application')
                pdf.drawString(273,699,'PlateForge reconstruction')
                pdf.drawString(526,699,'Registered 50% overlay')
                pdf.drawRightString(760,720,f'{i//6+1} / {(len(rows)+5)//6}')
            y = 595-(i%6)*113
            crop = np.s_[y0:y1, x0:x1]
            for panel,x in zip([photo,render,cv2.addWeighted(photo,.5,render,.5,0)], [20,273,526]):
                paint(pdf,panel[crop],x,y+7,229,74)
            pdf.setFont('Helvetica-Bold',10)
            pdf.drawString(20,y+86,f"{row['serial']}   {row['format']}")
            baseline = record.get('before',{}).get('stickerBox',{}).get('intersectionOverUnion')
            current = record['current']['stickerBox']['intersectionOverUnion']
            label = (f'{baseline:.2f} to ' if baseline is not None else '') + (f'{current:.2f}' if current is not None else 'unavailable')
            pdf.setFont('Helvetica',8)
            pdf.drawString(20,y-3,'BCpl8s  /  open original photograph')
            pdf.linkURL(row['source'],(18,y-5,250,y+6))
            pdf.drawString(273,y-3,f"Sticker rectangle overlap   {label}")
            if row.get('dayBox'):
                pdf.drawString(526,y-3,'Day and month/year shown in their observed positions')
            if i%6 == 5 or i == len(rows)-1:
                pdf.setFont('Helvetica',7)
                pdf.drawString(20,7,'Photos via BCpl8s and the credited collections. Rectified from estimated corners. Overlap measures the sticker rectangle, including its blank paper.')
                pdf.showPage()
    pdf.save()
    args.measurements.write_text(json.dumps(results,indent=1)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ('cache','renders','pdf','measurements'):
        parser.add_argument('--'+option, type=Path, required=True)
    parser.add_argument('--baseline',type=Path)
    parser.add_argument('--fetch',action='store_true')
    main(parser.parse_args())
