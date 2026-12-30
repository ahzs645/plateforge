"""Run against a local production preview. Optional dependencies: Playwright and Pillow."""
import argparse
import csv
import io
import json
import shutil
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


def download(page, button):
    with page.expect_download() as pending:
        button.click()
    return Path(pending.value.path()).read_bytes()


def check_width(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), page.url


def check_directory(page, base):
    page.goto(base + '#/library/world/IQ')
    codes = page.locator('.world-lookup .world-code')
    codes.first.wait_for()
    assert codes.count() == 19
    check_width(page)
    search = page.get_by_label('Find a local code or place')
    search.fill('٣١')
    assert 'Wasit' in codes.first.inner_text()
    page.get_by_text('Convert an older Kurdistan number').click()
    page.get_by_label('Previous number').fill('١٢٣٤٥٦')
    assert page.locator('.world-conversion').inner_text() == '22 D 13456'
    page.get_by_text('Edit converted example').click()
    page.wait_for_url('**/#/iraq/krg-2022-private-long')
    assert page.locator('#field-serial').input_value() == '13456'
    assert page.locator('#field-letter').input_value() == 'D'
    page.go_back()
    page.locator('.world-title').wait_for()
    page.locator('a[href="#/library/world/IR"].btn').click()
    codes.nth(298).wait_for(state='attached')
    search.fill('۷۲')
    assert codes.count() == 2
    codes.last.click()
    page.wait_for_url('**/#/iran/free-zone-2026-sarakhs')
    assert not page.locator('.field-error').count()
    page.go_back()
    page.locator('.world-title').wait_for()
    page.get_by_label('Search the world').fill('دبي')
    assert 'Emirates' in page.locator('.world-title').inner_text()
    page.get_by_label('My review').select_option('followup')
    page.get_by_label('Search the world').fill('')
    page.locator('.world > .world-controls select').last.select_option('followup')
    assert page.locator('.world-list a').count() == 1
    result = json.loads(download(page, page.get_by_text('Save JSON', exact=True)))
    assert [(r['key'], r['review']) for r in result] == [('AE', 'followup')]
    data = download(page, page.get_by_text('Save CSV', exact=True)).decode('utf-8-sig')
    assert [(r['Key'], r['Review']) for r in csv.DictReader(io.StringIO(data))] == [('AE', 'Revisit')]
    page.get_by_text('Repositories (34)', exact=True).click()
    assert page.locator('.world-repo').count() == 34
    page.get_by_label('Search projects').fill('iran')
    assert page.locator('.world-repo').count() >= 5
    check_width(page)
    page.get_by_text('Source collections', exact=True).click()
    page.wait_for_url('**/#/library')
    page.get_by_text('World directory', exact=True).click()
    page.locator('.world-detail').wait_for()
    check_width(page)


def check_editor(page, base, mobile, route, value):
    page.goto(base + '#/' + route)
    field = page.locator('#field-serial')
    field.wait_for()
    page.locator('button.primary:visible').filter(has_text='Generate').first.click()
    if mobile and page.locator('.sheet-more').get_attribute('aria-expanded') == 'false':
        page.locator('.sheet-more').click()
    page.get_by_text('Use reference value', exact=False).first.click()
    assert field.input_value() == value, route
    assert not page.locator('.field-error').count()
    check_width(page)
    for kind in ['SVG', 'PNG']:
        if mobile:
            page.locator('.save-trigger').click()
            button = page.get_by_role('menuitem', name='Save ' + kind, exact=True)
        else:
            button = page.locator('.export-section').get_by_text(kind, exact=True)
        data = download(page, button)
        if kind == 'SVG':
            assert b'<svg' in data and b'<path' in data
            assert all(s not in data for s in (b'data-missing=', b'NaN', b'<image', b'<script'))
        else:
            with Image.open(io.BytesIO(data)) as image:
                assert image.format == 'PNG' and image.width >= 1000 and image.height >= 300
                image.verify()
    page.goto(base + '#/gallery/' + route.split('/')[0])
    page.locator('.gallery').wait_for()
    check_width(page)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4173/plateforge/')
    parser.add_argument('--chromium', default=shutil.which('chromium'))
    args = parser.parse_args()
    base = args.url.rstrip('/') + '/'
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium, headless=True)
        for mobile, width, height in [(False, 1390, 950), (True, 390, 844)]:
            page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=mobile, has_touch=mobile)
            failures = []
            page.on('pageerror', lambda error: failures.append(str(error)))
            page.on('request', lambda request: failures.append(request.url)
                    if request.url.startswith('http') and not request.url.startswith(base) else None)
            try:
                check_directory(page, base)
                for route, value in [('iraq/instruction-2010-un', '1'), ('iran/free-zone-2026-ardabil', '11122'),
                                     ('mx/ags', 'ACK-738-E')]:
                    check_editor(page, base, mobile, route, value)
                assert not failures, failures
                print(f'{width}px · search, converter, filters, gallery, CSV, JSON, SVG and PNG passed', flush=True)
            finally:
                page.close()
        browser.close()


if __name__ == '__main__':
    main()
