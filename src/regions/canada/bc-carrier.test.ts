import {afterEach,describe,expect,it} from 'vitest';
import {createRng} from '../../core/random';
import {buildKitScene} from '../../templates/bc/kit';
import {serializeSvgNode} from '../../templates/svg-scene';
import {BC_CARRIER_1970S_PROFILES} from '../../templates/dies/bc-carrier-1970s';
import {dieGlyph,dieSupports} from '../../templates/dies/engine';
import {dieProfile} from '../../templates/dies/profiles';
import {installResearchRegistry,setResearchDiesEnabled,withResearchContext} from '../../templates/dies/research-dies';
import {kitPalette,kitRecipe} from './bc-kit';
import {BC_TRADE_FORMATS} from './bc-trade';

const format=(id:string) => BC_TRADE_FORMATS.find(f=>f.id===id)!;
const render=(id:string,serial:string,palette:string) => {
  const f=format(id),recipe=kitRecipe(String(f.design!.kit));
  return withResearchContext(id,()=>serializeSvgNode(buildKitScene(recipe,{serial,palette,finish:'flat'},
    {scope:`carrier-test-${id}`,...kitPalette(recipe.id,palette)})));
};

afterEach(()=>{installResearchRegistry(null);setResearchDiesEnabled(true);});

describe('B.C. Motor Carrier evidence regressions',()=>{
  it('places the supplied 1972 2-816 and source 13-990 in the distinct 1972–73 arrangement',()=>{
    expect(format('carrier-mc-1970').period).toEqual([1970,1971]);
    const f=format('carrier-mc-1972');expect(f.period).toEqual([1972,1973]);
    for(const serial of ['2-816','13-990','259'])expect(f.validate?.({serial,palette:'1972'}),serial).toBeNull();
    for(const serial of ['2816','13990','2-81','02-816','100-000','L2-816','0'])expect(f.validate?.({serial,palette:'1972'}),serial).not.toBeNull();
    const recipe=kitRecipe('carrier-mc-1972');
    expect(recipe.legends.filter(x=>x.role.startsWith('class')||x.role==='year').map(x=>x.text)).toEqual(['MOTOR','CARRIER','{yyyy}']);
    expect(recipe.legends.find(x=>x.role==='year')!.x).toBeGreaterThan(recipe.legends.find(x=>x.role==='class-carrier')!.x);
    expect(render(f.id,'2-816','1972')).toContain('aria-label="2-816"');
  });

  it('preserves both observed 1970–71 separator conventions without inventing class prefixes',()=>{
    const f=format('carrier-mc-1970');
    expect(f.validate?.({serial:'7-667',palette:'1970'})).toBeNull();
    expect(f.validate?.({serial:'3389',palette:'1971'})).toBeNull();
    expect(f.validate?.({serial:'C3389',palette:'1971'})).not.toBeNull();
    expect(kitRecipe(f.id).legends.filter(x=>x.role.startsWith('class')||x.role==='year').map(x=>x.text)).toEqual(['{yyyy}','MOTOR','CARRIER']);
    expect(f.pattern).toContain('allocations unknown');
  });

  it('renders actual annual palettes and their full-year inscriptions',()=>{
    for(const [id,year] of [['carrier-mc-1970','1970'],['carrier-mc-1970','1971'],['carrier-mc-1972','1972'],['carrier-mc-1972','1973']]){
      const svg=render(id,year==='1971'?'3389':'2-816',year);
      expect(svg).toContain(`aria-label="${year}"`);
      const p=kitPalette(id,year);
      expect(p).toMatchObject(Number(year)%2?{background:'#efede2',ink:'#20558b'}:{background:'#20558b',ink:'#efede2'});
      expect(svg).toContain(`fill="${p.background}"`);expect(svg).toContain(`fill="${p.ink}"`);
      expect(svg).not.toMatch(/\{yyyy\}|\{yy\}|NaN|Infinity/);
    }
  });

  it('keeps issuer lettering, an even class alphabet per line and the numeric serial in the export',()=>{
    const svg=render('carrier-mc-1972','2-816','1972');
    expect(svg).toContain('aria-label="PUBLIC UTILITIES COMMISSION"');
    // 2-816 shows one stroke weight within each line, so the words share the even class alphabets.
    for(const id of ['bc-class-1964','bc-class-narrow','bc-carrier-serial-1972'])expect(svg).toContain(`data-die="${id}"`);
    expect(svg).not.toContain('bc-oakalla');
    const metadata=JSON.parse(/<metadata>(.*?)<\/metadata>/.exec(svg)![1].replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));
    expect(metadata.dimensionEvidence).toContain('provisional');
    expect(metadata.drawingUnits).toEqual({width:200,height:130});
    expect(metadata).not.toHaveProperty('physicalMm');
  });

  it('does not claim unseen large serial digits from the small year lettering',()=>{
    const serial=dieProfile('bc-carrier-serial-1972');
    expect(Object.keys(serial.overrides!).sort()).toEqual(['-','1','2','6','8']);
    for(const char of ['0','3','4','5','7','9']){
      expect(serial.overrides?.[char]).toBeUndefined();expect(dieGlyph(serial,char)).not.toBeNull();
    }
    expect(dieSupports(serial,'13-990')).toBe(true);
    expect(render('carrier-mc-1972','13-990','1972')).toContain('data-provenance="constructed"');
    expect(BC_CARRIER_1970S_PROFILES.every(p=>p.allowResearchReplacement===false)).toBe(true);
    expect(BC_CARRIER_1970S_PROFILES.every(p=>p.maker===undefined)).toBe(true);
  });

  it('protects source-specific geometry even when a conflicting research binding is installed',()=>{
    const id='carrier-mc-1972',bindings:Record<string,string[]>={};
    for(const profile of BC_CARRIER_1970S_PROFILES)bindings[profile.id]=['wrong-geometry'];
    installResearchRegistry({glyphs:[[100,'M0 0H100V100H0Z']],units:{'wrong-geometry':{role:'serial',title:'Deliberately incompatible regression candidate',reviewReady:true,glyphs:{'2':0,'1':0,'6':0,'8':0,'-':0,'B':0}}},bindings:{[id]:bindings}});
    setResearchDiesEnabled(false);const off=render(id,'2-816','1972');
    setResearchDiesEnabled(true);expect(render(id,'2-816','1972')).toBe(off);
  });

  it('distinguishes the 1974 cut-down plate from the four-slot full-shell overrun',()=>{
    const cut=kitRecipe('carrier-mc-1974'),full=kitRecipe('carrier-mc-1974-overrun');
    expect(format(cut.id).validate?.({serial:'13-878'})).toBeNull();
    expect(format(full.id).validate?.({serial:'19-435'})).toBeNull();
    expect(cut.height).toBeLessThan(full.height);
    expect(cut.holeGeometry).toHaveLength(2);expect(full.holeGeometry).toHaveLength(4);
    expect(cut.cutOutline).toBeDefined();expect(cut.radius).toBe(0);expect(cut.rim).toBeNull();
    expect(cut.legends.find(x=>x.role==='province')!.baseline).toBeLessThan(cut.serial.baseline);
    expect(full.legends.find(x=>x.role==='province')!.baseline).toBeGreaterThan(full.serial.baseline);
    expect(cut.legends.some(x=>x.role==='commission')).toBe(false);expect(full.legends.some(x=>x.role==='commission')).toBe(false);
    expect(full.serial.cap).toBeGreaterThan(cut.serial.cap);
    expect(render(cut.id,'13-878','1974')).toContain('data-role="cutdown-rim"');
    expect(render(full.id,'19-435','1974')).not.toContain('data-role="cutdown-rim"');
  });

  it('generates supported notation throughout the newly separated formats',()=>{
    for(const id of ['carrier-mc-1970','carrier-mc-1972','carrier-mc-1974','carrier-mc-1974-overrun']){
      const f=format(id),rng=createRng(`source-regression-${id}`);
      for(let i=0;i<80;i++){
        const parts=f.generate(rng);expect(f.validate?.(parts),`${id}/${parts.serial}`).toBeNull();
        if(i%20===0)expect(render(id,parts.serial!,parts.palette??'1974')).not.toMatch(/NaN|Infinity/);
      }
    }
  });
});
