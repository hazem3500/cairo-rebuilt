// Street cats: one modelled body with a full skeleton, nine baked movements and eight coats.
import {fetch} from './base.js';
// Poses are blended here, each cat's bones go to the graphics card in one small picture, and Swarm draws them all in two calls.
import {rg,ri} from './lod.js';
import * as T from 'three';
import {keepAlpha} from './post.js';
const inflate=async b64=>{const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const VH=`uniform highp sampler2D uBone;attribute vec4 aS,dA,dB,dC,dD;attribute vec3 iA;attribute vec4 iM;varying vec2 vT,vU;varying vec4 vI,vRest;varying vec3 vTint;varying float vAo;
vec3 oct(float w){if(w<0.)w+=65536.;float a=floor(w/256.);vec2 e=vec2(a,w-a*256.)/255.*2.-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
`;
// blended bones (m), the leading bone (l), and how folded the body is (k: sit, loaf, sphinx, bow)
const GET=`int row=int(iM.x+.5);vec4 m0=vec4(0.),m1=m0,m2=m0,l0=m0,l1=m0,l2=m0;for(int i=0;i<4;i++){float s=aS[i],b=floor(s/1024.),w=(s-b*1024.)*.001;if(w<=0.&&i>0)continue;int c=int(b)*3;vec4 a0=texelFetch(uBone,ivec2(c,row),0),a1=texelFetch(uBone,ivec2(c+1,row),0),a2=texelFetch(uBone,ivec2(c+2,row),0);if(i==0){l0=a0;l1=a1;l2=a2;}m0+=a0*w;m1+=a1*w;m2+=a2*w;}
vec4 kf=texelFetch(uBone,ivec2(NBONE*3,row),0);`;
const NRM=`vec3 objectNormal=normalize(vec3(dot(m0.xyz,normal),dot(m1.xyz,normal),dot(m2.xyz,normal)));{vec3 q=vec3(0.);if(kf.x>0.)q+=oct(dA.w)*kf.x;if(kf.y>0.)q+=oct(dB.w)*kf.y;if(kf.z>0.)q+=oct(dC.w)*kf.z;if(kf.w>0.)q+=oct(dD.w)*kf.w;objectNormal=normalize(objectNormal*max(0.,1.-dot(kf,vec4(1.)))+vec3(dot(l0.xyz,q),dot(l1.xyz,q),dot(l2.xyz,q)));}`;
const POS=`vec3 transformed;{vec4 p=vec4(position,1.);vec3 d=(dA.xyz*kf.x+dB.xyz*kf.y+dC.xyz*kf.z+dD.xyz*kf.w)*PSCALE;transformed=vec3(dot(m0,p),dot(m1,p),dot(m2,p))+vec3(dot(l0.xyz,d),dot(l1.xyz,d),dot(l2.xyz,d));}`;
const VARY=`{vec2 u=uv;float f=step(6.,u.x),ao=0.;u.x-=8.*f;if(u.x>=0.&&u.x<=1.5){ao=floor(u.y*.25);u.y-=ao*4.;}vU=u;vI=iM;vTint=iA;vRest=vec4(position,dot(kf,vec4(1.)));vAo=ao/31.*min(1.,kf.x+kf.y+kf.z);float c=floor(iM.y+.5);if(u.x<0.||u.x>1.5)u=mix(uLid.xy,uLid.zw,f);vT=f>.5?vec2(c+u.x,8.+u.y)*vec2(.0625,1./9.):vec2(mod(c,4.)+u.x,floor(c*.25)+u.y)*vec2(.25,4./9.);}`;
const FRAG=`{if(fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr,vec2(.06711056,.00583715))))>vFd)discard;
 vec3 c=texture2D(uCat,vT).rgb;float px=length(fwidth(vRest.xyz)),cl=1.-smoothstep(.0006,.0035,px),nv=abs(dot(normalize(vNormal),normalize(vViewPosition))),cn=floor(vI.y+.5);
 if(vU.x<-.5){float t=vU.y;c=cn==4.?vec3(.16):vec3(.80,.78,.72);if(h21(gl_FragCoord.xy+uFr)>.0009*(1.2-t)/max(px,.0004))discard;gR=.45;}
 else if(vU.x>1.5){vec2 e=(vU-vec2(3.,0.))/.9;float r=length(e),nt=smoothstep(.15,.75,uNight),lid=mix(1.05,-.72,vI.w),low=mix(-1.05,-.62,vI.w);
  if(e.y>lid||e.y<low){c*=.80+.2*smoothstep(.0,.12,abs(e.y-lid));gR=.8;}else{
   float hu=fract(vI.z*7.13+cn*.37);vec3 ir=hu<.45?vec3(.44,.45,.11):hu<.72?vec3(.60,.36,.07):hu<.9?vec3(.30,.37,.17):vec3(.52,.50,.24);ir*=(.72+.55*smoothstep(.1,.75,r))*(.86+.28*h21(vec2(floor(atan(e.y,e.x)*24.),cn)));ir=mix(ir,ir*.35,smoothstep(.70,.82,r));
   float w=mix(.115,.56,nt),pu=smoothstep(.06,-.03,abs(e.x)/w*.16+e.y*e.y*mix(.42,.30/.56,nt)-.16);c=mix(ir,vec3(.004),pu);c*=mix(1.,.45,smoothstep(.05,.62,e.y));gR=.045;eyeP=pu*step(.5,uNight*2.);}}
 else{c*=vTint;float h=dot(c,vec3(.3,.6,.1));if(cl>.05){vec2 dx=dFdx(vT),dy=dFdy(vT);float tx=.0009,mx=max(1.,tx/length(dx)),my=max(1.,tx/length(dy));gD+=vec2(dot(texture2D(uCat,vT+dx*mx).rgb*vTint,vec3(.3,.6,.1))-h,dot(texture2D(uCat,vT+dy*my).rgb*vTint,vec3(.3,.6,.1))-h)/vec2(mx,my)*.0035*cl;}
  if(vI.z>.72&&vRest.y>.316&&distance(vRest.yz,vec2(.3275,.2335+.004*fract(vI.z*37.)))<.0058&&vRest.x*(fract(vI.z*91.)-.5)>0.)discard; // an old nick in one ear
  float st=ns(vRest.xy*1400.+vRest.z*900.);if(cl>.05&&vRest.w<.02&&nv<(.02+.11*st)*cl&&vRest.y<.286)discard; // short fur breaks up the outline
  c*=(1.+.45*pow(1.-nv,2.5))*(1.-.5*vAo);gS=.6;gR=.80;}
 diffuseColor.rgb=c;gS=.55;}`;
const EMIT=`totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.70)*.10*uNight;if(eyeP>.01){vec3 a=normalize(vP-cameraPosition);float g=pow(max(0.,dot(normalize(vNormal),normalize(vViewPosition))),3.),s=.22*uNight;if(uHL.w>0.){vec3 q=vP-uHL.xyz;float d=length(q);q/=d;s+=smoothstep(.93,.995,dot(q,a))*smoothstep(.55,.95,dot(q,uHD))*uHL.w*1.5*smoothstep(80.,8.,d);}totalEmissiveRadiance+=mix(vec3(.45,1.,.38),vec3(1.,.62,.25),step(.72,fract(vI.z*5.3)))*s*g*eyeP;}`;
export async function loadCats({phone}){
 const [j,b]=await Promise.all([fetch('cats.json').then(r=>{if(!r.ok)throw Error('cats');return r.json()}),fetch('cats.webp').then(r=>{if(!r.ok)throw Error('cats');return r.blob()})]);
 const buf=await inflate(j.b64),hl=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),o0=4+hl,NB=H.names.length;
 const im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',...(phone?{resizeWidth:1024,resizeHeight:576,resizeQuality:'high'}:{})});
 const geo=H.lods.map(([o,nv,ni],l)=>{let p=o0+o;const g=new T.BufferGeometry(),q=new Int16Array(buf,p,nv*3),P=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)P[i]=q[i]/H.scale;p+=nv*6;g.setAttribute('position',new T.BufferAttribute(P,3));
  const n=new Int8Array(buf.slice(p,p+nv*4));p+=nv*4;const N=new Float32Array(nv*3),AO=new Float32Array(nv);for(let i=0;i<nv;i++){for(let k=0;k<3;k++)N[i*3+k]=n[i*4+k]/127;AO[i]=n[i*4+3]/127}g.setAttribute('normal',new T.BufferAttribute(N,3));const u=new Int16Array(buf.slice(p,p+nv*4)),U=new Float32Array(nv*2);p+=nv*4;for(let i=0;i<nv;i++){U[i*2]=u[i*2]/8192+(l?8:0);U[i*2+1]=u[i*2+1]/8192+(U[i*2]<-.5||U[i*2]>1.5&&U[i*2]<6||U[i*2]>9.5?0:4*Math.round(AO[i]*31))}g.setAttribute('uv',new T.BufferAttribute(U,2));
  g.setAttribute('aS',new T.BufferAttribute(new Uint16Array(buf.slice(p,p+nv*8)),4));p+=nv*8;for(const k of['dA','dB','dC','dD']){g.setAttribute(k,new T.BufferAttribute(new Int16Array(buf.slice(p,p+nv*8)),4));p+=nv*8}p+=(4-(p-o0)%4)%4;g.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(p,p+ni*2)),1));return g});
 const clips={};H.clips.forEach(([n,F,fps,lp,o])=>clips[n]={n,F,fps,lp,d:new Int16Array(buf.slice(o0+o,o0+o+F*(NB*4+9)*2))});return{H,NB,geo,clips,im}}
// ---- one cat's body: which movement it is in, how it blends into the next, and where its bones are
const FOLD={sit:0,groom:0,loaf:1,lie:2,stretch:3},ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function rig({H,NB,clips},rows){
 const W=NB*3+1,data=new Float32Array(W*rows*4),tex=new T.DataTexture(data,W,rows,T.RGBAFormat,T.FloatType);tex.needsUpdate=true;
 const R=H.rest,S=NB*4+9,A=new Float32Array(S),B=new Float32Array(S),q=new Float32Array(NB*4),p=new Float32Array(NB*3),ix=n=>H.names.indexOf(n),nk=ix('neck1'),nk2=ix('neck2'),hd=ix('head'),eL=ix('earL'),eR=ix('earR'),t4=ix('tail4'),sL=ix('scapL'),sR=ix('scapR'),toes=['toeL','toeR','tohL','tohR'].map(ix);
 const samp=(c,t,O)=>{let f=c.lp?(t-Math.floor(t))*c.F:Math.min(.9999,Math.max(0,t))*(c.F-1);const a=f|0,b=c.lp?(a+1)%c.F:Math.min(c.F-1,a+1),k=f-a,d=c.d,x=a*S,y=b*S;for(let i=0;i<S;i++)O[i]=d[x+i]+(d[y+i]-d[x+i])*k};
 const foldOf=(n,t)=>n==='stretch'?ease(t/.3)*(1-ease((t-.72)/.26)):1;
 // o: a,ta current movement and place in it; b,tb the one being left; k blend 0..1; yaw,pit,rol head turn; ear, flick, blink; ks kitten proportions
 const pose=(i,o)=>{samp(clips[o.a],o.ta,A);const e=o.k<1?ease(o.k):1;if(e<1){samp(clips[o.b],o.tb,B);for(let j=0;j<NB;j++){const z=j*4,s=A[z]*B[z]+A[z+1]*B[z+1]+A[z+2]*B[z+2]+A[z+3]*B[z+3]<0?-1:1;for(let m=0;m<4;m++)A[z+m]=B[z+m]*s*(1-e)+A[z+m]*e}for(let m=NB*4;m<S;m++)A[m]=B[m]*(1-e)+A[m]*e}
  const T0=NB*4,inv=1/H.scale,row=i*W*4,ks=o.ks||1;let low=9;
  for(let j=0;j<NB;j++){const z=j*4,pr=H.par[j];let x=A[z],y=A[z+1],w=A[z+2],v=A[z+3],l=1/Math.sqrt(x*x+y*y+w*w+v*v);x*=l;y*=l;w*=l;v*=l;
   if((j===eL||j===eR)&&o.ear){const s=o.ear*(j===eL?.5:-.5)*((j===eL)===(o.ear>0)?1:.15),c=Math.cos(s*.5),h=Math.sin(s*.5),X=x*c-w*h,Y=y*c+v*h,Z=w*c+x*h,V=v*c-y*h;x=X;y=Y;w=Z;v=V}
   if(j>=t4&&j<t4+4&&o.flick){const h=o.flick*.5,X=x-w*h,Y=y+v*h,Z=w+x*h,V=v-y*h,g=1/Math.hypot(X,Y,Z,V);x=X*g;y=Y*g;w=Z*g;v=V*g}
   if(pr<0){q[z]=x;q[z+1]=y;q[z+2]=w;q[z+3]=v;p[0]=R[0]+A[T0]*inv;p[1]=R[1]+A[T0+1]*inv;p[2]=R[2]+A[T0+2]*inv}
   else{const a=pr*4,X=q[a],Y=q[a+1],Z=q[a+2],V=q[a+3];q[z]=V*x+X*v+Y*w-Z*y;q[z+1]=V*y-X*w+Y*v+Z*x;q[z+2]=V*w+X*y-Y*x+Z*v;q[z+3]=V*v-X*x-Y*y-Z*w;
    let ox=R[j*3]-R[pr*3],oy=R[j*3+1]-R[pr*3+1],oz=R[j*3+2]-R[pr*3+2];if(j===sL||j===sR){const m=T0+(j===sL?3:6);ox+=A[m]*inv;oy+=A[m+1]*inv;oz+=A[m+2]*inv}if(ks!==1&&(j===eL||j===eR)){ox*=ks;oy*=ks;oz*=ks}
    const tx=2*(Y*oz-Z*oy),ty=2*(Z*ox-X*oz),tz=2*(X*oy-Y*ox);p[j*3]=p[pr*3]+ox+V*tx+Y*tz-Z*ty;p[j*3+1]=p[pr*3+1]+oy+V*ty+Z*tx-X*tz;p[j*3+2]=p[pr*3+2]+oz+V*tz+X*ty-Y*tx}
   if((j===nk||j===nk2||j===hd)&&(o.yaw||o.pit||o.rol)){const f=j===hd?.40:.30,ya=o.yaw*f*.5,pa=o.pit*f*.5,ra=o.rol*(j===hd?.8:.1)*.5,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pa),sp=Math.sin(pa),cr=Math.cos(ra),sr=Math.sin(ra);
    const X=cy*sp*cr+sy*cp*sr,Y=sy*cp*cr-cy*sp*sr,Z=cy*cp*sr-sy*sp*cr,V=cy*cp*cr+sy*sp*sr,a=q[z],b=q[z+1],c=q[z+2],d=q[z+3];q[z]=V*a+X*d+Y*c-Z*b;q[z+1]=V*b-X*c+Y*d+Z*a;q[z+2]=V*c+X*b-Y*a+Z*d;q[z+3]=V*d-X*a-Y*b-Z*c}}
  if(e<1)for(const t of toes)low=Math.min(low,p[t*3+1]);const up=low<.0118?.0118-low:0; // while changing pose a paw may not sink into the street
  for(let j=0;j<NB;j++){const z=j*4,x=q[z],y=q[z+1],w=q[z+2],v=q[z+3],s=j===hd||j===eL||j===eR?ks:1,o4=row+j*12,rx=R[j*3],ry=R[j*3+1],rz=R[j*3+2];
   const a=(1-2*(y*y+w*w))*s,b=2*(x*y-w*v)*s,c=2*(x*w+y*v)*s,d=2*(x*y+w*v)*s,e1=(1-2*(x*x+w*w))*s,f=2*(y*w-x*v)*s,g=2*(x*w-y*v)*s,h=2*(y*w+x*v)*s,k=(1-2*(x*x+y*y))*s;
   data[o4]=a;data[o4+1]=b;data[o4+2]=c;data[o4+3]=p[j*3]-a*rx-b*ry-c*rz;data[o4+4]=d;data[o4+5]=e1;data[o4+6]=f;data[o4+7]=p[j*3+1]+up-d*rx-e1*ry-f*rz;data[o4+8]=g;data[o4+9]=h;data[o4+10]=k;data[o4+11]=p[j*3+2]-g*rx-h*ry-k*rz}
  const z=row+NB*12;data[z]=data[z+1]=data[z+2]=data[z+3]=0;const fa=FOLD[o.a],fb=FOLD[o.b];if(fa!==undefined)data[z+fa]+=e*foldOf(o.a,o.ta);if(fb!==undefined&&e<1)data[z+fb]+=(1-e)*foldOf(o.b,o.tb)};
 return{tex,pose,W}}
export function catMaterials({shade,phone},C,tex){const {im,H,NB}=C,map=new T.Texture(im);Object.assign(map,{flipY:false,colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:phone?2:4,needsUpdate:true});
 const u={uBone:{value:tex},uCat:{value:map},uLid:{value:new T.Vector4(...H.lid)}},def=s=>s.replaceAll('NBONE',NB).replaceAll('PSCALE',(1/H.scale).toExponential(6));
 const patch=(s,main)=>{Object.assign(s.uniforms,u);s.vertexShader=def(VH)+(main?'uniform vec4 uLid;\n':'')+s.vertexShader.replace('#include <beginnormal_vertex>',def(GET)+NRM+(main?'\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif\n':'')).replace('#include <begin_vertex>',(s.vertexShader.includes('#include <beginnormal_vertex>')&&main?'':def(GET))+def(POS)+(main?VARY:'if(uv.x<-.5)transformed*=0.;'))};
 const m=shade(new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}),'attribute float iF;attribute vec3 iV;varying vec3 vMv;varying float vFd;\n','vMv=iV;vFd=iF;vP=(instanceMatrix*vec4(transformed,1.)).xyz;','uniform sampler2D uCat;varying vec2 vT,vU;varying vec4 vI,vRest;varying vec3 vTint;varying float vFd,vAo;float eyeP=0.;\n',FRAG,EMIT),o=m.onBeforeCompile;m.defines.MOVING='';m.onBeforeCompile=s=>{o(s);patch(s,true)};m.customProgramCacheKey=()=>'cats';
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=s=>patch(s,false);depth.customProgramCacheKey=()=>'catsd';return{m,depth,map}}
// ---- the cats of the street: where they settle, what they do, and whom they avoid
const TINT=[[1,1,1],[1,.97,.93],[.93,.90,.87],[1.06,1.04,1.02],[.98,.92,.84]],COATS=[0,0,0,1,1,1,2,2,2,3,3,4,5,5,6,6,7,7];
const WALK=.46,TROT=.70; // ground covered by one full cycle of steps, metres
// a soft pool of shade under each cat
const blob=(S,n)=>{const p=[0,0,0],c=[0,0,0,1],ix=[],K=16;for(const [r,a] of[[.45,.86],[.75,.34],[1,0]])for(let i=0;i<K;i++){p.push(Math.cos(i/K*6.2832)*r,0,Math.sin(i/K*6.2832)*r);c.push(0,0,0,a)}for(let i=0;i<K;i++){const j=(i+1)%K;ix.push(0,1+j,1+i);for(const o of[1,1+K])ix.push(o+i,o+j,o+K+j,o+i,o+K+j,o+K+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(ix);const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),n);m.frustumCulled=false;m.renderOrder=22;keepAlpha(m.material);m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);return m};
export async function initCats({world,life,Swarm}){const {S,phone,gy,inBuilding,onLand,L}=world,K=world.lk,C=await loadCats({phone}),NC=ri(phone,26,54),NK=3,N=NC+NK,G=rig(C,N),mt=catMaterials(world,C,G.tex);
 const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),herd=new Swarm(S,[C.geo],mt.m,N,{near:ri(phone,6,11),far:ri(phone,85,150),depth:mt.depth,cast:!phone}),sh=blob(S,N),cats=[];
 // places that feed cats
 const food=[];for(const s of L.signs[0])if(s[6]==='cafe'||s[6]==='restaurant'||s[6]==='fast_food')food.push([s[0]/10,s[1]/10,s[2]/100,s[3]/100]);world.catSpots=food;
 for(let i=0;i<N;i++){const kit=i>=NC,o={i,kit,x:1e6,y:0,a:0,s:kit?rnd(.44,.52):rnd(.92,1.10),ks:kit?1.26:1,a0:0,v:0,want:0,tu:undefined,st:'sit',t:rnd(2,20),left:0,shy:rnd(),ph:rnd(),yaw:0,pit:0,rol:0,ty:0,tp:0,lk:rnd(3),ear:0,et:rnd(4),flick:0,ft:rnd(6),bl:0,bt:rnd(5),ta:rnd(),tb:0,k:1,kd:1,f:0,pet:0,under:0,mode:0};o.p={a:'sit',ta:rnd(),b:'sit',tb:0,k:1,yaw:0,pit:0,rol:0,ear:0,flick:0,ks:o.ks};cats.push(o);
  const t=TINT[Math.random()*TINT.length|0];herd.A.iA.setXYZ(i,...t);herd.A.iM.setXYZW(i,i,COATS[Math.random()*COATS.length|0],Math.random(),0);herd.mats[i*16+5]=0}
 const say=(o,n,d=.45,at)=>{const p=o.p;if(p.a===n&&n!=='stretch')return;p.b=p.a;p.tb=p.ta;p.a=n;p.ta=at??(n==='groom'||n==='stretch'?0:Math.random());p.k=0;o.kd=1/d};
 const go=(o,st,t)=>{const was=o.st;o.st=st;o.left=t;if(st==='walk')say(o,'walk',.3);else if(st==='trot')say(o,'trot',was==='walk'?.2:.26);else{o.want=0;say(o,st,st==='stand'?(was==='walk'||was==='trot'?.32:.75):st==='sit'?(was==='groom'?.6:.8):st==='stretch'?.55:st==='groom'?.7:1.05)}};
 const next=o=>{const r=Math.random();if(o.under){go(o,o.st==='loaf'?'lie':'loaf',rnd(25,80));return}switch(o.st){
  case'walk':case'trot':go(o,'stand',rnd(.8,2.6));break;
  case'stand':r<.42?go(o,'sit',rnd(7,24)):r<.54?go(o,'loaf',rnd(18,60)):r<.62?go(o,'lie',rnd(18,60)):(o.tu=o.a+rnd(-1.5,1.5),go(o,'walk',rnd(3,9)));break;
  case'sit':r<.38?go(o,'groom',4.8*(1+(Math.random()*2|0))):r<.60?go(o,'loaf',rnd(18,50)):go(o,'stand',rnd(.6,1.6));break;
  case'groom':go(o,'sit',rnd(5,18));break;case'loaf':case'lie':r<.6?go(o,'stretch',3.5):go(o,'stand',rnd(.6,2));break;case'stretch':o.tu=o.a+rnd(-.9,.9);go(o,'walk',rnd(3,8));break;default:go(o,'stand',1)}};
 const free=(X,Y)=>inBuilding(X,Y)<0&&onLand(X,Y)&&!K.solid(X,Y,.12)&&!K.near(K.H1,X,Y,2,p=>Math.hypot(p.px-X,p.py-Y)<.40);
 const settle=(o,X,Y,a)=>{o.x=X;o.y=Y;o.a=a;o.pet=0;o.v=o.want=0;o.tu=undefined;o.under=0;const r=Math.random(),st=r<.30?'sit':r<.44?'loaf':r<.54?'lie':r<.68?'groom':r<.78?'stand':'walk';o.st=st;o.left=st==='stand'?rnd(1,3):st==='walk'?rnd(2,8):st==='groom'?rnd(2,9):rnd(4,30);const p=o.p;p.a=p.b=st;p.ta=Math.random();p.k=1;o.v=o.want=st==='walk'?.55:0;if(st==='walk')o.tu=a};
 // a new cat appears only where nobody is looking: by a wall, near a cafe or a grill, or under a parked car
 const seed=(o,x,y,R,fr)=>{for(let t=0;t<(fr?10:2);t++){const r=Math.random();let X,Y,a=rnd(6.283),un=0;
   if(r<.30&&food.length){const c=o.near||(o.near=[]);if(o.nx===undefined||Math.hypot(o.nx-x,o.ny-y)>30){o.nx=x;o.ny=y;c.length=0;for(const f of food)if(Math.hypot(f[0]-x,f[1]-y)<R)c.push(f)}if(!c.length)continue;const f=c[Math.random()*c.length|0],d=rnd(.5,1.7),w=rnd(-3.2,3.2);X=f[0]+f[2]*d-f[3]*w;Y=f[1]+f[3]*d+f[2]*w;a=Math.atan2(f[2],-f[3])+rnd(-1,1)}
   else if(r<.40&&K.parked.length){const c=K.parked[Math.random()*K.parked.length|0],sd=Math.random()<.5?1:-1,sn=Math.sin(c.a),cs=-Math.cos(c.a),f=rnd(-.55,.55),l=.60*sd;X=c.px+sn*f+cs*l;Y=c.py+cs*f-sn*l;a=Math.atan2(cs*sd,sn*sd)+rnd(-.22,.22);un=1;if(cats.some(q=>q!==o&&Math.hypot(q.x-X,q.y-Y)<1.2))continue}
   else{const k=K.draw(K.candP);if(k<0)return;const e=K.E[k];if(e.br)continue;const s=rnd(e.len),sd=Math.random()<.5?-1:1,q=K.at(e,s),w=(Math.max(0,K.roomAt(e,s,sd)+(Math.random()<.6?.10:-.3)))*sd;X=q[0]-q[4]*w;Y=q[1]+q[3]*w;a=Math.atan2(q[4]*sd,q[3]*sd)+rnd(-1.4,1.4)}
   const d=Math.hypot(X-x,Y-y);if(d>R||inBuilding(X,Y)>=0||!onLand(X,Y)||!un&&!free(X,Y)||!K.enter(X,Y,d,R,.4,.5,fr))continue;settle(o,X,Y,a);if(un){o.under=1;o.st=Math.random()<.6?'loaf':'lie';o.p.a=o.p.b=o.st;o.left=rnd(20,80)}
   if(o.i===0){const on=Math.random()<.4;for(let j=NC;j<N;j++){const c=cats[j];c.x=1e6;if(on){if(o.st==='walk'){go(o,'sit',20);o.p.k=1}const g=rnd(6.28),u=rnd(.32,.6);if(free(X+Math.cos(g)*u,Y+Math.sin(g)*u))settle(c,X+Math.cos(g)*u,Y+Math.sin(g)*u,rnd(6.28))}}}return}};
 let fr0=0,me=null;
 const step=(o,dt,cx,cy)=>{const w=o.want;o.v+=Math.max(-3.2*dt,Math.min(2.6*dt,w-o.v));if(w===0&&o.v<.08)o.v=0;if(o.tu!==undefined&&(o.v>.05)){let d=o.tu-o.a;d=Math.atan2(Math.sin(d),Math.cos(d));const m=(o.st==='trot'?4.2:2.4)*dt;o.a+=Math.max(-m,Math.min(m,d))}
  if(o.v>0){const s=Math.sin(o.a),c=-Math.cos(o.a),r=.34*o.s;let ok=free(o.x+s*(r+o.v*.18),o.y+c*(r+o.v*.18));if(o.under){ok=inBuilding(o.x+s*r,o.y+c*r)<0;if(!K.solid(o.x,o.y,.2))o.under=0}
   if(ok){o.x+=s*o.v*dt;o.y+=c*o.v*dt;o.stuck=0}else{o.stuck=(o.stuck||0)+dt;let f=false;for(const t of o.shy<.5?[.7,-.7,1.4,-1.4,2.3,-2.3]:[-.7,.7,-1.4,1.4,-2.3,2.3])if(free(o.x+Math.sin(o.a+t)*(r+.12),o.y-Math.cos(o.a+t)*(r+.12))){o.tu=o.a+t;o.a+=Math.sign(t)*2.6*dt;f=true;break}o.v=Math.max(f?.12:0,o.v-4*dt);if(!f&&o.stuck>.6){o.want=0;if(o.st==='walk'||o.st==='trot')go(o,'stand',1)}}}};
 const update=(dt,F,walking,cam,pl,fre)=>{me=pl;const x=F.x,y=-F.z,e=cam.matrixWorld.elements,cx=e[12],cy=-e[14],cz=e[13],R0=K.R0,RK=walking?Math.min(ri(phone,58,74),R0):R0*.8;fr0++;
  for(const o of cats){if(Math.hypot(o.x-x,o.y-y)>RK){o.x=1e6;if(!o.kit)seed(o,x,y,RK*.99,fre)}if(o.x>9e5){herd.mats[o.i*16+5]=0;K.hide(sh,o.i);continue}
   const dm=me?Math.hypot(me.x-o.x,me.y-o.y):1e9,spd=me?Math.abs(me.v):0,p=o.p,still=o.st!=='walk'&&o.st!=='trot';
   // a motorcycle bearing down: up and away to the side
   if(me&&spd>1.2&&dm<2.2+spd*.75&&o.st!=='trot'){const sg=me.v<0?-1:1,hx=Math.sin(me.a)*sg,hy=-Math.cos(me.a)*sg,rx=o.x-me.x,ry=o.y-me.y,al=rx*hx+ry*hy,la=rx*hy-ry*hx;if(al>-.5&&Math.abs(la)<1.7){const s=la>0?1:-1;o.tu=Math.atan2(hy*s+hx*.35,hx*s-hy*.35);o.pet=0;go(o,'trot',rnd(1.1,2.2));o.want=rnd(1.8,2.4)*Math.sqrt(o.s)}}
   // the rider has stopped: a bold cat comes over to say hello
   else if(me&&spd<.25&&dm<7&&o.shy<.34&&!o.kit&&o.pet<=0&&!o.under&&(o.hi===undefined||o.hi<=0)){if(dm>1.15){o.tu=Math.atan2(me.x-o.x,o.y-me.y);if(still&&o.st!=='stretch'){if(o.left>1.5&&o.st!=='stand')o.left=rnd(.2,1.5);else if(o.st==='stand'&&p.k>=1){go(o,'walk',6)}}else if(o.st==='walk')o.left=Math.max(o.left,.6)}else{o.hi=rnd(25,60);o.want=0;go(o,Math.random()<.5?'pet':'sit',rnd(4,7))}}
   if(o.hi>0)o.hi-=dt;
   if(o.kit&&still&&o.x<9e5){const m=cats[0],d=Math.hypot(m.x-o.x,m.y-o.y);if(m.x>9e5){o.x=1e6;continue}if(d>1.1&&p.k>=1&&o.st!=='walk'){o.tu=Math.atan2(m.x-o.x,o.y-m.y);go(o,d>2.5?'trot':'walk',Math.min(3,d*.9))}}
   o.left-=dt;if(o.pet>0){o.pet-=dt;if(o.pet<=0&&o.st==='pet')go(o,'sit',rnd(5,12))}else if(o.left<0)next(o);
   if(o.st==='walk')o.want=(o.kit?.42:.62)*Math.sqrt(o.s);else if(o.st!=='trot')o.want=0;
   if((o.st==='walk'||o.st==='trot')&&o.v<.05&&p.k<.55){}else step(o,dt,cx,cy);
   // steps are driven by the ground covered, so a planted paw stays planted
   if(p.k<1)p.k=Math.min(1,p.k+dt*o.kd);const adv=n=>{const c=C.clips[n];return n==='walk'?Math.max(o.v,.10)*dt/(WALK*o.s):n==='trot'?Math.max(o.v,.5)*dt/(TROT*o.s):dt*c.fps/c.F};p.ta+=adv(p.a);if(p.k<1)p.tb+=adv(p.b);if(p.ta>1&&p.a!=='stretch')p.ta-=1;if(p.tb>1&&p.b!=='stretch')p.tb-=1;
   const dc=Math.hypot(o.x-cx,o.y-cy,cz-gy(o.x,o.y)),clear=me?K.clr(o.x,o.y,.45):1,fd=K.ramp(Math.hypot(o.x-x,o.y-y),RK)*K.ramp(dc,herd.far)*clear;
   if(fd<=0){herd.mats[o.i*16+5]=0;K.hide(sh,o.i);continue}
   // head, ears, tail and eyelids have a life of their own
   if(dc<30){o.lk-=dt;const busy=o.st==='groom'||o.st==='stretch';if(o.lk<0){o.lk=rnd(1.2,4.5);const r=Math.random(),q=me||{x:cx,y:cy,z:cz};let ty=0,tp=0;if(!busy){if(r<.5&&Math.hypot(q.x-o.x,q.y-o.y)<9||o.pet>0){const d=Math.atan2(q.x-o.x,o.y-q.y)-o.a;ty=Math.atan2(Math.sin(d),Math.cos(d));tp=-Math.min(.55,Math.atan2((me?1.5:Math.max(0,cz-gy(o.x,o.y)))-.25,Math.max(.8,Math.hypot(q.x-o.x,q.y-o.y))));if(Math.abs(ty)>1.35){ty*=.3;tp*=.3}}else if(r<.85){ty=rnd(-.9,.9);tp=rnd(-.15,.25)}}if(o.st==='walk'||o.st==='trot'){ty*=.45;tp*=.4}o.ty=ty;o.tp=tp}
    const k=Math.min(1,dt*(busy?6:3.6));o.yaw+=((busy?0:o.ty)-o.yaw)*k;o.pit+=((busy?0:o.tp)-o.pit)*k;const rub=o.pet>0&&o.st!=='pet'?ease(o.pet)*ease((6.5-o.pet)*1.5):0;p.yaw=o.yaw+rub*.35*Math.sin(o.pet*3.1);p.pit=o.pit*(1-rub*.4)-rub*.30;p.rol=rub*.38*Math.sin(o.pet*3.1+.6);
    o.et-=dt;if(o.et<-.28){o.et=rnd(1.5,7);o.es=Math.random()<.5?1:-1}p.ear=o.et<0?Math.sin(-o.et/.28*Math.PI)*.55*o.es:0;o.ft-=dt;if(o.ft<-1.4)o.ft=rnd(2,9);p.flick=o.ft<0&&!busy?Math.sin(-o.ft/1.4*Math.PI)*Math.sin(-o.ft*9)*.17:0;
    o.bt-=dt;if(o.bt<-.16)o.bt=rnd(2.2,7);const doze=(o.st==='loaf'||o.st==='lie')&&o.ph<.45&&dm>4?1:0,shut=Math.max(o.bt<0?1:0,o.pet>0?.86*ease(o.pet):0,doze*.95,o.st==='groom'?.55:0);o.bl+=(shut-o.bl)*Math.min(1,dt*(o.bt<0?30:5));herd.A.iM.a[o.i*4+3]=o.bl}else{p.yaw=p.pit=p.rol=p.ear=p.flick=0}
   if(dc<22||(fr0+o.i)%(dc<50?2:5)===0||!o.seen){G.pose(o.i,p);o.seen=1}
   const z=gy(o.x,o.y);herd.fd[o.i]=fd;K.place(herd,o.i,o.x,z+.010,-o.y,o.a,o.s);const fo=G.tex.image.data[o.i*G.W*4+C.NB*12]+G.tex.image.data[o.i*G.W*4+C.NB*12+1]+G.tex.image.data[o.i*G.W*4+C.NB*12+2];K.place(sh,o.i,o.x,z+.012,-o.y,o.a,[(.13+.05*fo)*o.s*fd,1,(.33-.07*fo)*o.s*fd])}
  G.tex.needsUpdate=true;sh.instanceMatrix.needsUpdate=true;herd.flush(cam)};
 // stroke the cat under the pointer
 const pet=(ray,max)=>{let b=null;const V=new T.Vector3;for(const o of cats){if(o.x>9e5)continue;V.set(o.x,gy(o.x,o.y)+.18*o.s,-o.y);const d=ray.origin.distanceTo(V),f=ray.distanceToPoint(V);if(d<max+.5&&d<140&&f<.26+d*.018&&(!b||d<b.d))b={d,o}}if(!b)return false;const o=b.o;o.pet=6.5;o.hi=30;o.lk=0;o.left=9;if(o.st==='walk'||o.st==='trot'||o.st==='stand'||o.st==='stretch')go(o,'pet',9);else if(o.st==='groom')go(o,'sit',9);return true};
 if(life){life.petCat=pet;const s=life.show;life.show=v=>{s(v);herd.visible=v;sh.visible=v};life.redo=(r=>()=>{r();for(const o of cats)o.x=1e6})(life.redo)}
 world.kat={update,pet,cats,herd,go,rig:G,C,food,free};if(life)life.kat=world.kat;return world.kat}
