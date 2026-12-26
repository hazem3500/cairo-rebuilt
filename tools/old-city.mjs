// Writes site/oldcity.json: the old-city fixes of builder/corrections/old-city.json, read from OpenStreetMap as it was on the
// pinned date of builder/pipeline/area.json (Overpass; map data ODbL, (c) OpenStreetMap contributors).
//   node tools/old-city.mjs            fetch and write site/oldcity.json
//   node tools/old-city.mjs --check    fetch and say whether the file would change
// Coordinates: metres, x east, y north, origin 30.049 N 31.241 E (the game's own data); the street rows are in decimetres.
import fs from 'node:fs';
const root=new URL('../',import.meta.url),rd=f=>JSON.parse(fs.readFileSync(new URL(f,root),'utf8'));
const cor=rd('builder/corrections/old-city.json'),area=rd('builder/pipeline/area.json'),BL=rd('site/buildings.json');
const UA='cairo-rebuilt-old-city/1.0 (+https://github.com/hazem3500/cairo-rebuilt)';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function overpass(ql){for(let n=1;;n++){const r=await fetch(area.overpass,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded','user-agent':UA},body:new URLSearchParams({data:`[out:json][timeout:120][date:"${area.osmDate}"];${ql}`})});if(r.ok)return(await r.json()).elements;if(n>=5||![429,502,503,504].includes(r.status))throw Error('Overpass '+r.status);await sleep(n*20000)}}
const xy=(la,lo)=>[(lo-31.241)*96410,(la-30.049)*110850],ctr=e=>e.center??{lat:e.lat,lon:e.lon};
const bb=a=>`(${a.south},${a.west},${a.north},${a.east})`;
const A=cor.area,M=cor.muizz,K=cor.places.kosharyAround;
const ways=await overpass(`(${cor.muizz.ways.concat(cor.wrongNames.map(w=>w.way)).map(i=>`way(${i});`).join('')});out geom tags;`);await sleep(2000);
const tunnels=await overpass(`way["highway"]["tunnel"="yes"]${bb(A)};out geom tags;`);await sleep(2000);
const gate=await overpass(`way(${M.gate.slice(1)});out geom tags;`);await sleep(2000);
const pois=await overpass(`(nwr["shop"~"^(bakery|pastry|confectionery)$"]${bb(A)};nwr["amenity"~"^(restaurant|fast_food|cafe)$"]${bb(A)};nwr["amenity"="place_of_worship"]["religion"="muslim"]${bb(A)};nwr["cuisine"~"kosh|kush"]${bb(K)};nwr["name"~"كشري|كشرى|كوشري|[Kk]osh[ae]r[iy]|[Kk]ushar[iy]"]${bb(K)};);out center tags;`);
const dm=v=>Math.round(v*10),r1=v=>Math.round(v*10)/10;
// ---- Al-Muizz Street south of Al-Azhar: the ways end to end
const byId=Object.fromEntries(ways.map(w=>[w.id,w]));let line=[];
for(const id of M.ways){const g=byId[id].geometry.map(p=>xy(p.lat,p.lon));if(line.length&&Math.hypot(line.at(-1)[0]-g[0][0],line.at(-1)[1]-g[0][1])>1)throw Error('the ways of Al-Muizz do not join at '+id);line=line.concat(line.length?g.slice(1):g)}
const streets=[[0,M.width*10,0,0,line.flatMap(p=>[dm(p[0]),dm(p[1])])]];
// ---- footprints of the game's old buildings that stand on the mapped street
const inR=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const kill=[];BL.forEach((b,i)=>{if(b[5]===9)return;const r=b[4][0];let n=0,at=null;for(let s=0;s<line.length-1;s++){const a=line[s],c=line[s+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let t=0;t<L;t++){const x=a[0]+(c[0]-a[0])*t/L,y=a[1]+(c[1]-a[1])*t/L;if(inR(r,x*10,y*10)){n++;at??=[x,y]}}}
 if(n>=cor.kill.minMetres)kill.push({at:[r1(at[0]),r1(at[1])],h:b[0],metres:n})});
// ---- names: tunnels are not the street above them, and a lane with a wrong name stays unnamed
const box=(w,m)=>{const g=w.geometry.map(p=>xy(p.lat,p.lon)),x=g.map(p=>p[0]),y=g.map(p=>p[1]);return[Math.min(...x)-m,Math.min(...y)-m,Math.max(...x)+m,Math.max(...y)+m].map(r1)};
const dropNames=[];for(const t of tunnels){const en=t.tags['name:en']||t.tags.name;if(en)dropNames.push({en,box:box(t,25),osm:'w'+t.id})}
for(const w of cor.wrongNames){const t=byId[w.way],en=t.tags['name:en']||t.tags.name;dropNames.push({en,box:box(t,8),osm:'w'+w.way})}
// ---- places
const KIND=t=>t.shop==='bakery'?'bakery':t.shop?t.shop:/kosh|kush/i.test(t.cuisine||'')||/كشري|كشرى|كوشري|kosh[ae]r[iy]|kushar[iy]/i.test((t.name||'')+(t['name:en']||''))?'koshary':t.amenity==='place_of_worship'?'mosque':t.amenity;
const places=pois.map(e=>{const t=e.tags,c=ctr(e),[x,y]=xy(c.lat,c.lon),o={osm:e.type[0]+e.id,kind:KIND(t),name:t['name:en']||(/[a-z]/i.test(t.name||'')?t.name:'')||'',nameAr:t['name:ar']||(/[^\x00-\x7f]/.test(t.name||'')?t.name:'')||'',x:r1(x),y:r1(y)};if(t.cuisine)o.cuisine=t.cuisine;return o}).filter(p=>cor.places.kinds.includes(p.kind)).sort((a,b)=>a.osm<b.osm?-1:1);
// ---- Bab Zuweila: the gate way's middle, and the way the street is ridden from the north
const gt=gate[0],gx=gt.geometry.map(p=>xy(p.lat,p.lon)),gc=[gx.reduce((s,p)=>s+p[0],0)/gx.length,gx.reduce((s,p)=>s+p[1],0)/gx.length];
let rest=M.rideFrom,ride=line.at(-1);for(let i=line.length-1;i>0;i--){const L=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(rest<=L){const f=rest/L;ride=[line[i][0]+(line[i-1][0]-line[i][0])*f,line[i][1]+(line[i-1][1]-line[i][1])*f];break}rest-=L;ride=line[i-1]}
const landmarks=[{id:'bab-zuweila',osm:'w'+gt.id,name:gt.tags['name:en'],nameAr:gt.tags['name:ar']||gt.tags.name,x:r1(gc[0]),z:r1(-gc[1]),facing:+Math.atan2(gc[0]-ride[0],-gc[1]+ride[1]).toFixed(3)}];
const out={about:cor.about,osmDate:area.osmDate,streets,width:M.width,kill,dropNames,places,landmarks};
const text=JSON.stringify(out).replace(/\},\{/g,'},\n{').replace(/"(streets|kill|dropNames|places|landmarks)":/g,'\n"$1":')+'\n';
const file=new URL('site/oldcity.json',root);
if(process.argv.includes('--check')){const same=fs.existsSync(file)&&fs.readFileSync(file,'utf8')===text;console.log(same?'site/oldcity.json is up to date':'site/oldcity.json would change');process.exit(same?0:1)}
fs.writeFileSync(file,text);console.log('site/oldcity.json:',streets.length,'street,',kill.length,'footprints,',dropNames.length,'names dropped,',places.length,'places,',landmarks.length,'landmark');
for(const k of kill)console.log(' footprint at',k.at.join(','),'h',k.h,k.metres,'m of the street inside');for(const p of places)if(p.kind==='bakery'||p.kind==='koshary')console.log(' ',p.kind,p.osm,p.name||'(no name)',p.x,p.y);
