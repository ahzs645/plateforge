/** Run from repository root: node docs/research/bc-trailer-carrier-2026-11-28/utility-render.mjs */
import fs from 'node:fs';
import {createServer} from 'vite';

const destination = 'docs/research/bc-trailer-carrier-2026-11-28';
const server = await createServer({root: process.cwd(), configFile: false,
  server: {middlewareMode: true, watch: null, hmr: false}, appType: 'custom',
  optimizeDeps: {noDiscovery: true, include: [], entries: []}});
try {
  const {BC_VEHICLE_FORMATS} = await server.ssrLoadModule('/src/regions/canada/bc-vehicles.ts');
  const {kitRecipe, kitPalette, kitDecal} = await server.ssrLoadModule('/src/regions/canada/bc-kit.ts');
  const {buildKitScene} = await server.ssrLoadModule('/src/templates/bc/kit.ts');
  const {serializeSvgNode, escapeXml} = await server.ssrLoadModule('/src/templates/svg-scene.ts');
  const fixtures = [
    ['1968 error · mixed 1s, no TRAILER', 'trailer-utility-1968-error', {serial: '101105'}],
    ['1969 Type II · six figures', 'trailer-utility-1969-six-digit', {serial: '109413'}],
    ['1972 · six figures, red / white', 'trailer-utility-1970', {serial: '446888', palette: '1972'}],
    ['1974 base · five figures, no decal', 'trailer-utility-1974', {serial: '62872', decal: 'blank'}],
    ['1974 base · 1975 utility renewal', 'trailer-utility-1974', {serial: '230354', decal: '1975-utility', decalSerial: '3206035'}],
    ['1974 base · 1976 utility renewal', 'trailer-utility-1974', {serial: '434954', decal: '1976-utility', decalSerial: '334871'}],
    ['1974 base · 1977 utility renewal', 'trailer-utility-1974', {serial: 'C01-800', decal: '1977-utility', decalSerial: '4055437'}],
    ['1974 base · 1978 utility renewal', 'trailer-utility-1974', {serial: '499485', decal: '1978-utility', decalSerial: '3205043'}],
    ['1979 base · E-prefix overflow', 'trailer-utility-1979', {serial: 'E23-584', die: 'bc-hisigns-1982'}],
    ['U-series · Astrographic, one well', 'trailer-utility-flag-2000-astro', {serial: 'UAN-14H'}],
    ['U-series · Waldale, one well', 'trailer-utility-flag-waldale-single', {serial: 'UCK-18L'}],
    ['U-series · Waldale, two wells', 'trailer-utility-flag-2000', {serial: 'UES-03W'}],
    ['2015 WAA redesign · legacy 2016 ID', 'trailer-utility-2016', {serial: 'WAC-07B'}],
    ['1956 · yellow / black', 'trailer-utility-1955', {serial: '22375', palette: '1956'}],
    ['1961 · maroon / pink', 'trailer-utility-1955', {serial: '23550', palette: '1961'}],
  ];
  const panels = [], results = [];
  for (let i = 0; i < fixtures.length; i++) {
    const [title, id, parts] = fixtures[i];
    const format = BC_VEHICLE_FORMATS.find(format => format.id === id);
    if (!format) throw new Error(`Missing utility format ${id}`);
    const error = format.validate(parts);
    if (error) throw new Error(`${id}: ${error}`);
    const recipe = kitRecipe(id), palette = kitPalette(id, parts.palette), decal = kitDecal(id, parts);
    const scene = buildKitScene(recipe, {...parts, finish: 'flat'}, {scope: `utility-contact-${i}`, ...palette, decal});
    scene.attrs.width = 330; scene.attrs.height = 330*recipe.height/recipe.width;
    scene.attrs.x = 15; scene.attrs.y = 35;
    const svg = serializeSvgNode(scene);
    if (/NaN|Infinity|\{yy/.test(svg)) throw new Error(`Unresolved fixture geometry or year: ${id}`);
    panels.push(`<g transform="translate(${(i%3)*360} ${Math.floor(i/3)*255})"><text x="15" y="23" font-size="16" font-family="sans-serif" fill="#1e293b">${escapeXml(title)}</text>${svg}</g>`);
    results.push({id, parts, validation: error, palette, decal: decal && {system: decal.system, background: decal.background,
      ink: decal.ink, year: decal.year, serial: decal.serial}, note: recipe.note});
  }
  fs.writeFileSync(`${destination}/utility-render-contact.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1275" viewBox="0 0 1080 1275"><title>Utility trailer model regression fixtures</title><desc>Generated reconstructions only. Source photographs and limitations are listed in utility-coverage.md. Colours, legends, geometry and shared die families remain approximate.</desc><rect width="1080" height="1275" fill="#f1f5f9"/>${panels.join('')}</svg>\n`);
  fs.writeFileSync(`${destination}/utility-render-verification.json`, JSON.stringify(results, null, 2)+'\n');
  console.log(`Wrote ${results.length} utility rendering fixtures.`);
} finally {await server.close();}
