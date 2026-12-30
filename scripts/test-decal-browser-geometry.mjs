import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {validateFixtureCoverage,decodeBarcodeRects,fixtureGeometryReady,measureFixture,checkFixtureMetrics,checkWeightedMonth} from './verify-decal-browser-geometry.mjs';

const specimens=JSON.parse(fs.readFileSync(new URL('../src/regions/canada/bc-decal-specimens.json',import.meta.url)));
const patterns=JSON.parse(fs.readFileSync(new URL('../src/templates/bc/code128-patterns.json',import.meta.url)));
const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const run=(role,text,box)=>({role,index:0,text,profile:'fixture',fit:'natural',box,geometryBox:box,padding:{declared:0,x:0,y:0},filledStroke:0,chars:[...text].map((char,index)=>({index,char,hasGeometry:char!==' '}))});
const annual={id:'1977',month:'JAN',control:'7006989',year:'77'};
const annualMetrics=()=>({width:200,height:100,expoLogoCount:0,barcodes:[],runs:[run('decal-year','77',[10,10,30,40]),run('decal-serial','7006989',[10,60,110,80])]});

function barFixture(codes,unit=1) {
  let cursor=10;const bars=[];
  codes.flatMap(code=>patterns[code]).forEach((width,index)=>{if(index%2===0)bars.push({x:cursor,y:75,width:width*unit,height:15});cursor+=width*unit;});
  return bars;
}

// Playwright serializes these callbacks into a browser context. Keep the same
// isolation here, with delayed layout represented by null SVG transforms.
const inDocument=(callback,document,globals={})=>vm.runInNewContext('('+callback.toString()+')()',{document,...globals});

class Matrix {
  constructor(a,b,c,d,e,f) {Object.assign(this,{a,b,c,d,e,f});}
  inverse() {
    const {a,b,c,d,e,f}=this,det=a*d-b*c;
    assert.notEqual(det,0,'Test transform must be invertible');
    return new Matrix(d/det,-b/det,-c/det,a/det,(c*f-d*e)/det,(b*e-a*f)/det);
  }
  multiply(m) {
    const {a,b,c,d,e,f}=this;
    return new Matrix(a*m.a+c*m.b,b*m.a+d*m.b,a*m.c+c*m.d,b*m.c+d*m.d,a*m.e+c*m.f+e,b*m.e+d*m.f+f);
  }
}
class Point {
  constructor(x,y) {Object.assign(this,{x,y});}
  matrixTransform(m) {return {x:m.a*this.x+m.c*this.y+m.e,y:m.b*this.x+m.d*this.y+m.f};}
}

test('SVG readiness waits for root, glyph and barcode transforms after DOMContentLoaded',()=>{
  let rootMatrix=null,glyphMatrix=null,barcodeMatrix=null;
  const glyph={getScreenCTM:()=>glyphMatrix},barcode={getScreenCTM:()=>barcodeMatrix};
  const svg={getCTM:()=>null,getScreenCTM:()=>rootMatrix,querySelectorAll:()=>[glyph,barcode]};
  const document={querySelector:()=>svg};
  assert.equal(inDocument(fixtureGeometryReady,{querySelector:()=>null}),false);
  assert.equal(inDocument(fixtureGeometryReady,document),false);
  rootMatrix={};
  assert.equal(inDocument(fixtureGeometryReady,document),false);
  glyphMatrix={};
  assert.equal(inDocument(fixtureGeometryReady,document),false);
  barcodeMatrix={};
  assert.equal(inDocument(fixtureGeometryReady,document),true);
});

test('SVG measurement reports a missing root or run transform instead of dereferencing null',()=>{
  const svg={localName:'svg',getScreenCTM:()=>null,getAttribute:()=>null};
  assert.throws(()=>inDocument(measureFixture,{querySelector:()=>svg}),/Fixture SVG transform unavailable for svg; layout is not ready/);
  const element={localName:'g',getScreenCTM:()=>null,getBBox:()=>({x:0,y:0,width:10,height:10}),getAttribute:name=>name==='data-role'?'decal-year':null,querySelectorAll:()=>[]};
  svg.getScreenCTM=()=>({inverse:()=>({})});
  svg.querySelectorAll=()=>[element];
  assert.throws(()=>inDocument(measureFixture,{querySelector:()=>svg}),/Fixture SVG transform unavailable for g \[data-role="decal-year"\]; layout is not ready/);
});

test('screen normalization preserves rotated SVG bounds when outer getCTM is null',()=>{
  const assertBox=(actual,expected)=>{
    assert.equal(actual.length,expected.length);
    expected.forEach((coordinate,index)=>assert.ok(Math.abs(actual[index]-coordinate)<1e-10,`Coordinate ${index}: ${actual[index]} != ${coordinate}`));
  };
  // The same local transform (0 2 -3 0 30 40) under an ordinary root and
  // an ancestor translated by (100,200) and scaled by (2,3).
  const cases=[
    [new Matrix(1,0,0,1,0,0),new Matrix(0,2,-3,0,30,40)],
    [new Matrix(2,0,0,3,100,200),new Matrix(0,6,-6,0,160,320)],
  ];
  for(const [rootMatrix,elementMatrix] of cases) {
    const attrs={'data-role':'decal-year','aria-label':'70','data-die':'fixture','data-fit':'natural','data-ink-padding':'.5'};
    const element={localName:'g',getCTM:()=>{throw new Error('Do not mix local and screen matrices');},getScreenCTM:()=>elementMatrix,
      getBBox:()=>({x:1,y:2,width:3,height:4}),getAttribute:name=>attrs[name]??null,querySelectorAll:()=>[]};
    const svg={localName:'svg',getCTM:()=>null,getScreenCTM:()=>rootMatrix,getAttribute:()=>null,viewBox:{baseVal:{width:190,height:100}},
      querySelectorAll:selector=>selector==='[data-die]'||selector.includes('[data-character]')?[element]:[]};
    const document={querySelector:()=>svg};
    assert.equal(inDocument(fixtureGeometryReady,document),true);
    const measured=inDocument(measureFixture,document,{DOMPoint:Point}).runs[0];
    assertBox(measured.geometryBox,[12,42,24,48]);
    assertBox(measured.box,[10.5,41,25.5,49]);
    assert.deepEqual({...measured.padding},{declared:.5,x:1.5,y:1});
  }
});

test('coverage rejects a missing or duplicated selectable month',()=>{
  const ids=Object.keys(specimens),fixtures=ids.flatMap(id=>(Number(id.slice(0,4))>=1980?months:['JAN']).map(month=>({id,month})));
  assert.deepEqual(validateFixtureCoverage(fixtures,ids),{renderings:572,catalogueVariants:55});
  assert.throws(()=>validateFixtureCoverage(fixtures.slice(1),ids),/572/);
  assert.throws(()=>validateFixtureCoverage([fixtures[1],...fixtures.slice(1)],ids),/Duplicate/);
});

test('glyph/control equality detects substitutions even when fixture labels agree',()=>{
  assert.deepEqual(checkFixtureMetrics(annual,annualMetrics(),specimens['1977'],patterns).reasons,[]);
  const missing=annualMetrics();missing.runs[1].chars.pop();
  assert.ok(checkFixtureMetrics(annual,missing,specimens['1977'],patterns).reasons.some(reason=>reason.code==='glyph-text'));
  const replaced={...annual,control:'0688523'},metrics=annualMetrics();metrics.runs[1]=run('decal-serial','0688523',[10,60,110,80]);
  assert.ok(checkFixtureMetrics(replaced,metrics,specimens['1977'],patterns).reasons.some(reason=>reason.code==='input-control-substitution'));
});

test('declared-padding bounds detect clipping and run collisions',()=>{
  const clipped=annualMetrics();clipped.runs[0].box[0]=-.8;
  assert.ok(checkFixtureMetrics(annual,clipped,specimens['1977'],patterns).reasons.some(reason=>reason.code==='approximate-bounds'));
  const colliding=annualMetrics();colliding.runs[1].box=[15,20,50,50];
  assert.ok(checkFixtureMetrics(annual,colliding,specimens['1977'],patterns).reasons.some(reason=>reason.code==='approximate-run-collision'));
});

test('a word may cover its own parts, but not a neighbour that covers another word',()=>{
  const collides=metrics=>checkFixtureMetrics(annual,metrics,specimens['1977'],patterns).reasons.some(reason=>reason.code==='approximate-run-collision');
  const nested=annualMetrics(),part={...run('decal-legend-part','X',[...nested.runs[0].box]),within:0};
  nested.runs[0].within=-1;nested.runs.push(part);
  assert.equal(collides(nested),false);
  part.within=1;
  assert.equal(collides(nested),true);
});

test('overlapping boxes pass only when the measured shapes stand clear',()=>{
  const collides=clearances=>{
    const metrics=annualMetrics();metrics.runs[1].box=[15,20,50,50];
    return checkFixtureMetrics(annual,{...metrics,clearances},specimens['1977'],patterns).reasons.some(reason=>reason.code==='approximate-run-collision');
  };
  assert.equal(collides(undefined),true);
  assert.equal(collides([{a:0,b:1,gap:0}]),true);
  assert.equal(collides([{a:0,b:1,gap:.5}]),true);
  assert.equal(collides([{a:0,b:1,gap:.8}]),false);
});

test('SVG bar decoder preserves leading zeroes and checks real encoded content',()=>{
  // Start C, 00 00 00 01, checksum 06, stop: the official illustration's input.
  assert.equal(decodeBarcodeRects(barFixture([105,0,0,0,1,6,106],1.75),patterns).control,'00000001');
  assert.throws(()=>decodeBarcodeRects(barFixture([105,0,0,0,1,7,106]),patterns),/checksum/);
  const corrupt=barFixture([105,0,0,0,1,6,106]);corrupt[2].width+=.2;
  assert.throws(()=>decodeBarcodeRects(corrupt,patterns),/integral/);
});

test('barcode label alone cannot hide a different encoded control',()=>{
  const fixture={id:'2017',month:'JUL',year:'2017',control:'00000001'};
  const metrics={width:240,height:100,expoLogoCount:0,runs:[run('decal-month','JUL',[10,10,70,60]),run('decal-year','2017',[160,10,230,60]),run('decal-serial','00000001',[140,75,230,90])],
    barcodes:[{role:'decal-barcode',control:'00000001',encoding:'Code128C',box:[10,75,89,90],rectangles:barFixture([105,0,0,0,2,10,106])}]};
  assert.ok(checkFixtureMetrics(fixture,metrics,{control:'00000001'},patterns).reasons.some(reason=>reason.code==='barcode-decoded-control'));
});

test('source-supported MAY must retain natural fitting in its two corrected variants',()=>{
  for(const id of ['1998-type-ii','1999']) {
    const fixture={id,month:'MAY',year:id.slice(2,4),control:specimens[id].control};
    const metrics={width:330,height:100,expoLogoCount:0,barcodes:[],runs:[run('decal-month','MAY',[10,10,120,80]),run('decal-year',fixture.year,[270,10,320,80]),run('decal-serial',fixture.control,[150,70,240,90])]};
    assert.deepEqual(checkFixtureMetrics(fixture,metrics,specimens[id],patterns).reasons,[]);
    metrics.runs[0].fit='reduced';
    assert.ok(checkFixtureMetrics(fixture,metrics,specimens[id],patterns).reasons.some(reason=>reason.code==='observed-may-must-fit-naturally'));
  }
});

test('weighted-month regression requires actual stroke expansion and rejects tiny glyphs',()=>{
  const fixture={id:'2023',month:'MAR'};
  const month={role:'decal-month',text:'MAR',profile:'weighted-fixture',inkBoundsMethod:'fixture alpha',chars:[...'MAR'].map((char,index)=>({char,geometryBox:[10+index*20,10,25+index*20,60],inkBox:[9.5+index*20,9.5,25.5+index*20,60.5],inkClipped:false}))};
  assert.equal(checkWeightedMonth([month],fixture).characters.length,3);
  const bare=structuredClone(month);bare.chars[0].inkBox=bare.chars[0].geometryBox;
  assert.throws(()=>checkWeightedMonth([bare],fixture),/added month stroke/);
  const tiny=structuredClone(month);tiny.chars[0].inkBox=[1,1,2,2];
  assert.throws(()=>checkWeightedMonth([tiny],fixture),/tiny or empty/);
});
