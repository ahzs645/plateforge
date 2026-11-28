/** Run from repository root: node docs/research/bc-trailer-carrier-2026-11-28/carrier-render.mjs [--baseline] */
import fs from 'node:fs';
import {createServer} from 'vite';

const destination = 'docs/research/bc-trailer-carrier-2026-11-28';
const baseline = process.argv.includes('--baseline');
if (baseline && fs.existsSync(`${destination}/carrier-baseline.svg`)) throw new Error('Preserve the captured before-change baseline. Rebuild it only from the original pre-change checkout, not the revised format.');
const server = await createServer({root:process.cwd(),configFile:false,
  server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',
  optimizeDeps:{noDiscovery:true,include:[],entries:[]}});
try {
  const {BC_TRADE_FORMATS} = await server.ssrLoadModule('/src/regions/canada/bc-trade.ts');
  const {kitRecipe,kitPalette} = await server.ssrLoadModule('/src/regions/canada/bc-kit.ts');
  const {buildKitScene} = await server.ssrLoadModule('/src/templates/bc/kit.ts');
  const {serializeSvgNode,node} = await server.ssrLoadModule('/src/templates/svg-scene.ts');
  const {buildDieText,dieGlyph} = await server.ssrLoadModule('/src/templates/dies/engine.ts');
  const {dieProfile} = await server.ssrLoadModule('/src/templates/dies/profiles.ts');
  const {setResearchDiesEnabled,withResearchContext} = await server.ssrLoadModule('/src/templates/dies/research-dies.ts');
  const fixtures = baseline ? [['carrier-mc-1970','1972','2-816','baseline']] : [
    ['carrier-mc-1970','1970','7-667','1970-7667'],
    ['carrier-mc-1970','1971','3389','1971-3389'],
    ['carrier-mc-1972','1972','2-816','1972-2816'],
    ['carrier-mc-1972','1972','13-990','1972-13990'],
    ['carrier-mc-1972','1973','259','1973-259'],
    ['carrier-mc-1974','1974','13-878','1974-13878-cutdown'],
    ['carrier-mc-1974-overrun','1974','19-435','1974-19435-overrun'],
  ];
  const results = [];
  for (const [id,palette,serial,name] of fixtures) {
    const format = BC_TRADE_FORMATS.find(f => f.id === id);
    if (!format) throw new Error(`Missing carrier format ${id}`);
    const recipe = kitRecipe(format.design.kit);
    const parts = {serial,palette,finish:'flat'};
    const options = baseline
      ? {background:'#20558b',ink:'#efede2',tokens:{yyyy:'1972',yy:'72'}}
      : kitPalette(recipe.id,palette);
    const render = enabled => {
      setResearchDiesEnabled(enabled);
      return withResearchContext(id,() => serializeSvgNode(buildKitScene(recipe,parts,{scope:`carrier-${name}`,...options})));
    };
    const off = render(false), on = render(true);
    if (off !== on) throw new Error(`Research replacement changed dedicated carrier fixture ${id}/${palette}/${serial}`);
    fs.writeFileSync(`${destination}/carrier-${name}.svg`,off+'\n');
    results.push({id,palette,serial,researchOnEqualsOff:off===on,validation:format.validate(parts),
      drawingUnits:{width:recipe.width,height:recipe.height},dimensionEvidence:recipe.dimensionEvidence??'not yet declared'});
  }
  if (!baseline) {
    const glyphs = {};
    for (const [role,id] of [['province','bc-carrier-province-1972'],['motor','bc-carrier-motor-1972'],['class','bc-carrier-class-1972'],
      ['year','bc-carrier-class-1972'],['commission','bc-carrier-commission-1972'],['serial','bc-carrier-serial-1972']]) {
      const profile=dieProfile(id); glyphs[role]={};
      const chars=role==='province'?'BRITISHCOLUMBIA':role==='motor'?'MOTOR':role==='class'?'CARRIER':role==='year'?'1972':role==='commission'?'PUBLICUTILITIESCOMMISSION':'2-816';
      for(const char of new Set(chars)) {
        const glyph=dieGlyph(profile,char);
        glyphs[role][char]={advance:glyph.advance,svg:serializeSvgNode(node('svg',{
          xmlns:'http://www.w3.org/2000/svg',viewBox:`0 0 ${Math.max(120,glyph.advance+20)} 120`,width:Math.max(120,glyph.advance+20),height:120},
          buildDieText({text:char,profile,x:10,baseline:110,capHeight:100,anchor:'start',ink:'#000',role}).node))};
      }
    }
    fs.writeFileSync(`${destination}/carrier-rendered-glyphs.json`,JSON.stringify(glyphs,null,2)+'\n');
  }
  fs.writeFileSync(`${destination}/carrier-${baseline?'baseline-':'render-'}verification.json`,JSON.stringify(results,null,2)+'\n');
  console.log(`Wrote ${results.length} carrier fixture(s); research modes are identical.`);
} finally {await server.close();}
