// Lists every file of the game with its fingerprint, for offline play. Run it after changing anything in site/:  npm run pack
import{readdirSync,readFileSync,writeFileSync}from'node:fs';import{createHash}from'node:crypto';import{gzipSync}from'node:zlib';
const D=new URL('../site/',import.meta.url),sha=b=>createHash('sha256').update(b).digest('hex'),skip=new Set(['404.html','pack.json','sw.js','side.html','share.jpg']),files={};let size=0;
for(const f of readdirSync(D,{withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.name).sort()){if(skip.has(f)||f.startsWith('.'))continue;const b=readFileSync(new URL(f,D));files[f]=[sha(b).slice(0,20),b.length];size+=/\.(webp|png|woff2)$/.test(f)?b.length:gzipSync(b).length}
const v=sha(JSON.stringify(files)).slice(0,16);writeFileSync(new URL('pack.json',D),JSON.stringify({v,mb:Math.round(size/1e6),files}));console.log(Object.keys(files).length,'files, about',Math.round(size/1e6),'MB to download, version',v);
