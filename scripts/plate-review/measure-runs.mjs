/**
 * Stroke weight of every die glyph in every rendered B.C. plate, and the runs whose letters disagree.
 *
 *   node scripts/render-bc-family-comparisons.mjs <renders>
 *   node scripts/plate-review/measure-runs.mjs <renders> <report.json>
 *
 * One stamped or printed word has one stroke weight. A run assembled from several research units, or
 * from research letters and constructed fallbacks, can mix weights, which reads as random bold letters.
 * Weight is 2 × area ÷ outline length for filled glyphs and the stroke width for centreline glyphs, in
 * cap-height units (100). Needs Playwright (preinstalled, or TYPOGRAPHY_BROWSER_DEPS).
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

const { chromium } = createRequire(process.env.TYPOGRAPHY_BROWSER_DEPS ?? '/')('playwright');
const [dir, out] = process.argv.slice(2);
const rows = JSON.parse(readFileSync(`${dir}/index.json`));
const browser = await chromium.launch();
const results = [];
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage();
  await page.setContent('<div id="r"></div><canvas id="c" width="260" height="260"></canvas>');
  while (next < rows.length) {
    const row = rows[next++];
    const svg = readFileSync(`${dir}/${row.format}.svg`, 'utf8').replace(/data:image[^"]+/g, '');
    const runs = await page.evaluate((source) => {
      const root = document.getElementById('r');
      root.innerHTML = source;
      const ctx = document.getElementById('c').getContext('2d', { willReadFrequently: true });
      return [...root.querySelectorAll('[data-die]')].map((run) => {
        const inner = run.querySelector('g[stroke-width]'), base = Number(inner?.getAttribute('stroke-width'));
        const glyphs = [...run.querySelectorAll('[data-character]')].filter((g) => g.querySelector('path') && /[A-Z0-9]/i.test(g.dataset.character)).map((g) => {
          const paths = [...g.querySelectorAll('path')], filled = g.getAttribute('stroke') === 'none' || !!g.getAttribute('fill');
          const extra = filled && g.getAttribute('stroke') !== 'none' ? Number(g.getAttribute('stroke-width')) || 0 : 0;
          let weight = Number(g.getAttribute('stroke-width')) || base;
          if (filled) {
            ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 260, 260); ctx.setTransform(2, 0, 0, 2, 30, 30); ctx.fillStyle = '#000';
            let length = 0;
            for (const p of paths) { ctx.fill(new Path2D(p.getAttribute('d')), 'evenodd'); length += p.getTotalLength(); }
            const data = ctx.getImageData(0, 0, 260, 260).data;
            let area = 0;
            for (let i = 3; i < data.length; i += 4) area += data[i] / 255;
            weight = (2 * (area / 4)) / length + extra;
          }
          return { char: g.dataset.character, weight: Math.round(weight * 10) / 10, source: g.dataset.researchUnit ?? g.dataset.provenance };
        });
        return { role: run.dataset.role, die: run.dataset.die, text: run.getAttribute('aria-label'), glyphs };
      });
    }, svg);
    results.push({ format: row.format, family: row.family, runs });
  }
}));
await browser.close();
const flagged = [];
for (const r of results.sort((a, b) => a.format.localeCompare(b.format))) {
  for (const run of r.runs) {
    const w = run.glyphs.map((g) => g.weight).filter(Number.isFinite).sort((a, b) => a - b);
    if (w.length < 2) continue;
    run.spread = Math.round((w.at(-1) / w[0]) * 100) / 100;
    run.sources = new Set(run.glyphs.map((g) => g.source)).size;
    if (run.spread >= 1.35 && run.sources > 1) flagged.push({ format: r.format, family: r.family, role: run.role, text: run.text, die: run.die, spread: run.spread, sources: run.sources });
  }
}
if (out) writeFileSync(out, JSON.stringify({ flagged, results }) + '\n');
const count = {};
for (const f of flagged) count[f.family] = (count[f.family] ?? 0) + 1;
console.log(`${results.length} formats, ${results.reduce((n, r) => n + r.runs.length, 0)} die runs; ${flagged.length} mixed-weight runs in ${new Set(flagged.map((f) => f.format)).size} formats`, count);
