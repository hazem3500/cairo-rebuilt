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
console.log(process.exitCode?'api test FAILED':'api test passed');
