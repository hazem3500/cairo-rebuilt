// Measures the city around Al-Azhar and Al-Muizz in a real browser and writes the numbers as JSON:
//   node tools/bench.mjs OUTDIR [--detail=phone|laptop|full] [--phone] [--streaming=low] [--groups=24]
// It serves site/ gzipped (like a host would), opens site/bench.html with agent-browser, waits for it, saves bench.json and a picture per run.
// Needs `agent-browser` on the path and a machine with a GPU browser; nothing here belongs on a small server.
import{createServer}from'node:http';import{readFile,mkdir,writeFile}from'node:fs/promises';import{extname,normalize}from'node:path';import{gzipSync}from'node:zlib';import{execFile}from'node:child_process';import{promisify}from'node:util';const sh=promisify(execFile),nap=ms=>new Promise(r=>setTimeout(r,ms));
const D=new URL('../site/',import.meta.url),T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'},GZ=new Set(['.html','.js','.json','.txt']);
const args=process.argv.slice(2),out=args.find(a=>!a.startsWith('--'))||'out',opt=Object.fromEntries(args.filter(a=>a.startsWith('--')).map(a=>{const i=a.indexOf('=');return i<0?[a.slice(2),'1']:[a.slice(2,i),a.slice(i+1)]}));
const srv=createServer(async(q,r)=>{if(q.url.startsWith('/go?')){r.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><script>setTimeout(()=>location.replace(decodeURIComponent(location.search.slice(1))),1200)</script>');return}const p=normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[/\\]+/,'')||'index.html';try{let b=await readFile(new URL(p,D));const e=extname(p),h={'content-type':T[e]||'application/octet-stream','cache-control':'no-store'};if(GZ.has(e)){b=gzipSync(b,{level:6});h['content-encoding']='gzip'}r.writeHead(200,h).end(b)}catch{r.writeHead(404).end()}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;await mkdir(out,{recursive:true});
// the server lives in this process, so the browser is driven without blocking it
const ab=async(...a)=>{for(let i=0;;i++){try{return(await sh('agent-browser',a,{maxBuffer:1<<26,timeout:240000})).stdout.trim()}catch(e){if(i>=4)throw e;console.log('retry',a[0],String(e.stderr||e.message).slice(0,120));await nap(6000)}}};
const runs=[];await ab('open','about:blank');
try{for(const view of(opt.views||'desktop,phone').split(',')){
 for(const detail of(opt.details||'default').split(',')){
  const qs=new URLSearchParams({settle:opt.settle||'6000',...(detail!=='default'?Object.fromEntries(new URLSearchParams(detail.includes('=')?detail:'detail='+detail)):{}),...(opt.streaming?{streaming:opt.streaming}:{}),groups:opt.groups||'0'});if(!opt.groups)qs.delete('groups');if(opt.gldiag)qs.set('gldiag','1');
  const name=view+'-'+detail.replace(/[^a-z0-9]+/gi,'_');
  if(view==='phone')await ab('set','viewport','390','844','3');else await ab('set','viewport','1280','800','2');
  await ab('open',`http://127.0.0.1:${port}/go?${encodeURIComponent(`/bench.html?${qs}`)}`);
  if(opt.walk){// two street-level pictures a second apart while the camera walks: tools/bench.mjs --walk (&speed=6)
   const wq=new URLSearchParams(qs);wq.set('walk','1');if(opt.speed)wq.set('speed',opt.speed);await ab('open',`http://127.0.0.1:${port}/go?${encodeURIComponent(`/bench.html?${wq}`)}`);
   let ok=false;const t=Date.now();while(Date.now()-t<(+opt.timeout||200)*1000){await nap(2000);let s='';try{s=await ab('eval','window.__bench&&window.__bench.walking?"1":""')}catch(e){s=''}if(s&&s!=='""'){ok=true;break}}
   if(ok){await nap(2500);const w=[];for(const k of['a','b']){const at=await ab('eval','JSON.stringify(window.__bench.walkAt)').catch(()=>'');await ab('screenshot',`${out}/${name}-street-${k}.png`);w.push(at);await nap(1000)}runs.push({name:name+'-walk',walk:w});console.log(name,'walk',w.join(' '))}else console.log(name,'walk: never started');
   continue}
  let res=null;const t=Date.now();while(Date.now()-t<(+opt.timeout||200)*1000){await nap(2000);let s='';try{s=await ab('eval','window.__bench&&window.__bench.done?JSON.stringify(window.__bench):""')}catch(e){s=''}if(s&&s!=='""'){res=JSON.parse(JSON.parse(s)||s);break}}
  if(!res){let e='';try{e=await ab('eval','JSON.stringify(window.__bench||{})')}catch{}res={failed:true,partial:e}}
  try{await ab('screenshot',`${out}/${name}.png`)}catch(e){}
  try{res.console=(await ab('console')).slice(-1500)}catch{}
  res.name=name;runs.push(res);await writeFile(`${out}/bench.json`,JSON.stringify(runs,null,1));console.log(name,JSON.stringify({first:res.first&&{bytes:res.first.bytes,js:res.first.js,files:res.first.files,top:res.first.top},total:res.total&&res.total.bytes,tFirst:res.tFirst,poses:res.poses&&res.poses.map(p=>[p.name,p.calls,p.tris,p.shCalls,p.shTris,p.gapMed,p.scene,p.sceneTris,p.post,p.shMean,p.shMeanTris]),ride:res.ride,err:res.errors,diag:res.diag}));
 }}}finally{try{await ab('close')}catch{}srv.close()}
