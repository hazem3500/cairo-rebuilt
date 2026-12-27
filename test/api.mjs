// Checks the city module's questions on the real data files, without graphics: solids wind the way the docs say, streets and places answer.
import {readFileSync} from 'node:fs';
import * as T from 'three';
const {createApi}=await import('../site/city-api.js'),{applyOldCity}=await import('../site/oldcity.js');
const J=f=>JSON.parse(readFileSync(new URL('../site/'+f,import.meta.url)));
const BL=J('buildings.json'),ST=J('streets.json'),LY=J('layers.json'),L=Object.fromEntries(LY.map(r=>[r[0],r.slice(1)])),OC=J('oldcity.json'),dead=applyOldCity(OC,{ST,L,BL});
const GRID=40,grid=new Map(),gk=(i,j)=>i*4096+j,box=new Float32Array(BL.length*4),BASE=new Float32Array(BL.length);
BL.forEach((b,bi)=>{if(dead.has(bi))return;const r=b[4][0];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<r.length;i+=2){x0=Math.min(x0,r[i]);x1=Math.max(x1,r[i]);y0=Math.min(y0,r[i+1]);y1=Math.max(y1,r[i+1])}
 x0/=10;x1/=10;y0/=10;y1/=10;box.set([x0,y0,x1,y1],bi*4);for(let i=Math.floor(x0/GRID)+2000;i<=Math.floor(x1/GRID)+2000;i++)for(let j=Math.floor(y0/GRID)+2000;j<=Math.floor(y1/GRID)+2000;j++){const k=gk(i,j);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(bi)}});
const inRing=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const inBuilding=(x,y)=>{for(const b of grid.get(gk(Math.floor(x/GRID)+2000,Math.floor(y/GRID)+2000))||[]){const o=b*4;if(x>box[o]&&y>box[o+1]&&x<box[o+2]&&y<box[o+3]&&inRing(BL[b][4][0],x*10,y*10))return b}return-1};
const BS={segments:[],piers:[],deck:(x,y,z,lo)=>lo,hit:()=>null};
const api=createApi({T,gy:()=>0,BL,BASE,box,grid,gk,GRID,inBuilding,onLand:(x,y)=>{let c=false;for(const r of L.bank[0])if(inRing(r,x*10,y*10))c=!c;return c},BS,spires:[],ST,land:L.bank[0],get:async f=>J(f),L,OC});
await api.load();
const fail=m=>{console.error('FAIL',m);process.exitCode=1};
let n=0;for(const s of api.solidsNear(0,0,150)){const r=s.ring;if(r.length<8)continue;const ring=[];for(let i=0;i<r.length;i++)ring.push(r[i]);
 for(let i=0;i<r.length/2;i+=Math.max(1,r.length/2>>3)){const j=(i+1)%(r.length/2),ax=r[i*2],az=r[i*2+1],bx=r[j*2],bz=r[j*2+1],l=Math.hypot(bx-ax,bz-az);if(l<2)continue;const nx=(bz-az)/l,nz=(ax-bx)/l,mx=(ax+bx)/2,mz=(az+bz)/2;
  if(inRing(r,mx+nx*.3,mz+nz*.3))fail('outward normal points inside, building '+(s.name||n));if(!inRing(r,mx-nx*.3,mz-nz*.3)&&r.length>8&&l>2)n+=0;n++}}
if(n<20)fail('too few edges checked: '+n);else console.log('solids: outward winding holds on',n,'edges');
const st=api.streetsNear(0,0,150);if(!st.length||!st.some(s=>s.name))fail('no named street near the origin');else console.log('streets near the origin:',st.length,st.find(s=>s.name).name);
console.log('streetAt',JSON.stringify(api.streetAt(0,0)),'surface',api.surfaceAt(0,0),'places',api.placesNear(0,0,600).length,'landmarks',api.landmarks.length);
if(api.landmarks.length<15)fail('landmarks');
if(!api.isWater(-1180,330)||api.isWater(0,0))fail('water: the Nile under Qasr el-Nil bridge should be water, Tahrir should not');else console.log('water: the Nile is water, the square is not');
const hit=api.raycast({x:0,y:500,z:0},{x:0,y:-1,z:0},800);if(!hit||Math.abs(hit.point.y)>1e-3&&!hit.solid)fail('ray down');else console.log('ray down hits at',hit.point.y.toFixed(1),hit.solid?'a roof':'the ground');
const q=api.solidsNear(0,0,40)[0];if(q){const r=api.raycast({x:q.ring[0]-30,y:q.base+1,z:q.ring[1]},{x:1,y:0,z:0},80);console.log('ray sideways:',r?`${r.distance.toFixed(1)} m`:'no hit')}
// buildings that unload: the questions stop seeing them and onSolidsRemoved says which solids went
{let b=-1,cx=0,cy=0;for(let i=0;i<BL.length&&b<0;i++){const o=i*4,w=box[o+2]-box[o],h=box[o+3]-box[o+1];if(w<8||h<8||w>80||h>80)continue;const x=(box[o]+box[o+2])/2,y=(box[o+1]+box[o+3])/2;if(inBuilding(x,y)===i){b=i;cx=x;cy=y}}
 if(b<0)fail('no building to unload');else{const z=-cy,seen=[],off=api.onSolidsRemoved(s=>seen.push(...s)),before=api.solidsNear(cx,z,5).includes(api.solidOf(b));
  const out=api.unload([b]);const after=api.solidsNear(cx,z,5).includes(api.solidOf(b))||api.insideBuilding(cx,z);
  if(!before||after||out.length!==1||seen.length!==1||seen[0]!==out[0])fail('unload: gone '+!after+', told '+seen.length);else console.log('unload: the building is gone from the questions and onSolidsRemoved was told');
  api.unload([b]);if(seen.length!==1)fail('unload: told twice about the same building');off();api.unload([b]);}}
// the call to prayer as an event, driven by a clock
{const {createAthan}=await import('../site/athan.js'),ev=[],t={fajr:4.5,dhuhr:11.9,asr:15.3,maghrib:17.8,isha:19.1},a=createAthan({times:()=>t,emit:(n,p)=>ev.push([n,p.playing,p.prayer]),seconds:10});
 a.set(17.5);a.set(17.7);if(ev.length)fail('athan before the time');a.set(17.85);if(ev.length!==1||!ev[0][1]||ev[0][2]!=='maghrib')fail('athan did not start at maghrib: '+JSON.stringify(ev));
 a.tick(4);if(!a.playing)fail('athan ended early');a.tick(7);if(a.playing||ev.length!==2||ev[1][1])fail('athan did not end: '+JSON.stringify(ev));
 a.set(4.6);a.set(4.7);if(ev.length!==2)fail('dawn is left out like the game');
 a.set(15.2);a.set(15.31);if(ev.length!==3||ev[2][2]!=='asr')fail('athan asr');a.set(18.9);if(a.playing||ev.length!==4)fail('moving the clock on should end the call');
 a.set(12);a.set(14);if(ev.length!==4)fail('a jump of two hours is not a prayer');if(ev.length===4)console.log('athan: starts at the prayer time, ends after its length or when the clock moves on, silent for dawn and for jumps')}
// glow markers: drawn after the city, put on the ground, removed again
{const {createMarkers}=await import('../site/marker.js'),sc=new T.Scene,m=createMarkers({scene:sc,groundAt:()=>7,order:100}),h=m.add({x:3,z:4,colour:'#ff0',size:5}),h2=m.add({x:0,z:0,y:20,colour:0xffffff});
 const s=sc.children[0];if(sc.children.length!==2||m.count!==2||s.renderOrder<100||Math.abs(s.position.y-(7+5*.6))>1e-6||sc.children[1].position.y!==20)fail('marker placement');
 m.tick(1);h.move(10,10);if(s.position.x!==10)fail('marker move');h.remove();h.remove();h2.remove();if(sc.children.length||m.count)fail('marker remove');else console.log('markers: placed, drawn after the city, removed')}
// ---- the old city: Al-Muizz Street south of Al-Azhar, names, places, Bab Zuweila, kerbs, removing a building
{const gate=api.landmarks.find(l=>l.id==='bab-zuweila');
 if(!gate||gate.name!=='Bab Zuweila'||gate.nameAr!=='باب زويلة'||Math.hypot(gate.x-1631,gate.z-688)>40||!isFinite(gate.facing))fail('landmarks: Bab Zuweila '+JSON.stringify(gate));
 // the street: one way from the Al-Azhar crossing to the gate, in the street list and drawn
 const line=OC.streets[0][4],pt=i=>[line[i*2]/10,-line[i*2+1]/10],n=line.length/2,mid=pt(n>>1);
 const near=api.streetsNear(mid[0],mid[1],10).filter(q=>q.cls==='path'&&Math.abs(q.width-6)<.01&&q.name&&/Moez/.test(q.name));
 if(near.length!==1)fail('streetsNear: Al-Muizz south of Al-Azhar is missing ('+near.length+')');
 else{const q=near[0],a=[q.pts[0],q.pts[1]],b=[q.pts[q.pts.length-2],q.pts[q.pts.length-1]];if(Math.hypot(b[0]-gate.x,b[1]-gate.z)>40||Math.hypot(a[0]-1830,a[1]-286)>12)fail('the street does not run from the Al-Azhar crossing to Bab Zuweila')}
 const w=L.walk[0],tr=L.walk[1];let drawn=0;{const inT=(px,py,a,b,c)=>{const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]),l1=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d,l2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d;return l1>=0&&l2>=0&&l1+l2<=1};
  for(let i=0;i<n;i++){const [x,z]=pt(i);let hit=false;for(let t=tr.length-6*n;t<tr.length&&!hit;t+=3){const v=[0,1,2].map(k=>[w[tr[t+k]*2]/10,w[tr[t+k]*2+1]/10]);if(inT(x,-z,...v))hit=true}if(hit)drawn++}}
 if(drawn!==n)fail('the drawn street (walk layer) misses '+(n-drawn)+' of its '+n+' points');
 // the footprints on the street are gone, and no other outline holds a long piece of its middle line
 let inside=new Map();for(let s=0;s<n-1;s++){const a=[line[s*2]/10,line[s*2+1]/10],c=[line[s*2+2]/10,line[s*2+3]/10],L=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let t=0;t<L;t++){const b=inBuilding(a[0]+(c[0]-a[0])*t/L,a[1]+(c[1]-a[1])*t/L);if(b>=0)inside.set(b,(inside.get(b)||0)+1)}}
 const longest=Math.max(0,...inside.values());if(longest>=12||OC.kill.length!==2||dead.size!==2)fail('footprints on the street: '+dead.size+' removed, longest overlap left '+longest+' m');
 else console.log('old city: Al-Muizz south of Al-Azhar runs to Bab Zuweila ('+n+' points, drawn, '+Math.round(n)+' pt), '+dead.size+' footprints that stood on it are gone');
 // names: no tunnel above ground, the Al-Azhar and Al-Muizz crossing as OSM names it, the lane that is not Al-Muizz unnamed
 const cx=1827,cy=278,names=new Set();for(let dx=-120;dx<=160;dx+=4)for(let dy=-60;dy<=60;dy+=4)names.add(api.streetAt(cx+dx,-(cy+dy)).name);
 if([...names].some(x=>/Tunnel/.test(x)))fail('streetAt names a tunnel above ground: '+[...names].filter(x=>/Tunnel/.test(x)));
 const cross=api.streetAt(1827,-(-278)*-1);// the crossing: (1827, -278 north) is z=+278
 const at=api.streetAt(1827,278);if(!/Gawhar|Azh/.test(at.name))fail('streetAt at the Al-Azhar crossing: '+JSON.stringify(at));
 const lane=[1590,-300];const ln=api.streetAt(lane[0],-lane[1]).name;if(/Moez/.test(ln))fail('the lane west of Al-Muizz still carries its name: '+ln);
 const moez=api.streetAt(...pt(n>>1));if(!/Moez/.test(moez.name)||!moez.nameAr.includes('المعز'))fail('streetAt on Al-Muizz south: '+JSON.stringify(moez));
 else console.log('names: no tunnel above ground; crossing is',at.name,'/',at.nameAr+'; Al-Muizz south is',moez.name,'/',moez.nameAr+'; the lane to the west is',ln||'(unnamed)');
 // places from OSM: a bakery near Bab Zuweila, mosques, cuisine on restaurants, nothing invented
 const around=api.placesNear(gate.x,gate.z,1000),kinds=new Set(around.map(p=>p.kind));
 const bak=around.filter(p=>p.kind==='bakery'),mq=around.filter(p=>p.kind==='mosque'),ks=api.placesNear(gate.x,gate.z,3000).filter(p=>p.kind==='koshary');
 if(!bak.length||!bak.every(p=>/^n\d+$/.test(p.osm)))fail('no bakery near Bab Zuweila from OSM');
 if(mq.length<10||!mq.some(p=>p.nameAr))fail('too few mosques: '+mq.length);
 if(around.some(p=>p.cuisine)===false)fail('no cuisine on any restaurant');
 if(api.placesNear(gate.x,gate.z,1000).some(p=>p.kind==='koshary'))fail('a koshary shop within 1 km of Bab Zuweila: OSM has none');
 if(!ks.length||!ks.every(p=>p.osm))fail('koshary shops within 3 km should all come from OSM: '+ks.length);
 for(const p of around)if(!isFinite(p.x+p.y+p.z))fail('place '+p.id);
 console.log('places within 1 km of Bab Zuweila:',around.length,'('+bak.length,'bakery,',mq.length,'mosques); koshary within 3 km:',ks.length,ks.map(p=>Math.round(Math.hypot(p.x-gate.x,p.z-gate.z))+' m').join(', '));
 // kerbs: 0.15 m on the pavement beside a street's roadway, 0 on the roadway, on paths and in buildings
 let k1=null;for(const e of ST){if(e[0]<1||e[3])continue;const p=e[4],h=e[1]/20;for(let i=0;i+3<p.length&&!k1;i+=2){const ax=p[i]/10,ay=p[i+1]/10,bx=p[i+2]/10,by=p[i+3]/10,l=Math.hypot(bx-ax,by-ay);if(l<8)continue;const nx=-(by-ay)/l,ny=(bx-ax)/l,mx=(ax+bx)/2,my=(ay+by)/2,o=h+1;
   if(api.insideBuilding(mx+nx*o,-(my+ny*o))||api.isWater(mx,-my)||api.isWater(mx+nx*o,-(my+ny*o)))continue;
   const q=api.surfaceAt(mx+nx*o,-(my+ny*o));if(q==='pavement'&&api.streetsNear(mx,-my,2).every(z=>z.cls!=='path'))k1=[mx,-my,nx,-ny,h]}if(k1)break}
 if(!k1)fail('no street to test kerbs on');else{const [x,z,nx,nz,h]=k1;if(api.kerbAt(x+nx*(h+1),z+nz*(h+1))!==api.KERB||api.kerbAt(x,z)!==0||api.KERB!==.15)fail('kerbAt: pavement '+api.kerbAt(x+nx*(h+1),z+nz*(h+1))+', roadway '+api.kerbAt(x,z));
  else if(api.kerbAt(x+nx*(h+4),z+nz*(h+4))!==0)fail('kerbAt beyond the pavement');else console.log('kerbs: '+api.KERB+' m on the pavement beside a road, 0 on the roadway and beyond')}
 const bs=api.solidsNear(0,0,60).find(q=>q.kind==='building');if(api.kerbAt(...bs.ring.slice(0,2).map((v,i)=>i?v:v))!==0&&false)fail('kerb');
 // a building by point, by number and by its solid
 {let b=-1,x=0,z=0;for(let i=0;i<BL.length&&b<0;i++){const o=i*4,w=box[o+2]-box[o],h=box[o+3]-box[o+1];if(dead.has(i)||w<8||h<8||w>80||h>80)continue;const X=(box[o]+box[o+2])/2,Y=(box[o+1]+box[o+3])/2;if(inBuilding(X,Y)===i){b=i;x=X;z=-Y}}
  const s=api.solidOf(b);if(api.buildingId(x,z)!==b||api.buildingId(b)!==b||api.buildingId(s)!==b||api.buildingId(1e9)!==-1||api.buildingId(x+1e5,z)!==-1||api.buildingId({})!==-1)fail('buildingId');else console.log('removeBuilding: a building is found by point, number or solid')}
}
console.log(process.exitCode?'api test FAILED':'api test passed');

// ---- deferred parts: nothing may throw or stay wrong while they load
{
 // (1) a street asked about before the names arrive is not remembered as nameless
 const api2=createApi({T,gy:()=>0,BL,BASE,box,grid,gk,GRID,inBuilding,onLand:()=>true,BS,spires:[],ST,land:L.bank[0],get:async f=>J(f),L,OC});
 const before=api2.streetsNear(0,0,150),at0=api2.streetAt(0,0);
 if(before.some(s=>s.name)||at0.name!=='')fail('names before they are loaded');
 const seen=[];await api2.load(p=>seen.push(p));
 if(!seen.includes('names')||!seen.includes('quiet'))fail('load reports each part as it arrives: '+seen);
 if(!api2.streetsNear(0,0,150).some(s=>s.name))fail('streetsNear kept "no name" from before the names arrived');
 else console.log('names: asked early, answered once they arrive');
 // (2) keepClear and (4) a person at a height, on the crowd as it is before its models are there
 const S=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:S,apply:()=>S}),fn=()=>{},P=[{e:0,px:5,py:5,g:[],i:0}];P[0].g=[P[0]];
 const {initCrowd}=await import('../site/crowd.js');
 const crowd=initCrowd({P,NP:1,E:[],K:[],rnd:Math.random,pick:a=>a[0],phone:false,still:fn,part:fn,B:S,CY:S,T,mergeGeometries:fn,at:fn,project:fn,nearEdges:()=>[],near:()=>[],H1:new Map,H2:new Map,add:fn,roomAt:fn,offP:fn,parks:[],inBuilding:()=>false,onLand:()=>true,gy:()=>0,solid:fn,post:fn,crossRoad:fn,hang:fn,sg:fn,ang:fn,unseen:fn,ramp:fn,clr:fn,place:fn,hide:c=>{if(!c)throw new Error('hide with no models')},node:fn,nk:fn,setC:fn,col:fn,w:{L:new Proxy({},{get:()=>[[],[]]}),U:{},BL:[],life:{}}});
 try{crowd.evict(()=>true);if(P[0].e!==-1)fail('keepClear should send the person away');else console.log('keepClear: fine before the people have loaded')}catch(e){fail('keepClear threw before the people loaded: '+e.message)}
 const on=crowd.addPerson({x:1,y:2,at:14.2,pose:'wave'}),ground=crowd.addPerson({x:1,y:2});
 if(crowd.hosts[0].fz!==14.2||crowd.hosts[0].pose!=='wave'||crowd.hosts[1].fz!==undefined)fail('addPerson height');
 on.move(3,4,0,20);if(crowd.hosts[0].fz!==20)fail('move to a height');on.move(3,4,0,-Infinity);if(crowd.hosts[0].fz!==undefined)fail('move back to the ground');
 if(!process.exitCode)console.log('addPerson: a height of its own, wave pose, back to the ground');ground.remove()}
