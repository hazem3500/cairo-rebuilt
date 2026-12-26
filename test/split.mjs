// The split files (tools/split-data.mjs) hold exactly what the whole files hold. Run `node tools/split-data.mjs` when the data changes.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=n=>JSON.parse(readFileSync(new URL('../site/'+n,import.meta.url))),BIG=['minor','side','walk'];
const LY=S('layers.json'),core=S('layers_core.json'),idx=S('layers_idx.json');
assert.deepEqual(core,LY.filter(r=>!BIG.includes(r[0])),'core layers are the small ones, unchanged');
const sq=idx.cells.map(([i,j])=>S(`lay_${i}_${j}.json`));
for(const r of LY.filter(r=>BIG.includes(r[0]))){let t=0,pts=new Set(),p0=0;for(const d of sq){const q=d[r[0]];if(!q)continue;t+=q[1].length;p0+=q[0].length/2;assert.ok(q[1].every(v=>v>=0&&v<q[0].length/2),'indices stay inside their square')}assert.equal(t,r[2].length,r[0]+': every triangle is in one square')}
const T=S('trees.json'),tc=S('trees_c.json'),tg=S('trees_gf.json');assert.deepEqual(tc.c,T.c);assert.deepEqual(tc.sink,T.sink);assert.deepEqual(tg,{g:T.g,f:T.f});
const BL=S('buildings.json'),BD=S('buildings_d.json');assert.equal(BD.length,BL.length);BL.forEach((b,i)=>{const d=BD[i];assert.deepEqual([d[0],d[1],d[2],d[3],d[5]],[b[0],b[1],b[2],b[3],b[5]]);d[4].forEach((r,k)=>{for(let j=2;j<r.length;j++)r[j]+=r[j-2];assert.deepEqual(r,b[4][k])})});
console.log('split ok');
