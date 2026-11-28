"""Compare actual SVG renderer output with every supplied photo occurrence.

Run carrier-analyse.py and carrier-render.mjs first, then this script from the
repository root. Requires Pillow, NumPy, OpenCV and CairoSVG. Each shape match
uses one uniform scale to match painted height; width is never fitted separately.
Placement comparison retains plate-plane position on a provisional aspect ratio.
"""
import base64
import io
import json
import math
import os
import xml.etree.ElementTree as ET
from pathlib import Path

import cairosvg
import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent


def raster(svg, width=None, height=None):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=width,output_height=height))).convert('RGBA')


def encoded(im):
    buf=io.BytesIO();im.save(buf,format='PNG')
    return 'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()


def svg_image(im,x,y,width,height):
    im=im.copy();im.thumbnail((round(width),round(height)),Image.Resampling.LANCZOS)
    return f'<image x="{x}" y="{y}" width="{width}" height="{height}" href="{encoded(im)}"/>'


def plate_raster(svg):
    """CairoSVG with the source SVG's luminance mask explicitly applied.

    CairoSVG handles only mask alpha, so an opaque black slot is otherwise
    incorrectly retained. Render the unchanged mask shapes to a second surface
    and multiply luminance into alpha, as required by SVG's default mask type.
    This affects raster QA only; the downloadable SVG is unchanged.
    """
    im=raster(svg,1500)
    root=ET.fromstring(svg);ns='{http://www.w3.org/2000/svg}'
    masks=root.findall(f'.//{ns}mask')
    if len(masks)!=1:raise ValueError('This carrier comparison expects one shell/slot mask')
    mask=masks[0]
    mask_svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{root.attrib["viewBox"]}" width="{root.attrib["width"]}" height="{root.attrib["height"]}">'+''.join(ET.tostring(c,encoding='unicode') for c in mask)+'</svg>'
    surface=raster(mask_svg,*im.size)
    rgb=np.asarray(surface).astype(float);paint=np.asarray(im).copy()
    luminance=(.2126*rgb[:,:,0]+.7152*rgb[:,:,1]+.0722*rgb[:,:,2])/255
    paint[:,:,3]=np.rint(paint[:,:,3]*luminance*rgb[:,:,3]/255).astype('uint8')
    return Image.fromarray(paint)


def text(value,x,y,size=18,color='#152536'):
    return f'<text x="{x}" y="{y}" font-family="DejaVu Sans,sans-serif" font-size="{size}" fill="{color}">{value}</text>'


def save_svg(name,body,width,height):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"><rect width="100%" height="100%" fill="#f1f3f5"/>{body}</svg>'
    (OUT/name).write_text(svg+'\n')
    return svg


def main():
    source=Image.open(OUT/'carrier-photo-normalized.png').convert('RGBA')
    names=['1970-7667','1971-3389','1972-2816','1972-13990','1973-259','1974-13878-cutdown','1974-19435-overrun']
    # An explicit executable can reproduce browser screenshots where available.
    # The default uses a disclosed SVG-luminance-mask correction for CairoSVG.
    plate_rasters={}
    executable=os.environ.get('CARRIER_CHROMIUM_EXECUTABLE')
    backend='CairoSVG with source-SVG luminance mask explicitly applied; not a browser screenshot'
    if executable:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=executable,args=['--no-sandbox'])
            page=browser.new_page(viewport={'width':1500,'height':975},device_scale_factor=1)
            for name in ['baseline',*names]:
                svg=(OUT/f'carrier-{name}.svg').read_text()
                page.set_content('<style>html,body{margin:0;background:transparent}svg{display:block;width:1500px;height:auto}</style>'+svg)
                im=Image.open(io.BytesIO(page.locator('body > svg').screenshot(omit_background=True))).convert('RGBA')
                plate_rasters[name]=im
            browser.close()
        backend=f'Chromium screenshot of actual generated SVG ({executable})'
    else:
        for name in ['baseline',*names]:plate_rasters[name]=plate_raster((OUT/f'carrier-{name}.svg').read_text())
    alpha=plate_rasters['1972-2816'].getchannel('A')
    holes=[(34.8,14.1),(165.6,13.8),(33.5,116.3),(164.9,116.2)]
    assert all(alpha.getpixel((round(x*7.5),round(y*7.5)))==0 for x,y in holes)
    assert alpha.getpixel((750,450))==255
    (OUT/'carrier-raster-verification.json').write_text(json.dumps({'backend':backend,
        'mountingSlotsTransparent':4,'plateCentreOpaque':True,
        'browserLimitation':None if executable else 'System Chromium wrapper has no installed binary; Playwright browser CDN returned HTTP 403. Raster inspection does not certify interactive browser UI or PNG-export controls.'},indent=2)+'\n')
    current=plate_rasters['1972-2816'];baseline=plate_rasters['baseline']
    # The current render retains its coordinates; only its pale painted areas
    # become magenta. This is a placement comparison, not a recentered shape fit.
    arr=np.asarray(current); paint=((arr[:,:,0]>200)&(arr[:,:,1]>200)&(arr[:,:,3]>0))
    overlay=np.zeros_like(arr);overlay[:,:,:3]=[237,35,183];overlay[:,:,3]=paint.astype('uint8')*160
    comparison=Image.alpha_composite(source,Image.fromarray(overlay))
    body=text('1972 Motor Carrier 2-816 — actual renderer and supplied photograph',24,36,24)
    body+=text('Three independent comparisons: whole plate, fixed-position overlay, and every photographed character occurrence.',24,64,16)
    for i,(title,im) in enumerate([('Supplied photograph · provisional normalization',source),('Previous geometry · serial/year/colour forced',baseline),('Revised actual SVG · 1972 palette',current)]):
        x=24+i*516
        body+=text(title,x,100,16)+svg_image(im,x,118,492,320)
    body+=text('Placement overlay · magenta is the actual revised render',24,480,20)
    body+=svg_image(comparison,24,500,900,585)
    notes=[
        'No independent width fitting is used for glyph comparisons.',
        'The original camera file is archived separately, byte-for-byte.',
        'The 200:130 drawing ratio is provisional, not measured millimetres.',
        'The former preset accepted only 1971 and rejected serial 2-816.',
        'Its baseline here is forced to 1972 colours/serial to isolate geometry.',
        'The new preset has separate province, MOTOR, CARRIER/year,',
        'commission and serial profiles; research on/off gives identical SVG.',
        'Large serial 1/2/6/8 and dash are clean geometric reconstructions.',
        'Other large digits remain constructed, including 7/9 seen only',
        'in the separately stamped year. Paint is not colour calibrated.',
        'Small lettering follows regularized photographed face paint;',
        'wear, embossing, glare and the original die punch remain uncertain.',
    ]
    for i,line in enumerate(notes):body+=text(line,950,530+i*30,15)
    save_svg('carrier-placement-comparison.svg',body,1572,1110)
    # A compact review raster is generated from the same comparison for visual QA.
    raster((OUT/'carrier-placement-comparison.svg').read_text()).convert('RGB').save(OUT/'carrier-placement-comparison.jpg',quality=90)

    ledger=json.loads((OUT/'carrier-source-ledger.json').read_text())
    glyphs=json.loads((OUT/'carrier-rendered-glyphs.json').read_text())
    body=text('All 61 photographed character occurrences — uniform shape comparison',20,32,22)
    body+=text('Within each cell: photo crop / actual rendered glyph / magenta overlay. Paint height is matched uniformly; relative width is preserved.',20,57,14)
    body+=text('Repeated letters remain separate. * marks the occurrence chosen for a legend outline; serial masters are clean geometric reconstructions.',20,78,14)
    widths=[]
    for i,item in enumerate(ledger['occurrences']):
        col,row=i%6,i//6;cx,cy=col*220+10,row*142+100
        role=item['role']; key='motor' if item['masterProfile']=='bc-carrier-motor-1972' else role
        render=raster(glyphs[key][item['character']]['svg'],360,360)
        rgba=np.asarray(render);alpha=Image.fromarray(rgba[:,:,3]);bounds=alpha.getbbox()
        shape=render.crop(bounds)
        x,y,w,h=item['normalizedCrop'];crop=source.crop((x,y,x+w,y+h))
        target_height=12 if item['character']=='-' else 66
        photo_size=(max(1,round(w/h*target_height)),target_height)
        model_size=(max(1,round(shape.width/shape.height*target_height)),target_height)
        crop=crop.resize(photo_size,Image.Resampling.LANCZOS)
        shape=shape.resize(model_size,Image.Resampling.LANCZOS)
        tile=Image.new('RGBA',(210,100),'#fff')
        for column,im in enumerate([crop,shape]):
            xpos=column*70+(70-im.width)//2;ypos=(84-im.height)//2
            tile.alpha_composite(im,(xpos,ypos))
        mixed=Image.new('RGBA',(70,84),'#fff')
        mixed.alpha_composite(crop,((70-crop.width)//2,(84-crop.height)//2))
        color=Image.new('RGBA',shape.size,(237,35,183,0));color.putalpha(shape.getchannel('A').point(lambda a:int(a*.6)))
        mixed.alpha_composite(color,((70-shape.width)//2,(84-shape.height)//2))
        tile.alpha_composite(mixed,(140,0))
        label=f'{i+1:02d} {role} [{item["runIndex"]}] {item["character"]}'+(' *' if item['selectedForMaster'] and role!='serial' else '')
        body+=text(label,cx,cy+15,12)+svg_image(tile,cx,cy+23,210,100)
        body+=text(f'photo / render width: {w/h:.2f} / {shape.width/shape.height:.2f}',cx,cy+135,10)
        widths.append({'occurrence':item['id'],'role':role,'character':item['character'],
            'sourceWidthOverHeight':round(w/h,4),'renderWidthOverHeight':round(shape.width/shape.height,4),
            'scaling':'uniform height match; never independent horizontal fitting'})
    save_svg('carrier-lettering-comparison.svg',body,1320,100+math.ceil(len(ledger['occurrences'])/6)*142)
    (OUT/'carrier-shape-comparison-measurements.json').write_text(json.dumps(widths,indent=2)+'\n')
    # Small arrangement review of all implemented historical fixtures.
    sheet=Image.new('RGB',(1200,1050),'#e9edf2');draw=ImageDraw.Draw(sheet)
    for i,name in enumerate(names):
        col,row=i%3,i//3;x,y=col*400+15,row*340+35
        im=plate_rasters[name].copy();im.thumbnail((370,285))
        sheet.paste(im,(x,y),im);draw.text((x,y-22),name,fill='#172d46')
    sheet.save(OUT/'carrier-fixture-contact-sheet.jpg',quality=92)
    print('Wrote placement, 61-occurrence shape, and seven-fixture comparisons.')


if __name__=='__main__':main()
