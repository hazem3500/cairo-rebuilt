// The city as a module: ground, buildings, places, people and traffic, light, streaming and the picture chain, without the game.
// loadCity({renderer,camera,base,...}) builds it; docs/MODULE.md has the interface. Units are metres: x east, y up, z south. Data files hold decimetres.

import {initSpeed} from './speed.js';
import {applyOldCity} from './oldcity.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {initLife} from './life.js';
import {prepNile,initNile} from './nile.js';
import {prepGezira,initGezira,withOpera,pavedAt,TYPE_AT} from './gezira.js';
import {prepTrees,initTrees} from './trees.js';
import {initLandmarks} from './landmarks.js';
import {initLions} from './lions.js';
import {nearby,DEV,gate} from './lod.js';
import {resolve as resolveDetail,apply as applyDetail} from './detail.js';
import {loadGiza} from './giza.js';
import * as X from './real.js';
import {WALL,GL_BAY,fpar,typeOf,hi} from './facade.js';
import {initWear} from './wear.js';
import {initPost,unfilm,SKY_OUT,SKY_END} from './post.js';
import {initSound,prayerTimes} from './sound.js';
import {bridgeSolids} from './solid.js';
import {initBridges} from './bridges.js';
import {initCats} from './cats.js';
import {initLight} from './light.js';
import {initWarm} from './warm.js';
import {prepTahrir,initTahrir,tahrirLite} from './tahrir.js';
import {initGem} from './gem.js';
import {loadHarb} from './harb.js';
import {initAds} from './ads.js';
import {fetch,setBase} from './base.js';
import {clock} from './clock.js';
import * as device from './device.js';
import {PL,G,AR} from './places.js';
import {createApi} from './city-api.js';
import {CREDITS} from './credits.js';
import {createMarkers} from './marker.js';
import {createAthan} from './athan.js';

const smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp,rest=()=>new Promise(r=>setTimeout(r)),
// a pause long enough for the page to redraw, so a phone can be turned while the city is being built
breath=()=>new Promise(r=>{let n=0;const f=()=>{if(!n++)setTimeout(r)};requestAnimationFrame(f);setTimeout(f,60)});
export async function loadCity(o={}){
if(o.THREE&&o.THREE!==T)throw Error('loadCity: the three.js you passed is not the copy the city\'s files import. Map "three" to your copy in an import map (or let your bundler do it) so there is one.');
if(+T.REVISION!==170)console.warn('Cairo: made for three.js r170; r'+T.REVISION+' draws black surfaces (see docs/MODULE.md)');
const {touch,weak,calm}=device,dt0=resolveDetail(o.detail,touch,o.streaming),phone=o.phone??(dt0.name==='phone'||device.phone),small=phone||dt0.name!=='full',say=(m,p)=>o.onProgress&&o.onProgress(m,p),want0=o.districts;
setBase(o.base);
const ev=new Map(),emit=(n,...a)=>{for(const f of ev.get(n)||[])try{f(...a)}catch(e){console.error(e)}},on=(n,f)=>{let a=ev.get(n);if(!a)ev.set(n,a=[]);a.push(f);return()=>{const i=a.indexOf(f);if(i>=0)a.splice(i,1)}},subs=[],theirs=new Set(),camStat={calls:0,triangles:0},shStat={calls:0,triangles:0},shNow={calls:0,triangles:0},shMean={calls:0,triangles:0};let shAge=0;
if(o.on)for(const k in o.on)on(k,o.on[k]);DEV.mid=phone&&!touch&&dt0.name!=='phone'?.85:0;let dt=dt0;applyDetail(dt);let fireFirst;const firstP=new Promise(r=>{fireFirst=r});gate.p=dt0.defer?firstP.then(()=>new Promise(r=>setTimeout(r,300))):Promise.resolve();const later=(f,ms=0)=>dt.defer?firstP.then(()=>setTimeout(f,ms)):ms?setTimeout(f,ms):f();/* a light detail spreads the extras out so the first moments stay smooth: the biggest and least needed come last */const lateAt=(ms,f)=>later(f,dt.defer?ms:0);// what the first picture does not need starts after it
const R=o.renderer,cam=o.camera;if(cam.far<24000){cam.far=24000;cam.updateProjectionMatrix()}
let pr=Math.min(devicePixelRatio,phone?1.6:2);R.setPixelRatio(pr);R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.4;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
let post=null;const S=o.scene||new T.Scene(),pre=new Set(S.children),fog0=S.fog,io0=T.Frustum.prototype.intersectsObject,sm0=R.shadowMap.render;
S.fog=new T.Fog(0xe6cfa8,1400,6500);
const hemi=new T.HemisphereLight(0xffffff,0x9a8468,1),sun=new T.DirectionalLight(0xffffff,3);
sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?2048:4096);sun.shadow.camera.near=50;sun.shadow.camera.far=9000;S.add(hemi,sun,sun.target);
const U={uTruth:{value:0},uNight:{value:0},uTime:{value:0},uSunCol:{value:new T.Color()},uSky:{value:new T.Color()},uHor:{value:new T.Color()},uFogS:{value:new T.Color()},uSun:{value:new T.Vector3()},uDet:{value:new T.Vector3(0,0,1e9)},uFr:{value:0},uSkyT:{value:null},...X.realUniforms()};
const NOISE='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n';
const sky=new T.Mesh(new T.SphereGeometry(21000,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 uSky,uHor,uSunCol,uSun,uFogS;uniform float uNight,uTime;uniform sampler2D uSkyT;varying vec3 d;${NOISE}${X.GL_SKY}${SKY_OUT}void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(uSun)),0.),el=normalize(uSun).y;
 vec3 c=mix(uHor,uSky,pow(clamp(n.y*2.3,0.,1.),.74));
 // clouds and glow come from the captured skies; fine noise gives them crisp edges up close
 vec2 q=n.xz/max(n.y+.12,.05);vec3 w=normalize(n+vec3(ns(q*5.)-.5,(ns(q*5.+9.)-.5)*.6,ns(q*5.+31.)-.5)*.045+vec3(ns(q*17.)-.5,ns(q*17.+5.)-.5,ns(q*17.+3.)-.5)*.018);vec3 h=skyT(w,0.),hs;{vec3 sn=normalize(uSun);float a0=atan(sn.z,sn.x),a1=atan(n.z,n.x)-a0;a1=a1-6.2831853*floor(a1/6.2831853+.5);a1=a0+a1*.26;float y=max(n.y,.30),x=sqrt(1.-y*y);hs=skyT(vec3(cos(a1)*x,y,sin(a1)*x),1.);}float cl=smoothstep(.50,.86,min(h.r,min(h.g,h.b))/max(.01,max(h.r,max(h.g,h.b))))*smoothstep(.03,.22,n.y);
 float gold=1.-smoothstep(.12,.55,el);c=mix(c,uSunCol*(.30+.42*smoothstep(.6,2.6,lum3(h)))+uSky*.30+uHor*.22,cl*.62*(1.-uNight*.82));c*=mix(vec3(1.),clamp(hs/max(.05,lum3(hs)),.6,1.5)*mix(1.,clamp(lum3(hs),.6,2.2),.45),gold*(1.-uNight)*.6);
 c+=uSunCol*(smoothstep(.99985,.99995,s)*46.+pow(s,1800.)*2.5+pow(s,90.)*.16+pow(s,9.)*.10);
 {vec2 g=n.xz/(n.y+.4)*150.;vec2 i=floor(g);float r=h21(i);c+=vec3(1.,.95,.88)*smoothstep(.32,.0,length(fract(g)-.5))*step(.985,r)*(.3+2.2*pow(h21(i+7.),6.))*(.75+.25*sin(uTime*3.+r*900.))*uNight*smoothstep(.05,.35,n.y);}
 c=mix(uFogS,c,smoothstep(-.005,.11,n.y));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 ${SKY_END}
 }`}));sky.frustumCulled=false;sky.renderOrder=-1;S.add(sky);
const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f);return r.json()};
// a light detail reads the ground layers in squares (layers_p.json and lay_*.json, from tools/split-data.mjs): the ones around the camera first, the rest after the first picture.
// Its lists (layers, buildings, streets) come with the old-city, river, Tahrir, Gezira and Harb Square corrections already made (patch_meta.json holds what else they leave behind),
// so none of those files is needed for the first picture; the river, Tahrir and Gezira are built after it unless the camera is near them. 'ours' and 'full' read the originals.
const TI=dt0.name!=='full'&&o.data!=='ours'?await get('layers_idx.json').catch(()=>null):null;
const [LY,BL,ST,PM]=await Promise.all([get(TI?'layers_p.json':'layers.json'),get(TI?'buildings_p.json':'buildings.json'),get(TI?'streets_p.json':'streets.json'),TI?get('patch_meta.json'):null]);if(TI){for(const b of BL)for(const r of b[4])for(let i=2;i<r.length;i++)r[i]+=r[i-2];for(const e of ST){const r=e[4];for(let i=2;i<r.length;i++)r[i]+=r[i-2]}}// the light detail's buildings and streets come as steps from point to point
// loadCity({data:'ours'}): the Downtown buildings and ground of builder/ instead of the guessed ones (data/ours/ours.js, fetched only on request)
const OU=o.data==='ours'?await import('./data/ours/ours.js').then(m=>m.loadOurs(get)).catch(e=>{console.error('data:ours failed, using theirs',e);return null}):null,orig=OU?BL.map(b=>b[4][0]):null;let dead=null;
const L=Object.fromEntries(LY.map(r=>[r[0],r.slice(1)]));if(TI){L.walk=L.walk||[[],[]];L.trees0=[[]];L.boats=[Object.assign([],{push(){return 0}})];L.paved=pavedAt(PM.paved);L.harbP=PM.harbP;TYPE_AT.push(...PM.types)}// the old-city fix draws its paths into the walking layer
// the old-city fixes (oldcity.js): Al-Muizz Street south of Al-Azhar, and the footprints that stood on it
const OC=await get('oldcity.json').catch(e=>{console.warn('oldcity.json:',e);return null}),ocDead=TI?new Set(PM.dead):OC?applyOldCity(OC,{ST,L,BL}):null;
let nileD=TI?null:await prepNile({get,L,BL,phone});const treeD=await prepTrees({get:withOpera(get),L,part:!!TI});
const TQ=TI?tahrirLite(PM.tahrir):await prepTahrir({get,L,BL,ST,phone});
if(!TI)await prepGezira({get,L,BL,phone});
const harb=TI?null:await loadHarb({get,L,BL});
// where the camera is looking, and how far it can see: a light detail builds the river, Tahrir and Gezira only when they are that close (or after the first picture)
const nearTo=(()=>{const c=cam.position,g=(o.focus||c),k=clamp((c.y-25)/500,0,1),far=((3000+(phone?4500:7500)*k)+Math.max(0,c.y-500)*2.6)*dt0.drawDistance+500,
 box=(a,i0,i1,sx)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=i0;i<a.length;i+=2){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);z0=Math.min(z0,a[i+1]);z1=Math.max(z1,a[i+1])}return[x0/10,x1/10,-z1/10,-z0/10]},
 d=(b,p)=>Math.hypot(Math.max(b[0]-p.x,0,p.x-b[1]),Math.max(b[2]-p.z,0,p.z-b[3]));
 return{tahrir:()=>!TI||Math.min(d(box(PM.tahrir.cut.flat(),0),c),d(box(PM.tahrir.cut.flat(),0),g))<far,gezira:()=>!TI||Math.min(d(box(PM.gezArea,0),c),d(box(PM.gezArea,0),g))<far+300,
  nile:()=>{if(!TI)return true;const a=L.nile[0];for(let i=0;i<a.length;i+=2){const x=a[i]/10,z=-a[i+1]/10;if(Math.hypot(x-c.x,z-c.z)<far+300||Math.hypot(x-g.x,z-g.z)<far+300)return true}return false}}})();
const shade=(m,vh,vb,fh,fb,fe='')=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(s.fragmentShader.includes('lights_physical_fragment'))s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',X.GL_NORMAL).replace('#include <roughnessmap_fragment>',X.GL_ROUGH).replace('#include <metalnessmap_fragment>',X.GL_METAL).replace('#include <aomap_fragment>',X.GL_AO);
 s.vertexShader='uniform float uTime;\n'+vh+'varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vb);
 s.fragmentShader='uniform float uTruth,uNight,uTime;varying vec3 vP;\n'+NOISE+(phone?X.GL_HEAD.replace('return mix(a,b,.42);','return a;').replace(',b=tx(p.yx/(s*3.7)+.37,l);',';'):X.GL_HEAD)+fh+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fb).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+fe)};
 m.customProgramCacheKey=()=>vh+vb+fh+fb+fe;return m};
const wp='vP=(modelMatrix*vec4(transformed,1.)).xyz;';
// ---- ground, drawn in order so layers never flicker
let ground=OU?OU.wrap(()=>0):null;const gy=(x,y)=>ground?ground(x,y):0;
// what lies beyond the haze is not drawn at all: r is how far it is worth drawing, s its own size
const nearSet=[],nearAdd=(m,r)=>{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,s=g.boundingSphere.radius;nearSet.push({m,r:r+s,s,x:c.x+m.position.x,z:c.z+m.position.z});return m},fogged=m=>nearAdd(m,1e9);
let ord=1;const FL={};const flatGeo=(k,g,lift)=>{const f=FL[k],m=new T.Mesh(g,lift?f.hill||(f.hill=f.make(true)):f.mat);m.renderOrder=f.ord;m.receiveShadow=true;S.add(m);return m};
const flatFor=(k,[xy,ix])=>{if(OU&&k!=='nile'&&k!=='pond')[xy,ix]=OU.refine(xy,ix);const f=FL[k],p=new Float32Array(xy.length/2*3),n=new Float32Array(p.length);for(let i=0;i<xy.length/2;i++){p[i*3]=xy[i*2]/10;p[i*3+1]=f.y+(OU&&k!=='nile'&&k!=='pond'?gy(xy[i*2]/10,xy[i*2+1]/10):0);p[i*3+2]=-xy[i*2+1]/10;n[i*3+1]=1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));if(ix.length<9000){g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=30;layer(k,g);return}
 // large layers go down in blocks, so the ones behind you are not drawn
 const by=new Map(),C=dt0.name==='full'?2200:800;for(let i=0;i<ix.length;i+=3){const q=Math.floor((p[ix[i]*3]+p[ix[i+1]*3]+p[ix[i+2]*3])/3/C)*512+Math.floor((p[ix[i]*3+2]+p[ix[i+1]*3+2]+p[ix[i+2]*3+2])/3/C);let a=by.get(q);if(!a)by.set(q,a=[]);a.push(ix[i],ix[i+1],ix[i+2])}
 for(const a of by.values()){const h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setIndex(a);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of a){x0=Math.min(x0,p[v*3]);x1=Math.max(x1,p[v*3]);z0=Math.min(z0,p[v*3+2]);z1=Math.max(z1,p[v*3+2])}h.boundingSphere=new T.Sphere(new T.Vector3((x0+x1)/2,f.y,(z0+z1)/2),Math.hypot(x1-x0,z1-z0)/2+30);layer(k,h)}};
// the city arrives in parts, and each part brings its own small piece of every ground layer. Once all is there the small pieces become one, so the whole layer takes one draw instead of fourteen
const layers=[],layer=(k,g)=>{const m=fogged(flatGeo(k,g));layers.push(m)};
// blk (metres): a light detail joins the pieces within one block of ground into one, as squares arrive, so a street takes a few draws and not dozens
const joinLayers=blk=>{const by=new Map();for(const m of layers){const n=m.geometry.index.count/3,q=nearSet.find(q=>q.m===m);if(n>(blk?60000:dt0.name==='full'?4500:500)||m.parent!==S||!q)continue;const key=blk?m.material.id+':'+Math.floor(q.x/blk)+','+Math.floor(q.z/blk):m.material;let a=by.get(key);if(!a)by.set(key,a=[]);a.push([m,q])}
 for(const l of by.values()){if(l.length<2)continue;const mat=l[0][0].material;let nv=0,ni=0;const map=l.map(([m])=>{const u=new Map(),I=m.geometry.index;for(let i=0;i<I.count;i++){const v=I.getX(i);if(!u.has(v))u.set(v,u.size)}nv+=u.size;ni+=I.count;return u}),p=new Float32Array(nv*3),n=new Float32Array(nv*3),ix=new Uint32Array(ni);let b=0,j=0;
  l.forEach(([m],k)=>{const P=m.geometry.attributes.position,N=m.geometry.attributes.normal,I=m.geometry.index;for(const [v,t] of map[k]){const o=(b+t)*3;p[o]=P.getX(v);p[o+1]=P.getY(v);p[o+2]=P.getZ(v);n[o]=N.getX(v);n[o+1]=N.getY(v);n[o+2]=N.getZ(v)}for(let i=0;i<I.count;i++)ix[j++]=b+map[k].get(I.getX(i));b+=map[k].size});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();g.boundingSphere.radius+=30;const m=new T.Mesh(g,mat);m.renderOrder=l[0][0].renderOrder;m.receiveShadow=true;S.add(m);fogged(m);for(const [o,q] of l){S.remove(o);o.geometry.dispose();nearSet.splice(nearSet.indexOf(q),1);if(blk)layers.splice(layers.indexOf(o),1)}if(blk)layers.push(m)}if(!blk)layers.length=0;nearN=-1;shR=0;dirty=3};
const flat=(k,y,col,rough,test,fb)=>{const make=lift=>shade(new T.MeshStandardMaterial({color:col,roughness:rough,depthTest:test||!!lift,depthWrite:test,polygonOffset:!!lift,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),'',wp,'',fb);FL[k]={y,ord:ord++,make,mat:make()};if(L[k]&&L[k][1].length)flatFor(k,L[k])};
await breath();flat('outer',-.15,0xb09a78,1,true,'diffuseColor.rgb*=.8+ns(vP.xz*.004)*.25+ns(vP.xz*.05)*.12;');
flat('nile',-3.5,0x59603f,.08,true,'vec2 e=fwidth(vP.xz);float fw=max(e.x,e.y),n1=1.-smoothstep(.5,5.,fw),n2=1.-smoothstep(3.,26.,fw);vec2 w=(texture2D(uWat,vP.xz/7.+vec2(uTime*.021,-uTime*.013)).xy-.5)*.42*n1+(texture2D(uWat,vP.zx/2.3-uTime*.03).xy-.5)*.22*n1+(texture2D(uWat,vP.xz/41.-uTime*.006).xy-.5)*.34*n2;w*=.20+.5*smoothstep(.3,.7,ns(vP.xz*.012+uTime*.01));gN=normalize(vec3(w.x,1.,w.y));gR=mix(.10,.30,smoothstep(.6,18.,fw));diffuseColor.rgb*=vec3(.42,.50,.42)*(.8+.35*ns(vP.xz*.006)+.12*ns(vP.xz*.05));');FL.nile.mat.metalness=.12;
const bank=rings=>{const p=[],ix=[];for(const c of rings)for(let i=0;i+3<c.length;i+=2){const k=p.length/3;p.push(c[i]/10,-5,-c[i+1]/10,c[i+2]/10,-5,-c[i+3]/10,c[i+2]/10,gy(c[i+2]/10,c[i+3]/10),-c[i+3]/10,c[i]/10,gy(c[i]/10,c[i+1]/10),-c[i+1]/10);ix.push(k,k+1,k+2,k,k+2,k+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,shade(new T.MeshStandardMaterial({color:0x9b8a70,side:T.DoubleSide}),'',wp,'','vec2 q=vec2(vP.x+vP.z,vP.y)/2.4;diffuseColor.rgb*=tx(q,3.);bmp(q,3.,.05);'));m.renderOrder=3;S.add(m)};bank(L.bank[0]);
flat('land',0,0x968872,1,true,'float e=ns(vP.xz*.03),b=ns(vP.xz*.21);diffuseColor.rgb*=mix(tx2(vP.xz,6.,5.),tx2(vP.xz,7.,6.),smoothstep(.35,.7,b))*(.72+.34*e)*mix(vec3(1.),vec3(.88,.92,.98),smoothstep(.4,.8,b));bmp(vP.xz/5.,6.,.017);{vec2 a=vec2(vP.x,-vP.z),d1=(a-vec2(40.,330.))/vec2(760.,1010.),d2=(a-vec2(-867.,-1333.))/430.,d3=(a-vec2(-1900.,1230.))/vec2(720.,620.),d4=(a-vec2(-2900.,-900.))/vec2(1050.,2300.),d5=(a-vec2(60.,-1000.))/vec2(760.,760.);float z=min(min(min(dot(d1,d1),dot(d2,d2)),min(dot(d3,d3),dot(d4,d4))),dot(d5,d5));float pv=(1.-smoothstep(.92,1.02,z+(b-.5)*.12))*(1.-smoothstep(.66,.74,ns(vP.xz*.19+40.)*.7+ns(vP.xz*1.3)*.3));if(pv>0.){vec2 u=vP.xz/1.25;vec3 tl=vec3(.300,.265,.215)*tx(u,5.)*(.72+.36*ns(vP.xz*.3))*(1.-.30*smoothstep(.60,.8,ns(vP.xz*1.1)*.7+ns(vP.xz*4.3)*.3));float dn=ns(vP.xz*.12)*.6+ns(vP.xz*.9)*.25+ns(vP.xz*5.)*.15;tl*=.86+.22*h21(floor(vP.xz/3.7));tl=mix(tl,vec3(.27,.225,.165)*tx(vP.xz/4.,6.),smoothstep(.50,.74,dn)*.75);diffuseColor.rgb=mix(diffuseColor.rgb,tl,pv);bmp(u,5.,.02*pv);}}');
flat('field',0,0x4b5a2a,1,false,'vec2 q=vec2(vP.x*.985-vP.z*.17,vP.x*.17+vP.z*.985);float rw=floor(q.y/210.+h21(vec2(floor(q.x/95.),4.))),k=h21(vec2(floor(q.x/13.),rw)),k2=h21(vec2(floor(q.x/95.),rw+9.));diffuseColor.rgb=mix(mix(vec3(.065,.105,.028),vec3(.16,.21,.06),k),vec3(.27,.205,.125),step(.76,k*.6+k2*.4)*.8)*(.72+.3*ns(vP.xz*.06)+.2*ns(vP.xz*1.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.24,.15),(1.-smoothstep(.0,.05,abs(fract(q.x/13.)-.5)*-1.+.5))*.35);');
await breath();flat('green',0,0x55702f,1,false,'vec2 gq=mat2(.8,.6,-.6,.8)*vP.xz;float fd=smoothstep(.005,.030,length(fwidth(vP.xz))),b=ns(gq*vec2(23.,11.))*.45+ns(mat2(.6,.8,-.8,.6)*gq*vec2(17.,41.))*.35+ns(gq*5.3)*.2,dr=ns(vP.xz*.035)*.6+ns(vP.xz*.4)*.4;float wt=ns(vP.xz*.051+7.)*.65+ns(vP.xz*.23)*.35;vec3 gr=mix(vec3(.066,.088,.027),vec3(.150,.150,.060),dr);gr=mix(gr,vec3(.235,.200,.108),smoothstep(.46,.76,wt)*.80);diffuseColor.rgb=gr*(.60+.38*ns(vP.xz*.09)+.66*mix(b,.5,fd));float ba=smoothstep(.62,.80,dr*.75+wt*.3+.14*b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.235,.158)*tx(vP.xz/4.,6.)*(.82+.3*b),ba);bmp(vP.xz/4.,6.,.012*ba);');
flat('pond',0,0x4a5238,.1,false,'vec2 e=fwidth(vP.xz);float fw=max(e.x,e.y),n1=1.-smoothstep(.5,5.,fw),n2=1.-smoothstep(3.,26.,fw);vec2 w=(texture2D(uWat,vP.xz/7.+vec2(uTime*.021,-uTime*.013)).xy-.5)*.42*n1+(texture2D(uWat,vP.zx/2.3-uTime*.03).xy-.5)*.22*n1+(texture2D(uWat,vP.xz/41.-uTime*.006).xy-.5)*.34*n2;w*=.20+.5*smoothstep(.3,.7,ns(vP.xz*.012+uTime*.01));gN=normalize(vec3(w.x,1.,w.y));gR=mix(.10,.30,smoothstep(.6,18.,fw));diffuseColor.rgb*=.75+.3*ns(vP.xz*.03);');
flat('prom',0,0xa8957a,.9,false,'diffuseColor.rgb*=tx(vP.xz/1.9,5.)*(.8+.3*ns(vP.xz*.1));bmp(vP.xz/1.9,5.,.02);');
flat('side',0,0x9a8f80,.95,false,'vec3 du=vec3(.27,.225,.165)*tx(vP.xz/4.,6.);float dn=ns(vP.xz*.12)*.6+ns(vP.xz*.9)*.25+ns(vP.xz*5.)*.15;diffuseColor.rgb*=tx(vP.xz/1.25,5.)*(.74+.34*ns(vP.xz*.3));bmp(vP.xz/1.25,5.,.028);float st=smoothstep(.62,.8,ns(vP.xz*1.1)*.7+ns(vP.xz*4.3)*.3);diffuseColor.rgb*=1.-.3*st;diffuseColor.rgb=mix(diffuseColor.rgb,du,smoothstep(.50,.72,dn)*.75);');
await breath();flat('minor',0,0x54514d,.95,false,'vec3 du=vec3(.27,.225,.165)*tx(vP.xz/4.,6.);float dn=ns(vP.xz*.12)*.6+ns(vP.xz*.9)*.25+ns(vP.xz*5.)*.15;float pa=ns(vP.xz*.17);diffuseColor.rgb*=tx2(vP.xz,4.,3.4)*(.78+.34*ns(vP.xz*.25))*(1.-.24*smoothstep(.60,.64,pa));bmp(vP.xz/3.4,4.,.035);float oil=smoothstep(.70,.86,ns(vP.xz*.75)*.65+ns(vP.xz*3.1)*.35);diffuseColor.rgb*=1.-.4*oil;gR=mix(.95,.86,oil);diffuseColor.rgb=mix(diffuseColor.rgb,du,smoothstep(.46,.86,dn)*.45);');
flat('rail',0,0x4d443b,1,false,'diffuseColor.rgb*=.8+.4*step(.5,fract((vP.x+vP.z)*1.1));');
flat('major',0,0x454545,.9,false,'vec3 du=vec3(.27,.225,.165)*tx(vP.xz/4.,6.);float dn=ns(vP.xz*.12)*.6+ns(vP.xz*.9)*.25+ns(vP.xz*5.)*.15;float pa=ns(vP.xz*.17);diffuseColor.rgb*=tx2(vP.xz,4.,3.4)*(.78+.34*ns(vP.xz*.25))*(1.-.24*smoothstep(.60,.64,pa));bmp(vP.xz/3.4,4.,.035);float oil=smoothstep(.70,.86,ns(vP.xz*.75)*.65+ns(vP.xz*3.1)*.35);diffuseColor.rgb*=1.-.4*oil;gR=mix(.95,.86,oil);diffuseColor.rgb=mix(diffuseColor.rgb,du,smoothstep(.62,.95,dn)*.28);');
flat('walk',0,0x54514d,.9,false,'vec3 du=vec3(.27,.225,.165)*tx(vP.xz/4.,6.);float dn=ns(vP.xz*.12)*.6+ns(vP.xz*.9)*.25+ns(vP.xz*5.)*.15;float pa=ns(vP.xz*.17);diffuseColor.rgb*=tx2(vP.xz,4.,3.4)*(.78+.34*ns(vP.xz*.25))*(1.-.24*smoothstep(.60,.64,pa));bmp(vP.xz/3.4,4.,.035);float oil=smoothstep(.70,.86,ns(vP.xz*.75)*.65+ns(vP.xz*3.1)*.35);diffuseColor.rgb*=1.-.4*oil;gR=mix(.95,.86,oil);diffuseColor.rgb=mix(diffuseColor.rgb,du,smoothstep(.46,.86,dn)*.45);');
// the squares of the big ground layers: [i,j] is the 1 km square (x east, z south) as the files name it
let joinAt=0;const TL=TI?(()=>{const C=TI.cell,all=TI.cells.map(([i,j])=>({i,j,st:0,x:(i+.5)*C,z:(j+.5)*C})),dist=(q,x,z)=>Math.hypot(Math.max(Math.abs(q.x-x)-C/2,0),Math.max(Math.abs(q.z-z)-C/2,0)),
  one=async(q,boot)=>{q.st=1;try{const d=await get(`lay_${q.i}_${q.j}.json`);for(const k in d)if(FL[k])flatFor(k,d[k]);q.st=2;if(!boot){nearN=-1;shR=0;dirty=3;joinAt=performance.now()+1200}}catch(e){q.st=0;q.no=performance.now()+6000;console.error(e)}};let busy=0;
  return{first:async(x,z,r)=>{await Promise.all(all.filter(q=>dist(q,x,z)<r).map(q=>one(q,true)))},
   // every picture or so: the nearest squares not yet there, two at a time, as far as the haze reaches (and 1.8 km at least)
   step:(x,z,r)=>{if(joinAt&&busy===0&&performance.now()>joinAt){joinAt=0;joinLayers(1500)}if(busy>2)return;let b=null,bd=1e9;for(const q of all)if(!q.st&&!(performance.now()<q.no)){const d=dist(q,x,z);if(d<r&&d<bd){b=q;bd=d}}if(b){busy++;one(b).finally(()=>busy--)}}}})():null;
if(TL){const f0=o.focus||cam.position;await TL.first(f0.x,f0.z,380)}
await breath();const wear=initWear({T,U,FL,shade,S,phone,cam,wp});
// ---- bridges
const BS=bridgeSolids((x,y)=>gy(x,y));
await breath();const BR=initBridges({S,U,shade,wp,phone,gy,BS,cam,fogged}),bridges=d=>BR.add(d);bridges(L.bridges[0]);BR.clearOut(nileD,L);// (a light detail has no river lists yet: only the city's)
{const m=FL.outer.mat,o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n {vec2 q=max(vec2(vP.x-2380.,abs(vP.z-3920.)-5560.),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(0.,1500.,length(q))*smoothstep(-15500.,-12500.,vP.x)*.97);}')};m.customProgramCacheKey=()=>'outerhaze'}
// ---- buildings, in 500 m tiles so only what is in view is drawn
const TILE=500,tiles=new Map(),cnt={},SRC={m:0,f:0,w:0,g:1,t:1,e:2,x:3},box=new Float32Array((BL.length+300000)*4),BASE=new Float32Array(BL.length+300000),GRID=40,grid=new Map(),gk=(i,j)=>i*4096+j;
const areaOf=r=>{let a=0;for(let k=0,j=r.length-2;k<r.length;j=k,k+=2)a+=r[j]*r[k+1]-r[k]*r[j+1];return Math.abs(a)/200};
const reg=(bi)=>{if(dead&&dead.has(bi)){box.set([1e9,1e9,-1e9,-1e9],bi*4);return}const [h,src,nm,g,rings,style]=BL[bi];if(style!==9)cnt[SRC[src]]=(cnt[SRC[src]]||0)+1;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,lo=1e9;const r=rings[0];for(let i=0;i<r.length;i+=2){if(ground)lo=Math.min(lo,gy(r[i]/10,r[i+1]/10));x0=Math.min(x0,r[i]);x1=Math.max(x1,r[i]);y0=Math.min(y0,r[i+1]);y1=Math.max(y1,r[i+1])}
 x0/=10;x1/=10;y0/=10;y1/=10;box.set([x0,y0,x1,y1],bi*4);BASE[bi]=lo<1e8?lo:0;
 for(let i=Math.floor(x0/GRID)+2000;i<=Math.floor(x1/GRID)+2000;i++)for(let j=Math.floor(y0/GRID)+2000;j<=Math.floor(y1/GRID)+2000;j++){const k=gk(i,j);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(bi)}
 if(style===9)return;BL[bi][5]=typeOf((x0+x1)/2,(y0+y1)/2,h/10,areaOf(rings[0]),style,!!nm,bi);const ti=Math.floor((x0+x1)/2/TILE),tj=Math.floor((y0+y1)/2/TILE),k=ti+','+tj;let t=tiles.get(k);if(!t)tiles.set(k,t={list:[],x:(ti+.5)*TILE,z:-(tj+.5)*TILE,m:null,f:null,fn:0});t.list.push(bi);if(t.m)drop(t)};
const meshes=[],drop=t=>{for(const b of t.list)WL.delete(b);S.remove(t.m);t.m.geometry.dispose();meshes.splice(meshes.indexOf(t.m),1);t.m=null};
await breath();if(OU){const r=await OU.swap(BL,orig).catch(e=>{console.error('data:ours buildings failed',e)});if(r){dead=r.dead;console.log('data:ours',r.dropped,'of theirs out,',r.added,'of ours in,',r.landmarks,'landmark footprints kept clear')}}
if(ocDead&&ocDead.size)dead=new Set([...(dead||[]),...ocDead]);
for(let i=0;i<BL.length;i++)reg(i);
// a solid that arrives later (the landmarks, Giza): drawn or not, it is registered, and whoever listens is told
const addB=b=>{BL.push(b);reg(BL.length-1);if(subs.length){const s=api.solidOf(BL.length-1);for(const f of subs)try{f([s])}catch(e){console.error(e)}}};
// buildings taken away again (tiles that unload): every question stops seeing them, the drawn tile is rebuilt without them, and onSolidsRemoved listeners get their solids
let redetail=null;const removeB=list=>{const t=[];for(const b of list){const o=b*4;if(box[o]>box[o+2])continue;t.push([b,Math.floor((box[o]+box[o+2])/2/TILE)+','+Math.floor((box[o+1]+box[o+3])/2/TILE)])}
 for(const [b,k] of t){const q=tiles.get(k);if(q){const i=q.list.indexOf(b);if(i>=0){q.list.splice(i,1);if(q.m)drop(q)}}const s=SRC[BL[b][1]];if(BL[b][5]!==9&&cnt[s]>0)cnt[s]--}
 const out=api.unload(t.map(q=>q[0]));redetail&&t.length&&redetail();return out};
const inRing=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const inBuilding=(x,y,not=-1)=>{const a=grid.get(gk(Math.floor(x/GRID)+2000,Math.floor(y/GRID)+2000));if(!a)return-1;for(const b of a){const o=b*4;if(b!==not&&x>box[o]&&y>box[o+1]&&x<box[o+2]&&y<box[o+3]&&inRing(BL[b][4][0],x*10,y*10)&&!BL[b][4].slice(1).some(h=>inRing(h,x*10,y*10)))return b}return-1};
// what each wall faces: 0 a street, 1 a narrow gap or courtyard, 2 the house next door
const WL=new Map(),walls=b=>{let o=WL.get(b);if(o)return o;const rings=BL[b][4],bay=fpar(BL[b][5],b*73%256)[0];o=rings.map((r,ri)=>{const n=r.length/2,w=new Uint8Array(n*3);for(let i=0;i<n;i++){const j=(i+1)%n,X=r[i*2]/10,Y=r[i*2+1]/10,dx=r[j*2]/10-X,dy=r[j*2+1]/10-Y,l=Math.hypot(dx,dy)||.01,nx=dy/l,ny=-dx/l;let a=0,c=0;
  if(l>=1.7)for(const t of[.22,.5,.78]){const x=X+dx*t,y=Y+dy*t;if(inBuilding(x+nx*.6,y+ny*.6,b)>=0)a++;else if(inBuilding(x+nx*2.3,y+ny*2.3,b)>=0)c++}
  w[i*3]=l<1.7?0:Math.min(255,Math.max(1,Math.round(l/bay)));w[i*3+1]=ri?1:a>1?2:a+c>1?1:0;w[i*3+2]=(b*31+i*57+ri*11)&255}return w});WL.set(b,o);return o};
const BF=WALL;
const bmat=shade(new T.MeshStandardMaterial({roughness:.9}),'attribute vec4 aC,aD;attribute float aU,aB,aH;varying vec4 vC,vD;varying float vU,vH;\n','vC=aC;vD=aD;vU=aU;vH=aH;'+wp+'vP.y-=aB;',...BF);
const fmat=shade(new T.MeshStandardMaterial({roughness:.9}),'attribute vec4 iC;attribute vec2 iD;varying vec4 vC,vD;varying float vU,vH;\n'+GL_BAY,'vC=vec4(normal.y>.5?(iC.x>.5?1.:.5):0.,iC.yzw);{float W=abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz),bw=bayW(int(iC.w*7.0833+.5),int(iC.z*255.+.5)),mm=max(1.,floor(W/bw+.5));vU=((abs(normal.x)>.5?-position.z*sign(normal.x):position.x*sign(normal.z))+.5)*mm*bw;vD=vec4(min(mm,255.)/255.,0.,iD);}vP=(instanceMatrix*vec4(transformed,1.)).xyz;vP.y=position.y*length(instanceMatrix[1].xyz);vH=length(instanceMatrix[1].xyz)-.4;',...BF);
// far away every building is its own fitted box; close up it becomes the exact outline
const boxG=(()=>{const g=new T.BoxGeometry(1,1,1).translate(0,.5,0);g.deleteAttribute('uv');const ix=[...g.index.array];g.setIndex(ix.slice(0,18).concat(ix.slice(24)));return g})();
const buildFar=t=>{if(t.f){S.remove(t.f);t.f.geometry.dispose();t.f.dispose()}const n=t.list.length,gg=new T.BufferGeometry();gg.setIndex(boxG.index);gg.setAttribute('position',boxG.attributes.position);gg.setAttribute('normal',boxG.attributes.normal);const c=new Uint8Array(n*4),dd=new Uint8Array(n*2),m=new T.InstancedMesh(gg,fmat,n),e=m.instanceMatrix.array;
 for(let i=0;i<n;i++){const b=t.list[i],[h,src,,g,rings,style]=BL[b],r=rings[0],N=r.length;let bl=0,ux=1,uy=0,ar=0;for(let k=0,j=N-2;k<N;j=k,k+=2){const dx=r[k]-r[j],dy=r[k+1]-r[j+1],l=dx*dx+dy*dy;ar+=(r[j]-r[0])*(r[k+1]-r[1])-(r[k]-r[0])*(r[j+1]-r[1]);if(l>bl){bl=l;const q=Math.sqrt(l);ux=dx/q;uy=dy/q}}
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let k=0;k<N;k+=2){const u=r[k]*ux+r[k+1]*uy,v=r[k+1]*ux-r[k]*uy;if(u<a0)a0=u;if(u>a1)a1=u;if(v<b0)b0=v;if(v>b1)b1=v}
  const W=(a1-a0)/10||1,D=(b1-b0)/10||1,s=Math.sqrt(Math.min(1,Math.max(.3,Math.abs(ar)/200/(W*D)))),u=(a0+a1)/20,v=(b0+b1)/20,w=W*s,d=D*s,o=i*16;
  e[o]=ux*w;e[o+1]=0;e[o+2]=-uy*w;e[o+3]=0;e[o+4]=0;e[o+5]=h/10+(style!==4?.4:0);e[o+6]=0;e[o+7]=0;e[o+8]=uy*d;e[o+9]=0;e[o+10]=ux*d;e[o+11]=0;e[o+12]=u*ux-v*uy;e[o+13]=BASE[b];e[o+14]=-(u*uy+v*ux);e[o+15]=1;
  c[i*4]=g?255:0;c[i*4+1]=[255,130,0,130][SRC[src]];c[i*4+2]=b*73%256;c[i*4+3]=style*36;dd[i*2]=b*31&255;dd[i*2+1]=b*151&255}
 gg.setAttribute('iC',new T.InstancedBufferAttribute(c,4,true));gg.setAttribute('iD',new T.InstancedBufferAttribute(dd,2,true));m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;m.renderOrder=21;m.userData={far:1,ids:t.list};t.f=m;t.fn=n;S.add(m)};
const buildTile=t=>{const list=t.list;let nv=0,ni=0;const tris=new Map();
 for(const b of list){const rg=BL[b][4],v2=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new T.Vector2(r[i]/10,r[i+1]/10));return o};
  if(BL[b][2]==='Cairo Tower'){nv+=10*20*4;ni+=10*20*6;continue}
  let tr=[];const c=v2(rg[0]),hs=rg.slice(1).map(v2);try{tr=T.ShapeUtils.triangulateShape(c,hs)}catch{}const e=rg.reduce((s,r)=>s+r.length/2,0);tris.set(b,[tr,[c,...hs].flat()]);nv+=e*9;ni+=e*12+tr.length*3}
 const pos=new Float32Array(nv*3),nor=new Int8Array(nv*4),att=new Uint8Array(nv*4),adt=new Uint8Array(nv*4),uu=new Float32Array(nv),bb=new Float32Array(nv),hh=new Float32Array(nv),idx=new Uint32Array(ni),start=[],ids=[];let v=0,ii=0,y0=0,h0=0,d0=0,d1=0,d2=0,d3=0;
 const V=(x,y,z,nx,ny,nz,k,s,r,st,u)=>{pos[v*3]=x;pos[v*3+1]=y+y0;bb[v]=y0;hh[v]=h0;pos[v*3+2]=z;nor[v*4]=nx;nor[v*4+1]=ny;nor[v*4+2]=nz;att[v*4]=k;att[v*4+1]=s;att[v*4+2]=r;att[v*4+3]=st;adt[v*4]=d0;adt[v*4+1]=d1;adt[v*4+2]=d2;adt[v*4+3]=d3;uu[v++]=u};
 const Q=()=>{const k=v-4;idx.set([k,k+1,k+2,k,k+2,k+3],ii);ii+=6};
 for(const b of list){y0=BASE[b];start.push(v);ids.push(b);const [h,src,nm,g,rings,style]=BL[b],H=h/10,s=[255,130,0,130][SRC[src]],rn=(b*73)%256,st=style*36,bay=fpar(style,rn)[0],wl=walls(b),pp=style===4||h<25?0:.9+(b%5)*.06;h0=H;d0=d1=d2=0;d3=b*151&255;
  if(!tris.has(b)){const pf=[[0,9.5],[20,8.2],[60,7],[110,6.4],[140,6.8],[150,8.5],[158,9],[160,6],[166,5],[167,1],[187,.4]],cx=(box[b*4]+box[b*4+2])/2,cz=-(box[b*4+1]+box[b*4+3])/2;
   for(let j=0;j<10;j++)for(let i=0;i<20;i++){const a=i*Math.PI/10,c=a+Math.PI/10;for(const [t,[y,q]] of [[a,pf[j]],[c,pf[j]],[c,pf[j+1]],[a,pf[j+1]]])V(cx+q*Math.cos(t),y,cz-q*Math.sin(t),Math.cos(t)*127,0,-Math.sin(t)*127,0,s,60,st,t*9);Q()}continue}
  rings.forEach((r,ri)=>{const n=r.length/2,w=wl[ri];for(let i=0;i<n;i++){const j=(i+1)%n,x=r[i*2]/10,z=-r[i*2+1]/10,X=r[j*2]/10,Z=-r[j*2+1]/10,l=Math.hypot(X-x,Z-z)||.01,nx=-(Z-z)/l*127,nz=(X-x)/l*127;
   // windows are spaced to fit each wall, so none is ever cut by a corner
   const m=w[i*3],t=m?0:-20-l,e=m?m*bay:-20,Y=H+pp;d0=m;d1=w[i*3+1];d2=w[i*3+2];V(x,0,z,nx,0,nz,0,s,rn,st,t);V(X,0,Z,nx,0,nz,0,s,rn,st,e);V(X,Y,Z,nx,0,nz,0,s,rn,st,e);V(x,Y,z,nx,0,nz,0,s,rn,st,t);Q();
   if(pp){d0=0;V(X,H,Z,-nx,0,-nz,0,s,rn,st,t);V(x,H,z,-nx,0,-nz,0,s,rn,st,e);V(x,Y,z,-nx,0,-nz,0,s,rn,st,e);V(X,Y,Z,-nx,0,-nz,0,s,rn,st,t);Q()}}});d0=d1=d2=0;
  const [tr,pts]=tris.get(b),k=v;for(const p of pts)V(p.x,H,-p.y,0,127,0,g?255:128,s,rn,st,0);for(const f of tr){idx[ii++]=k+f[0];idx[ii++]=k+f[1];idx[ii++]=k+f[2]}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,4,true));g.setAttribute('aC',new T.BufferAttribute(att,4,true));g.setAttribute('aD',new T.BufferAttribute(adt,4,true));g.setAttribute('aU',new T.BufferAttribute(uu,1));g.setAttribute('aB',new T.BufferAttribute(bb,1));g.setAttribute('aH',new T.BufferAttribute(hh,1));g.setIndex(new T.BufferAttribute(idx,1));g.setDrawRange(0,ii);
 const m=new T.Mesh(g,bmat);m.castShadow=m.receiveShadow=true;m.renderOrder=21;m.userData={start,ids};S.add(m);meshes.push(m);t.m=m;nBuilt++};
let RN=phone?1300:3000,SB=4,SN=99;const streaming=q=>{if(q==='low')q={radius:Math.min(RN,1300),ms:2,perFrame:1};if(q){if(q.radius>0)RN=q.radius;if(q.ms>0)SB=q.ms;if(q.perFrame>0)SN=q.perFrame;tick=0}return{radius:RN,ms:SB,perFrame:SN}};let queue=[],tick=0;streaming(o.streaming);const td=t=>Math.hypot(t.x-cam.position.x,t.z-cam.position.z,cam.position.y*.8);
// too slow: first fewer pixels, then simpler effects, then a lighter street
// one mistake in one picture must never stop the game: it is written down and the next picture comes
let oopsN=0;const oops=e=>{if(oopsN++<5)console.error(e)};
let lite=0;const LV={cpu(){if(lite>=3)return false;lite++;if(lite===2)dyn=false;life.lighten();return'crowd'},gpu(){if(!post)return false;if(scl*pr>(phone?.95:1.0)){scl*=.86;size();return'size'}if(post.q>1){post.q--;scl=Math.min(1,scl*1.06);size();return'effects'}if(scl*pr>.86){scl*=.9;size();return'size'}if(post.q>0){post.q--;return'effects'}if(scl*pr>.62){scl*=.9;size();return'size'}return false},
 more(){if(!post)return false;const m=Math.min(1,(phone?1.25:1.6)/pr);if(scl<m*.97){scl=Math.min(m,scl*1.14);size();return true}if(post.q<(weak?Math.max(1,post.max-1):post.max)){post.q++;size();return true}return false},keep:()=>[scl,post?post.q:0],put(k){if(post){[scl,post.q]=k;size()}}};
const sP=new T.Vector3(1e9,0,0);let sF=0;const stream=(ms)=>{if(tick++%20===0||sP.distanceToSquared(cam.position)>2e4||Math.abs(S.fog.far-sF)>300){sP.copy(cam.position);sF=S.fog.far;queue=[];const far=S.fog.far+420;const ex=DEV.bd<1?1500*DEV.bd:1e9,RX=Math.min(RN*DEV.dd,ex);for(const t of tiles.values()){const d=td(t);if(t.m&&d>RX+700)drop(t);if(t.m)t.m.visible=d<far&&d<ex;else if(d<Math.min(RN*DEV.dd,ex+250))queue.push(t);if(t.fn!==t.list.length)queue.push(t);if(t.f)t.f.visible=(!t.m||!bmat.visible||d>=ex)&&d<far}queue.sort((a,b)=>td(b)-td(a))}
 const s=performance.now();let nb=0;while(queue.length&&performance.now()-s<ms&&nb<SN){nb++;const t=queue.pop();if(t.fn!==t.list.length)buildFar(t);else if(!t.m)buildTile(t);if(t.f)t.f.visible=!t.m||!bmat.visible;dirty=Math.max(dirty,2);shR=0}};
{let d=0;for(const t of tiles.values()){buildFar(t);if(++d%12===0){say('Building the city',d/tiles.size*.55);await rest()}}}
// ---- domes and minarets
await breath();const culls=[],spires=[];const domes=(D,N)=>{for(let i=0;i<D.length;i+=4){const g=gy(D[i]/10,D[i+1]/10),q=D[i+2]/10;spires.push([D[i]/10,D[i+1]/10,q,g+D[i+3]/10+q*.3,q*1.1])}for(let i=0;i<N.length;i+=4){const g=gy(N[i]/10,N[i+1]/10),q=N[i+3]/10,h=N[i+2]/10;spires.push([N[i]/10,N[i+1]/10,q*1.7,g+h*.36,0],[N[i]/10,N[i+1]/10,q*.95,g+h*.83,0],[N[i]/10,N[i+1]/10,.6,g+h*.98,0])}const st=shade(new T.MeshStandardMaterial({color:0xa89474,roughness:.85}),'','vP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;','','vec3 bn=abs(normalize(cross(dFdx(vP),dFdy(vP))));vec2 q=vec2(bn.x>bn.z?vP.z:vP.x,vP.y)/2.2;diffuseColor.rgb*=tx(q,3.)*(.75+.35*ns(vP.xz*.7+vP.y*.3));bmp(q,3.,.03);'),M=new T.Matrix4;
 const dp=[[1,-.1],[1,.3]];for(let k=1;k<=10;k++){const a=k*Math.PI/20;dp.push([Math.max(.001,Math.cos(a)),.3+1.1*Math.sin(a)])}dp.push([.03,1.4],[.03,1.75],[.001,1.76]);
 const dm=new T.InstancedMesh(new T.LatheGeometry(dp.map(p=>new T.Vector2(...p)),DEV.xs?12:20),st,D.length/4);for(let i=0;i<D.length/4;i++){const r=D[i*4+2]/10;M.makeScale(r,r,r).setPosition(D[i*4]/10,D[i*4+3]/10+gy(D[i*4]/10,D[i*4+1]/10),-D[i*4+1]/10);dm.setMatrixAt(i,M)}
 const mp=[[1.15,0],[1.15,.32],[1.7,.33],[1.7,.36],[.95,.37],[.9,.62],[1.45,.63],[1.45,.66],[.65,.67],[.6,.8],[.95,.81],[.95,.83],[.5,.84],[.62,.88],[.35,.93],[.06,.96],[.05,1],[.001,1]];
 const mn=new T.InstancedMesh(new T.LatheGeometry(mp.map(p=>new T.Vector2(...p)),DEV.xs?9:12),st,N.length/4);for(let i=0;i<N.length/4;i++){const r=N[i*4+3]/10;M.makeScale(r,N[i*4+2]/10,r).setPosition(N[i*4]/10,gy(N[i*4]/10,N[i*4+1]/10),-N[i*4+1]/10);mn.setMatrixAt(i,M)}
 for(const m of[dm,mn]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=22;S.add(m);culls.push(nearby(m,S))}};domes(L.domes[0],L.minarets[0]);
// ---- trees and planting: kinds, places and drawing are in trees.js
await breath();const TRS=initTrees({S,U,shade,phone,gy,cam}),treeSets=['g','f'],trees=async arr=>{if(treeD.pending){treeD.load();await treeD.pending}return TRS.more(treeSets.shift(),arr)},treeLod=TRS.frame;TRS.lawns(L.green);
// ---- land test for riding
const land=L.bank[0];
// the shore as short stretches sorted into bands 40 m high, so a look costs a handful of tests
let bands=new Map(),nLand=0;const band=()=>{for(;nLand<land.length;nLand++){const r=land[nLand];for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const a=[r[i],r[i+1],r[j],r[j+1]];if(a[1]===a[3])continue;for(let k=Math.floor(Math.min(a[1],a[3])/400),e=Math.floor(Math.max(a[1],a[3])/400);k<=e;k++){const b=bands.get(k);b?b.push(a):bands.set(k,[a])}}}};
const onLand=(x,y)=>{if(nLand!==land.length)band();x*=10;y*=10;let c=false;const b=bands.get(Math.floor(y/400));if(b)for(const a of b)if((a[1]>y)!==(a[3]>y)&&x<(a[2]-a[0])*(y-a[1])/(a[3]-a[1])+a[0])c=!c;return c};
const mons=[],onF=[],base=b=>BASE[b];
let nBuilt=0;const ready=b=>!!tiles.get(Math.floor((box[b*4]+box[b*4+2])/2/TILE)+','+Math.floor((box[b*4+1]+box[b*4+3])/2/TILE))?.m;const world={ready,built:()=>nBuilt,gy,base,T,S,U,L,BL,ST,box,grid,gk,GRID,inBuilding,walls,onLand,phone,calm,shade,mergeGeometries,cam,bridges:BS,honkBack:(x,y)=>emit('honk',{x,z:-y})};
const LT=initLight({R,S,cam,U,world,sun});
await breath();world.tahrir=TQ;const life=initLife(world);redetail=()=>life.refreshDetail();TRS.life(life,inBuilding);world.trees=TRS;const skyAt=X.skyMap(U,{BL,box,grid,gk,GRID});
later(()=>treeD.load&&treeD.load().catch(e=>console.error(e)),1500);lateAt(4000,()=>initCats({world,life,Swarm:X.Swarm}).then(()=>{shR=0;dirty=3}).catch(e=>console.error(e)));
BR.start(world);BR.done=()=>{for(const e of life.dbg.E)e.bk=e.rm=undefined};onF.push(()=>BR.step(F,riding));
wear.start(world,life);
// the square, the river and the island: built here, or (a light detail with the camera far from them) a moment after the first picture
let tq={frame(){},mats:[]},gez=null,built=false;// built: the lists below this point exist
const startTahrir=async()=>{if(TI&&!TQ.D)TQ.D=await get('tahrir.json');tq=initTahrir({...world,FL,wp,mons},TQ);onF.push(tq.frame);if(built){shiny.push(...tq.mats);shR=0;dirty=3}emit('ready','tahrir')};
const startNile=async()=>{if(TI){nileD=await prepNile({get,L,BL,phone,baked:true});BR.clearOut(nileD,null)}onF.push(initNile({...world,life,FL,tiles,drop},nileD).update);if(built){shR=0;dirty=3}emit('ready','nile')};
const startGezira=async()=>{if(TI)await prepGezira({get,L,BL,phone,baked:true});gez=initGezira({...world,get},life);onF.push(gez.update);if(built){shR=0;dirty=3}emit('ready','gezira');return gez};
let gezP=null;
if(!TI||nearTo.tahrir())await startTahrir();else later(()=>startTahrir().catch(e=>console.error(e)),700);
if(!TI||nearTo.nile())await startNile();else later(()=>startNile().catch(e=>console.error(e)),1400);
if(!TI||nearTo.gezira()){gezP=startGezira();await gezP}else gezP=new Promise(r=>later(()=>startGezira().then(r,e=>{console.error(e);r(null)}),2100));
{const AD=initAds(Object.assign(world,{life,more:()=>more,BR:typeof BR==='undefined'?null:BR}));onF.push(()=>AD.step(F,riding||flying))} // billboards
// koshks, food carts, the landmark shops and the river's lamps light their surroundings at night
world.lights.add((x,z,R,emit)=>{for(const e of world.stores.emitters)if(e.kind==='koshk'||e.kind==='cart'||e.kind==='landmark')emit([e.x,-e.y,e.z,e.kind==='landmark'?11:7,e.r*e.s*2.2,e.g*e.s*2.2,e.b*e.s*2.2,0,0,1,0,Math.max(1.5,e.z-gy(e.x,e.y))]);
 for(const e of life.nile?life.nile.lights:[])if(Math.abs(e.x-x)<R&&Math.abs(e.z-z)<R){const h=e.y-gy(e.x,-e.z),k=e.strength*(h>4?30:6);emit([e.x,e.z,e.y,h>4?14:8,e.color[0]*k,e.color[1]*k,e.color[2]*k,0,0,1,0,Math.max(1.4,h)])}});
// ---- state
built=true;let dirty=3,riding=false,flying=false,blurO=null,moto=null,bird=null,rider=null;const C=a=>new T.Color(a),mixc=(o,a,b,t)=>o.copy(C(a)).lerp(C(b),t),sunDir=new T.Vector3(.5,.7,.5);let shF=new T.Vector3(1e9,0,0),shR=0;
let envAt=0,envT=null;const env=X.reflections(R,U),shiny=[];const reflect=()=>{envT=env(C(0xa08d70).multiplyScalar(.10+.80*Math.max(0,1-U.uNight.value)));S.environment=envT;S.environmentIntensity=.70+U.uNight.value*.25};
// the sun rises and sets when it really does in Cairo today
const sunT=(()=>{const d=new Date,p=prayerTimes(d.getFullYear(),d.getMonth()+1,d.getDate()),noon=p.dhuhr-1/60;return[2*noon-p.maghrib,p.maghrib]})();
// the call to prayer, as an event ('athan') that follows the city's clock; no sound here
let pt=null;const prayerToday=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date()).split('-').map(Number),k=p.join();if(!pt||pt.k!==k)pt={k,t:prayerTimes(...p)};return pt.t};
const athan=createAthan({times:prayerToday,emit});onF.push(()=>athan.tick(lastDt));
const setTime=h=>{clock.hour=h;athan.set(h);const a=Math.PI*(h-sunT[0])/(sunT[1]-sunT[0]),e=Math.sin(a),day=smooth(e,-.05,.35),nt=1-smooth(e,-.12,.12);
 sunDir.copy(e>0?new T.Vector3(Math.cos(a),e*.9+.04,.55):new T.Vector3(.5,.7,.5)).normalize();U.uSun.value.copy(e>-.1?new T.Vector3(Math.cos(a),e*.9,.55):new T.Vector3(0,-1,0));
 mixc(sun.color,0xff8a3c,0xffeed8,Math.pow(day,.7));if(e<=0)sun.color.set(0xa9b8e0);sun.intensity=e>0?.7+day*3.5:.28;
 mixc(hemi.color,0x9a93b4,0xc2d3ea,day);hemi.groundColor.set(0xb8996c);hemi.intensity=.5+day*.72;if(nt>.5){hemi.color.set(0x7d86a6);hemi.groundColor.set(0x978263);hemi.intensity=1.}hemi.intensity*=.16+nt*.5;sun.intensity*=1.12;
 mixc(U.uSky.value,0x3f5784,0x3f7cc0,day);mixc(U.uHor.value,0xe3a878,0xbdcbdb,day);U.uSky.value.lerp(C(0x080a12),nt);U.uHor.value.lerp(C(0x2b221b),nt);
 U.uSunCol.value.copy(sun.color).multiplyScalar(e>-.05?1:0);U.uNight.value=nt;if(post){unfilm(U.uHor.value.toArray(),1.36,U.uFogS.value);S.fog.color.copy(U.uFogS.value)}else{S.fog.color.copy(U.uHor.value);U.uFogS.value.copy(U.uHor.value).convertLinearToSRGB()}shR=0;envAt=0;dirty=3};
life.crowd(.7*dt.crowd);
// where the automatic setting starts: a step lower on graphics chips that share the computer's memory
await breath();
function autoQ(){post.q=weak?Math.max(1,post.max-1):post.max;scl=touch?weak?.66:.80:Math.min(1,(weak?1.05:1.35)/pr,Math.max(.72,Math.sqrt((weak?.72e6:2.6e6)/(innerWidth*innerHeight)))/pr)}// so many pixels a chip of that kind can fill in time
const setQ=v=>{qual=v;if(!post)return;if(v==='auto'){SP?.reset();autoQ()}else{post.q=(phone?[0,1,2]:[0,2,3])[v];scl=(phone?[.58,.75,.95]:[.68,.85,1])[v]}size();dirty=3};
let swoopFix=0;
let vw=o.size?o.size[0]:0,vh=o.size?o.size[1]:0;const size=(w,h)=>{if(w){vw=w;vh=h}const W=vw||R.domElement.clientWidth||innerWidth,H=vh||R.domElement.clientHeight||innerHeight;R.setSize(W,H,false);if(post){const a=W*pr,c=H*pr;post.size(Math.max(2,Math.round(a*scl)),Math.max(2,Math.round(c*scl)))}cam.aspect=W/H;cam.updateProjectionMatrix();dirty=3};
let settle=0,scl=1,qual='auto';
const F=new T.Vector3(),ease=t=>t*t*(3-2*t);let nearF=0,last=0,nearN=0,expo=1.5,dyn=true,shF2=0;const nearP=new T.Vector3();
const shadow=()=>{if(LT.frame(F,riding,shR===0,dyn,post,life,sunDir,flying?bird:null,moto))dirty=Math.max(dirty,1);shR=1};
let warm=null;
let SP=null;
// the work of one picture, then its drawing
let drawn=false,live=false,t00=0,gapT=16,lastT=0,lastDt=.016;const lastP=new T.Vector3(1e9,0,0),lastQ=new T.Quaternion;
const frame=(dt,focus,_cam,m={})=>{const t0=performance.now();t00=t0;gapT=lastT?t0-lastT:16;lastT=t0;lastDt=dt;riding=!!m.riding;flying=!!m.flying;blurO=typeof m.blur==="number"&&isFinite(m.blur)?Math.min(1,Math.max(0,m.blur)):null;moto=m.moto||null;bird=m.bird||null;rider=m.rider||null;F.copy(focus);
 if(!cam.position.equals(lastP)||!cam.quaternion.equals(lastQ)){lastP.copy(cam.position);lastQ.copy(cam.quaternion);dirty=3}
 if(warm&&warm.left)warm.tick();
 wear.tick(F);

 stream(SB);if(TL&&tick%6===1)TL.step(cam.position.x,cam.position.z,Math.max(1800,S.fog.far*1.15));if(nearSet.length&&(nearN!==nearSet.length||nearP.distanceToSquared(cam.position)>4e4||Math.abs(nearF-S.fog.far)>250)){nearN=nearSet.length;nearF=S.fog.far;nearP.copy(cam.position);for(const n of nearSet){const d=Math.hypot(n.x-cam.position.x,n.z-cam.position.z);n.m.visible=d<n.r&&d-n.s<nearF+350}}for(const q of culls)q(cam.position);for(const q of onF)q(cam);live=riding||flying||cam.position.y<1050;drawn=live||dirty>0||settle>0;if(drawn){U.uTime.value+=dt;if(live)try{life.update(dt,F,riding,cam,rider)}catch(e){oops(e)}life.show(live);
  const k=riding?1:clamp((cam.position.y-F.y)/500,0,1);const z=clamp((-8200-cam.position.x)/1500,0,1);const up=riding?0:Math.max(0,cam.position.y-500);S.fog.near=((riding?90:200+(phone?1500:2200)*k)+z*500+up*1.1)*Math.sqrt(DEV.dd);S.fog.far=((riding?2600:3000+(phone?4500:7500)*k)+z*(riding?2600:2200)+up*2.6)*DEV.dd;treeLod();shadow();sky.position.copy(cam.position);if(t0-envAt>400||!envAt){if(!envAt)reflect();envAt=t0||1}skyAt(F.x,F.z,riding?0:flying?Math.max(0,cam.position.y-F.y)*.55:cam.position.distanceTo(F)*.55);{let sh=0;if(riding&&U.uNight.value<.5){const p=cam.position,d=sunDir;for(let s=2;s<70&&!sh;s+=3){const x=p.x+d.x*s,z=p.z+d.z*s,b=inBuilding(x,-z);if(b>=0&&BL[b][0]/10+BASE[b]>p.y+d.y*s)sh=1}}const k=(riding?1.32+.62*sh:1.34)+U.uNight.value*.35;expo+=(k-expo)*Math.min(1,dt*1.6);R.toneMappingExposure=expo}if(live&&dyn&&!phone&&(riding||cam.position.y-F.y<130)&&++shF2%3===0)R.shadowMap.needsUpdate=true;U.uFr.value=(U.uFr.value+5.588238)%1000;if(dirty>0)settle=14;if(warm)warm.tick()}
 return drawn};
// draws the picture through the post chain (or straight, when the chain is off)
const render=()=>{R.info.reset();shNow.calls=shNow.triangles=0;SP.begin();if(post)post.render(lastDt,{view:SP.view,riding,ex:expo,dist:riding?5:flying?Math.max(5,cam.position.y-F.y):cam.position.distanceTo(F),blur:blurO??(riding?.62:flying?.5:.32),air:riding?.00009:.00004,eye:cam.position.y});else{SP.view();R.render(S,cam)}SP.done();camStat.calls=R.info.render.calls-shNow.calls;camStat.triangles=R.info.render.triangles-shNow.triangles;{const sc=post?post.scene:R.info.render;camStat.scene={calls:(post?sc.calls:camStat.calls)-(post?shNow.calls:0),triangles:(post?sc.triangles:camStat.triangles)-(post?shNow.triangles:0)};camStat.post={calls:camStat.calls-camStat.scene.calls,triangles:camStat.triangles-camStat.scene.triangles};shAge=shNow.calls?0:shAge+1;shMean.calls+=(shNow.calls-shMean.calls)*.05;shMean.triangles+=(shNow.triangles-shMean.triangles)*.05}if(dirty>0)dirty--;else if(settle>0)settle--;
 SP.end();if(live&&!document.hidden&&qual==='auto')SP.judge(gapT,performance.now()-t00,LV)};
shiny.push(...tq.mats,bmat,fmat,FL.nile.mat,FL.pond.mat,...life.shiny);FL.nile.mat.envMapIntensity=1.;FL.pond.mat.envMapIntensity=1.;bmat.envMapIntensity=fmat.envMapIntensity=.9;post=initPost(R,S,cam,U,{phone,sunDir});if(post){pr=Math.min(devicePixelRatio,touch?1.7:weak?1.25:1.75);R.setPixelRatio(pr);autoQ()}if(o.quality!==undefined&&o.quality!=='auto')setQ(+o.quality);await breath();size();await breath();setTime(o.hour??16.25);await breath();
X.loadSurfaces(U,R,small).then(()=>{shR=0;envAt=0;dirty=3}).catch(e=>console.error(e));if(dt0.name==='laptop')later(()=>X.loadSurfaces(U,R,true,false).then(()=>{shR=0;envAt=0;dirty=3}).catch(e=>console.error(e)),2500);// a laptop gets the small pictures first and the better ones once it is up
lateAt(500,()=>Promise.all([X.loadWalkers(small),X.loadCars(phone)]).then(([w,c])=>{life.real(w,c,X.Swarm);shiny.push(...life.shiny);envAt=0;dirty=3}).catch(e=>console.error(e)));
let marks=null;const lmW={tahrir:TQ,T,S,U,cam,phone,shade,wp,get,rest,mons,gy,dirty:()=>{shR=0;dirty=3}};lateAt(900,()=>initLandmarks(lmW).then(async m=>{marks=world.marks=m;gezP.then(g=>g&&g.marks(m)).then(()=>{shR=0;dirty=3});shiny.push(m.mat);m.mat.envMapIntensity=.9;envAt=0;onF.push(m.frame);dirty=3;shR=0;for(const [h,r] of await get('lm_solid.json')){if(gem.old(r))continue;addB([h,'w','',0,r,9])}}).catch(e=>console.error(e)));
lateAt(3000,()=>initLions({...lmW,world,solid:(h,r)=>addB([h,'w','',0,r,9])}).then(l=>{world.lions=l;shiny.push(l.mat);l.mat.envMapIntensity=1;envAt=0;onF.push(l.frame);shR=0;dirty=3}).catch(e=>console.error(e)));
lateAt(3500,()=>(async()=>{const hb=harb||await loadHarb({get,L,BL,baked:true});onF.push((await hb.start({...lmW,shiny},()=>marks,BL)).frame);envAt=0;emit('ready','harbour')})().catch(e=>console.error(e)));
// the motorcycle, the kite and the sounds are the game's: see moto-module.js and app.js
const gem=initGem({...lmW,world,life,trees:typeof treeD==='undefined'?null:treeD,onFrame:f=>onF.push(f),solid:addB,mats:(...a)=>{for(const m of a){m.envMapIntensity=.9;shiny.push(m)}envAt=0}});
let more=true,giza=null;const gizaDone=[];
// the road to the pyramids arrives a little after the rest; districts:[] without 'giza' leaves it out
if(!want0||want0.includes('giza'))lateAt(5000,()=>loadGiza({gem,world,changed:()=>{shR=0;dirty=3},cam,phone,T,S,U,get,rest,shade,wp,mergeGeometries,mons,gy,life,flatFor:(k,l)=>{flatFor(k,l);if(k==='green')TRS.lawns(l)},flatGeo,bank,bridges,domes,trees,setGround:f=>ground=OU?OU.wrap(f):f,addLand:r=>land.push(...r),onFrame:f=>onF.push(f),near:nearAdd,fogged,
 addSolid:addB,addBuildings:list=>{for(const b of list)addB(b);tick=0}}).then(g=>{giza=g;tick=0;shR=0;dirty=3;emit('giza');emit('ready','giza');g.rest(()=>{tick=0;emit('more')}).then(()=>{more=false;joinLayers();emit('more');emit('done')}).catch(e=>console.error(e))}).catch(e=>{console.error(e);emit('gizaFailed')}),900);else{more=false;joinLayers()}
// first pictures: see warm.js. Browsers that cannot prepare surfaces in the background get them piece by piece instead
if(!/[?&]debug/.test(location.search))R.debug.checkShaderErrors=false;// asking for errors makes the page stand still until each surface is done
F.set(cam.position.x,0,cam.position.z);F.y=gy(F.x,-F.z);if(o.focus)F.copy(o.focus);
SP=initSpeed({R,S,cam,phone});R.info.autoReset=false;{const sr=R.shadowMap.render;R.shadowMap.render=function(...a){const c=R.info.render.calls,q=R.info.render.triangles,r=sr.apply(this,a);shNow.calls=R.info.render.calls-c;shNow.triangles=R.info.render.triangles-q;if(shNow.calls){shStat.calls=shNow.calls;shStat.triangles=shNow.triangles}return r}}if(post)SP.ground(sky);warm=initWarm(R,S,cam,()=>{shR=0;dirty=3;tick=0});if(warm)SP.fresh=warm.see;
{const t1=performance.now();while(warm&&!env.ready()&&performance.now()-t1<20000)await breath()}
if(warm){reflect();envAt=1;await breath();if(post)post.warm(warm);life.show(false);for(const q of culls)q(cam.position);warm.scan();const t0=performance.now();while(warm.left&&performance.now()-t0<60000){await breath();warm.tick();say('Painting the city',.55+.42*warm.part)}}
{const t=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType}),all=S.children.filter(o=>!o.isLight&&o.visible),tone=R.toneMapping;let i=0,t0=performance.now();try{if(!warm){reflect();envAt=1;await breath()}while(i<all.length){for(const o of all)o.visible=false;const n=Math.min(all.length,i+6);R.toneMapping=T.NoToneMapping;R.setRenderTarget(t);for(;i<n;i++){all[i].visible=true;R.render(S,cam);all[i].visible=false;if(performance.now()-t0>50){i++;break}}R.setRenderTarget(null);R.toneMapping=tone;for(const o of all)o.visible=true;if(performance.now()-t0>50){say('Painting the city',(warm?.97:.55)+(warm?.02:.42)*i/all.length);await breath();t0=performance.now()}}}catch(e){console.error(e)}for(const o of all)o.visible=true;R.setRenderTarget(null);R.toneMapping=tone;t.dispose()}

// ---- the city, handed over
const api=createApi({T,gy,BL,BASE,box,grid,gk,GRID,inBuilding,onLand,BS,spires,ST,land,get,L,OC});
if(dt.defer)later(()=>api.load(p=>{emit('ready',p);if(p==='names')emit('names')}).catch(e=>console.error(e)),600);else await api.load(p=>{emit('ready',p);if(p==='names')emit('names')}).catch(e=>console.error(e));// street names and quiet courts are not for the first picture on a light detail

frame(.016,F,cam);render();await breath();fireFirst();warm?.rest();SP.reset();
let audio=null,hostCtx=null,hostOut=null,disposed=false;
// the city's own sound (ambience, horns, the call to prayer): only when asked for, and it starts on the first gesture on the page
const snd=o.sound?initSound({cam,life,gy,inBuilding,onLand,phone:touch,moto:()=>null,riding:()=>false,hour:()=>clock.hour,share:()=>.7,host:true}):null;if(snd)onF.push(snd.frame);
const markers=createMarkers({scene:S,groundAt:api.groundAt,order:100,changed:()=>{dirty=3}});onF.push(c=>markers.tick(performance.now()/1e3,c));
const stats=()=>({camera:{...camStat,scene:{...camStat.scene},post:{...camStat.post}},shadow:{...shStat,age:shAge,mean:{...shMean}}});
const setDetail=d=>{dt=resolveDetail(d&&typeof d==='object'&&!d.name?{...d,name:dt.name}:d,touch,undefined);applyDetail(dt);life.crowd(.7*dt.crowd);life.refreshDetail();tick=0;shR=0;dirty=3;return{...dt}};
const city={hostRenderOrder:100,streaming,setDetail,get detail(){return{...dt}},groundAt:api.groundAt,isWater:api.isWater,waterLevel:api.waterLevel,topAt:api.topAt,insideBuilding:api.insideBuilding,isQuiet:api.isQuiet,solidsNear:api.solidsNear,polesNear:api.polesNear,raycast:api.raycast,streetsNear:api.streetsNear,streetAt:api.streetAt,surfaceAt:api.surfaceAt,placesNear:api.placesNear,landmarks:api.landmarks,kerbAt:api.kerbAt,kerbHeight:api.KERB,removeBuilding:(a,b)=>{const id=api.buildingId(a,b);if(id<0)return null;return removeB([id])[0]||null},
 origin:{lat:30.049,lon:31.241},scene:S,uniforms:U,sun:{dir:sunDir,color:sun.color},get night(){return U.uNight.value},credits:OU?[...CREDITS,...OU.credits]:CREDITS,
 onSolids(f){subs.push(f);return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},onSolidsRemoved:api.onSolidsRemoved,
 // for a host's game: people and traffic. Coordinates in metres, x east, z south
 keepClear(x,z,r){const k=life.keepClear(x,-z,r);return{move:(nx,nz,nr)=>k.move(nx,-nz,nr),remove:k.remove}},
 addPerson({x,z,y,heading=0,look,height,pose,seat}={}){const p=life.addPerson({x,y:-z,at:y,heading,look,height,pose,seat});return{move:(nx,nz,hd,ny)=>p.move(nx,-nz,hd,ny),face:p.face,pose:p.pose,height:p.height,remove:p.remove}},
 react:(x,z,r,kind)=>life.react(x,-z,r,kind),
 marker:o=>markers.add(o),
 setTime,shade:(m,x={})=>shade(m,'',x.instanced?'vP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;':wp,'',''),
 frame,render,beat:now=>SP.beat(now),resize:size,addToPost:ob=>{theirs.add(ob);S.add(ob);return ob},stats,
 get quality(){return qual},setQuality:setQ,on,
 // context and output are made when first asked for (a context made before a gesture is born suspended); setVolume and mute are for the city's own sound and make nothing
get audio(){if(!audio){const mk=()=>{if(!hostCtx){const Ctx=window.AudioContext||window.webkitAudioContext;hostCtx=new Ctx({latencyHint:'balanced'});hostOut=hostCtx.createGain();hostOut.connect(hostCtx.destination)}};audio={get context(){mk();return hostCtx},get output(){mk();return hostOut},setVolume:v=>{snd&&snd.setVolume(v)},mute:m=>{snd&&snd.mute(m)},get volume(){return snd?snd.volume:1},get muted(){return snd?snd.muted:false}}}return audio},
 near:(x,z,r)=>life.around(x,-z,r),
 dispose(){if(disposed)return;disposed=true;athan.stop();if(snd)snd.dispose();emit('dispose');for(const ch of[...S.children])if(!pre.has(ch)&&!theirs.has(ch)){S.remove(ch);ch.traverse(q=>{q.geometry&&q.geometry.dispose&&q.geometry.dispose();const m=q.material;for(const x of Array.isArray(m)?m:m?[m]:[]){for(const k in x){const v=x[k];if(v&&v.isTexture)v.dispose()}x.dispose&&x.dispose()}})}
  post&&post.dispose&&post.dispose();T.Frustum.prototype.intersectsObject=io0;delete S.updateMatrixWorld;R.shadowMap.render=sm0;S.fog=fog0;S.environment=null;if(envT)envT.dispose&&envT.dispose();if(hostCtx)hostCtx.close().catch(()=>{})}};
// what the game, which lives on the same pieces, may reach: not part of the interface, and free to change
city.core={removeB,S,R,cam,spires,U,L,BL,BASE,box,grid,gk,GRID,ST,world,life,TRS,BS,BR,get tq(){return tq},get gez(){return gez},AD:world.ads,LT,gem,tiles,meshes,mons,onF,shiny,land,cnt,gy,inBuilding,onLand,shade,wp,get,rest,breath,stream,hemi,sun,sunDir,
 lmW,mergeGeometries,nearAdd,flatFor,flatGeo,bank,domes,TQ,treeD,X,
 get post(){return post},get giza(){return giza},get more(){return more},get SP(){return SP},get warm(){return warm},get marks(){return marks},get lite(){return lite},get oops(){return oopsN},get scl(){return scl},get dyn(){return dyn},set dyn(v){dyn=v;if(!v)life.lighten()},get expo(){return expo},set expo(v){expo=v},get drawn(){return drawn},get tick(){return tick},
 redraw:(sh=true,e=false)=>{if(sh)shR=0;if(e)envAt=0;dirty=3},weak,touch,phone,calm};
return city}
