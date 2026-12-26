// The four bronze lions of Qasr el-Nil bridge (Henri Alfred Jacquemart, 1870s) on their granite blocks. The sculpture is ours: carved by
import {fetch} from './base.js';
// lion_sculpt.py, thinned and packed by lion_bake.py. Each lion with its block is one draw call; the two of an end are mirror images, heads turned to the road.
const VH='attribute vec2 aUV,aK;varying vec2 vU;varying float vK,vA;varying vec3 vL,vO,vW;\n',VB='vU=aUV;vK=aK.x;vA=aK.y/255.;vL=position;vO=normal;vW=normalize(mat3(modelMatrix)*normal);';
const FH='uniform sampler2D uLion;uniform vec4 uLi;varying vec2 vU;varying float vK,vA;varying vec3 vL,vO,vW;float lA=1.,lB=0.;\nfloat gc(vec2 p,out float id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+37.2)),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h21(i+g+5.7);}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}\n';
const FB=`int k=int(vK+.5);vec3 c;
if(k==1){
 // granite blocks, coarse crystals of pink feldspar, grey quartz and black mica; joints, rust and hand dirt
 vec3 a=abs(vO);bool up=a.y>.7,fr=a.z>a.x;vec2 q=up?vL.xz:vec2(fr?vL.x*sign(vO.z):-vL.z*sign(vO.x),vL.y);float top=uLi.x,h=top-vL.y,fw=length(fwidth(q)),lo=step(.80,h);
 float jx=9.,id=lo*7.;if(up){jx=abs(fract(q.y/1.09+.2)-.5)*1.09;jx=.545-jx;id=floor(q.y/1.09+.2);}
 else if(fr&&vO.z<0.){float A=lo>.5?-.16:-.70,B=lo>.5?1.26:.62;jx=min(abs(q.x-A),abs(q.x-B));id+=step(A,q.x)+step(B,q.x);}
 else{float P=lo>.5?1.31:1.13,u=q.x/P+(lo>.5?.37:.12);jx=(.5-abs(fract(u)-.5))*P;id+=floor(u)+11.;}
 float jy=up?9.:min(abs(h-.80),abs(h-.0)*1.4+.02),j=min(jx,jy),bh=h21(vec2(id,3.7)+floor(vP.xz/9.)*.0),n1=ns(q*1.6+id),n2=ns(q*7.+3.),n3=ns(q*vec2(2.6,.35)+id*3.);
 float d1=1.-smoothstep(.0030,.0105,fw),d2=1.-smoothstep(.004,.016,fw);
 vec3 ink=vec3(.330,.264,.212);
 if(d1>0.){float e,e2;float w=gc(q*92.,e),w2=gc(q*190.+9.,e2);vec3 cr=e<.45?vec3(.425,.302,.232):e<.80?vec3(.345,.300,.250):e<.90?vec3(.455,.400,.335):vec3(.130,.114,.098);cr*=.70+.60*e2;cr*=.90+.10*smoothstep(.0,.16,w);c=mix(ink,cr,d1);}else c=ink;
 c*=1.+(ns(q*41.)-.5)*.42*d2+(ns(q*17.)-.5)*.16;c*=mix(vec3(.90,.87,.86),vec3(1.09,1.05,1.0),bh)*(.88+.22*n1);
 float wet=smoothstep(.52,.86,n3)*exp(-h*1.1);if(!up){c=mix(c,vec3(.200,.110,.052),wet*.42*smoothstep(.05,.0,jx-.02)+wet*.15);c*=1.-.26*smoothstep(.35,.85,n3+.25*n2)*exp(-pow((h-1.15)/.7,2.));}
 float dust=up?.36+.34*n2:smoothstep(uLi.y-.6,uLi.y+.05,h)*(.22+.42*n2);c=mix(c,vec3(.255,.212,.152),dust);
 c*=1.-.60*(1.-smoothstep(.004,.010+fw,j))*(1.-smoothstep(.02,.12,fw)*.6);if(!up)c=mix(c,c*vec3(.83,.74,.64),(1.-smoothstep(.0,.055,jx))*.5*n3);
 if(fr&&vO.z<0.&&lo<.5){vec2 t=vec2((q.x*uLi.z+.04)/1.18+.5,(h-.10)/.60);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec2 uv=vec2(t.x*.3025,.8+t.y*.2);float ink2=textureLod(uLion,uv,max(0.,log2(max(fw*uLi.w*.42,1e-4)))).r,sh=textureLod(uLion,uv+vec2(.0012*uLi.z,-.0022),1.).r;c*=1.-.74*min(1.,ink2*1.35);c*=1.+.12*clamp(sh-ink2,0.,1.);}}
 gR=mix(.58,.80,n2)+.12*dust;gM=0.;lA=vA;bmp(q/2.3,2.,.0035);}
else if(k==3){float n=ns(vL.xz*9.+vL.y*31.);c=mix(vec3(.060,.058,.056),vec3(.115,.070,.042),smoothstep(.5,.85,n));gR=.62;gM=.30;}
else{
 vec3 m=vec3(.5,1.,0.),n=vO;if(k==0){vec2 uv=vec2(vU.x*.5,vU.y*.8);float fw=max(length(dFdx(vU)),length(dFdy(vU)))*uLi.w,s=smoothstep(3.,11.,fw);vec3 t=textureGrad(uLion,uv,dFdx(uv),dFdy(uv)).xyz*2.-1.;n=normalize(mix(normalize(t),normalize(vO),s));m=textureGrad(uLion,uv+vec2(.5,0.),dFdx(uv),dFdy(uv)).rgb;m.x=mix(m.x,.5,s*.6);}else if(k==4)m=vec3(.5,vA,0.);else m=vec3(.5,vA,.0);
 vec3 w=normalize(mat3(uLm)*n);gN=w;lA=m.y;
 float n1=ns(vL.xy*2.3+vL.z*1.7),n2=ns(vL.zy*9.+vL.x*7.),run=ns(vec2(vL.x*7.+vL.z*5.,vL.y*.8)),hol=smoothstep(.50,.78,m.x),rid=smoothstep(.50,.26,m.x);
 // dark brown bronze with a green cast in the sheltered runs, rubbed brighter on the ridges, tan dust wherever it can lie
 c=mix(vec3(.060,.046,.030),vec3(.044,.041,.030),n1);gM=.55;gR=.46+.10*n2-.12*rid;c*=1.+.75*rid;
 c=mix(c,vec3(.048,.060,.046),.30*smoothstep(.48,.82,run)*(1.-rid));c=mix(c,vec3(.200,.138,.070),m.z*(.42+.25*n2)*(1.-hol*.7));gR-=.13*m.z;gM+=.18*m.z;
 float du=clamp(smoothstep(.10,.95,w.y)*(.36+.38*n2)+hol*.42*(.4+.6*m.y)+.10*n1+(k==2?.18:0.)-.35*rid*step(w.y,.5),0.,.82)*(1.-.75*m.z);
 c=mix(c,vec3(.168,.138,.096),du);gM*=1.-du*.92;gR=mix(gR,.93,du);c*=mix(.45,1.,m.y);if(k==2)c*=.62+.5*ns(vL.xz*3.1);}
lA*=mix(1.,.72,smoothstep(.5,0.,vL.y-uLi.x+uLi.y)*step(k==1?0.:1.,.5));lB=k==1?.32:1.0;diffuseColor.rgb=c;gS=lA;gC=lA;`;
// after dark: the floodlight under each pylon's lantern grazes the back and mane, the road in front gives a little warm light
const FE='if(uNight>.01){vec3 nn=gN==vec3(0.)?normalize(vW):gN,f=uFl-vP;float d=length(f);f/=d;vec3 fr=normalize(vec3(uFw.x,.18,uFw.y));totalEmissiveRadiance+=diffuseColor.rgb*uNight*lA*lB*(vec3(1.,.93,.80)*max(0.,dot(nn,f))*40./(8.+d*d*.32)+vec3(1.,.80,.56)*(.08+.34*max(0.,dot(nn,fr))));}';
const HOME=[[-1265.41,-617.6,-.99,-.1,-1260.43,-617.08],[-1267.74,-595.37,-.99,-.1,-1262.77,-594.85],[-922.9,-574.34,.99,.14,-927.85,-575.02],[-925.99,-552.01,.99,.14,-930.94,-552.7]];
export async function initLions(w){const {T,S,U,cam,phone,shade,wp,gy,mons}=w,s=phone?'lions_s':'lions';
const bin=async()=>{const r=await fetch(s+'.json');if(!r.ok)throw Error(s);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const pic=async()=>{const r=await fetch(s+'.webp');if(!r.ok)throw Error(s);const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(b);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=phone?2:4;t.needsUpdate=true;return t};
const [buf,tex]=await Promise.all([bin(),pic()]);
// ---- unpack: every channel is stored as differences, low bytes first
const B=new Uint8Array(buf),V=new DataView(buf),n=V.getUint32(0,true);let o=4+n*8;const geos=[];
for(let g=0;g<n;g++){const nv=V.getUint32(4+g*8,true),nt=V.getUint32(8+g*8,true)*3,rd=(c,k,by,A)=>{const a=new A(c*k);for(let j=0;j<k;j++){let v=0;const p=o+j*by*c;for(let i=0;i<c;i++){v+=by===2?B[p+i]|B[p+c+i]<<8:B[p+i];a[i*k+j]=v}}o+=c*k*by;return a};
 const p=rd(nv,3,2,Int16Array),u=rd(nv,2,2,Uint16Array),m=rd(nv,3,1,Int8Array),k=rd(nv,2,1,Uint8Array),ix=rd(nt,1,2,Uint16Array),P=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)P[i]=p[i]/4000;
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(m,3,true));G.setAttribute('aUV',new T.BufferAttribute(u,2,true));G.setAttribute('aK',new T.BufferAttribute(k,2));G.setIndex(new T.BufferAttribute(ix,1));G.computeBoundingSphere();geos.push(G)}
const TOP=-.231,H=2.25,uLi={value:new T.Vector4(TOP,H,1,phone?768:1024)},uL={uLion:{value:tex},uLi,uLm:{value:new T.Matrix4},uFl:{value:new T.Vector3},uFw:{value:new T.Vector2}};
const mat=shade(new T.MeshStandardMaterial({roughness:.5}),VH,VB+wp,'uniform mat4 uLm;uniform vec3 uFl;uniform vec2 uFw;\n'+FH,FB,FE),o0=mat.onBeforeCompile;mat.onBeforeCompile=q=>{o0(q);Object.assign(q.uniforms,uL)};mat.customProgramCacheKey=()=>'lions';
const F=phone?80:150,A=[];
const at=(w.world.bridgeEnds||HOME.map(([x,y,dx,dy,px,py])=>({x,y,dx,dy,pylon:{x:px,y:py}}))).map(e=>{const l=Math.hypot(e.dx??Math.sin(e.a),e.dy??-Math.cos(e.a)),dx=(e.dx??Math.sin(e.a))/l,dy=(e.dy??-Math.cos(e.a))/l;return{x:e.x+dx*.3,y:e.y+dy*.3,dx,dy,p:e.pylon||{x:e.x-dx*5,y:e.y-dy*5}}});
// the road lies on the side of the other lion of the same end; the sculpture looks to its own right, so the others are mirrored
for(const e of at){const m=at.reduce((a,b)=>b!==e&&(!a||Math.hypot(b.x-e.x,b.y-e.y)<Math.hypot(a.x-e.x,a.y-e.y))?b:a,null),rt=(m.x-e.x)*e.dy-(m.y-e.y)*e.dx>0?1:-1,z=gy(e.x,e.y)+.01,q=new T.Mesh(geos[0],mat);
 const X=new T.Vector3(e.dy*rt,0,e.dx*rt),Z=new T.Vector3(-e.dx,0,e.dy);q.matrixAutoUpdate=false;q.matrix.makeBasis(X,new T.Vector3(0,1,0),Z).setPosition(e.x,z-TOP+H,-e.y);q.matrixWorldNeedsUpdate=true;
 q.castShadow=q.receiveShadow=true;q.renderOrder=21;q.userData.name='Qasr el-Nil Bridge';const fl=new T.Vector3(e.p.x+e.dx*1.6,z+12.4,-e.p.y-e.dy*1.6);
 q.onBeforeRender=()=>{uL.uLm.value.copy(q.matrixWorld);uL.uFl.value.copy(fl);uL.uFw.value.set(e.dx,-e.dy);uLi.value.z=rt;mat.uniformsNeedUpdate=true};S.add(q);mons.push(q);A.push(q);
 const c=(a,b)=>[Math.round((e.x+e.dx*a-e.dy*b)*10),Math.round((e.y+e.dy*a+e.dx*b)*10)];w.solid?.(26,[[...c(-3.4,-1.6),...c(2.15,-1.6),...c(2.15,1.6),...c(-3.4,1.6)]])}
const frame=()=>{const p=cam.position;for(const q of A){const m=q.matrix.elements,d=Math.hypot(p.x-m[12],p.y-m[13],p.z-m[14]);q.visible=d<(phone?1500:3200);q.geometry=geos[d<F?0:1]}};frame();
return{mat,frame,lions:A,geos,at}}
