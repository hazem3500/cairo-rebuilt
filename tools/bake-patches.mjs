// The corrections the city makes to its own lists while loading (the old city, the river, Tahrir Square, Gezira, Harb Square), made ahead of time:
// the light details read the result (layers_p.json, buildings_p.json, streets_p.json, patch_meta.json) and so need none of the correction files
// (nile.json, tahrir.json, gezira.json, harb.json, about 1.1 MB) before their first picture. Those four load after it, or at once when the camera is near.
// It runs the same code the full detail runs on the original files, so the two cannot drift apart; test/split.mjs checks the files on disk against a fresh run.
import{readFileSync}from'node:fs';
import{applyOldCity}from'../site/oldcity.js';import{prepNile}from'../site/nile.js';import{prepTahrir,tahrirMeta}from'../site/tahrir.js';import{prepGezira,TYPE_AT}from'../site/gezira.js';import{loadHarb}from'../site/harb.js';
export const BIG=['minor','side','walk'];
export async function bake(dir=new URL('../site/',import.meta.url)){
 const J=f=>JSON.parse(readFileSync(new URL(f,dir))),get=async f=>J(f);
 const LY=J('layers.json'),BL=J('buildings.json'),ST=J('streets.json'),L=Object.fromEntries(LY.map(r=>[r[0],r.slice(1)])),OC=J('oldcity.json');L.walk=[[],[]];
 TYPE_AT.length=0;const dead=applyOldCity(OC,{ST,L,BL});
 await prepNile({get,L,BL,phone:false});const TQ=await prepTahrir({get,L,BL,ST,phone:false});const gz=await prepGezira({get,L,BL,phone:false});await loadHarb({get,L,BL});
 // trees0 is rebuilt from trees.json by the tree code, whatever the corrections did to it (trees.js, initTrees)
 const core=[];for(const r of LY){if(BIG.includes(r[0])||r[0]==='trees0')continue;core.push([r[0],...L[r[0]]])}if(L.walk[1].length)core.push(['walk',...L.walk]);
 const meta={dead:[...dead],types:[...TYPE_AT],paved:gz.paved,gezArea:gz.area,harbP:L.harbP,tahrir:tahrirMeta(TQ)};
 const steps=r=>r.map((v,i)=>i<2?v:v-r[i-2]);
 return{core,meta,ST:ST.map(e=>{const t=e.slice();t[4]=steps(t[4]);return t}),BL:BL.map(b=>[b[0],b[1],b[2],b[3],b[4].map(steps),b[5]])}}
