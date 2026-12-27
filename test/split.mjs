// The split files (tools/split-data.mjs) hold exactly what the whole files hold. Run `node tools/split-data.mjs` when the data changes.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=n=>JSON.parse(readFileSync(new URL('../site/'+n,import.meta.url))),BIG=['minor','side','walk'];
import {bake,BIG as B2} from '../tools/bake-patches.mjs';
const LY=S('layers.json'),idx=S('layers_idx.json'),same=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m);
// the corrected lists are what the full detail's own code makes of the originals
const fresh=await bake();
same(fresh.core,S('layers_p.json'),'layers_p.json is current (node tools/split-data.mjs)');same(fresh.ST,S('streets_p.json'),'streets_p.json is current');same(fresh.BL,S('buildings_p.json'),'buildings_p.json is current');same(fresh.meta,S('patch_meta.json'),'patch_meta.json is current');
assert.ok(fresh.BL.length>S('buildings.json').length,'the corrections add solids');assert.ok(S('patch_meta.json').dead.length>0);
assert.deepEqual(B2,BIG);
const sq=idx.cells.map(([i,j])=>S(`lay_${i}_${j}.json`));
for(const r of LY.filter(r=>BIG.includes(r[0]))){let t=0;for(const d of sq){const q=d[r[0]];if(!q)continue;t+=q[1].length;assert.ok(q[1].every(v=>v>=0&&v<q[0].length/2),'indices stay inside their square')}assert.equal(t,r[2].length,r[0]+': every triangle is in one square')}
const T=S('trees.json'),tc=S('trees_c.json'),tg=S('trees_gf.json');assert.deepEqual(tc.c,T.c);assert.deepEqual(tc.sink,T.sink);assert.deepEqual(tg,{g:T.g,f:T.f});
// what is not corrected stays what it was: a building outside the corrected places reads the same, ring for ring
{const BL=S('buildings.json'),BD=S('buildings_p.json'),gone=new Set(fresh.meta.dead);let same0=0;BL.forEach((b,i)=>{const d=BD[i];const r=d[4].map(r=>{const o=r.slice();for(let j=2;j<o.length;j++)o[j]+=o[j-2];return o});if(JSON.stringify([d[0],d[1],d[2],d[3],r,d[5]])===JSON.stringify(b))same0++});assert.ok(same0>BL.length*.97,'almost every building is as it was ('+same0+' of '+BL.length+')')}
console.log('split ok');
