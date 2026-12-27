// The city's questions: where is the ground, what is solid, which street, which place. Everything here only reads what city.js has built.
// Metres; x east, y up, z south. The data files count in decimetres with y north, so this is where the two meet.
import {PL,G,AR} from './places.js';
const SKIP=new Set(['Whole city','Overview']);
// coarse districts: centre (lat, lon), radius in metres, names. Only for the sign "where am I"; the map has no district borders
const DIST=[['Downtown','وسط البلد',30.0455,31.2355,900],['Garden City','جاردن سيتي',30.0360,31.2310,750],['Zamalek','الزمالك',30.0605,31.2210,1300],['Islamic Cairo','القاهرة الإسلامية',30.0435,31.2590,2300],['Giza plateau','هضبة الجيزة',29.9750,31.1300,3500],['Dokki','الدقي',30.0380,31.2000,1800],['Bulaq','بولاق',30.0560,31.2300,900],['Roda','الروضة',30.0240,31.2250,1300],['Giza','الجيزة',30.0100,31.2100,2200]].map(([n,a,la,lo,r])=>{const [x,z]=G(la,lo);return{n,a,x,z,r}});
const CLS=['path','street','avenue','highway'];
// a closed ring turned so that it runs clockwise seen from above with north up (the shoelace sum of x*z is positive): the outward normal of the edge a to b is (b.z-a.z, a.x-b.x)
const clockwise=r=>{let s=0;for(let i=0,n=r.length/2;i<n;i++){const j=(i+1)%n;s+=r[i*2]*r[j*2+1]-r[j*2]*r[i*2+1]}if(s<0){for(let i=0,j=r.length/2-1;i<j;i++,j--){for(let k=0;k<2;k++){const t=r[i*2+k];r[i*2+k]=r[j*2+k];r[j*2+k]=t}}}return r};
const inRing=(r,x,z)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>z)!==(r[j+1]>z)&&x<(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
export function createApi(c){
// listeners for solids that go away again (see unload)
const gone=[];
const {T,gy,BL,BASE,box,grid,gk,GRID,inBuilding,onLand,BS,spires,ST,land,get,OC}=c;
const near=(x,z,r)=>{const out=[],seen=new Set(),y=-z;for(let i=Math.floor((x-r)/GRID)+2000;i<=Math.floor((x+r)/GRID)+2000;i++)for(let j=Math.floor((y-r)/GRID)+2000;j<=Math.floor((y+r)/GRID)+2000;j++){const a=grid.get(gk(i,j));if(!a)continue;for(const b of a){if(seen.has(b))continue;seen.add(b);const o=b*4;if(box[o+2]<x-r||box[o]>x+r||box[o+3]<y-r||box[o+1]>y+r)continue;out.push(b)}}return out};
// ---- solids
const SO=new Map(),RS=new WeakMap(),solidOf=b=>{let s=SO.get(b);if(s)return s;const [h,,nm,,rings,style]=BL[b],r=rings[0],ring=new Float32Array(r.length);for(let i=0;i<r.length;i+=2){ring[i]=r[i]/10;ring[i+1]=-r[i+1]/10}clockwise(ring);const base=BASE[b]||0;
 s={ring,base,top:base+h/10,kind:style===9?'landmark':'building'};if(nm)s.name=nm;if(style===9){s.noAnchor=true;s.noPerch=true}SO.set(b,s);RS.set(s,b);return s};
// the number of a building: from a point (x, z), from its number, or from a solid that solidsNear gave; -1 when there is none
const buildingId=(a,b)=>{if(b!==undefined)return inBuilding(a,-b);if(typeof a==='number')return a>=0&&a<BL.length?a:-1;const i=a&&RS.get(a);return i===undefined?-1:i};
// the decks and piers of the bridges, made into the same shape (rebuilt when more bridges have arrived)
let BC=null,bn=-1;const bridges=()=>{const D=BS.segments,P=BS.piers,n=D.length*1e4+P.length;if(n===bn)return BC;bn=n;const out=[];
 for(const s of D){const l=s[4],ux=s[2],uy=s[3],nx=-uy,ny=ux,L0=s[9],L1=s[9]+s[10]*l,R0=s[11],R1=s[11]+s[12]*l,ax=s[0],ay=s[1],bx=ax+ux*l,by=ay+uy*l;const q=[ax+nx*L0,ay+ny*L0,bx+nx*L1,by+ny*L1,bx-nx*R1,by-ny*R1,ax-nx*R0,ay-ny*R0],ring=new Float32Array(8);for(let i=0;i<4;i++){ring[i*2]=q[i*2];ring[i*2+1]=-q[i*2+1]}clockwise(ring);
  out.push({solid:{ring,base:Math.min(s[7],s[7]+s[8]*l),top:Math.max(s[5],s[5]+s[6]*l),kind:'deck'},x0:Math.min(ax,bx)-Math.max(L0,L1,R0,R1),x1:Math.max(ax,bx)+Math.max(L0,L1,R0,R1),z0:-Math.max(ay,by)-Math.max(L0,L1,R0,R1),z1:-Math.min(ay,by)+Math.max(L0,L1,R0,R1)})}
 for(const p of P){const [x,y,ux,uy,hl,hw,z0,z1]=p,vx=uy,vy=-ux,g=gy(x,y),ring=new Float32Array(8),k=[[1,1],[1,-1],[-1,-1],[-1,1]];k.forEach(([a,b],i)=>{ring[i*2]=x+ux*hl*a+vx*hw*b;ring[i*2+1]=-(y+uy*hl*a+vy*hw*b)});clockwise(ring);const lo=z0>-900?z0:g-2,hi=z1<900?z1:Math.max(lo+1,BS.deck(x,y,g+60,g));
  const m=Math.hypot(hl,hw);out.push({solid:{ring,base:lo,top:hi,kind:'pier'},x0:x-m,x1:x+m,z0:-y-m,z1:-y+m})}
 return BC=out};
// buildings that are taken away again: out of the grid and the boxes, so every question stops seeing them, and the listeners are given their solids. The numbers in the building list stay as they are
const unload=list=>{const out=[];for(const b of list){if(box[b*4]>box[b*4+2])continue;const s=solidOf(b),x0=box[b*4],y0=box[b*4+1],x1=box[b*4+2],y1=box[b*4+3];for(let i=Math.floor(x0/GRID)+2000;i<=Math.floor(x1/GRID)+2000;i++)for(let j=Math.floor(y0/GRID)+2000;j<=Math.floor(y1/GRID)+2000;j++){const k=gk(i,j),a=grid.get(k);if(!a)continue;const n=a.indexOf(b);if(n>=0)a.splice(n,1);if(!a.length)grid.delete(k)}box[b*4]=box[b*4+1]=1e9;box[b*4+2]=box[b*4+3]=-1e9;SO.delete(b);out.push(s)}if(out.length)for(const f of[...gone])try{f(out)}catch(e){console.error(e)}return out};
const onSolidsRemoved=f=>{gone.push(f);return()=>{const i=gone.indexOf(f);if(i>=0)gone.splice(i,1)}};
const solidsNear=(x,z,r)=>{const out=near(x,z,r).map(solidOf);for(const q of bridges())if(q.x1>=x-r&&q.x0<=x+r&&q.z1>=z-r&&q.z0<=z+r)out.push(q.solid);return out};
// ---- poles: minarets, spires and the tower. A minaret is three stacked rounds in the list the kite flies around; they are joined here
let PO=null;const poles=()=>{if(PO&&PO.n===spires.length)return PO.a;const a=[];for(let i=0;i<spires.length;i++){const s=spires[i],t=spires[i+1],u=spires[i+2];if(s[4]===0&&t&&u&&t[0]===s[0]&&t[1]===s[1]&&u[0]===s[0]&&u[1]===s[1]&&t[4]===0&&u[4]===0){const g=gy(s[0],s[1]);a.push({x:s[0],z:-s[1],r:s[2],y0:g,y1:u[3],rings:[{y:s[3],r:s[2]},{y:t[3],r:t[2]},{y:u[3],r:u[2]}]});i+=2}}
 for(let b=0;b<BL.length;b++)if(BL[b][2]==='Cairo Tower'){const x=(box[b*4]+box[b*4+2])/2,y=(box[b*4+1]+box[b*4+3])/2,g=BASE[b]||gy(x,y);a.push({x,z:-y,r:9.5,y0:g,y1:g+BL[b][0]/10,rings:[[0,9.5],[20,8.2],[60,7],[110,6.4],[140,6.8],[150,8.5],[158,9],[160,6],[166,5],[167,1],[187,.4]].map(([h,r])=>({y:g+h,r}))});break}
 PO={n:spires.length,a};return a};
const polesNear=(x,z,r)=>poles().filter(p=>Math.hypot(p.x-x,p.z-z)<=r+p.r);
// ---- ground and roofs
const groundAt=(x,z)=>gy(x,-z);
const insideBuilding=(x,z)=>inBuilding(x,-z)>=0;
const topAt=(x,z)=>{const b=inBuilding(x,-z),g=gy(x,-z);if(b>=0)return Math.max(g,(BASE[b]||0)+BL[b][0]/10);return Math.max(g,BS.deck(x,-z,g+1.5,g))};
// the sea of land polygons: outside their reach nothing is mapped, so nothing there counts as water
let ext=null;const waterAt=(x,z)=>{if(!ext){ext=[1e9,1e9,-1e9,-1e9];for(const r of land)for(let i=0;i<r.length;i+=2){ext[0]=Math.min(ext[0],r[i]/10);ext[1]=Math.min(ext[1],r[i+1]/10);ext[2]=Math.max(ext[2],r[i]/10);ext[3]=Math.max(ext[3],r[i+1]/10)}}const y=-z;return x>ext[0]&&x<ext[2]&&y>ext[1]&&y<ext[3]&&!onLand(x,y)};
// ---- ray: walls and roofs of what stands near the line, then the ground
const raycast=(o,d,max=1e3)=>{const L=Math.hypot(d.x,d.y,d.z)||1,dx=d.x/L,dy=d.y/L,dz=d.z/L;let bt=max,bn=null,bs=null;const seen=new Set(),list=[];
 for(let t=0;t<=max+20;t+=20){const px=o.x+dx*t,pz=o.z+dz*t;for(const s of solidsNear(px,pz,34))if(!seen.has(s)){seen.add(s);list.push(s)}}
 for(const s of list){const r=s.ring,n=r.length/2;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=r[i*2],az=r[i*2+1],ex=r[j*2]-ax,ez=r[j*2+1]-az,den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const t=((ax-o.x)*ez-(az-o.z)*ex)/den,u=((ax-o.x)*dz-(az-o.z)*dx)/den;if(t<0||t>=bt||u<0||u>1)continue;const y=o.y+dy*t;if(y<s.base||y>s.top)continue;const l=Math.hypot(ex,ez)||1;bt=t;bn=[ez/l,0,-ex/l];bs=s}
  if(dy<0){const t=(s.top-o.y)/dy;if(t>=0&&t<bt){const x=o.x+dx*t,z=o.z+dz*t;if(inRing(r,x,z)){bt=t;bn=[0,1,0];bs=s}}}}
 {let t0=0,t1=-1;for(let t=0;t<bt;t+=Math.min(8,2+t*.02)){const y=o.y+dy*t;if(y<gy(o.x+dx*t,-(o.z+dz*t))){t1=t;break}t0=t}
  if(t1>=0){for(let i=0;i<14;i++){const m=(t0+t1)/2;if(o.y+dy*m<gy(o.x+dx*m,-(o.z+dz*m)))t1=m;else t0=m}if(t1<bt){bt=t1;const x=o.x+dx*bt,z=o.z+dz*bt,e=1,nx=gy(x-e,-z)-gy(x+e,-z),nz=gy(x,-(z-e))-gy(x,-(z+e)),q=Math.hypot(nx,2*e,nz);bn=[nx/q,2*e/q,nz/q];bs=null}}}
 return bn?{point:new T.Vector3(o.x+dx*bt,o.y+dy*bt,o.z+dz*bt),normal:new T.Vector3(...bn),solid:bs,distance:bt}:null};
// ---- streets
let SI=null;const streetIndex=()=>{if(SI)return SI;const a=ST.map((e,i)=>{const p=e[4],n=e[3]?3:2;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<p.length;k+=n){x0=Math.min(x0,p[k]);x1=Math.max(x1,p[k]);y0=Math.min(y0,p[k+1]);y1=Math.max(y1,p[k+1])}return[x0/10,y0/10,x1/10,y1/10,i,n]});return SI=a};
const NM=new Map();let N=null,NC=new Map();const CS=120;
// names.json: street lines, each a name number, a width class, a start and steps (metres, y north); the same file the street sign reads
const DR=OC?.dropNames||[],dropped=(ni,p)=>{const en=N[ni][1];for(const q of DR){if(q.en!==en)continue;const [x0,y0,x1,y1]=q.box;if(p.every(v=>v[0]>=x0&&v[0]<=x1&&v[1]>=y0&&v[1]<=y1))return true}return false};
const loadNames=async()=>{const d=await get('names.json');NM.clear();N=d.n;for(const r of d.l){const p=[[r[2],r[3]]];for(let i=4;i<r.length;i+=2){const a=p[p.length-1];p.push([a[0]+r[i],a[1]+r[i+1]])}if(dropped(r[0],p))continue;for(let i=1;i<p.length;i++){const s=[r[0],r[1],p[i-1][0],p[i-1][1],p[i][0],p[i][1]],n=Math.ceil(Math.hypot(s[4]-s[2],s[5]-s[3])/CS*2)+1,seen=new Set();for(let k=0;k<=n;k++){const q=Math.floor((s[2]+(s[4]-s[2])*k/n)/CS)*65536+Math.floor((s[3]+(s[5]-s[3])*k/n)/CS);if(!seen.has(q)){seen.add(q);let l=NC.get(q);if(!l)NC.set(q,l=[]);l.push(s)}}}}};
const nameAt=(x,y,lim=16)=>{if(!N)return null;let b=1e9,bi=-1;const i=Math.floor(x/CS),j=Math.floor(y/CS);for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++)for(const s of NC.get((i+a)*65536+j+q)||[]){const dx=s[4]-s[2],dy=s[5]-s[3],t=Math.max(0,Math.min(1,((x-s[2])*dx+(y-s[3])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(s[2]+dx*t-x,s[3]+dy*t-y)-(2-s[1])*3;if(d<b){b=d;bi=s[0]}}return b<lim?N[bi]:null};
const streetsNear=(x,z,r)=>{const out=[],y=-z;for(const [x0,y0,x1,y1,i,n] of streetIndex()){if(x1<x-r||x0>x+r||y1<y-r||y0>y+r)continue;const e=ST[i],p=e[4],pts=new Float32Array(p.length/n*2);for(let k=0,q=0;k<p.length;k+=n,q+=2){pts[q]=p[k]/10;pts[q+1]=-p[k+1]/10}
  let m=NM.get(i);if(m===undefined){const h=p.length/n>>1;m=nameAt(p[h*n]/10,p[h*n+1]/10,10);if(N)NM.set(i,m)}const s={pts,width:e[1]/10,cls:CLS[e[0]]};if(m&&N){s.name=m[1];s.nameAr=m[0]}if(e[2])s.oneway=true;out.push(s)}return out};
const district=(x,z)=>{let b=null,bd=1;for(const d of DIST){const k=Math.hypot(d.x-x,d.z-z)/d.r;if(k<bd){bd=k;b=d}}return b?{district:b.n,districtAr:b.a}:{district:'',districtAr:''}};
const streetAt=(x,z)=>{const m=nameAt(x,-z);return{name:m?m[1]:'',nameAr:m?m[0]:'',...district(x,z)}};
// ---- what the ground is made of here: from the street under you, the old quarter's stones, and what stands around
const nearStreet=(x,y)=>{let best=null,bd=1e9;for(const [x0,y0,x1,y1,i] of streetIndex()){if(x1+8<x||x0-8>x||y1+8<y||y0-8>y)continue;const e=ST[i],p=e[4],n=e[3]?3:2;for(let k=0;k+n<p.length;k+=n){const ax=p[k]/10,ay=p[k+1]/10,dx=p[k+n]/10-ax,dy=p[k+n+1]/10-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(ax+dx*t-x,ay+dy*t-y);if(d<bd){bd=d;best=e}}}return[best,bd]};
const old=G(30.0455,31.2610),surfaceAt=(x,z)=>{if(waterAt(x,z))return'water';if(inBuilding(x,-z)>=0)return'floor';const g=gy(x,-z);if(BS.deck(x,-z,g+1.5,g)>g+.3)return'asphalt';const y=-z,[best,bd]=nearStreet(x,y);
 const stones=Math.hypot(x-old[0],z-old[1])<1100;if(best&&bd<best[1]/20)return best[0]===0?stones?'setts':'pavement':stones&&best[0]<2?'setts':'asphalt';if(best&&bd<best[1]/20+2.4)return'pavement';return stones?'setts':'dirt'};
// ---- kerbs: the step from the road up to the pavement. The street layers are flat, so the kerb is read from the street list the way surfaceAt reads the pavement:
// the 2.4 m beside the roadway of every street, avenue and highway (not paths, which have no roadway to step up from) is raised by KERB; the roadway, paths, floors and water are 0
const KERB=.15,kerbAt=(x,z)=>{if(waterAt(x,z)||inBuilding(x,-z)>=0)return 0;const g=gy(x,-z);if(BS.deck(x,-z,g+1.5,g)>g+.3)return 0;const [e,d]=nearStreet(x,-z);return e&&e[0]>=1&&d>=e[1]/20&&d<e[1]/20+2.4?KERB:0};
// ---- places: the named shops and cafes of the map, and the landmarks
// the game's own signs, then what OpenStreetMap adds around Al-Azhar and Bab Zuweila (oldcity.json): a sign that is the same place (within 12 m, and no other name) takes OSM's kind and cuisine, the rest are added
const places=(()=>{let P=null;return()=>{if(P)return P;P=c.L.signs[0].map((s,i)=>({id:'p'+i,kind:s[6],name:s[5]||s[4],nameAr:s[4],x:s[0]/10,y:0,z:-s[1]/10}));
 for(const o of OC?.places||[]){const x=o.x,z=-o.y;let hit=null,hd=12;for(const q of P){if(q.osm)continue;const d=Math.hypot(q.x-x,q.z-z);if(d<hd&&(!o.name||!q.name||q.name===o.name||q.nameAr===o.nameAr)){hd=d;hit=q}}
  if(hit){hit.kind=o.kind;hit.osm=o.osm;if(o.cuisine)hit.cuisine=o.cuisine;if(!hit.name&&o.name)hit.name=o.name;if(!hit.nameAr&&o.nameAr)hit.nameAr=o.nameAr}
  else P.push({id:'osm-'+o.osm,kind:o.kind,name:o.name,nameAr:o.nameAr,x,y:0,z,osm:o.osm,...o.cuisine?{cuisine:o.cuisine}:{}})}
 return P}})();
const placesNear=(x,z,r)=>places().filter(p=>Math.hypot(p.x-x,p.z-z)<=r).map(p=>({...p,y:gy(p.x,-p.z)}));
const landmarks=Object.keys(PL).filter(k=>!SKIP.has(k)).map(k=>{const p=PL[k],[x,zz]=G(p[1][0],p[1][1]),s=p[2]?G(p[2][0],p[2][1]):G(p[0][0],p[0][1]);return{id:k.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:AR[k][1],nameAr:AR[k][0],x,y:0,z:zz,facing:Math.atan2(x-s[0],zz-s[1])}});
// landmarks the old-city fix adds (Bab Zuweila), from OpenStreetMap
for(const l of OC?.landmarks||[])landmarks.push({id:l.id,name:l.name,nameAr:l.nameAr,x:l.x,y:0,z:l.z,facing:l.facing});
// ---- quiet places: the courts of mosques, where nobody rides
let Q=null;const loadQuiet=async()=>{const q=await get('lm_quiet.json');Q=q.map(r=>{let a=1e9,b=1e9,e=-1e9,f=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);b=Math.min(b,r[i+1]);e=Math.max(e,r[i]);f=Math.max(f,r[i+1])}return{r,box:[a,b,e,f]}})};
const isQuiet=(x,z)=>{if(!Q)return false;const X=x*10,Y=-z*10;for(const q of Q){const [a,b,e,f]=q.box;if(X<a||Y<b||X>e||Y>f)continue;if(inRing(q.r,X,Y))return true}return false};
return{unload,onSolidsRemoved,buildingId,kerbAt,KERB,groundAt,isWater:waterAt,topAt,insideBuilding,solidsNear,polesNear,raycast,streetsNear,streetAt,surfaceAt,placesNear,landmarks,isQuiet,solidOf,load:done=>Promise.all([loadNames().then(()=>done&&done('names')),loadQuiet().then(()=>done&&done('quiet'))]),waterLevel:-3.5}}
