/**
 * Rasterizes rendered plates: <id>.png, and <id>.mask.png holding the serial alone.
 *   node scripts/plate-review/raster.mjs <renders> [width=720] [format ids…]
 */
import {createRequire} from 'node:module';import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(process.env.TYPOGRAPHY_BROWSER_DEPS??'/')('playwright');
const [dir,W='720',...only]=process.argv.slice(2);const rows=JSON.parse(readFileSync(dir+'/index.json'));
const ids=rows.map(r=>r.format).filter(i=>!only.length||only.includes(i));
const face=(f,w,p)=>`@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(new URL('../../node_modules/@fontsource/'+p,import.meta.url)).toString('base64')})}`;
const css=[400,600,700].map(w=>face('Barlow Condensed',w,`barlow-condensed/files/barlow-condensed-latin-${w}-normal.woff2`)).join('')+[400,700].map(w=>face('Noto Serif',w,`noto-serif/files/noto-serif-latin-${w}-normal.woff2`)).join('');
const b=await chromium.launch();let i=0;
await Promise.all(Array.from({length:4},async()=>{const p=await b.newPage({viewport:{width:+W,height:1400}});
 await p.setContent(`<style>${css}*{margin:0}body{background:transparent}svg{display:block;width:${W}px;height:auto}</style><div id=r></div><i style="font:700 9px 'Barlow Condensed'">a</i>`);await p.evaluate(()=>document.fonts.ready);
 while(i<ids.length){const id=ids[i++];const svg=readFileSync(`${dir}/${id}.svg`,'utf8');
  await p.evaluate(async s=>{const r=document.getElementById('r');r.innerHTML=s;await Promise.all([...r.querySelectorAll('image')].map(async e=>{const m=new Image();m.src=e.getAttribute('href');try{await m.decode()}catch{}}));await document.fonts.ready},svg);
  await p.locator('#r svg').first().screenshot({path:`${dir}/${id}.png`,omitBackground:true});
  await p.evaluate(()=>{const roles=new Set(['serial','serial-left','serial-right','serial-number','serial-prefix']);const walk=(n,on)=>{let keep=false;for(const c of [...n.children]){if(c.tagName==='defs')continue;const r=c.getAttribute('data-role')||'';const a=on||roles.has(r);if(r==='serial-separator'||(!walk(c,a)&&!a)){c.remove();continue}keep=true}return keep};walk(document.querySelector('#r svg'),false)});
  await p.locator('#r svg').first().screenshot({path:`${dir}/${id}.mask.png`,omitBackground:true});}
}));await b.close();console.log('rasterized',ids.length);
