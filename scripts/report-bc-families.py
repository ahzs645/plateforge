"""Build the family PDF sheets from compare-bc-families.py output.

Usage: python scripts/report-bc-families.py RENDERS ORIGINAL_PHOTO_CACHE OUTPUT
The output directory must contain measurements.json.
"""
import hashlib
import io
import json
import math
import statistics
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
GAPS = {
    '1908-porcelain': 'Identification and complete registration of the damaged porcelain object are uncertain.',
    'commercial-flag-2008': 'BCpl8s reports the single well by AL-8433. Its illustrated AL-1132 has separate wells.',
    'trade-repairer-flag-1995': 'The chapter illustrates REPAIRMAN. A corresponding REPAIRER photograph is unconfirmed.',
    'official-doctor-1936': 'The reserved number block is documented. A matching 1936–37 doctor plate is unconfirmed.',
    'official-parks-1930': 'The Golden allocation is documented. The illustrated 1930 example is an Alberta plate.',
    'veteran-passenger-dual': 'A correctly dated, issued passenger example with both matching wells is unconfirmed.',
    'reproduction-1920': 'The original catalogue citation is unavailable. A matching Thai-made example is unconfirmed.',
}
EXAMPLES = [
    ('motorcycle-1949', '1949 motorcycle', '1542'),
    ('motorcycle-1973', '1973 motorcycle', '127000'),
    ('ham-radio-1977-acme', 'Amateur radio', 'VE7APF'),
    ('industrial-sa-1979', 'Special Agreement', 'CL·786'),
    ('industrial-logging-1985', 'Quarterly logging', 'T1-8424'),
    ('municipal-city-agassiz', 'Agassiz municipal', '33'),
]


def study_image(file, size):
    with Image.open(file) as im:
        image = im.convert('RGBA')
    image.thumbnail(size, Image.Resampling.LANCZOS)
    ground = Image.new('RGB', image.size, '#f4f3ed')
    ground.paste(image, mask=image.getchannel('A'))
    return ground


def image_paths(row, ledger, renders, photos):
    key = row['format']
    model = renders/(key+'.png')
    if ledger['status'] == 'Registered overlay':
        return [renders/(key+'.source.jpg'), model, renders/(key+'.overlay.jpg')]
    source = None
    if row.get('image'):
        url = row['image']
        source = ROOT/url if url.startswith('src/') else photos/hashlib.sha256(url.encode()).hexdigest()[:24]
    return [source, model, None]


def jpeg(im):
    buf = io.BytesIO()
    im.save(buf, format='JPEG', quality=82, optimize=True)
    buf.seek(0)
    return ImageReader(buf)


def mark(row):
    p = row['parts']
    if p.get('renewal') == 'loose':
        return 'Loose tab ' + p.get('tabSerial', '')
    return p.get('serial', '') if row.get('image') else 'Catalogue example'


def guide(rows, metrics, metadata, renders, photos, out):
    group = rows[0]['familyLabel']
    pdf = canvas.Canvas(str(out/(rows[0]['family']+'.pdf')), pagesize=(784, 732), pageCompression=1, invariant=1)
    pdf.setTitle(group + ' | B.C. plate comparisons')
    columns = [30, 276, 522]
    for offset in range(0, len(rows), 4):
        pdf.setFillColor(HexColor('#173c39'))
        pdf.rect(0, 647, 784, 85, fill=1, stroke=0)
        pdf.setFillColor(HexColor('#d3e8df')); pdf.setFont('Helvetica-Bold', 10)
        pdf.drawString(30, 706, 'PLATES OF BRITISH COLUMBIA')
        pdf.setFont('Helvetica-Bold', 23); pdf.setFillColor(HexColor('#ffffff'))
        pdf.drawString(30, 671, group)
        pdf.setFont('Helvetica', 11); pdf.drawRightString(754, 675, f'{offset+1}–{min(offset+4,len(rows))} of {len(rows)} designs')
        pdf.setFont('Helvetica-Bold', 11); pdf.setFillColor(HexColor('#28564d'))
        for x, name in zip(columns,['Source photograph', 'PlateForge reconstruction', '50% overlay']):
            pdf.drawString(x, 625, name)
        for pos, row in enumerate(rows[offset:offset+4]):
            key = row['format']; metric = metrics[key]
            top = 596 - pos*145
            pdf.setFillColor(HexColor('#203730')); pdf.setFont('Helvetica-Bold', 12)
            pdf.drawString(30, top, row['label'] + '  /  ' + mark(row))
            for i, (x, file) in enumerate(zip(columns,image_paths(row,metric,renders,photos))):
                w, h = 231, 98
                pdf.setFillColor(HexColor('#f4f3ed')); pdf.rect(x,top-106,w,h,stroke=0,fill=1)
                if file:
                    im = study_image(file,(480,220))
                    scale = min(w/im.width, h/im.height)
                    iw, ih = im.width*scale, im.height*scale
                    pdf.drawImage(jpeg(im), x+(w-iw)/2, top-106+(h-ih)/2, iw, ih)
                else:
                    pdf.setFillColor(HexColor('#555f59')); pdf.setFont('Helvetica', 10)
                    pdf.drawCentredString(x+w/2,top-61,'No confirmed source photograph' if i==0 else 'Registration unavailable')
            pdf.setFont('Helvetica', 9); pdf.setFillColor(HexColor('#445952'))
            condition = GAPS.get(key) or metadata.get(row.get('image'),{}).get('limits','')
            if not condition:
                gs = metric.get('glyphs',[])
                if gs:
                    mid = statistics.median(math.hypot(*g['offset']) for g in gs)
                    condition = f'{len(gs)} paired characters. Median centre offset {mid:.1f} on a 300-unit plate width.'
                else:
                    condition = 'Visual comparison. Individual character measurements unavailable.'
            pdf.drawString(30,top-120,condition)
            credit = metadata.get(row.get('image'),{}).get('credit','')
            if credit:
                pdf.setFont('Helvetica',8); pdf.drawString(30,top-131,credit)
            chapter = row.get('chapter'); url = row.get('image')
            if chapter:
                pdf.linkURL(chapter, (30,top-4,425,top+13), relative=0)
            if url and url.startswith('http'):
                pdf.linkURL(quote(url,safe=':/%()'), (30,top-106,261,top-8), relative=0)
        pdf.setFillColor(HexColor('#526760')); pdf.setFont('Helvetica',8)
        pdf.drawString(30,19,'Select a title for the chapter or a photo for the original. Registration and lettering measurements are approximate.')
        pdf.drawRightString(754,19, f'{offset//4+1} / {math.ceil(len(rows)/4)}')
        pdf.showPage()
    pdf.save()


def examples(renders, out):
    title = ImageFont.truetype('DejaVuSans.ttf', 30)
    heading = ImageFont.truetype('DejaVuSans-Bold.ttf', 19)
    label = ImageFont.truetype('DejaVuSans.ttf', 16)
    im = Image.new('RGB',(1000, 92+len(EXAMPLES)*148),'#f5f3ec')
    d = ImageDraw.Draw(im)
    d.rectangle((0,0,1000,54),fill='#173c39')
    d.text((16,9),'British Columbia plate comparisons',font=title,fill='white')
    for x,s in zip((20,348,675),('Source photograph','PlateForge reconstruction','50% overlay')):
        d.text((x,65),s,font=heading,fill='#224d43')
    for idx,(key,name,serial) in enumerate(EXAMPLES):
        y = 96+148*idx; d.text((20,y),name+'   /   '+serial,font=label,fill='#193f37')
        for x,ext in zip((16,344,672),('.source.jpg','.png','.overlay.jpg')):
            crop=study_image(renders/(key+ext),(306,113))
            im.paste(crop,(x+(306-crop.width)//2,y+24+(113-crop.height)//2))
        d.line((16,y+142,984,y+142), fill='#ccd4c9')
    im.save(out/'examples.jpg',quality=89,optimize=True)


if __name__ == '__main__':
    renders, photos, out = map(Path, sys.argv[1:])
    rows = json.loads((renders/'index.json').read_text())
    ledger = {r['format']: r for r in json.loads((out/'measurements.json').read_text())}
    data = json.loads((ROOT/'src/regions/canada/bc-family-specimens.json').read_text())
    metadata = {r['image']: r for r in data}
    families = defaultdict(list)
    for row in rows:
        families[row['family']].append(row)
    for family in families.values():
        guide(family,ledger,metadata,renders,photos,out)
    examples(renders,out)
