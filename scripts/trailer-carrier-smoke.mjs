/** Actual built-app checks for documented trailer/carrier examples, exports and discovery. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(path.resolve(process.env.TYPOGRAPHY_BROWSER_DEPS ?? 'package.json'));
const {chromium} = require('playwright');
const dist = path.resolve('dist');
const html = await readFile(path.join(dist, 'index.html'), 'utf8');
const mount = html.match(/src="([^" ]*)assets\//)?.[1] ?? '/';
const output = 'test-results/trailer-carrier';
await mkdir(output, {recursive: true});
const mime = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf'};
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (!pathname.startsWith(mount)) {response.writeHead(404).end(); return;}
    const relative = decodeURIComponent(pathname.slice(mount.length)) || 'index.html';
    const file = path.resolve(dist, relative);
    if (!file.startsWith(dist + path.sep)) {response.writeHead(403).end(); return;}
    const bytes = await readFile(file);
    response.setHeader('Content-Type', mime[path.extname(file)] ?? 'application/octet-stream');
    response.end(bytes);
  } catch {response.writeHead(404).end();}
});
await new Promise((resolve, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', resolve);});
const base = `http://127.0.0.1:${server.address().port}${mount}`;
let browser, page;
const errors = [];
try {
  browser = await chromium.launch({headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--no-sandbox']} : {})});
  page = await browser.newPage({viewport: {width: 1440, height: 1000}, acceptDownloads: true});
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(20000);
  const open = async id => {
    await page.goto(`${base}#/ca-bc/${id}`);
    await page.locator('.plate-preview svg').waitFor();
  };
  const meta = () => page.locator('.plate-preview metadata').evaluate(element => JSON.parse(element.textContent));
  await open('carrier-mc-1972');
  await page.getByRole('button', {name: 'Use photographed example', exact: true}).click();
  assert.equal(await page.locator('#field-serial').inputValue(), '2-816');
  assert.equal((await meta()).parts.palette, '1972');
  assert.equal((await meta()).physicalMm, undefined, 'unmeasured carrier dimensions must not be called physical mm');
  assert((await meta()).dimensionEvidence.includes('provisional'));
  const image = page.locator('.plate-specimens img');
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(img => img.decode());
  assert(await image.evaluate(img => img.naturalWidth > 1000));
  await page.getByRole('button', {name: 'About this photograph', exact: true}).click();
  assert((await page.locator('.plate-specimens a').filter({hasText: 'Public Utilities Commission'}).getAttribute('href')).includes('node=public-utilities-commission'));
  await page.keyboard.press('Escape');
  await page.screenshot({path: `${output}/carrier-desktop.png`});

  await page.locator('#field-serial').fill('13-990');
  assert.equal(await page.locator('.status').innerText(), 'Valid');
  assert.equal((await meta()).serial, '13-990');
  await page.getByRole('button', {name: 'Use photographed example', exact: true}).click();
  const download = async kind => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.export-section').getByRole('button', {name: kind, exact: true}).click()]);
    const chunks = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    return Buffer.concat(chunks);
  };
  const svg = (await download('SVG')).toString('utf8');
  assert(svg.includes('2-816') && svg.includes('bc-carrier-serial-1972'));
  assert(!svg.includes('physicalMm'));
  const png = await download('PNG');
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert(png.length > 2000);

  for (const [id, serial, palette] of [
    ['trailer-utility-1970', '446888', '1972'],
    ['trailer-utility-1974', '62872'],
    ['trailer-utility-1979', 'E23-584'],
    ['trailer-utility-1968-error', '101105'],
    ['trailer-utility-1969-six-digit', '109413'],
  ]) {
    await open(id);
    await page.locator('#field-serial').fill(serial);
    if (palette) await page.locator('#field-palette').selectOption(palette);
    assert.equal(await page.locator('.status').innerText(), 'Valid', `${id} ${serial}`);
    assert.equal((await meta()).serial, serial);
    assert(!await page.locator('.plate-preview').evaluate(element => element.innerHTML.includes('NaN')));
  }

  await page.goto(`${base}#/gallery/ca-bc`);
  await page.getByLabel('Plate family', {exact: true}).selectOption('trailer');
  await page.getByLabel('Plate subtype', {exact: true}).selectOption('trailer-utility');
  const olympic = page.getByRole('button', {name: /Olympic · utility trailer/});
  assert.equal(await olympic.count(), 1);
  assert.equal(await page.getByRole('button', {name: /Olympic · commercial trailer/}).count(), 0);
  await page.screenshot({path: `${output}/utility-gallery-desktop.png`});
  await olympic.click();
  assert.equal((await meta()).recipe, 'olympic-utility');

  await page.setViewportSize({width: 390, height: 844});
  await page.goto(`${base}#/gallery/ca-bc`);
  await page.locator('.gallery-filter-toggle').click();
  await page.getByLabel('Plate family', {exact: true}).selectOption('trailer');
  await page.getByLabel('Plate subtype', {exact: true}).selectOption('trailer-utility');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.screenshot({path: `${output}/utility-gallery-mobile.png`});
  await open('carrier-mc-1972');
  await page.getByRole('button', {name: 'Show plate details', exact: true}).click();
  await page.getByRole('button', {name: 'Use photographed example', exact: true}).click();
  await page.locator('.plate-specimens img').scrollIntoViewIfNeeded();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.screenshot({path: `${output}/carrier-mobile.png`});
  assert.deepEqual(errors, []);
  console.log('PASS: supplied 2-816 and 13-990, provisional dimension metadata, bundled source image, authority link, real SVG/PNG exports, five historical utility examples, Olympic discovery, desktop/mobile layouts, no page errors.');
} catch (error) {
  await page?.screenshot({path: `${output}/failure.png`, fullPage: true}).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
