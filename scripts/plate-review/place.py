"""Works out where each line of lettering should sit, from the overlap with its photograph.

    python scripts/plate-review/place.py <work> [selection]     (after overlap.py)
    python scripts/plate-review/place.py <work> check <earlier work>     drop what did not help

For every line whose letters were found clearly enough, finds a shift and a height, and then either each
letter's own place (fixed wording) or an even spread, a gap between groups and the height of the dash
(serials, which people edit), and adds them to src/templates/dies/placements.json,
which the die engine applies. Run render, elements, overlap and place again until little moves.
"""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

WORK = Path(sys.argv[1])
NAME = 'overlap-selection' if 'selection' in sys.argv else 'overlap'
TABLE = Path(__file__).resolve().parents[2]/'src/templates/dies/placements.json'
table = json.loads(TABLE.read_text())
UNIT = 1440/300
SERIAL = re.compile('serial|^stack|^number')
MARK = re.compile(r'[\s·.\-‒]')
moved, left, tally = 0, [], Counter()


def lines_of(p):
    """How well each line matches where it is drawn: the share of its letters found, and how near they were."""
    out = defaultdict(list)
    for l in p['letters']:
        out[l['role']].append(max(0., l.get('score', 0))-.02*min(12, max(abs(l.get('dx', 12)), abs(l.get('dy', 12)))))
    return {k: float(np.mean(v)) for k, v in out.items()}


if 'check' in sys.argv:
    # place.py <work> check <earlier work>: drop every placement that did not bring its line nearer the photograph.
    before = {p['format']: lines_of(p) for p in json.loads((Path(sys.argv[sys.argv.index('check')+1])/'overlap.json').read_text())}
    dropped = []
    for p in json.loads((WORK/'overlap.json').read_text()):
        now, was = lines_of(p), before.get(p['format'], {})
        for name in list(table.get(p['format'], {})):
            role = name.split('|')[0]
            if now.get(role, 0) < was.get(role, 0)+.003:
                dropped.append(f"{p['format']} {name}")
                del table[p['format']][name]
    table = {k: v for k, v in table.items() if v}
    TABLE.write_text('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(dict(sorted(v.items())), separators=(",", ":"), ensure_ascii=False)}' for k, v in sorted(table.items()))+'\n}\n')
    print('kept', sum(map(len, table.values())), 'dropped', len(dropped), *dropped[:40], sep='\n  ')
    sys.exit()



def fit(x, target, group, mid, last, em):
    """Shift, spread and group gap, reweighted so one false match does not pull the line. Spread and gap are
    held towards nothing: they move only as far as several letters agree."""
    A = np.stack([np.ones(len(x)), (x-mid)/em, group-last/2], 1)
    hold = np.array([1e-3, .3 if len(x) > 2 else 1e3, .35 if last and len(x) > 3 and len(set(group)) > 1 else 1e3])
    w = np.ones(len(x))
    for _ in range(10):
        k = np.linalg.solve((A*w[:, None]**2).T @ A+np.diag(hold**2), (A*w[:, None]**2).T @ (target-x))
        r = np.abs(target-x-A @ k)
        w = 1/np.sqrt(1+(r/max(.03*em, 1.5*np.median(r)))**2)
    return np.array([k[0], k[1]/em, k[2]]), float(np.median(r))


for p in json.loads((WORK/f'{NAME}.json').read_text()):
    if p.get('status') != 'measured' or p['enlarged'] < .25:
        continue
    key = p['format']
    elements = {e['n']: e for e in json.loads((WORK/f'renders/{key}.elements.json').read_text())}
    runs = defaultdict(list)
    for e in elements.values():
        if e.get('frame'):
            runs[(e['role'], e['run'], e['line'])].append(e['n'])
    seen = {l['n']: l for l in p['letters'] if 'dx' in l and l['score'] > .8}
    lines, roles = [], defaultdict(set)
    for (role, run, text), ns in runs.items():
        roles[role].add((run, text))
    for (role, run, text), ns in runs.items():
        letters = [n for n in ns if not MARK.match(elements[n]['char'])]
        got = [n for n in letters if n in seen]
        name = role if len(roles[role]) == 1 else f'{role}|{text}'
        if sum(t == text for _, t in roles[role]) > 1:
            continue
        if not got or len(got) < .55*len(letters):
            tally['unclear'] += 1
            continue
        # Letters each matched somewhere of their own say nothing about the line.
        a, b, c, d = elements[got[0]]['frame']
        inv = np.linalg.inv(np.array([[a, c], [b, d]]))
        px = np.array([[seen[n]['at'][0]*UNIT, seen[n]['at'][1]*UNIT] for n in got])
        to = px-np.array([[seen[n]['dx']*UNIT, seen[n]['dy']*UNIT] for n in got])
        # A dash or dot between groups is a die of its own, and often sits higher or lower than the middle.
        marks = [seen[n]['dy']*UNIT for n in ns if MARK.match(elements[n]['char']) and n in seen]
        lines.append((name, text, ns, got, px @ inv.T, to @ inv.T, inv, float(np.median(marks)) if marks else None))
    if not lines:
        continue
    for name, text, ns, got, at, to, inv, mark in lines:
        unit = np.linalg.norm(inv @ [UNIT, 0])  # one 1/300 of the plate, in the recipe's units
        boxes = [elements[n]['box'] for n in ns]
        tall = np.median([seen[n]['cap'] for n in got])*unit
        chars = list(text)
        group, g = [], 0
        for ch in chars:
            if MARK.match(ch):
                g += 1
                group.append(g-.5)
            else:
                group.append(g)
        allx = np.array([(np.array([b[0]+b[2]/2, b[1]+b[3]/2]) @ inv.T)[0] for b in boxes])
        mid = (allx.min()+allx.max())/2
        at_i = np.array([elements[n]['i'] for n in got])
        fixed = not SERIAL.search(name.split('|')[0])
        letters = None
        if fixed:
            # Wording comes from one die, whose letters sit where they sit: take each one's own shift, unless it
            # strays from its neighbours, when theirs stands in for it.
            d = to[:, 0]-at[:, 0]
            order = np.argsort(at_i)
            near = np.array([np.median(d[order][max(0, j-2):j+3]) for j in range(len(d))])
            d = np.where(abs(d[order]-near) > .16*tall, near, d[order])
            whole = np.interp(np.arange(len(chars)), at_i[order], d)
            k = [float(np.median(whole)), 0., 0.]
            letters, rest = (whole-k[0])/tall*100, 0.
        else:
            k, rest = fit(at[:, 0], to[:, 0], np.array([group[i] for i in at_i], float), mid, g, tall)
        dy = to[:, 1]-at[:, 1]
        y = float(np.median(dy))
        if rest > 2.6*unit or abs(k[0]) > 16*unit or abs(y) > 10*unit or abs(k[1]) > .25:
            tally['incoherent'] += 1
            continue
        high = float(np.median([seen[n]['sy'] for n in got]))
        # The search stops at 12 per cent, and a height near 1 is within what a photograph can show.
        high = high if 3 <= len(got) and .04 < abs(high-1) < .125 or len(got) < 3 and .055 < abs(high-1) < .125 else 1.
        anchor, was_at = elements[ns[0]]['anchor'], table.get(key, {}).get(name)
        old = was_at[1:] if was_at and np.allclose(was_at[0], anchor, atol=.31) else [0, 0]
        was = old[5] if len(old) == 6 else 0
        words = old[6] if len(old) > 6 and old[5] == text else [0]*len(chars)
        old = (old+[1, 0, 1][len(old)-2:])[:5]
        now = [old[0]+k[0], old[1]+y+(high-1)*tall/2, old[2]*(1+k[1]), old[3]+k[2]/tall*100, old[4]*high]
        error = max(abs(k[0]), abs(y), abs(k[1])*np.ptp(allx)/2, abs(k[2])/2, float(np.quantile(abs(letters/100*tall), .8)) if fixed else 0)/unit
        left.append(error)
        tally['measured'] += 1
        lift = 0.
        if not fixed and mark is not None:
            lift = -(mark*np.linalg.norm(inv @ [1, 0])+y)/tall*100
            lift = lift if abs(lift) > 3 else 0.
        if error < .35 and high == 1 and not lift:
            continue
        moved += 1
        row = [round(float(v), 3) for v in now]
        for blank in (1, 0, 1):
            if row[-1] == blank and len(row) > 2:
                row.pop()
            else:
                break
        if not fixed and abs(was+lift) > 1.5:
            row = (row+[1, 0, 1][len(row)-2:])+[round(was+lift, 1)]
        if fixed and len(chars) > 1:
            each = [round(w+float(v), 1) for w, v in zip(words, letters)]
            if any(abs(v) > .6 for v in each):
                row = (row+[1, 0, 1][len(row)-2:])+[text, each]
        table.setdefault(key, {})[name] = [anchor]+row
TABLE.write_text('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(dict(sorted(v.items())), separators=(",", ":"), ensure_ascii=False)}' for k, v in sorted(table.items()))+'\n}\n')
print(dict(tally), 'moved', moved, '| error before, 1/300 of width: median %.2f, 90%% %.2f, 98%% %.2f' % tuple(np.quantile(left, [.5, .9, .98])))
