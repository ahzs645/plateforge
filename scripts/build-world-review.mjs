/** Offline, deterministic directory and evidence exports from the actual application registry. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'docs/research/international');
const check = process.argv.includes('--check');
const save = (name, body) => {
  const file = join(output, name);
  if (check) {
    if (readFileSync(file, 'utf8') !== body) throw Error(`${name} is stale. Run node scripts/build-world-review.mjs`);
  } else writeFileSync(file, body);
};
const app = await createServer({
  root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
});
try {
  const { REGIONS } = await app.ssrLoadModule('/src/regions/index.ts');
  const { worldRows, worldCsv, projects, editorFormats } = await app.ssrLoadModule('/src/library/world/index.ts');
  const { createRng } = await app.ssrLoadModule('/src/core/random.ts');
  const rows = worldRows(REGIONS);
  const records = [];
  for (const area of rows) for (const region of area.editors) for (const f of editorFormats(region)) {
    const ref = f.layoutReference;
    if (!ref) continue;
    const route = `#/${region.id}/${f.id}`;
    const p = { ...f.generate(createRng(route)), ...ref.parts };
    const error = f.validate?.(p);
    if (error) throw Error(`${route} has an invalid example. ${error}`);
    records.push([area.key, area.name, route, f.label, f.status ?? 'unspecified', ref.id, ref.kind, ref.serial,
      f.pattern, p.bg, p.ink, ref.image, f.references.filter(r => r.url !== ref.image).map(r => r.url).join(' | ')]);
  }

  save('coverage.csv', worldCsv(rows).replaceAll('\r\n', '\n'));
  const cell = value => {
    const s = String(value ?? '');
    return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"';
  };
  const columns = ['Key', 'Area', 'Route', 'Design', 'Status', 'Reference', 'Evidence', 'Reading', 'Pattern',
    'Default background', 'Default ink', 'Reference URL', 'Additional sources'];
  save('examples.csv', '\ufeff' + [columns, ...records].map(line => line.map(cell).join(',')).join('\n') + '\n');
  console.log({
    entries: rows.length, withEditors: rows.filter(r => r.count).length,
    sourceOnly: rows.filter(r => !r.count).map(r => r.key).sort(),
    presets: rows.reduce((n, r) => n + r.count, 0),
    examples: records.length, projects: projects.length,
  });
} finally {
  await app.close();
}
