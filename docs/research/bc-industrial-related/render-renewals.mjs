/** Render each measured photograph's serial and renewal with the production template. */
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

const [output, sourceRoot = process.cwd()] = process.argv.slice(2);
assert(output, 'Provide an SVG output directory and optional source checkout.');
const rows = JSON.parse(await readFile(new URL('./plate-renewals.json', import.meta.url), 'utf8'));
const server = await createServer({root: sourceRoot, server: {middlewareMode: true, hmr: false, ws: false}, appType: 'custom', logLevel: 'error'});
try {
  const {britishColumbia} = await server.ssrLoadModule('/src/regions/canada/index.ts');
  const {samplePlate} = await server.ssrLoadModule('/src/ui/samples.ts');
  const {bcTemplate} = await server.ssrLoadModule('/src/templates/bc.tsx');
  const {installResearchRegistry} = await server.ssrLoadModule('/src/templates/dies/research-dies.ts');
  installResearchRegistry(JSON.parse(await readFile(path.join(sourceRoot, 'src/templates/dies/research-registry.json'), 'utf8')));
  await mkdir(output, {recursive: true});
  for (const row of rows.filter(r => r.stickerBox)) {
    const format = britishColumbia.formats.find(f => f.id === row.format);
    const parts = {...samplePlate(britishColumbia, format).parts, ...row.baseParts, ...row.observed, serial: row.serial};
    const renewal = format.fields.find(field => field.key === 'decal');
    if (!renewal?.options?.some(option => option.value === parts.decal)) parts.decal = 'blank';
    const design = {...britishColumbia.design, ...format.design, formatId: format.id};
    const svg = renderToStaticMarkup(createElement(bcTemplate.render, {design, parts, text: format.text?.(parts) ?? row.serial}));
    assert(!/NaN|Infinity/.test(svg), row.source);
    await writeFile(path.join(output, row.sourceSha256 + '.svg'), svg);
  }
} finally {
  await server.close();
}
