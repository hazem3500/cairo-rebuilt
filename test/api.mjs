// Checks the city module's questions on the real data files, without graphics: solids wind the way the docs say, streets and places answer.
import {readFileSync} from 'node:fs';
import * as T from 'three';
const {createApi}=await import('../site/city-api.js');
const J=f=>JSON.parse(readFileSync(new URL('../site/'+f,import.meta.url)));
const BL=J('buildings.json'),ST=J('streets.json'),LY=J('layers.json'),L=Object.fromEntries(LY.map(r=>[r[0],r.slice(1)]));
const GRID=40,grid=new Map(),gk=(i,j)=>i*4096+j,box=new Float32Array(BL.length*4),BASE=new Float32Array(BL.length);
BL.forEach((b,bi)=>{const r=b[4][0];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<r.length;i+=2){x0=Math.min(x0,r[i]);x1=Math.max(x1,r[i]);y0=Math.min(y0,r[i+1]);y1=Math.max(y1,r[i+1])}
 x0/=10;x1/=10;y0/=10;y1/=10;box.set([x0,y0,x1,y1],bi*4);for(let i=Math.floor(x0/GRID)+2000;i<=Math.floor(x1/GRID)+2000;i++)for(let j=Math.floor(y0/GRID)+2000;j<=Math.floor(y1/GRID)+2000;j++){const k=gk(i,j);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(bi)}});
const inRing=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const inBuilding=(x,y)=>{for(const b of grid.get(gk(Math.floor(x/GRID)+2000,Math.floor(y/GRID)+2000))||[]){const o=b*4;if(x>box[o]&&y>box[o+1]&&x<box[o+2]&&y<box[o+3]&&inRing(BL[b][4][0],x*10,y*10))return b}return-1};
const BS={segments:[],piers:[],deck:(x,y,z,lo)=>lo,hit:()=>null};
const api=createApi({T,gy:()=>0,BL,BASE,box,grid,gk,GRID,inBuilding,onLand:(x,y)=>{let c=false;for(const r of L.bank[0])if(inRing(r,x*10,y*10))c=!c;return c},BS,spires:[],ST,land:L.bank[0],get:async f=>J(f),L});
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
console.log(process.exitCode?'api test FAILED':'api test passed');
