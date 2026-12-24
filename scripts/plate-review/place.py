"""Works out where each line of lettering should sit, from the overlap with its photograph.

    python scripts/plate-review/place.py <work> [selection]     (after overlap.py)
    python scripts/plate-review/place.py <work> settle          keep each line's best round

For every line whose letters were found clearly enough, finds a shift, a height and a letter width, and then either each
letter's own place (fixed wording) or an even spread, a gap between groups and the height of the dash
(serials, which people edit), and adds them to src/templates/dies/placements.json,
which the die engine applies. Run render, elements, overlap and place again until little moves.
"""
import json
import os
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
moved, left, tally, again = 0, [], Counter(), set()


def lines_of(p):
    """How well each line matches where it is drawn: the share of its letters found, how near they were and how close in size."""
    elements = {e['n']: e for e in json.loads((WORK/f"renders/{p['format']}.elements.json").read_text())}
    texts, out = defaultdict(set), defaultdict(list)
    for e in elements.values():
        texts[e['role']].add((e['run'], e['line']))
    for l in p['letters']:
        e = elements[l['n']]
        size = abs(l.get('sy', 1)-1)+(0 if l['char'] in '1I' else abs(l.get('sx', 1)-1))
        out[e['role'] if len(texts[e['role']]) == 1 else f"{e['role']}|{e['line']}"].append(
            max(0., l.get('score', 0))-.02*min(12, max(abs(l.get('dx', 12)), abs(l.get('dy', 12))))-.3*size)
    return {k: float(np.mean(v)) for k, v in out.items()}


def save():
    TABLE.write_text('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(dict(sorted(v.items())), separators=(",", ":"), ensure_ascii=False)}' for k, v in sorted(table.items()) if v)+'\n}\n')


# Every round is scored with the placements it was drawn with; `settle` goes back to the best round of each line.
HISTORY = WORK/'history.json'
history = json.loads(HISTORY.read_text()) if HISTORY.exists() else {}
for p in json.loads((WORK/f'{NAME}.json').read_text()) if 'far' not in sys.argv else []:
    for name, score in (lines_of(p) if p.get('status') == 'measured' else {}).items():
        best = history.setdefault(p['format'], {}).get(name)
        row = table.get(p['format'], {}).get(name)
        # A placement has to earn its keep: the recipe as it stands wins a tie.
        if not best or score > best[0]+(.004 if row and not best[1] else 0):
            history[p['format']][name] = [round(score, 4), row]
HISTORY.write_text(json.dumps(history))
if 'settle' in sys.argv:
    table = {k: {name: row for name, (_, row) in v.items() if row} for k, v in history.items()}
    save()
    print('settled', sum(map(len, table.values())), 'lines on', sum(map(bool, table.values())), 'plates')
    sys.exit()
if 'score' in sys.argv:
    sys.exit()


# After a wide search (FAR=1 overlap.py): move only the lines still on the correction list.
ONLY = {(r['format'], r['role']) for r in json.loads((WORK/'corrections.json').read_text()) if r.get('unclear') or {'place', 'width', 'height'} & set(r['faults'])} if 'far' in sys.argv else None


# For a damaged photograph: TRUST='format:role:0,2,4 …' names the characters that can be read, and follows them freely.
TRUST = {k: {int(i) for i in v.split(',')} for k, v in (t.rsplit(':', 1) for t in os.environ.get('TRUST', '').split())}


def got_any(p, ns):
    for l in p['letters']:
        if l['n'] in ns and 'dx' in l:
            seen[l['n']] = l
            yield l['n']


def fit(x, target, group, mid, last, em, free=False):
    """Shift, spread and group gap, reweighted so one false match does not pull the line. Spread and gap are
    held towards nothing: they move only as far as several letters agree."""
    A = np.stack([np.ones(len(x)), (x-mid)/em, group-last/2], 1)
    hold = np.array([1e-3, .3 if len(x) > 2 else 1e3, .35 if last and len(x) > 3 and len(set(group)) > 1 else 1e3])
    if free:
        hold = np.array([1e-3, 1e-3, 1e3])
    w = np.ones(len(x))
    for _ in range(10):
        k = np.linalg.solve((A*w[:, None]**2).T @ A+np.diag(hold**2), (A*w[:, None]**2).T @ (target-x))
        r = np.abs(target-x-A @ k)
        w = 1/np.sqrt(1+(r/max(.03*em, 1.5*np.median(r)))**2)
    return np.array([k[0], k[1]/em, k[2]]), float(np.median(r))


for p in json.loads((WORK/f'{NAME}.json').read_text()):
    if p.get('status') != 'measured' or p['enlarged'] < .1:
        continue
    key = p['format']
    elements = {e['n']: e for e in json.loads((WORK/f'renders/{key}.elements.json').read_text())}
    runs = defaultdict(list)
    for e in elements.values():
        if e.get('frame'):
            runs[(e['role'], e['run'], e['line'])].append(e['n'])
    seen = {l['n']: l for l in p['letters'] if 'dx' in l and l['score'] > .79}
    lines, roles = [], defaultdict(set)
    for (role, run, text), ns in runs.items():
        roles[role].add((run, text))
    for (role, run, text), ns in runs.items():
        letters = [n for n in ns if not MARK.match(elements[n]['char'])]
        got = [n for n in letters if n in seen]
        name = role if len(roles[role]) == 1 else f'{role}|{text}'
        if sum(t == text for _, t in roles[role]) > 1:
            continue
        if ONLY is not None and (key, role) not in ONLY:
            continue
        sure = TRUST.get(f'{key}:{role}')
        if sure:
            got = [n for n in got_any(p, ns) if elements[n]['i'] in sure]
        if not got or not sure and len(got) < .5*len(letters):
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
    free = {t.split(':')[1] for t in TRUST if t.startswith(key+':')}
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
            # strays from its neighbours, when theirs stands in for it. One matched almost perfectly really is there.
            d = to[:, 0]-at[:, 0]
            order = np.argsort(at_i)
            near = np.array([np.median(d[order][max(0, j-2):j+3]) for j in range(len(d))])
            sharp = np.array([seen[n]['score'] > .9 and seen[n].get('edge', 9) < 1.8 and (elements[n]['char'] not in '1I' or seen[n]['score'] > .93 and seen[n].get('edge', 9) < 1.2) for n in got])[order]
            d = np.where((abs(d[order]-near) > .16*tall) & ~sharp, near, d[order])
            whole = np.interp(np.arange(len(chars)), at_i[order], d)
            k = [float(np.median(whole)), 0., 0.]
            letters, rest = (whole-k[0])/tall*100, 0.
        else:
            k, rest = fit(at[:, 0], to[:, 0], np.array([group[i] for i in at_i], float), mid, g, tall, name in free)
        dy = to[:, 1]-at[:, 1]
        y = float(np.median(dy))
        if name in free:
            pass
        elif rest > 2.6*unit or abs(k[0]) > 30*unit or abs(y) > 12*unit or abs(k[1]) > .25:
            tally['incoherent'] += 1
            continue
        high = float(np.median([seen[n]['sy'] for n in got]))
        # The search stops at 12 per cent, and a height near 1 is within what a photograph can show.
        high = 1. if all(elements[n]['char'] in '1I' for n in got) else high if 3 <= len(got) and .04 < abs(high-1) < .125 or len(got) < 3 and .055 < abs(high-1) < .125 else 1.
        anchor, was_at = elements[ns[0]]['anchor'], table.get(key, {}).get(name)
        old = was_at if was_at and np.allclose(was_at['at'], anchor, atol=.31) else {}
        words = old['letters'] if 'letters' in old and old['text'] == text else [0]*len(chars)
        broad = [seen[n]['sx'] for n in got if elements[n]['char'] not in '1I']
        wide = float(np.median(broad)) if broad else 1.
        wide = wide if .035 < abs(wide-1) and (name in free or np.median(abs(np.array(broad)-wide)) < .03) and (len(broad) > 1 or abs(wide-1) > .055) else 1.
        now = {'x': old.get('x', 0)+k[0], 'y': old.get('y', 0)+y+(high-1)*tall/2, 'spread': old.get('spread', 1)*(1+k[1]),
               'gap': old.get('gap', 0)+k[2]/tall*100, 'height': float(np.clip(old.get('height', 1)*high, .75, 1.33)), 'wide': float(np.clip(old.get('wide', 1)*wide/high, .75, 1.33))}
        error = max(abs(k[0]), abs(y), abs(k[1])*np.ptp(allx)/2, abs(k[2])/2, max(float(np.quantile(abs(letters/100*tall), .8)), float(abs(letters/100*tall).max())/3) if fixed else 0)/unit
        left.append(error)
        tally['measured'] += 1
        lift = 0.
        if not fixed and mark is not None:
            lift = -(mark*np.linalg.norm(inv @ [1, 0])+y)/tall*100
            lift = lift if abs(lift) > 3 else 0.
        if error < .35 and high == 1 and wide == 1 and not lift:
            continue
        moved += 1
        again.add(key)
        blank = {'spread': 1, 'height': 1, 'wide': 1}
        row = {'at': anchor}|{k: round(float(v), 3) for k, v in now.items() if round(float(v), 3) != blank.get(k, 0)}
        if not fixed and abs(old.get('mark', 0)+lift) > 1.5:
            row['mark'] = round(old.get('mark', 0)+lift, 1)
        if fixed and len(chars) > 1:
            each = [round(w+float(v), 1) for w, v in zip(words, letters)]
            if any(abs(v) > .6 for v in each):
                row |= {'text': text, 'letters': each}
        table.setdefault(key, {})[name] = row
save()
print(dict(tally), 'moved', moved, '| error before, 1/300 of width: median %.2f, 90%% %.2f, 98%% %.2f' % tuple(np.quantile(left, [.5, .9, .98])))
(WORK/'moving.txt').write_text(' '.join(sorted(again)))
