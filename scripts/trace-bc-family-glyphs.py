"""Trace observed serial characters from the registered study images. Pass the renders directory."""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
renders = Path(sys.argv[1])
# Windows in the registered plate plane, on a 300-unit shell width.
# A fixed stamp slot retains the narrow face of 1 without moving its neighbours.
studies = {
    'motorcycle-1949': (68, 85, 162, [('1',105,132), ('5',145,190), ('4',192,238), ('2',240,283)]),
    'motorcycle-1973': (66, 57, 135, [('1',22,64), ('2',66,108), ('7',109,154), ('0',156,198)]),
    'ham-radio-1977-acme': (63, 33, 113, [('V',13,61), ('E',62,106), ('7',107,149),
                                           ('A',157,205), ('P',205,244), ('F',246,285)]),
}
masters, evidence = {}, []
for key, (pitch, top, bottom, letters) in studies.items():
    src = cv2.imread(str(renders/(key+'.source.jpg')),cv2.IMREAD_GRAYSCALE)
    scale = src.shape[1]/300
    masters[key] = {}
    for char, left, right in letters:
        y0,y1,x0,x1 = [round(n*scale) for n in [top,bottom,left,right]]
        crop = src[y0:y1,x0:x1]
        _, mask = cv2.threshold(crop,0,255,cv2.THRESH_OTSU+cv2.THRESH_BINARY_INV)
        _, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
        component = 1+np.argmax(stats[1:,cv2.CC_STAT_AREA])
        x,y,w,h,_ = stats[component]
        assert x and y and x+w<crop.shape[1] and y+h<crop.shape[0], (key,char,'crop clips the painted face')
        contours, _ = cv2.findContours(np.uint8(labels==component),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
        loops = []
        for contour in contours:
            if cv2.contourArea(contour)<.004*w*h:
                continue
            line = cv2.approxPolyDP(contour,.006*h,True).reshape(-1,2)
            points = [f'{(px-x+.5-w/2)*100/h+pitch/2:.1f} {(py-y+.5)*100/h:.1f}' for px,py in line]
            loops.append('M'+' L'.join(points)+' Z')
        masters[key][char] = {'advance':pitch,'fill':True,'paths':[' '.join(loops)]}
        evidence.append({'format':key,'character':char,'box':[round(v/scale,2) for v in [x0+x,y0+y,w,h]]})
(ROOT/'src/templates/dies/bc-family-outlines.json').write_text(json.dumps(masters,indent=2)+'\n')
(ROOT/'docs/research/bc-family-comparison/glyph-crops.json').write_text(json.dumps(evidence,indent=2)+'\n')
