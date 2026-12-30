import type {KitRecipe} from '../../templates/bc/kit';
import {dieProfile} from '../../templates/dies/profiles';

/** 79 122 is printed, not stamped: a 1 takes less room than the other figures, and the gap adds only 9 mm to the pitch. */
const PRINTED_PITCH = {'bc-astro-4': {...dieProfile('bc-astro-4'), cell: 75, separatorCell: 12.3, overrides: {...dieProfile('bc-astro-4').overrides, ' ': {advance: 0, paths: []}}}};
const ONE_IS_NARROW = Object.fromEntries([...'023456789'].flatMap((d) => [[`1${d}`, -10], [`${d}1`, -5.3]]).concat([['11', -15.3], ['1 ', -5.3], [' 1', -5.3], ['79', 8.5], ['9 ', -8.5]])) as Record<string, number>;

/** One national CANADA shell for the regular plate and both APEC sticker variants.
 * Artwork, mount style and serial position are separate photographed choices.
 */
export function federalCanadaLayout({id,label,source,note,apec=false,mapleLeaves=true,
  background='#e4ded0',ink='#1e1e22',frameColor,holes='round',countryColor='#2a3a33'}:{
  id:string;label:string;source:{title:string;url:string};note:string;
  apec?:boolean;mapleLeaves?:boolean;background?:string;ink?:string;
  frameColor?:string;holes?:'round'|'slots';countryColor?:string;
}):KitRecipe {
  return {id,label,width:300,height:150,radius:7,background,ink,embossed:true,source,note,
    holes,holeAt:{x:[.2,.78],y:[holes==='slots'?.07:.08,.93]},
    rim:{inset:3.5,width:1.4,...(frameColor?{color:frameColor}:{})},
    shapes:[{kind:'rect',x:13,y:41,width:275,height:83,rx:5,strokeWidth:1.2,
      ...(frameColor?{stroke:frameColor}:{})}],
    art:[...(mapleLeaves?[
      {art:'official-maple-leaf',x:18,y:11,width:24,height:24,role:'maple-left'},
      {art:'official-maple-leaf',x:258,y:11,width:24,height:24,role:'maple-right'},
    ]:[]),...(apec?[{art:'official-apec-sticker',x:19,y:47,width:108,height:71,role:'apec-sticker'}]:[])],
    legends:[{text:'CANADA',x:150,baseline:35.5,cap:22,maxWidth:apec?122:128,die:'bc-corrected-federal-country',
      color:countryColor,role:'country',spread:true}],
    serial:{x:apec?209:150.5,baseline:apec?121:119,cap:apec?76:71,maxWidth:apec?138:275,die:apec?'ca-apec-military-serial':'bc-astro-4',
      ...(apec?{}:{profiles:PRINTED_PITCH,kerning:ONE_IS_NARROW})},
  };
}
