#!/usr/bin/env python3
"""Reproduce or compare the Francoplaque inventory from a local archive.

This reads already acquired files. It does not contact the publisher. See the
international research notes for the cache names and manual reading process.
"""
import argparse
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote

from lxml import html
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'docs/research/international/collector'
ROOTS = {'IQ': '/as/159-irq', 'IR': '/as/158-ir'}
BASE = 'https://francoplaque.fr'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def inventory(cache):
    albums = {}
    occurrences = defaultdict(list)

    def walk(area, path):
        if path in albums:
            return
        folder = path.rsplit('/', 1)[-1]
        content = (cache / 'data' / (folder + '.html')).read_bytes()
        root = html.fromstring(content, parser=html.HTMLParser(encoding='utf-8'))
        for node in root.xpath('//script|//style|//nav|//footer|//header|//svg|//noscript'):
            node.drop_tree()
        if root.xpath('//a[contains(@href,"start=")]'):
            raise ValueError(f'Check pagination in {path}')
        prefix = path.rsplit('/', 1)[0] + '/'
        links = list(dict.fromkeys(
            h for h in root.xpath('//a/@href')
            if re.match(r'^/(?:[a-z0-9_-]+/){2,}\d+-', h, re.I)
            and h.startswith(prefix) and h not in albums and h != path))
        album = dict(area=area, title=' '.join(root.xpath('//title')[0].text_content().split()),
                     sha256=digest(content), children=links, entries=[])
        albums[path] = album
        for image in root.xpath('//img[starts-with(@src,"/images/")]'):
            src = image.get('src')
            caption = image.getparent().get('title') or image.get('alt') or ''
            album['entries'].append([src, caption])
            occurrences[src].append(path)
        for child in links:
            walk(area, child)

    for area, start in ROOTS.items():
        walk(area, start)

    # Reuse permanent IDs when new album entries are inserted or reordered.
    path_to_id = {}
    previous = OUT / 'views.json'
    if previous.exists():
        path_to_id = {item['file']: key for key, item in json.loads(previous.read_text()).items()}
        if removed := path_to_id.keys() - occurrences.keys():
            raise ValueError(f'Archive files no longer referenced, reconcile before updating: {removed}')
    for area in ROOTS:
        end = max([int(k[2:]) for k in path_to_id.values() if k.startswith(area)] or [0])
        leaf_order = (src for row in albums.values() if row['area'] == area and not row['children']
                      for src, _ in row['entries'])
        rest = sorted(src for src, pages in occurrences.items() if albums[pages[0]]['area'] == area)
        for src in [*leaf_order, *rest]:
            if src not in path_to_id:
                end += 1
                path_to_id[src] = area + str(end).zfill(3)
    for album in albums.values():
        for entry in album['entries']:
            entry[0] = path_to_id[entry[0]]
    views, seen = {}, {}
    for path, key in sorted(path_to_id.items(), key=lambda item: item[1]):
        names = occurrences[path]
        # Prefer the leaf album. The root and intermediate pages often show
        # the same image under a different caption.
        parent = next((n for n in names if not albums[n]['children']), names[-1])
        cached = cache / 'photos' / (digest(path.encode())[:22] + '.image')
        with Image.open(cached) as image:
            size = image.size
            image.verify()
        sha = digest(cached.read_bytes())
        view = dict(file=path, album=parent, pixels=size, sha256=sha)
        if sha in seen:
            view['identicalTo'] = seen[sha]
        if not path.startswith('/images/as/'):
            raise ValueError(f'Unexpected path {BASE + quote(path)}')
        seen.setdefault(sha, key)
        views[key] = view
    return albums, views


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, help='Directory containing data/ and photos/')
    parser.add_argument('--write', action='store_true', help='Write the inventory after checking changes')
    args = parser.parse_args()
    albums, views = inventory(args.cache)
    OUT.mkdir(exist_ok=True)
    for name, data in [('albums', albums), ('views', views)]:
        path = OUT / (name + '.json')
        # One source record per line, so edits have a stable, local diff.
        body = ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False)
                          for k, v in data.items())
        output = '{\n' + body + '\n}\n'
        if args.write:
            path.write_text(output)
        elif not path.exists() or path.read_text() != output:
            raise ValueError(f'{name}: archive and inventory differ')
    print(f'{len(albums)} pages, {sum(len(a["entries"]) for a in albums.values())} placements, '
          f'{len(views)} views, {len(set(v["sha256"] for v in views.values()))} distinct files.')


if __name__ == '__main__':
    main()
