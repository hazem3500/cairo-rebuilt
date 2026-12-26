// Cuts the big first-load files into parts, for the lighter details (see docs/MODULE.md, "First load"):
//   node tools/split-data.mjs [OUTDIR]        (default: site/)
// layers.json  ->  layers_core.json (everything but the three big ground layers), layers_idx.json and lay_<i>_<j>.json (one 1 km square of those layers)
// buildings.json -> buildings_d.json (rings as steps)
// trees.json   ->  trees_c.json (the first set) and trees_gf.json (the two for the far parts)
// The whole files stay where they are: the full detail reads those. Run it again after the data changes, then `npm run pack`.
import{readFileSync,writeFileSync,mkdirSync}from'node:fs';
const SITE=new URL('../site/',import.meta.url),out=process.argv[2]?new URL(process.argv[2].replace(/\/*$/,'/'),'file://'+process.cwd()+'/'):SITE,CELL=1000,BIG=['minor','side','walk'];
mkdirSync(out,{recursive:true});const put=(n,o)=>writeFileSync(new URL(n,out),JSON.stringify(o));
// ---- ground layers
{const LY=JSON.parse(readFileSync(new URL('layers.json',SITE))),cells=new Map(),core=[];
 for(const r of LY){if(!BIG.includes(r[0])){core.push(r);continue}const [xy,ix]=[r[1],r[2]];
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],x=(xy[a*2]+xy[b*2]+xy[c*2])/30,z=-(xy[a*2+1]+xy[b*2+1]+xy[c*2+1])/30,k=Math.floor(x/CELL)+'_'+Math.floor(z/CELL);let o=cells.get(k);if(!o)cells.set(k,o={});const p=o[r[0]]||(o[r[0]]={map:new Map(),xy:[],ix:[]});for(const v of[a,b,c]){let n=p.map.get(v);if(n===undefined){n=p.map.size;p.map.set(v,n);p.xy.push(xy[v*2],xy[v*2+1])}p.ix.push(n)}}}
 const idx=[];for(const [k,o] of cells){const d={};for(const n in o)d[n]=[o[n].xy,o[n].ix];put(`lay_${k}.json`,d);idx.push(k.split('_').map(Number))}
 put('layers_core.json',core);put('layers_idx.json',{cell:CELL,cells:idx});console.log('layers:',core.length,'core layers,',idx.length,'squares')}
// ---- trees: the first set (and the sink list) now, the other two for the far parts
{const D=JSON.parse(readFileSync(new URL('trees.json',SITE)));const c={c:D.c};if(D.sink)c.sink=D.sink;put('trees_c.json',c);put('trees_gf.json',{g:D.g,f:D.f});console.log('trees: c +',Object.keys(D).filter(k=>!['c','g','f'].includes(k)).join(','),'| g, f')}
// ---- buildings: each ring as steps from the point before (the same data, a third smaller on the wire); city.js adds them up again
{const B=JSON.parse(readFileSync(new URL('buildings.json',SITE)));put('buildings_d.json',B.map(b=>[b[0],b[1],b[2],b[3],b[4].map(r=>r.map((v,i)=>i<2?v:v-r[i-2])),b[5]]));console.log('buildings:',B.length)}
