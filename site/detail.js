// How much of the city is drawn, in one knob. loadCity({detail}) and city.setDetail() take a name or a name with overrides.
//   'full'   the whole picture, as the game shows it
//   'laptop' shorter view, nearer model swaps, shadows near the camera only, a thinner crowd
//   'phone'  the light city (small textures, no extras), a shorter view still, the crowd and the far shadows trimmed
// Overrides: drawDistance (x the view distance), lodBias (x the distance at which near models swap for far ones; smaller swaps sooner),
// shadows ('full' | 'near' | 'off'), crowd (x the people and vehicles), defer (start the heavy extras after the first picture),
// props (x the distance the balconies, shutters, units and washing are built to), peopleLod (x the distances at which people switch to lighter bodies),
// buildingLod (x the distance at which a building keeps its window and wall detail).
import {DEV} from './lod.js';
export const PRESETS={
 full:{drawDistance:1,lodBias:1,shadows:'full',crowd:1,defer:false,props:1,peopleLod:1,buildingLod:1},
 laptop:{drawDistance:.5,lodBias:.35,shadows:'near',crowd:.22,defer:true,props:.35,peopleLod:.4,buildingLod:.4},
 phone:{drawDistance:.4,lodBias:.25,shadows:'near',crowd:.25,defer:true,props:.3,peopleLod:.4,buildingLod:.35}
};
export const NAMES=Object.keys(PRESETS);
// the name when none is given: touch screens with low streaming get the phone detail, everything else the full one
export const pick=(d,touch,streaming)=>d==null?(touch&&streaming==='low'?'phone':'full'):d;
export function resolve(d,touch,streaming){
 let name=pick(typeof d==='string'?d:d&&d.name,touch,streaming);if(!PRESETS[name])throw new Error("detail: '"+name+"' is not one of "+NAMES.join(', '));
 const o=typeof d==='object'&&d?d:{},v={...PRESETS[name]};
 for(const k of['drawDistance','lodBias','crowd','props','peopleLod','buildingLod']){if(o[k]!=null){if(!(o[k]>0))throw new Error('detail.'+k+' must be a number above 0');v[k]=+o[k]}}
 if(o.shadows!=null){if(!['full','near','off'].includes(o.shadows))throw new Error("detail.shadows must be 'full', 'near' or 'off'");v.shadows=o.shadows}
 if(o.defer!=null)v.defer=!!o.defer;
 return{name,...v}
}
// the numbers the drawing code reads each picture
export const apply=v=>{DEV.dd=v.drawDistance;DEV.pr=v.props;DEV.pl=v.peopleLod;DEV.bd=v.buildingLod;DEV.xs=v.name!=='full';DEV.lod=v.lodBias;DEV.sh=v.shadows==='off'?-1:v.shadows==='near'?1:3};
