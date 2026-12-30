/**
 * Weighs every outline in research-registry.json, so the renderer can keep one stroke weight in a word.
 *
 *   node scripts/plate-review/weigh-research.mjs            writes src/templates/dies/research-weights.json
 *
 * weights[i] belongs to registry.glyphs[i]: 2 × area ÷ outline length, in cap-height units (100), or 0
 * where the glyph draws nothing. Run again whenever build_research_registry.py rewrites the registry.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

const { chromium } = createRequire(process.env.TYPOGRAPHY_BROWSER_DEPS ?? '/')('playwright');
const folder = new URL('../../src/templates/dies/', import.meta.url);
const { glyphs } = JSON.parse(readFileSync(new URL('research-registry.json', folder)));
const browser = await chromium.launch();
const page = await browser.newPage();
const weights = await page.evaluate((all) => {
  const S = 2, N = 420, ctx = Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d', { willReadFrequently: true });
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  return all.map(([, ...paths]) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, N, N); ctx.setTransform(S, 0, 0, S, 60, 80);
    let length = 0, area = 0;
    for (const d of paths) { ctx.fill(new Path2D(d), 'evenodd'); path.setAttribute('d', d); length += path.getTotalLength(); }
    if (!length) return 0;
    const { data } = ctx.getImageData(0, 0, N, N);
    for (let i = 3; i < data.length; i += 4) area += data[i];
    return Math.round((2 * area / 255 / S / S / length) * 10) / 10;
  });
}, glyphs);
await browser.close();
writeFileSync(new URL('research-weights.json', folder), JSON.stringify(weights) + '\n');
console.log(`${weights.length} outlines weighed; ${weights.filter((w) => !w).length} empty`);
