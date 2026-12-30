/** Render the editable source examples using the same template, parts and loaded dies as the apps. */
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

const output = process.argv[2];
assert(output, 'Pass an output directory for the rendered SVGs.');
await mkdir(output, {recursive: true});
const server = await createServer({server: {middlewareMode: true, hmr: false, ws: false}, appType: 'custom', logLevel: 'error'});
try {
  const {britishColumbia: region} = await server.ssrLoadModule('/src/regions/canada/index.ts');
  const {samplePlate} = await server.ssrLoadModule('/src/ui/samples.ts');
  const {bcTemplate} = await server.ssrLoadModule('/src/templates/bc.tsx');
  const {installResearchRegistry} = await server.ssrLoadModule('/src/templates/dies/research-dies.ts');
  installResearchRegistry(JSON.parse(await readFile('src/templates/dies/research-registry.json', 'utf8')));
  const index = [];
  for (const format of region.formats.filter(f => /^industrial-xh?-/.test(f.id))) {
    for (const specimen of format.specimens) {
      const parts = {...samplePlate(region, format).parts, ...specimen.parts};
      assert.equal(format.validate(parts), null, specimen.title);
      const design = {...region.design, ...format.design, formatId: format.id};
      const svg = renderToStaticMarkup(createElement(bcTemplate.render, {design, parts, text: parts.serial}));
      assert(!svg.match(/NaN|Infinity|\{yy/), specimen.title);
      const file = format.id + '_' + specimen.id + '.svg';
      await writeFile(path.join(output, file), svg);
      index.push({format: format.id, id: specimen.id, file, title: specimen.title, image: specimen.image, parts});
    }
  }
  await writeFile(path.join(output, 'index.json'), JSON.stringify(index, null, 2)+'\n');
  console.log('Rendered ' + index.length + ' registered industrial specimens.');
} finally {
  await server.close();
}
