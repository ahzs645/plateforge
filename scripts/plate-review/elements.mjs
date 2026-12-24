/**
 * Every letter a plate draws, as a label image: <id>.labels.png paints each one a flat colour of its own,
 * and <id>.elements.json lists them ({n, char, text, role, die, line, anchor, i, frame, turn, box}) in that order. A character struck
 * from a die is one element; a line of printed artwork or of a font is one element as a whole.
 *   node scripts/plate-review/elements.mjs <renders> [width=1440] [format ids…]
 */
import {createRequire} from 'node:module';import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(process.env.TYPOGRAPHY_BROWSER_DEPS??'/')('playwright');
const [dir,W='1440',...only]=process.argv.slice(2);
// A shaped plate with no marked corners is found by its outline, so its whole drawing is kept as well.
const rows=JSON.parse(readFileSync(dir+'/index.json')),marked=new Set(rows.filter(r=>r.corners).map(r=>r.format));
const ids=rows.map(r=>r.format).filter(i=>!only.length||only.includes(i));
const face=(f,w,p)=>`@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(new URL('../../node_modules/@fontsource/'+p,import.meta.url)).toString('base64')})}`;
const css=[400,600,700].map(w=>face('Barlow Condensed',w,`barlow-condensed/files/barlow-condensed-latin-${w}-normal.woff2`)).join('')+[400,700].map(w=>face('Noto Serif',w,`noto-serif/files/noto-serif-latin-${w}-normal.woff2`)).join('');
const b=await chromium.launch();let i=0;
await Promise.all(Array.from({length:4},async()=>{const p=await b.newPage({viewport:{width:+W,height:2800}});
 await p.setContent(`<style>${css}*{margin:0}body{background:transparent}svg{display:block;width:${W}px;height:auto}</style><div id=r></div><i style="font:700 9px 'Barlow Condensed'">a</i>`);await p.evaluate(()=>document.fonts.ready);
 while(i<ids.length){const id=ids[i++];
  if(!marked.has(id)){await p.evaluate(s=>{document.getElementById('r').innerHTML=s},readFileSync(`${dir}/${id}.svg`,'utf8'));await p.locator('#r svg').first().screenshot({path:`${dir}/${id}.plate.png`,omitBackground:true});}
  const list=await p.evaluate(async s=>{
   const r=document.getElementById('r');r.innerHTML=s;await document.fonts.ready;const svg=r.querySelector('svg'),o=svg.getBoundingClientRect();
   const inside=(e,q)=>!!e.parentElement?.closest(q);
   // Decals are dated stickers, not the plate's own lettering.
   const own=[...svg.querySelectorAll('[data-character],text,[data-art^="printed-"],[data-art="bc-parks-wordmark"]')]
     .filter(e=>!inside(e,'defs,[data-role$="decal"],[data-role="day-decal"],[data-character],[data-piece="sticker"]'));
   const list=[],keep=new Set();
   for(const e of own){let c=e.getBoundingClientRect();
    // A dot drawn as a point with a stroke has no box of its own.
    if((!c.width||!c.height)&&e.querySelector('path')&&e.getAttribute('data-character')!==' '){const q=(parseFloat(getComputedStyle(e).strokeWidth)||0)*Math.abs(e.getScreenCTM().a);if(q)c={x:c.x-q/2,y:c.y-q/2,width:c.width+q,height:c.height+q};}
    if(!c.width||!c.height)continue;
    const n=list.length+1,run=e.closest('[data-die]'),colour=`rgb(${(n*37)%256},${(n*101)%256},${n})`;
    for(const q of [e,...e.querySelectorAll('*')]){if(q.tagName==='g')continue;const k=getComputedStyle(q),f=k.fill,t=k.stroke;q.dataset.paint=(f!=='none'?'f':'')+(t!=='none'?'s':'');q.dataset.colour=colour;}
    keep.add(e);let role='';for(let a=e;a&&a!==svg&&!role;a=a.parentElement)role=a.getAttribute('data-role')||'';
    list.push({n,colour:colour.match(/\d+/g).map(Number),char:e.getAttribute('data-character')??'',text:e.getAttribute('aria-label')??e.querySelector?.('[aria-label]')?.getAttribute('aria-label')??e.textContent.trim(),
     role,die:run?.getAttribute('data-die')??(e.tagName==='text'?'font:'+getComputedStyle(e).fontFamily.split(',')[0].replaceAll('"',''):'art:'+e.getAttribute('data-art')),run:run?[...svg.querySelectorAll('[data-die]')].indexOf(run):-n,
     line:run?.getAttribute('aria-label')??'',anchor:run?.getAttribute('data-anchor')?.split(' ').map(Number)??null,i:run?[...run.querySelectorAll('[data-character]')].indexOf(e):0,
     // Pixels per unit of the recipe's own frame, turned and scaled as the line is.
     frame:run?(m=>[m.a,m.b,m.c,m.d].map(v=>+v.toFixed(5)))(run.parentElement.getScreenCTM()):null,
     turn:(m=>+(Math.atan2(m.b,m.a)*180/Math.PI).toFixed(1))(e.getScreenCTM()),box:[c.x-o.x,c.y-o.y,c.width,c.height].map(v=>+v.toFixed(2))});}
   const st=document.createElement('style');st.textContent='#r svg *{filter:none!important;shape-rendering:crispEdges!important;opacity:1!important}';r.prepend(st);
   for(const e of svg.querySelectorAll('[data-paint]')){if(e.dataset.paint.includes('f'))e.style.fill=e.dataset.colour;if(e.dataset.paint.includes('s'))e.style.stroke=e.dataset.colour;}
   const walk=(x)=>{let any=false;for(const c of [...x.children]){if(c.tagName==='defs')continue;if(keep.has(c)){any=true;continue}if(walk(c))any=true;else c.remove()}return any};walk(svg);
   for(const e of svg.querySelectorAll('[mask],[clip-path]')){e.removeAttribute('mask');e.removeAttribute('clip-path')}
   return list},readFileSync(`${dir}/${id}.svg`,'utf8'));
  await p.locator('#r svg').first().screenshot({path:`${dir}/${id}.labels.png`,omitBackground:true});
  writeFileSync(`${dir}/${id}.elements.json`,JSON.stringify(list));}
}));await b.close();console.log('listed',ids.length);
