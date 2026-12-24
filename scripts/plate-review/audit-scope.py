#!/usr/bin/env python3
"""Record why each audited case changed in this review, for scripts/compare-bc-font-evidence.mjs.

  python3 scripts/plate-review/audit-scope.py <base revision>

Run `node scripts/audit-bc-font-evidence.mjs` first. Each reason is worked out from the difference between the
audit at the base revision and the current one, so it says what changed, not that somebody approved the plate.
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
AUDIT = 'docs/research/bc-font-audit-2026-11-02/audit.json'
OUT = ROOT / 'docs/research/bc-plate-review-2026-12/font-comparison-scope.json'
# The 1985 passenger corrections the comparison script already accounts for itself.
REVIEWED = {f'focus/{n}/1985-flag' for n in (0, 1, 2, 4)} | {f'1985-flag/{d}' for d in ('bc-astro-1', 'bc-astro-2', 'bc-astro-3', 'bc-waldale')}
OTHERS = ['bc-trailer-carrier-2026-11-28', 'bc-industrial', 'bc-family-comparison']


def signature(case):
    runs = [[r['role'], r['serial'], r['die'], r['text'], r['fit'],
             [[g['character'], g['provenance'], g['unit'], g['outlineSha256'], g['index']] for g in r['glyphs']]] for r in case['runs']]
    return json.dumps([case['parts'], case['serialDies'], runs, case['textRuns'], case['artworkCharacters']], sort_keys=True)


def line(run):
    return (run['role'], run['text'])


def reason(old, new):
    said = []
    if old['parts'] != new['parts']:
        said.append('sample or options changed')
    before, after = {line(r): r for r in old['runs']}, {line(r): r for r in new['runs']}
    dies, shapes = {}, []
    for key in after.keys() & before.keys():
        a, b = before[key], after[key]
        if a['die'] != b['die']:
            dies.setdefault((a['die'], b['die']), []).append(key[0])
        elif [g['outlineSha256'] for g in a['glyphs']] != [g['outlineSha256'] for g in b['glyphs']]:
            shapes.append(key[0])
        elif a['fit'] != b['fit'] or [(g['provenance'], g['unit']) for g in a['glyphs']] != [(g['provenance'], g['unit']) for g in b['glyphs']]:
            shapes.append(key[0] + ' (source or fit only)')
    said += [f"{', '.join(sorted(roles))} moved from {a} to {b}" for (a, b), roles in sorted(dies.items())]
    if shapes:
        said.append('letter outlines corrected in ' + ', '.join(sorted(set(shapes))))
    for verb, keys in (('added', after.keys() - before.keys()), ('dropped', before.keys() - after.keys())):
        if keys:
            said.append(f'{verb} lines ' + ', '.join(sorted({f'{role} “{text}”' for role, text in keys})))
    if old['textRuns'] != new['textRuns']:
        said.append('typeface text changed')
    if old['artworkCharacters'] != new['artworkCharacters']:
        said.append('lettering drawn as artwork changed')
    return '; '.join(said)


def main(base):
    old = {c['id']: c for c in json.loads(subprocess.check_output(['git', 'show', f'{base}:{AUDIT}'], cwd=ROOT))['cases']}
    new = {c['id']: c for c in json.loads((ROOT / AUDIT).read_text())['cases']}
    known = set()
    for folder in OTHERS:
        scope = json.loads((ROOT / 'docs/research' / folder / 'font-comparison-scope.json').read_text())
        known |= {row['id'] for kind in ('changed', 'added') for row in scope[kind]}
    snapshot = json.loads((ROOT / AUDIT).with_name('baseline-17b974f.json').read_text())
    first = {row['id'] for row in snapshot['cases']}
    known |= REVIEWED
    kinds = {'default': 'default sample', 'explicit-die': 'listed die choice', 'by-serial-block': 'die chosen from the number'}
    changed = [{'id': i, 'reason': reason(old[i], new[i]) or 'only run order changed'} for i in new if i in old and i in first and i not in known
               and signature(old[i]) != signature(new[i])]
    added = [{'id': i, 'reason': f"New {kinds.get(c['kind'], c['kind'])} on “{c['label']}”, lettered with {', '.join(c['serialDies']) or 'artwork or no serial'}."}
             for i, c in new.items() if i not in old]
    OUT.write_text(json.dumps({'schemaVersion': 1, 'id': 'bc-plate-review-2026-12', 'baseRevision': base,
                               'evidence': ['README.md', '../../../src/templates/dies/placements.json'],
                               'changed': changed, 'added': added, 'removed': sorted(old.keys() - new.keys())}, indent=2, ensure_ascii=False) + '\n')
    print(len(changed), 'changed', len(added), 'added', len(old.keys() - new.keys()), 'removed')


main(sys.argv[1])
