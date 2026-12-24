"""The plates that need correcting, line by line, from the overlap figures.

    python scripts/plate-review/corrections.py <work>     (after overlap.py)

A line is one run of lettering. What it is off by is told apart: `place` and `width` against the whole
plate (a shift all lines share is how the photograph's corners were marked, and is taken out up to
1.5 units), `height`, `weight` of stroke, and `shape`, the outline once the rest is set right.
`letters`: single letters that sit apart from where the line
puts them, or do not match in a line that otherwise reads clearly, named in `odd`; the other figures are
middle values and would hide them. `unclear` lines were not confirmed either way: the photograph or the
drawing may be at fault. Positions are 1/300 of the plate's width. <work>/corrections.json lists every line, worst first.
"""
import collections
import json
import statistics as st
import sys
from pathlib import Path

WORK = Path(sys.argv[1])
NAME = sys.argv[2] if len(sys.argv) > 2 else 'overlap'
LIMIT = {'place': 2.5, 'width': 4, 'height': 6, 'weight': 16, 'shape': 2.4}
plates = json.loads((WORK/f'{NAME}.json').read_text())
turns = {p['format']: {e['n']: e.get('turn', 0) for e in json.loads((WORK/f"renders/{p['format']}.elements.json").read_text())} for p in plates}
# Embossing, glare and print spread make every photographed stroke a little heavier; measure from the usual.
usual = st.median(l['weight'] for p in plates for l in p['letters'] if 'iou' in l and l['score'] > .85) if len(plates) > 50 else .93
med = st.median
rows, states = [], collections.Counter()
for p in plates:
    lines = collections.OrderedDict()
    for l in p['letters']:
        lines.setdefault((l['role'], l['die']), []).append(l)
    good = [l for l in p['letters'] if 'dx' in l and l['score'] > .8]
    shift = [max(-1.5, min(1.5, med(l[k] for l in good))) if len(good) > 3 else 0 for k in ('dx', 'dy')]
    judged = 0
    for (role, die), L in lines.items():
        G = [l for l in L if l.get('score', 0) > .78 and 'iou' in l]
        name = ''.join(l['char'] or l['text'] for l in L)
        row = {'format': p['format'], 'family': p['family'], 'role': role, 'text': name[:40], 'die': die, 'seen': len(G), 'of': len(L)}
        # Letters that jump about were matched to a neighbour or to noise.
        wild = len(G) > 2 and med(abs(l['dx']-med(x['dx'] for x in G)) for l in G) > 4
        if len(G) < max(1, .4*sum(l['char'] not in tuple('-·.‒,/') for l in L)) or wild:
            rows.append(row | {'unclear': True})
            continue
        judged += 1
        dx, dy = med(l['dx'] for l in G)-shift[0], med(l['dy'] for l in G)-shift[1]
        flat = [l for l in G if abs(turns[p['format']].get(l['n'], 0)) < 20]
        # A 1 or an I is one stroke: its width is its weight.
        width = med([l['sx'] for l in G if l['char'] not in '1I' or not l['char']] or [1])
        if len(flat) > 3:
            a, b = flat[0], flat[-1]
            run = b['at'][0]-a['at'][0]
            if run > 15:
                width = (run-b['dx']+a['dx'])/run
        off = {'place': round(max(abs(dx), abs(dy)), 1), 'width': round(100*(1/width-1), 1), 'height': round(100*(1/med(l['sy'] for l in G)-1), 1),
               'weight': round(100*(med(l['weight'] for l in G)/usual-1)), 'shape': round(med(l['edge'] for l in G), 2)}
        faults = [k for k, v in off.items() if abs(v) > LIMIT[k]]
        real = [l for l in L if l['char'] not in tuple('-·.‒,/')]
        mx, my, crisp = med(l['dx'] for l in G), med(l['dy'] for l in G), med(l['score'] for l in real) > .87 if real else False
        odd = [l['char'] or l['text'] for l in real if len(real) > 1 and (
            l['score'] > .88 and l.get('edge', 9) < 1.8 and max(abs(l['dx']-mx), abs(l['dy']-my)) > LIMIT['place']
            or crisp and (l['score'] < .78 or l.get('edge', 9) > 3.6))]
        if odd:
            faults.append('letters')
        rows.append(row | {'dx': round(dx, 1), 'dy': round(dy, 1)} | off | {'iou': round(med(l['iou'] for l in G), 3), 'faults': faults, 'odd': odd,
                    'badness': round(sum(max(0, abs(off[k])/LIMIT[k]-1) for k in off), 2)})
    states['judged' if judged else p.get('status') if p.get('status') != 'measured' else 'registered, nothing legible'] += 1
rows.sort(key=lambda r: -r.get('badness', -1))
(WORK/f"corrections{NAME[7:]}.json").write_text(json.dumps(rows, indent=1)+'\n')
judged = [r for r in rows if 'faults' in r]
print(dict(states), '|', len(judged), 'lines judged,', sum(r.get('unclear', False) for r in rows), 'unclear,', sum(bool(r['faults']) for r in judged), 'off, on', len({r['format'] for r in judged if r['faults']}), 'plates; usual weight', round(usual, 3))
print('faults', dict(collections.Counter(f for r in judged for f in r['faults'])))
