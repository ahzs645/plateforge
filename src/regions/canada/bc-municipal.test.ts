import { describe, expect, it } from 'vitest';
import { BC_MUNICIPAL_FORMATS } from './bc-municipal';

const format = (id: string) => BC_MUNICIPAL_FORMATS.find((f) => f.id === id)!;
const ok = (id: string, serial: string) => expect(format(id).validate?.({ serial }), `${id} ${serial}`).toBeNull();
const bad = (id: string, serial: string) => expect(format(id).validate?.({ serial }), `${id} ${serial}`).not.toBeNull();

describe('B.C. municipal and bicycle grammars', () => {
  it('accepts documented examples', () => {
    for (const s of ['9495', '17193', '757', '87']) ok('municipal-prov-1963', s);
    ok('municipal-prov-1979', '019426');
    for (const s of ['022-205', '059-761', '075-475']) ok('municipal-prov-1983', s);
    for (const s of ['2277', '84365']) ok('municipal-exempt-1963', s);
    ok('municipal-city-victoria', 'CAB 111');
    ok('municipal-vancouver-taxi-1956', 'D 489');
    for (const s of ['00']) { ok('municipal-city-trail', s); ok('municipal-city-chilliwack', s); }
    ok('municipal-city-powell-river', '000');
    for (const id of ['chilliwack-1935', 'chilliwack-1937', 'mission-1937', 'alberni-1953']) ok(`municipal-city-${id}`, '00');
    for (const id of ['motor-cycle-1951', 'trailer-1953']) ok(`municipal-vancouver-${id}`, '00');
    for (const s of ['K220', 'P251', 'S127', '096C']) ok('bicycle-vancouver-1940s', s);
  });
  it('rejects out-of-format serials', () => {
    bad('municipal-prov-1983', '022205');
    bad('municipal-city-victoria', 'CAB111');
    bad('bicycle-vancouver-1940s', 'KK20');
  });
  it('uses unique ids within the two families', () => {
    expect(new Set(BC_MUNICIPAL_FORMATS.map((f) => f.id)).size).toBe(BC_MUNICIPAL_FORMATS.length);
    expect(BC_MUNICIPAL_FORMATS.every((f) => f.family === 'municipal' || f.family === 'bicycle')).toBe(true);
  });
});

import {kitRecipe,kitPalette} from './bc-kit';
import {buildKitScene} from '../../templates/bc/kit';
import {serializeSvgNode} from '../../templates/svg-scene';
import {dieGlyph,dieSupports} from '../../templates/dies/engine';
import {dieProfile} from '../../templates/dies/profiles';
import {FRANKFURTER_EXPO_PROFILE} from '../../templates/dies/frankfurter-expo';
describe('source-specific municipal components',()=>{
 it('separates fixed screened Frankfurter words from embossed serial tooling',()=>{
  for(const id of ['municipal-vancouver-for-hire-1986','municipal-vancouver-for-hire-1995','municipal-vancouver-taxi-1996','municipal-vancouver-taxi-1997']){
   const recipe=kitRecipe(id);expect(recipe.fontLegends).toEqual([]);
   expect(recipe.legends.every(t=>t.die==='municipal-vancouver-frankfurter'&&t.screened)).toBe(true);
   expect(recipe.serial.die).toBe('municipal-vancouver-embossed');
   const svg=serializeSvgNode(buildKitScene(recipe,{serial:id.endsWith('1986')?'':'1071'}));
   expect(svg).toContain('underlying-centennial-emblem');expect(svg).toContain('1886');expect(svg).toContain('1986');
   if(!id.endsWith('1986'))expect(svg.indexOf('underlying-centennial-emblem')).toBeLessThan(svg.indexOf('data-role="city-decal"'));
   expect(kitPalette(id,'green').ink).not.toBe(kitPalette(id,'blue').ink);
  }
  const p=dieProfile('municipal-vancouver-frankfurter');expect(p.allowResearchReplacement).toBe(false);
  expect(dieSupports(p,'Vehicle for Hire VANCOUVER TAXI CAB')).toBe(true);
  expect(dieGlyph(p,'E')!.advance).toBeCloseTo(dieGlyph(FRANKFURTER_EXPO_PROFILE,'E')!.advance,2);
  expect(dieSupports(p,'1071')).toBe(false);
 });
 // The enlarged photograph shows a bracketed-serif 15, not the rounded monoline the earlier Prince George digits drew.
 it('uses separate Prince George upper/lower/date components and permits the source15',()=>{
  ok('municipal-city-prince-george','15');const r=kitRecipe('municipal-city-prince-george');
  const [prince,george,vehicle]=r.legends.map(t=>t.die);
  expect(prince).toBe(george);expect(vehicle).not.toBe(george);
  expect(r.serial.die).toBe('municipal-stamp-clarendon');
  expect(dieProfile(r.serial.die).overrides?.['1']).toBeDefined();
 });
});

import {MUNICIPAL_LAYOUTS as FIRST_LAYOUTS} from './bc-municipal-layouts';
import {MORE_MUNICIPAL_LAYOUTS} from './bc-municipal-more-layouts';
import {MUNICIPAL_STAMPS} from '../../templates/dies/municipal-stamps';
import {createRng} from '../../core/random';
import {buildDieText,dieRunWidth} from '../../templates/dies/engine';
const MUNICIPAL_LAYOUTS={...FIRST_LAYOUTS,...MORE_MUNICIPAL_LAYOUTS};
describe('measured municipal and bicycle layouts',()=>{
 const full=(key:string)=>MUNICIPAL_STAMPS.some(p=>p.id===`municipal-stamp-${key}`)?`municipal-stamp-${key}`:key;
 it('measures only formats that exist, with dies that hold every character',()=>{
  for(const [id,layout] of Object.entries(MUNICIPAL_LAYOUTS)){
   expect(format(id),id).toBeDefined();
   for(const [text,die] of [...layout.lines,...(layout.serial?[layout.serial]:[])])
    expect(dieSupports(dieProfile(full(die)),text),`${id} ${text} in ${die}`).toBe(true);
   if(layout.serial)for(const c of '0123456789')expect(dieGlyph(dieProfile(full(layout.serial[1])),c),`${id} ${c}`).toBeDefined();
  }
 });
 it('fills each measured box by letter spacing, without resizing the letters',()=>{
  for(const [id,layout] of Object.entries(MUNICIPAL_LAYOUTS)){
   const r=kitRecipe(id),s=layout.serial;if(!s||!s[1].match(/^(?!bc-)/))continue;
   const run=buildDieText({text:s[0],profile:dieProfile(r.serial.die),x:r.serial.x,baseline:r.serial.baseline,capHeight:r.serial.cap,maxWidth:r.serial.maxWidth,letterSpacing:r.serial.spacing,anchor:'middle',ink:'#000',role:'serial'});
   expect(run.width,id).toBeCloseTo(s[0].length>1?(s[4]-s[2])*r.width/100:dieRunWidth(dieProfile(r.serial.die),s[0])*r.serial.cap/100,1);
  }
 });
 it('keeps numbers of every length clear of holes, rules and the lettering beside them',()=>{
  for(const f of BC_MUNICIPAL_FORMATS){
   const base=kitRecipe(f.id),issues=['',...Object.keys(base.layoutsByYear??{})];
   for(const issue of issues){
   const r={...base,...base.layoutsByYear?.[issue]},s=r.serial,die=dieProfile(s.die),y0=s.baseline-s.cap,y1=s.baseline;
   const wide=(text:string,profile:string,cap:number,spacing?:number,maxWidth?:number)=>buildDieText({text,profile:dieProfile(profile),x:0,baseline:0,capHeight:cap,maxWidth,letterSpacing:spacing,anchor:'middle',ink:'#000',role:'x'}).width;
   for(let i=0;i<25;i++){
    const value=f.generate(createRng(`clear:${f.id}:${i}`)).serial;if(!value)continue;
    expect(dieSupports(die,value),`${f.id} ${value}`).toBe(true);
    const half=wide(value,s.die,s.cap,s.spacing,s.maxWidth)/2,clear=(left:number,right:number,top:number,bottom:number,what:string)=>
     expect(right<=s.x-half||left>=s.x+half||bottom<=y0||top>=y1,`${f.id} ${value} meets ${what}`).toBe(true);
    for(const h of r.holeGeometry??[]){const [w,q]='r' in h&&h.r?[h.r,h.r]:[(h as {width:number}).width/2,(h as {height:number}).height/2];clear(h.cx-w,h.cx+w,h.cy-q,h.cy+q,'a hole');}
    for(const l of r.shapes??[])if(l.kind==='line')clear(l.x1,l.x1,l.y1,l.y2,'a rule');
    for(const t of r.legends??[]){const text=t.text.replace('{yyyy}','1964').replace('{yy}','64'),w=wide(text,t.die!,t.cap,t.spacing)/2;clear(t.x-w,t.x+w,t.baseline-t.cap+.3,t.baseline-.3,t.text);}
   }
   }
  }
 });
 it('draws each photographed issue in its own colours and wording',()=>{
  const svg=(id:string,palette:string,serial='')=>{const c=kitPalette(id,palette);return serializeSvgNode(buildKitScene(kitRecipe(id),{serial,palette},c));};
  const words=(id:string,palette:string)=>{const r=kitRecipe(id);return (r.layoutsByYear?.[palette]??r).legends!.map(t=>t.text).join(' ');};
  expect(words('municipal-city-delta-1957','1958-2')).toMatch(/1958.*SECOND HALF/);
  expect(words('municipal-city-delta-1957','1957-1')).toMatch(/1957.*FIRST HALF/);
  expect(words('municipal-city-powell-river-1958','1960')).toMatch(/JAN\..*1960/);
  expect(svg('municipal-city-surrey-1955','1959-2','8')).toContain('#222220');
  // A die-cut plate has its paint in the shell, so every issue needs its own.
  expect(svg('bicycle-nelson-hex-1974','1973','8')).toContain('#0c5aac');
  for(const f of BC_MUNICIPAL_FORMATS)for(const o of f.fields.find(x=>x.key==='palette')?.options??[])expect(()=>svg(f.id,o.value),`${f.id} ${o.value}`).not.toThrow();
 });
 it('gives no period to a plate that nothing dates',()=>{
  for(const id of ['municipal-city-north-vancouver-taxicab','municipal-city-richmond-taxi-cab','municipal-city-richmond-peddler','municipal-tahsis-undated'])expect(format(id).period,id).toBeUndefined();
 });
 it('marks lettering struck into bare metal as sunk, and its frames as raised',()=>{
  const svg=serializeSvgNode(buildKitScene(kitRecipe('municipal-vancouver-vehicle-1940'),{serial:'2442'}));
  expect(svg).toContain('data-relief="groove"');expect(svg).toContain('data-relief="raised"');
  expect(serializeSvgNode(buildKitScene(kitRecipe('municipal-vancouver-disc-1924'),{serial:'205'}))).toContain('data-art="municipal-cut-');
 });
 it('never swaps a stamping die for research lettering of another plate',()=>{
  expect(MUNICIPAL_STAMPS.every(p=>p.allowResearchReplacement===false)).toBe(true);
  expect(new Set(MUNICIPAL_STAMPS.map(p=>p.id)).size).toBe(MUNICIPAL_STAMPS.length);
 });
});
