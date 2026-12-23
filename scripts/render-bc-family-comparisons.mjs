/** Export a deterministic rendering of every PofBC format for the family comparison. */
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

const [output, candidateFile] = process.argv.slice(2);
// Vite SSR returns source paths for artwork. Embed those same bytes for standalone rasterization.
async function embedArtwork(svg) {
  for (const [, url] of svg.matchAll(/href="(\/src\/[^"]+)"/g)) {
    const ext = path.extname(url).toLowerCase();
    const mime = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'}[ext];
    assert(mime, 'Unrecognized artwork type ' + url);
    const bytes = await readFile('.' + url);
    svg = svg.replaceAll('href="' + url + '"', 'href="data:' + mime + ';base64,' + bytes.toString('base64') + '"');
  }
  return svg;
}
assert(output, 'Pass an output directory for SVGs and the format ledger.');
await mkdir(output, {recursive: true});
const candidates = candidateFile ? JSON.parse(await readFile(candidateFile, 'utf8')) : {};
const server = await createServer({server: {middlewareMode: true, hmr: false, ws: false}, appType: 'custom', logLevel: 'error'});
try {
  const {britishColumbia: region} = await server.ssrLoadModule('/src/regions/canada/index.ts');
  const {regionFamilies} = await server.ssrLoadModule('/src/core/timeline.ts');
  const {samplePlate} = await server.ssrLoadModule('/src/ui/samples.ts');
  const {bcTemplate} = await server.ssrLoadModule('/src/templates/bc.tsx');
  const {installResearchRegistry} = await server.ssrLoadModule('/src/templates/dies/research-dies.ts');
  (await server.ssrLoadModule('/src/templates/dies/placements.ts')).auditAnchors(true);
  installResearchRegistry(JSON.parse(await readFile('src/templates/dies/research-registry.json', 'utf8')));
  const rows = [];
  for (const family of regionFamilies(region)) {
    for (const format of family.formats) {
      const source = candidates[format.id] ?? format.specimens?.find(s => s.corners) ?? format.specimens?.[0];
      const parts = {...samplePlate(region, format).parts, ...source?.parts};
      assert.equal(format.validate?.(parts) ?? null, null, format.id);
      const design = {...region.design, ...format.design, formatId: format.id};
      const size = bcTemplate.size(design, parts);
      const svg = renderToStaticMarkup(createElement(bcTemplate.render, {design, parts, text: format.text?.(parts) ?? parts.serial}));
      assert(!/NaN|Infinity/.test(svg), format.id);
      await writeFile(path.join(output, format.id + '.svg'), await embedArtwork(svg));
      const image = source?.image.startsWith('file:') ? path.relative(process.cwd(), fileURLToPath(source.image)) : source?.image;
      rows.push({family: family.id, familyLabel: family.label, format: format.id, label: format.label, size, parts,
        ...(source ? {image, corners: source.corners, specimen: source.id} : {}),
        chapter: format.references?.[0]?.url, period: format.period});
    }
  }
  assert.equal(rows.length, region.formats.length);
  await writeFile(path.join(output, 'index.json'), JSON.stringify(rows, null, 2)+'\n');
  console.log('Rendered ' + rows.length + ' B.C. formats.');
} finally {
  await server.close();
}
