// Outdoor advertising: billboards on steel poles and towers beside the flyovers, rooftop frames, boards hung on bridge sides, light boxes on lamp
import {fetch} from './base.js';
import {sfx,DEV,gate} from './lod.js';
// posts, road gantries, street panels and LED screens. Every advert is invented (ads_art.py draws them). x east, y north, z up here; metres.
// Two instanced meshes carry everything: 'faces' (the cases with their pictures) and 'steel' (poles, lattice, ladders, walkways).
import * as T from 'three';
const PI=Math.PI,fr=x=>x-Math.floor(x),h3=(x,y,k)=>fr(Math.sin(x*12.9898+y*78.233+k*37.719)*43758.5453);
// where each picture sits in the 4096 x 2048 atlas
const PX=[];for(let i=0;i<8;i++)PX.push([i%4*1024,(i>>2)*512,1024,512]);for(let i=0;i<3;i++)PX.push([0,1024+i*341,1024,341]);for(let i=0;i<4;i++)PX.push([1024,1024+i*256,1024,256]);for(let i=0;i<4;i++)PX.push([2048+i*512,1024,512,512]);for(let i=0;i<8;i++)PX.push([2048+i*256,1536,256,512]);
export const RECT=PX.map(([x,y,w,h])=>[x/4096,1-(y+h)/2048,w/4096,h/2048]);
const W2=[0,1,2,3,4,5,6,7],W3=[8,9,10],W4=[11,12,13,14],SQ=[16,17,18],RENT=15,TL=[19,20,21,22,23,24,25,26];
export const LIT={back:0,front:1,led:2,bare:3,dead:4};
// kinds of steel
const RO=0,BX=1,TR=2,LA=3,GR=4,CO=5,LP=6;
// ---- one picture case. n: the way it faces
export const face=(x,y,z,nx,ny,w,h,dep,art,kind,rim,sd)=>({x,y,z,nx,ny,w,h,dep,art,kind,rim,sd});
// ---- one steel member from a to b (each [x,y,z]); sx across, sz deep; (px,py) points across. lod 0 always drawn, 1 up to a few hundred metres, 2 close by
const mem=(a,b,sx,sz,kind,tone,lod,px=1,py=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||.01,Y=[dx/l,dz/l,-dy/l];let X=[px,0,-py],d=X[0]*Y[0]+X[2]*Y[2];X=[X[0]-Y[0]*d,-Y[1]*d,X[2]-Y[2]*d];let q=Math.hypot(...X);if(q<.02){X=[0,1,0];d=Y[1];X=[-Y[0]*d,1-Y[1]*d,-Y[2]*d];q=Math.hypot(...X)}X=X.map(v=>v/q);const Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
 return{lod,k:[kind,tone,lod,0],m:[X[0]*sx,X[1]*sx,X[2]*sx,0,Y[0]*l,Y[1]*l,Y[2]*l,0,Z[0]*sz,Z[1]*sz,Z[2]*sz,0,a[0],a[2],-a[1],1]}};
// ==== the board types. Each returns {f: cases, m: steel, posts: [x,y,radius,z0,z1]}
// a pole with one or two decks of double-sided boards. (cx,cy) is the pole, sh how far the boards are pushed sideways along (ux,uy), n the way side A faces
export const unipole=(o)=>{const {x,y,g,z,w,h,nx,ny,sh=0,decks=1,two=true,arts,kind,rim=.22,tone=0,sd}=o,ux=-ny,uy=nx,f=[],m=[],gap=1.15,dep=.55,off=gap/2+dep,H=decks*h+(decks-1)*.55,top=z+H,cx=x+ux*sh,cy=y+uy*sh,P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z],r=Math.min(.62,.30+w*.020);
 const tz=z-.62;m.push(mem(P(0,0,g-.6),P(0,0,sh?tz+.2:top-h*.25),r*2,r*2,RO,tone,0));
 for(let d=0;d<decks;d++){const zc=z+h/2+d*(h+.55);f.push(face(cx+nx*off,cy+ny*off,zc,nx,ny,w,h,dep,arts[d*2],kind,rim,sd+d*.13));if(two)f.push(face(cx-nx*off,cy-ny*off,zc,-nx,-ny,w,h,dep,arts[d*2+1],kind,rim,sd+.31+d*.13));
  const C=(s,t,Z)=>[cx+ux*s+nx*t,cy+uy*s+ny*t,Z];m.push(mem(C(-w/2+.35,0,zc),C(w/2-.35,0,zc),h*.92,two?gap:.7,TR,1,1,0,0));}
 const C=(s,t,Z)=>[cx+ux*s+nx*t,cy+uy*s+ny*t,Z];
 // the truss beam that carries the lower case, its struts, a flange halfway up, the footing
 m.push(mem(C(-w*.47,0,tz+.28),C(w*.47,0,tz+.28),1.35,.62,TR,1,0,nx,ny));
 if(sh)m.push(mem(P(0,0,tz-.35),C(-Math.sign(sh)*0,0,tz-.35),.62,.62,RO,tone,0));
 const mid=g+(tz-g)*.52;m.push(mem(P(0,0,mid),P(0,0,mid+.16),r*2+.55,r*2+.55,RO,tone,1));m.push(mem(P(0,0,g-.5),P(0,0,g+.34),r*2+1.1,r*2+1.1,CO,0,1,ux,uy));
 for(const s of[1,-1])m.push(mem(P(0,0,tz-1.9),C(s*w*.30,0,tz),.17,.17,BX,1,1,nx,ny));
 // walkway in front of each case, ladder up the pole
 for(const s of two?[1,-1]:[1])for(let d=0;d<decks;d++)m.push(mem(C(-w/2,s*(off+.42),z-.30+d*(h+.55)),C(w/2,s*(off+.42),z-.30+d*(h+.55)),.62,.07,GR,1,2,nx,ny));
 m.push(mem(P(r*.2,r+.16,g+2.2),P(r*.2,r+.16,z+.2),.46,.05,LA,1,2,ux,uy));
 if(kind===LIT.front)arms(m,C,w,z,off,two,h*decks+(decks-1)*.55);
 return{f,m,posts:[[x,y,r,g-1,top]]}};
// floodlights on arms, in front of and below a board
const arms=(m,C,w,z,off,two,H)=>{const n=Math.max(2,Math.round(w/4.2));for(const s of two?[1,-1]:[1])for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*w;m.push(mem(C(u,s*off,z-.12),C(u,s*(off+1.75),z-.42),.06,.06,BX,1,2));m.push(mem(C(u,s*(off+1.62),z-.42),C(u,s*(off+1.92),z-.26),.52,.20,LP,1,2,0,0))}};
// a single face on lattice legs: on the ground beside a flyover, or short-legged on a roof with stays behind
export const tower=(o)=>{const {x,y,g,z,w,h,nx,ny,decks=1,arts,kind,rim=.2,tone=1,sd,roof=false}=o,ux=-ny,uy=nx,f=[],m=[],posts=[],P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z],dep=.42,H=decks*h+(decks-1)*.35,top=z+H,n=Math.max(2,Math.round(w/(roof?4.4:5.2))+1),lw=roof?.36:.72;
 for(let d=0;d<decks;d++)f.push(face(x,y,z+h/2+d*(h+.35),nx,ny,w,h,dep,arts[d],kind,rim,sd+d*.17));
 for(let i=0;i<n;i++){const s=((i/(n-1))-.5)*(w-1.1);m.push(mem(P(s,-dep-lw/2-.05,g-(roof?.05:.6)),P(s,-dep-lw/2-.05,top-.3),lw,lw,TR,tone,0,ux,uy));posts.push([...P(s,-dep-lw/2-.05,0).slice(0,2),lw*.55,g-1,top]);
  if(roof)m.push(mem(P(s,-dep-2.3,g-.05),P(s,-dep-.3,z+H*.62),.13,.13,BX,tone,1,ux,uy));else{m.push(mem(P(s,-dep-lw/2-.05,g-.4),P(s,-dep-lw/2-.05,g+.32),1.25,1.25,CO,0,1,ux,uy));m.push(mem(P(s,-dep-2.5,g-.3),P(s,-dep-lw,z+H*.45),.16,.16,BX,tone,1,ux,uy))}
  if(i&&!roof){const q=((i-1)/(n-1)-.5)*(w-1.1),zm=g+(z-g)*.5;m.push(mem(P(q,-dep-.4,g+.3),P(s,-dep-.4,zm),.12,.12,BX,tone,1,nx,ny),mem(P(s,-dep-.4,g+.3),P(q,-dep-.4,zm),.12,.12,BX,tone,1,nx,ny))}}
 const L=roof?[z+.5,z+H*.55]:[g+(z-g)*.5,z+.5,z+H*.55];for(const Z of L)m.push(mem(P(-w/2+.4,-dep-.3,Z),P(w/2-.4,-dep-.3,Z),roof?.5:.6,.14,TR,tone,1,0,0));
 m.push(mem(P(-w/2,.42,z-.26),P(w/2,.42,z-.26),.6,.07,GR,1,2,nx,ny));m.push(mem(P(w/2-.8,-dep-lw-.12,g+(roof?.1:2.2)),P(w/2-.8,-dep-lw-.12,top-.2),.44,.05,LA,1,2,ux,uy));
 if(kind===LIT.front)arms(m,P,w,z,0,false,H);
 return{f,m,posts}};
// a board on the outer side of a bridge, above the road that passes below
export const hung=(o)=>{const {x,y,z,w,h,nx,ny,art,kind,sd}=o,ux=-ny,uy=nx,dep=.34,P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z],m=[],f=[face(x+nx*(dep+.24),y+ny*(dep+.24),z+h/2,nx,ny,w,h,dep,art,kind,.16,sd)];
 const n=Math.max(3,Math.round(w/3));for(let i=0;i<n;i++){const s=((i+.5)/n-.5)*w;m.push(mem(P(s,.12,z+.2),P(s,.12,z+h-.2),.14,.24,BX,1,1,ux,uy))}m.push(mem(P(-w/2,dep+.55,z-.14),P(w/2,dep+.55,z-.14),.5,.06,GR,1,2,nx,ny));return{f,m,posts:[]}};
// a gate over the whole road
export const gantry=(o)=>{const {x,y,g,z,span,w,h,nx,ny,arts,kind,sd}=o,ux=-ny,uy=nx,P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z],m=[],posts=[],f=[face(x+nx*.62,y+ny*.62,z+h/2,nx,ny,w,h,.3,arts[0],kind,.18,sd),face(x-nx*.62,y-ny*.62,z+h/2,-nx,-ny,w,h,.3,arts[1],kind,.18,sd+.3)];
 for(const s of[1,-1]){const q=s*span/2;m.push(mem(P(q,0,g-.5),P(q,0,z+h*.8),.62,.62,TR,2,0,ux,uy));m.push(mem(P(q,0,g-.5),P(q,0,g+.55),1.05,1.05,CO,1,0,ux,uy));posts.push([...P(q,0,0).slice(0,2),.55,g-1,z+h])}
 m.push(mem(P(-span/2,0,z+h*.25),P(span/2,0,z+h*.25),.62,.62,TR,2,0,0,0),mem(P(-span/2,0,z+h*.72),P(span/2,0,z+h*.72),.62,.62,TR,2,0,0,0));return{f,m,posts}};
// a lit panel on the pavement
export const mupi=(o)=>{const {x,y,g,nx,ny,arts,sd}=o,ux=-ny,uy=nx,P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z];return{f:[1,-1].map((s,i)=>face(x+nx*.13*s,y+ny*.13*s,g+1.66,nx*s,ny*s,1.24,2.36,.13,arts[i],LIT.back,.07,sd+i*.3)),m:[mem(P(0,0,g-.1),P(0,0,g+.5),1.10,.20,BX,3,0,ux,uy),mem(P(0,0,g-.1),P(0,0,g+.07),1.5,.62,CO,0,1,ux,uy)],posts:[[x,y,.35,g-1,g+2.9,ux,uy,.64,.16]]}};
// a 4 x 3 board on two legs
export const small=(o)=>{const {x,y,g,nx,ny,w,h,arts,sd,kind=1}=o,ux=-ny,uy=nx,P=(s,t,Z)=>[x+ux*s+nx*t,y+uy*s+ny*t,Z],z=g+2.5,m=[],posts=[];for(const s of[1,-1]){const q=s*(w/2-.55);m.push(mem(P(q,0,g-.4),P(q,0,z+h-.1),.17,.17,RO,1,0));m.push(mem(P(q,0,g-.3),P(q,0,g+.15),.5,.5,CO,0,1));posts.push([...P(q,0,0).slice(0,2),.16,g-1,z+h])}return{f:[1,-1].map((s,i)=>face(x+nx*.24*s,y+ny*.24*s,z+h/2,nx*s,ny*s,w,h,.14,arts[i],kind,.09,sd+i*.3)),m,posts}};
// ==== geometry and materials
export const caseGeo=()=>{const p=[],n=[],q=[],r=[],ix=[],Q=(v,N,part,R)=>{const k=p.length/3;for(let i=0;i<4;i++){p.push(...v[i]);n.push(...N);q.push(part);r.push(...(R?R[i]:[0,0,0]))}ix.push(k,k+1,k+2,k,k+2,k+3)},a=.5,c=[[-a,-a],[a,-a],[a,a],[-a,a]];
 Q(c.map(([x,y])=>[x,y,0]),[0,0,1],0,c.map(([x,y])=>[Math.sign(x),Math.sign(y),1]));
 for(let i=0;i<4;i++){const A=c[i],B=c[(i+1)%4],s=v=>v.map(Math.sign),o=(A[0]+B[0]),u=(A[1]+B[1]);Q([[...A,0],[...B,0],[...B,0],[...A,0]],[0,0,1],1,[[0,0,0],[0,0,0],[...s(B),0],[...s(A),0]]);Q([[...A,0],[...B,0],[...B,0],[...A,0]],[-o,-u,0],2,[[...s(A),0],[...s(B),0],[...s(B),1],[...s(A),1]]);Q([[...A,-1],[...B,-1],[...B,0],[...A,0]],[o,u,0],3)}
 Q([[a,-a,-1],[-a,-a,-1],[-a,a,-1],[a,a,-1]],[0,0,-1],4);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aQ',new T.Float32BufferAttribute(q,1));g.setAttribute('aR',new T.Float32BufferAttribute(r,3));g.setIndex(ix);return g};
// an eight-sided tube that the shader can also square off into a box
export const tubeGeo=()=>{const p=[],n=[],o=[],ix=[],sq=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].map(v=>v.map(t=>t/2)),ro=sq.map((_,i)=>[Math.cos(i*PI/4)/2,Math.sin(i*PI/4)/2]);for(let i=0;i<8;i++){const j=(i+1)%8,k=p.length/3,N=[[1,0,0],[0,0,1],[0,0,1],[-1,0,0],[-1,0,0],[0,0,-1],[0,0,-1],[1,0,0]][i];for(const [v,y] of[[i,0],[i,1],[j,1],[j,0]]){p.push(sq[v][0],y,sq[v][1]);n.push(...N);o.push(ro[v][0],ro[v][1],1)}ix.push(k,k+1,k+2,k,k+2,k+3)}
 const k=p.length/3;for(let i=0;i<8;i++){p.push(sq[i][0],1,sq[i][1]);n.push(0,1,0);o.push(ro[i][0],ro[i][1],0)}for(let i=1;i<7;i++)ix.push(k,k+i+1,k+i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('aO',new T.Float32BufferAttribute(o,3));g.setIndex(ix);return g};
const SC='vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));';
const caseMat=shade=>shade(new T.MeshStandardMaterial({roughness:.6}),'attribute float aQ;attribute vec3 aR;attribute vec4 iR,iQ;varying float vQp;varying vec2 vA;varying vec3 vS,vO;varying vec4 vR,vQ;\nuniform vec4 uAd;\n',
 SC+'transformed.xy-=aR.xy*iQ.w/sc.xy;transformed.z-=aR.z*min(.16,sc.z*.45)/sc.z;vQp=aQ;vO=transformed*sc;vS=sc;vec2 iw=1.-2.*iQ.w/sc.xy;vA=transformed.xy/iw+.5;vR=iR;vQ=iQ;{float d=distance(instanceMatrix[3].xz,uAd.xy);transformed*=1.-smoothstep(uAd.w*.88,uAd.w,d);}vP=(instanceMatrix*vec4(transformed,1.)).xyz;',
 `uniform sampler2D uAdT;varying float vQp;varying vec2 vA;varying vec3 vS,vO;varying vec4 vR,vQ;float gA=0.,gAn=0.;
vec3 adT(vec2 a,vec4 r){vec2 gx=dFdx(a)*r.zw,gy=dFdy(a)*r.zw,sz=vec2(textureSize(uAdT,0));float px=max(1.,max(length(gx*sz),length(gy*sz)));vec2 m=min(vec2(.5*px)/(sz*r.zw),.2);return textureGrad(uAdT,r.xy+clamp(a,m,1.-m)*r.zw,gx,gy).rgb;}
// the inside of a case without its sheet: pale metal, tubes, a grid of rails, rust
vec3 bare(vec2 m){float px=length(fwidth(m)),rb=mix(.86+.14*step(.5,fract(m.x*2.2)),.93,smoothstep(.1,.5,px)),gx=abs(fract(m.x/1.55)-.5)*1.55,gy=abs(fract(m.y/1.9)-.5)*1.9,l=max(clamp((.05-gx)/max(px,.01)+.5,0.,1.),clamp((.06-gy)/max(px,.01)+.5,0.,1.))*min(1.,.12/max(px,.02)+.2),tb=clamp((.025-abs(abs(fract(m.x/1.55)-.5)*1.55-.40))/max(px,.01)+.5,0.,1.)*min(1.,.06/max(px,.01));
 vec3 c=vec3(.40,.385,.345)*rb*(.72+.4*ns(m*.6));c=mix(c,vec3(.62,.61,.57),tb*.6);c=mix(c,vec3(.115,.10,.085),l);return mix(c,vec3(.21,.105,.05),smoothstep(.62,.85,ns(vec2(m.x*1.4,m.y*.25))*.6+ns(m*3.)*.4)*.55);}
`,`int pt=int(vQp+.5);float kd=vQ.x,sd=vQ.y,ag=vQ.z;vec2 m=vA*vS.xy;vec3 c;gR=.55;gM=0.;
if(pt==0){float px=length(fwidth(m));if(kd>2.5&&kd<3.5)c=bare(m);
 else{c=adT(vA,vR);
  if(kd>1.5&&kd<2.5){float t=uTime/9.+sd*8.,i=floor(t),b=smoothstep(.93,1.,fract(t));bool w4=vR.w<.13;vec4 r2=vR;if(w4){r2.y=1.-(1280.+256.*mod(i,4.))/2048.;}else{float k=mod(i*3.+floor(sd*8.),8.);r2.xy=vec2(mod(k,4.)*.25,1.-(floor(k/4.)+1.)*.25);}vec3 a=adT(vA,r2);if(b>0.){if(w4)r2.y=1.-(1280.+256.*mod(i+1.,4.))/2048.;else{float k=mod(i*3.+3.+floor(sd*8.),8.);r2.xy=vec2(mod(k,4.)*.25,1.-(floor(k/4.)+1.)*.25);}a=mix(a,adT(vA,r2),b);}
   float q=smoothstep(.030,.008,px);vec2 f=abs(fract(m/.02)-.5);c=a*mix(1.,.35+1.1*smoothstep(.45,.2,max(f.x,f.y)),q);float pn=min(abs(fract(m.x/.96+.5)-.5)*.96,abs(fract(m.y/.96+.5)-.5)*.96);c*=1.-.25*clamp((.006-pn)/max(px,.004)+.5,0.,1.)*min(1.,.02/max(px,.004));gA=2.;gR=.3;}
  else{// printed vinyl: welded seams, wrinkles pulled from the corners, sun-bleached and dusty with age
   float sm=abs(fract(m.x/3.18+sd)-.5)*3.18,s2=clamp((.016-abs(sm-1.59))/max(px,.004)+.5,0.,1.)*min(1.,.05/max(px,.004)),e=min(min(m.x,vS.x-m.x),min(m.y,vS.y-m.y)),wr=ns(vec2((m.x+m.y)*1.7,(m.x-m.y)*.35)+sd*50.)*ns(vec2((m.x-m.y)*1.5,(m.x+m.y)*.4)+sd*20.);
   float wk=smoothstep(.22,.5,wr)*smoothstep(1.6,0.,e);c*=1.-.10*s2;c*=1.+(wk-.25*smoothstep(1.6,0.,e))*.35*(.4+ag);
   float g=dot(c,vec3(.3,.6,.1));c=mix(c,mix(vec3(g),vec3(g)*vec3(1.05,1.,.90)+.05,.75),ag*ag*.42);c=mix(c,vec3(.30,.255,.19),(.02+.15*ag)*(.5+.8*ns(m*.5+sd*9.))*(.6+.8*smoothstep(1.5,0.,m.y)));c*=1.-.22*ag*smoothstep(.55,.85,ns(vec2(m.x*2.3,m.y*.16)+sd*7.));gR=mix(.52,.72,ag);gA=1.;gAn=1.;
   if(ag>.88){vec2 cr=vec2(sd<.5?m.x:vS.x-m.x,vS.y-m.y);float t=cr.x*.55+cr.y*.9+(ns(m*.6+sd*40.)-.5)*2.6+(ns(m*3.)-.5)*.22-vS.y*.42;if(t<0.){c=bare(m);gA=0.;gAn=0.;}else c*=mix(.62,1.,smoothstep(0.,.35,t));}
  }c*=mix(vec3(.80),vec3(.90),c);}
}else{vec2 q=pt==4?vO.xy:vec2(vO.x+vO.z,vO.y);bool dk=sd>.62;vec3 b=dk?vec3(.030,.031,.034):vec3(.27,.268,.25);c=b*(.75+.4*ns(q*.8+sd*30.));if(pt==4){float px=length(fwidth(q)),gx=abs(fract(q.x/2.1)-.5)*2.1,gy=abs(fract(q.y/1.7)-.5)*1.7;c=vec3(.25,.245,.225)*(.8+.3*ns(q*.5))*(1.-.12*step(.5,fract(q.x*2.))*smoothstep(.4,.1,px));c*=1.-.55*max(clamp((.07-gx)/max(px,.02)+.5,0.,1.),clamp((.07-gy)/max(px,.02)+.5,0.,1.))*min(1.,.14/max(px,.05));}
 if(!dk)c=mix(c,vec3(.17,.075,.032),smoothstep(.60,.82,ns(vec2(q.x*1.7,q.y*.4)+sd*11.)*.6+ns(q*6.)*.4)*.6);if(pt==2)c*=.55;gR=.5;gM=.25;}
diffuseColor.rgb=c;`,
 `if(gA>1.5)totalEmissiveRadiance+=diffuseColor.rgb*mix(.5,2.3,uNight);else if(gA>.5&&uNight>0.&&vQ.x<3.5){if(vQ.x<.5){float tb=.88+.12*cos(vA.x*vS.x*4.05);totalEmissiveRadiance+=diffuseColor.rgb*(1.9*tb*step(.05,vQ.y))*uNight*smoothstep(-.02,.06,min(min(vA.x,1.-vA.x),min(vA.y,1.-vA.y)));}
 else{float n=max(2.,floor(vS.x/4.2+.5)),u=(fract(vA.x*n)-.5)*vS.x/n,y=vA.y*vS.y,l=exp(-u*u*.16-y*.17)*1.25+.16;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.93,.80)*l*1.9*uNight*step(.10,vQ.y);}}`);
// steel: which parts of a lattice, ladder or grating are really there
const CUT=`float holes(){int k=int(vK.x+.5);if(vC>.5&&k!=${GR})return 1.;float W=vF.x,u=(vU.x+.5)*W,v=vU.y,px=max(length(fwidth(vec2(u,v))),.001);if(k==${TR}){float P=max(.55,min(W,2.2)),t=max(.045,min(.12,W*.06)),h=max(t,px*.55),a=step(min(u,W-u),h*1.25);float f=fract(v/P),n=mod(floor(v/P),2.);a=max(a,step(min(f,1.-f)*P,h*.8));float d=W>2.6?abs(fract(u/P+.5)-.5)*P:9.;a=max(a,step(d,h*.8));float s=W>2.6?abs(fract((u+v)/P)-.5)*P*.707:abs((n<.5?f:1.-f)-u/W)*P*W/length(vec2(P,W));a=max(a,step(s,h*.8));return a;}
 if(k==${LA}){float a=step(min(u,W-u),max(.03,px*.5));if(px<.10)a=max(a,step(abs(fract(v/.3)-.5)*.3,max(.014,px*.5)));return a;}return 1.;}\n`;
const TV='attribute vec3 aO;attribute vec4 iK;uniform vec4 uAd;varying vec4 vK;varying vec2 vU,vF;varying float vC;\n',TB=SC+`bool rd=iK.x<.5;vK=iK;vC=aO.z<.5?1.:0.;bool fx=abs(normal.x)>.5;vU=vec2(fx?position.z:position.x,position.y*sc.y);vF=vec2(fx?sc.z:sc.x,sc.y);if(vC>.5)vU=vec2(position.x,position.z*sc.z);if(rd)transformed.xz=aO.xy;{float d=distance(instanceMatrix[3].xz,uAd.xy),R=iK.z<.5?uAd.w*.88:iK.z<1.5?uAd.z*2.6:uAd.z,f=1.-smoothstep(R*.80,R,d);transformed.xz*=f;if(f<.004)transformed*=0.;}`;
const tubeMat=shade=>{const m=shade(new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),TV,TB+'vP=(instanceMatrix*vec4(transformed,1.)).xyz;if(rd&&vC<.5)vNormal=normalize((viewMatrix*vec4(mat3(instanceMatrix)*(vec3(aO.x,0.,aO.y)/(sc*sc)),0.)).xyz);','varying vec4 vK;varying vec2 vU,vF;varying float vC;\n'+CUT,
 `if(holes()<.5)discard;int k=int(vK.x+.5),tn=int(vK.y+.5);vec2 q=vec2(vU.x*vF.x+vP.x+vP.z,vU.y);vec3 c;gR=.6;gM=.2;
if(k==${CO}){c=vec3(.25,.235,.205)*tx2(q,2.,3.)*(.8+.3*ns(q));bmp(q/3.,2.,.02);gM=0.;gR=.95;if(tn==1&&vU.y>.15&&vC<.5)c=mix(vec3(.03),vec3(.60,.42,.05),step(.5,fract((vU.x*vF.x+vU.y)/.5)))*(.75+.35*ns(q*3.));}
else if(k==${LP}){c=vec3(.10);}
else if(k==${GR}){c=vec3(.10,.098,.09)*(.7+.5*step(.5,fract(vU.y*7.))*step(fwidth(vU.y),.08));}
else{c=(tn==0?vec3(.225,.23,.23):tn==1?vec3(.135,.128,.115):tn==2?vec3(.17,.175,.18):vec3(.05,.055,.06))*(.75+.45*ns(q*vec2(1.7,.5)));float ru=smoothstep(.56,.80,ns(vec2(q.x*2.1,q.y*.35))*.6+ns(q*5.)*.4);c=mix(c,vec3(.19,.085,.035),ru*(tn==3?.1:.62));if(k==${RO}&&vU.y<2.2)c*=.72+.12*vU.y;}
diffuseColor.rgb=c;`,`if(int(vK.x+.5)==${LP})totalEmissiveRadiance+=vec3(1.,.90,.72)*uNight*1.6;`);
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});return{m,d}};
export const makeMeshes=({shade,U,S,phone,NF,NM})=>{const dyn=(g,mat,n,at)=>{for(const k of at)g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));const m=new T.InstancedMesh(g,mat,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.receiveShadow=true;m.renderOrder=22;S.add(m);return m};
 const F=dyn(caseGeo(),caseMat(shade),NF,['iR','iQ']),{m,d}=tubeMat(shade),M=dyn(tubeGeo(),m,NM,['iK']);F.name='adverts';M.name='advert steel';F.castShadow=M.castShadow=!phone;
 d.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=TV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+TB);s.fragmentShader='varying vec4 vK;varying vec2 vU,vF;varying float vC;\n'+CUT+s.fragmentShader.replace('#include <alphatest_fragment>','if(holes()<.5)discard;')};d.customProgramCacheKey=()=>'adsteel';M.customDepthMaterial=d;return{F,M}};
export const putFace=(F,i,f)=>{const a=F.instanceMatrix.array,o=i*16,{nx,ny}=f,ux=-ny,uy=nx;a[o]=ux*f.w;a[o+1]=0;a[o+2]=-uy*f.w;a[o+3]=0;a[o+4]=0;a[o+5]=f.h;a[o+6]=0;a[o+7]=0;a[o+8]=nx*f.dep;a[o+9]=0;a[o+10]=-ny*f.dep;a[o+11]=0;a[o+12]=f.x;a[o+13]=f.z;a[o+14]=-f.y;a[o+15]=1;const r=RECT[f.art]||RECT[0],q=F.geometry.attributes.iQ,R=F.geometry.attributes.iR;R.setXYZW(i,r[0],r[1],r[2],r[3]);q.setXYZW(i,f.kind,f.sd,f.age??0,f.rim)};
export const putMem=(M,i,m)=>{M.instanceMatrix.array.set(m.m,i*16);M.geometry.attributes.iK.array.set(m.k,i*4)};
const pack=l=>{const m=new Float32Array(l.length*16),k=new Float32Array(l.length*4);l.forEach((q,i)=>{m.set(q.m,i*16);k.set(q.k,i*4)});return{m,k}},putMany=(M,j,b,n)=>{M.instanceMatrix.array.set(n*16===b.m.length?b.m:b.m.subarray(0,n*16),j*16);M.geometry.attributes.iK.array.set(n*4===b.k.length?b.k:b.k.subarray(0,n*4),j*4);return j+n};
const ON={v:true};
const flush=(m,n)=>{m.count=n;m.visible=n>0&&ON.v;for(const a of[m.instanceMatrix,...['iR','iQ','iK'].map(k=>m.geometry.attributes[k])])if(a){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}};
export const loadArt=async(U,phone)=>{await gate.p;const b=await createImageBitmap(await(await fetch('ads'+sfx(phone)+'.webp')).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'}),t=new T.Texture(b);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=phone?4:8;t.needsUpdate=true;U.uAdT.value=t;U.uAdT.on=true;return t};

// ==== where they stand
const G=(la,lo)=>[(lo-31.241)*96410,(la-30.049)*110850];
// kept clear: monuments, squares and views with no advertising [lat, lon, metres]
const KEEP=[[30.0443,31.2358,250],[30.0474,31.2336,185],[30.0439,31.2290,420],[30.0459,31.2243,260],[30.0425,31.2240,200],[30.0476,31.2622,300],[30.0458,31.2626,240],[30.0500,31.2612,330],[30.0545,31.2636,220],[30.0290,31.2600,480],[30.0323,31.2564,260],[30.0287,31.2497,220],[30.0100,31.2330,160],[30.0428,31.2577,130],[30.0061,31.2305,220],[29.9945,31.1200,620],[29.9765,31.1330,1750],[30.0478,31.2386,70]].map(([a,b,r])=>[...G(a,b),r]);
// squares where the roofs carry signs
const SQU=[[30.0626,31.2469,190],[30.0600,31.2445,120],[30.0528,31.2468,130],[30.0536,31.2425,80],[30.0530,31.2005,170],[30.0400,31.2196,170],[30.0574,31.1990,170],[30.0128,31.2085,190],[30.0607,31.2207,90],[30.0410,31.2080,120],[30.0720,31.2830,200]].map(([a,b,r])=>[...G(a,b),r]);
const DT=(x,y)=>x>-640&&x<575&&y<1180&&y>-470;
export function initAds(w){
const {S,U,shade,BL,box,grid,gk,GRID,inBuilding,base,gy,onLand,phone,cam,life,bridges:BS,BR,more=()=>false}=w,{E,project,nearEdges}=life.dbg,trees=w.fixed||[];
U.uAdT={value:U.uSign.value};U.uAd={value:new T.Vector4(0,0,phone?120:260,phone?3600:7000)};
const NF=phone?420:DEV.xs?800:1700,NM=phone?900:DEV.xs?2400:7500,{F,M}=makeMeshes({shade,U,S,phone,NF,NM});ON.v=false;loadArt(U,phone).then(()=>{ON.v=true;fn=-1}).catch(e=>console.error(e));
const all=[],near=new Map(),CE=120,ck=(i,j)=>i*4096+j,addN=b=>{const k=ck(Math.floor(b.x/CE)+2048,Math.floor(b.y/CE)+2048);let a=near.get(k);if(!a)near.set(k,a=[]);a.push(b)},around=(x,y,r,f)=>{for(let i=Math.floor((x-r)/CE);i<=Math.floor((x+r)/CE);i++)for(let j=Math.floor((y-r)/CE);j<=Math.floor((y+r)/CE);j++)for(const b of near.get(ck(i+2048,j+2048))||[])if(Math.hypot(b.x-x,b.y-y)<r&&f(b))return b;return null};
const zoned=(x,y,m=0)=>KEEP.some(k=>Math.hypot(k[0]-x,k[1]-y)<k[2]+m);
// ---- what is already there: decks, lamps on them, trees
const HC=30,hk=(i,j)=>(i+4000)*9000+j+4000,mkH=()=>new Map(),putH=(H,x0,y0,x1,y1,v)=>{for(let i=Math.floor(x0/HC);i<=Math.floor(x1/HC);i++)for(let j=Math.floor(y0/HC);j<=Math.floor(y1/HC);j++){const k=hk(i,j),a=H.get(k);a?a.push(v):H.set(k,[v])}},getH=(H,x,y)=>H.get(hk(Math.floor(x/HC),Math.floor(y/HC)));
const DK=[],DH=mkH(),LH=mkH(),TH=mkH();let nD=0,nL=0,nT=[],nE=0,nB=0;
const read=()=>{for(;nD<BS.segments.length;nD++){const s=BS.segments[nD],n=s.length>10,q=n?{ax:s[0],ay:s[1],ux:s[2],uy:s[3],l:s[4],za:s[5],dz:s[6],b:s[7],db:s[8],L:s[9],dL:s[10],R:s[11],dR:s[12]}:{ax:s[0],ay:s[1],ux:s[3],uy:s[4],l:s[5],za:s[2],dz:s[6],b:s[2]-1.3,db:s[6],L:s[7],dL:0,R:s[7],dR:0};DK.push(q);const bx=q.ax+q.ux*q.l,by=q.ay+q.uy*q.l,m=Math.max(q.L,q.R)+8;putH(DH,Math.min(q.ax,bx)-m,Math.min(q.ay,by)-m,Math.max(q.ax,bx)+m,Math.max(q.ay,by)+m,q)}
 if(BR&&BR.lamps)for(;nL<BR.lamps.length;nL++){const o=BR.lamps[nL];putH(LH,o.x-6,o.y-6,o.x+6,o.y+6,o)}
 trees.forEach(([a,on],t)=>{let i=nT[t]||0;if(on&&!on())return;for(;i+2<a.length;i+=3){const h=a[i+2]/10*1.3;if(h<=0)continue;const x=a[i]/10,y=a[i+1]/10;putH(TH,x-5,y-5,x+5,y+5,[x,y,h])}nT[t]=i})};
// how a point stands to the decks: [top, underside] of the highest deck whose edge is nearer than m, or null
const over=(x,y,m)=>{let o=null;for(const q of getH(DH,x,y)||[]){const dx=x-q.ax,dy=y-q.ay,t=dx*q.ux+dy*q.uy;if(t<-m-.3||t>q.l+m+.3)continue;const c=Math.max(0,Math.min(q.l,t)),l=dy*q.ux-dx*q.uy;if(l>q.L+c*q.dL+m||-l>q.R+c*q.dR+m)continue;const z=q.za+c*q.dz,b=q.b+c*q.db;if(!o)o=[z,b];else{o[0]=Math.max(o[0],z);o[1]=Math.min(o[1],b)}}return o};
const onRoad=(x,y,m)=>{for(const k of nearEdges(x,y,22,e=>e.c<3&&!e.br)){const e=E[k];if(project(e,x,y).d<e.w/2+(e.c?m:Math.min(m,.15)))return true}return false};
const tree=(x,y,z,m)=>{for(const t of getH(TH,x,y)||[]){const d=Math.hypot(t[0]-x,t[1]-y);if(d<1.1+m||z<gy(x,y)+t[2]&&d<t[2]*.36+m)return true}return false};
const lampAt=(x,y,z,m)=>{for(const o of getH(LH,x,y)||[])if(z<o.z+11&&(Math.hypot(o.x-x,o.y-y)<m||Math.hypot(o.x+Math.cos(o.a)*1.4-x,o.y+Math.sin(o.a)*1.4-y)<m))return true;return false};
const stand=(x,y,r,road=.7)=>onLand(x,y)&&!onRoad(x,y,r+road)&&!over(x,y,r+.5)&&!tree(x,y,1e9,r*.5)&&inBuilding(x,y)<0&&![0,1,2,3,4,5].some(i=>inBuilding(x+Math.cos(i*1.05)*(r+.7),y+Math.sin(i*1.05)*(r+.7))>=0);
// is there free air for a board from z up to z1? not: the building it stands on. deckGap: room needed above a deck, wide: half depth of the whole thing
const air=(x,y,nx,ny,w,z,z1,wide,not=-1,deckGap=6.4)=>{const ux=-ny,uy=nx,n=Math.max(4,Math.ceil(w/1.2));for(let i=0;i<=n;i++){const s=(i/n-.5)*(w+1.4);for(const t of[-wide,-wide/2,0,wide/2,wide]){const X=x+ux*s+nx*t,Y=y+uy*s+ny*t;const o=over(X,Y,.35);if(o&&z<o[0]+deckGap&&z1>o[1]-.4)return false;if(z<gy(X,Y)+2.2)return false;const b=inBuilding(X,Y,not);if(b>=0&&base(b)+BL[b][0]/10+2.4>z)return false;if(t===0){if(z<gy(X,Y)+5.6&&onRoad(X,Y,.1))return false;if(z<gy(X,Y)+16&&tree(X,Y,z,.4))return false}if(z<gy(X,Y)+24&&lampAt(X,Y,z,1.15))return false}}return true};
// nothing else within reach: boards that would cross, or stand right in front of each other
const clash=(x,y,w,min,z,z1)=>around(x,y,60,b=>{const d=Math.hypot(b.x-x,b.y-y);return d<Math.max(min*(b.big?1:.35),(b.w+w)/2+1.5)&&!(z>b.z1+1&&d>4)});
// last look before it is built: no steel and no case inside a wall or a deck
const inside=(x,y,z,own)=>{const b=inBuilding(x,y,own);if(b>=0&&z<base(b)+BL[b][0]/10+.6)return true;for(const q of getH(DH,x,y)||[]){const dx=x-q.ax,dy=y-q.ay,t=dx*q.ux+dy*q.uy;if(t<0||t>q.l)continue;const l=dy*q.ux-dx*q.uy;if(l<q.L+t*q.dL&&-l<q.R+t*q.dR&&z<q.za+t*q.dz+4.6&&z>q.b+t*q.db)return true}return false};
const put=(t,o,x,y,wd,z,z1,big=true)=>{if(big&&t!=='r'){for(const {m} of o.m)for(let i=0;i<=16;i++){const k=i/16,Z=m[13]+m[5]*k;if(Z>gy(x,y)+.3&&inside(m[12]+m[4]*k,-m[14]-m[6]*k,Z))return false}for(const f of o.f)for(let i=0;i<=12;i++)for(const d of[0,-1])if(inside(f.x-f.ny*(i/12-.5)*f.w+f.nx*d*f.dep,f.y+f.nx*(i/12-.5)*f.w+f.ny*d*f.dep,f.z-f.h/2))return false}
 const ms=o.m.sort((a,c)=>a.lod-c.lod),b={t,x,y,w:wd,z,z1,big,f:o.f,posts:o.posts,n0:ms.filter(m=>!m.lod).length,n1:ms.filter(m=>m.lod<2).length,n2:ms.length,...pack(ms)};for(const f of b.f){if(f.age===undefined)f.age=fr(f.sd*7.31+f.x*.137);if(f.kind===LIT.back)f.age*=.62;if(f.kind===LIT.led)f.age=0}all.push(b);addN(b);for(const [X,Y,r,a,c,ux=1,uy=0,hl=r,hw=r] of o.posts){BS.pier(X,Y,ux,uy,hl,hw,a,c);if(trees[0]&&a<gy(X,Y)+3)(w.adPosts=w.adPosts||[]).push(X*10,Y*10,0)}return b};
const pick=(a,h)=>a[Math.min(a.length-1,h*a.length|0)];
// pictures by shape; a face can also be to let, or stand empty as many do
const artFor=(ar,h)=>ar<1.35?pick(SQ,h):ar<2.55?pick(W2,h):ar<3.4?pick(W3,h):pick(W4,h),kindFor=h=>h<.60?LIT.back:h<.86?LIT.front:h<.93?LIT.bare:LIT.back;
const SIZE=[[16,8],[14,7],[18,6],[14,4.7],[20,6.7],[13,6.5],[16,8],[12,6]];
// ---- beside a flyover: at P on the deck edge, e outward, d along the traffic of that side
const beside=(q,t,sd,H)=>{const X0=q.ax+q.ux*t,Y0=q.ay+q.uy*t,zd=q.za+q.dz*t,edge=sd>0?q.L+q.dL*t:q.R+q.dR*t,ex=-q.uy*sd,ey=q.ux*sd,X=X0+ex*edge,Y=Y0+ey*edge;if(zoned(X,Y,20)||zd-gy(X,Y)<3||over(X+ex*3,Y+ey*3,.2)||over(X+ex*7,Y+ey*7,.2)&&H(9)<.7)return false;
 // traffic keeps right, so the lanes at this edge run with the edge on their right: outward = right of travel
 const dx=-ey,dy=ex,r=H(1),toe=(r<.5?.05:.16)*1,c=Math.cos(toe),s=Math.sin(toe);let nx=-dx*c-ex*s,ny=-dy*c-ey*s;
 const tries=r<.62?['u','t']:['t','u'];for(const ty of tries){
  if(ty==='u'){let [W,h]=pick(SIZE,H(2));const dbl=H(3)<.36;if(dbl&&W>14){W=14;h=7}if(dbl)h=Math.min(h,6.4);for(const sc of[1,.78])for(let o=1.5;o<17;o+=1.25){const x=X+ex*o,y=Y+ey*o,w1=W*sc,h1=h*sc,hw=w1/2*c;if(!stand(x,y,.5))continue;const need=hw-o,sh=need>1.6?Math.min(w1*.34,need-1.6):0,cx=x+ex*sh,cy=y+ey*sh,inn=hw-o-sh,z=zd+(inn>-.4?6.6+H(4)*1.6:2.6+H(4)*2.4),z1=z+(dbl?2*h1+.55:h1);if(clash(cx,cy,w1,46,z,z1)||!air(cx,cy,nx,ny,w1,z-.7,z1,1.9))continue;const ar=w1/h1,k=kindFor(H(5)),led=!dbl&&H(6)<.045&&ar>1.9&&ar<2.2,shU=sh*Math.sign((-ny)*ex+nx*ey);
    return put('u',unipole({x,y,g:gy(x,y),z,w:w1,h:h1,nx,ny,sh:shU,decks:dbl?2:1,arts:[0,1,2,3].map(i=>k===LIT.front&&H(20+i)<.05?artFor(1,.1):artFor(ar,H(10+i))),kind:led?LIT.led:k,rim:led?.12:.24,tone:H(7)<.6?0:1,sd:H(8)}),cx,cy,w1,z,z1)}}
  else{const a=.62+H(4)*.5,C=Math.cos(a),D=Math.sin(a),mx=-dx*C-ex*D,my=-dy*C-ey*D,big=H(2);for(const [W,h] of big<.35?[[20,6.7],[14,7],[10,5]]:big<.7?[[16,8],[12,6],[10,5]]:[[11,11],[8.5,8.5],[10,5]])for(let o=1.6+W/2*C;o<15+W/2*C;o+=1.5){const x=X+ex*o,y=Y+ey*o,z=zd+1.7+H(5)*1.6,z1=z+h;if(clash(x,y,W,40,z,z1)||!air(x,y,mx,my,W,z-.4,z1,.9))continue;const n=Math.max(2,Math.round(W/5.2)+1);let ok=true;for(let i=0;i<n&&ok;i++){const s=(i/(n-1)-.5)*(W-1.1);const X1=x-my*s,Y1=y+mx*s;ok=stand(X1-mx*.85,Y1-my*.85,.45)&&inBuilding(X1-mx*3.1,Y1-my*3.1)<0&&inBuilding(X1-mx*2,Y1-my*2)<0&&!over(X1-mx*3,Y1-my*3,.4)}if(!ok)continue;const k=kindFor(H(6));
    return put('t',tower({x,y,g:gy(x,y),z,w:W,h,nx:mx,ny:my,arts:[W===h&&k===LIT.front&&H(7)<.3?RENT:artFor(W/h,H(8))],kind:k,sd:H(9),tone:1}),x,y,W,z,z1)}}}
 return false};
// ---- on a roof, along the wall that looks at (tx,ty)
const roofed=(b,tx,ty,H,zmin,two)=>{const [h,,nm,,rg,st]=BL[b];if(nm||st===4||st===9||st===3||h<90)return false;const r=rg[0],n=r.length/2,top=base(b)+h/10;let sg=0;for(let i=0,j=n-1;i<n;j=i++)sg+=r[j*2]*r[i*2+1]-r[i*2]*r[j*2+1];sg=Math.sign(sg);let bs=null;for(let i=0;i<n;i++){const j=(i+1)%n,ax=r[i*2]/10,ay=r[i*2+1]/10,ex=r[j*2]/10-ax,ey=r[j*2+1]/10-ay,l=Math.hypot(ex,ey);if(l<8.5)continue;const nx=ey/l*sg,ny=-ex/l*sg,mx=ax+ex/2,my=ay+ey/2,D=Math.hypot(tx-mx,ty-my),dt=((tx-mx)*nx+(ty-my)*ny)/D;if(dt<.45)continue;const q=dt*Math.min(l,18);if(!bs||q>bs.q)bs={q,mx,my,nx,ny,l}}
 if(!bs)return false;let {mx,my,nx,ny,l}=bs;const W=Math.min(l-1.4,[18,14,16,12][H(1)*4|0]),sq=W<11.5&&H(2)<.6,h1=sq?W*.96:W/(H(2)<.7?2:3);if(h1<3.2)return false;const x=mx-nx*1.5,y=my-ny*1.5,z=top+Math.max(3,zmin-top),dk=two&&!sq&&H(3)<.4?2:1,z1=z+dk*h1+(dk-1)*.35;if(z-top>7||clash(x,y,W,26,z,z1))return false;
 for(let i=0;i<=6;i++){const s=(i/6-.5)*W;for(const t of[.3,-1.6,-2.9]){const X=x-ny*s+nx*t,Y=y+nx*s+ny*t;if(inBuilding(X,Y)!==b)return false}}if(!air(x,y,nx,ny,W,z-.4,z1,1.2,b))return false;const k=kindFor(H(4));
 return put('r',tower({x,y,g:top,z,w:W,h:h1,nx,ny,decks:dk,arts:[sq&&k===LIT.front&&H(5)<.25?RENT:artFor(W/h1,H(6)),artFor(W/h1,H(7))],kind:k,sd:H(8),tone:1,roof:true,rim:.18}),x,y,W,z,z1)};
const bldg=(x,y,r)=>{const s=new Set();for(let i=Math.floor((x-r)/GRID)+2000;i<=Math.floor((x+r)/GRID)+2000;i++)for(let j=Math.floor((y-r)/GRID)+2000;j<=Math.floor((y+r)/GRID)+2000;j++)for(const b of grid.get(gk(i,j))||[])s.add(b);return s};
// ---- on the side of a deck, over a street that passes under it
const across=(q,sd,H)=>{const bx=q.ax+q.ux*q.l,by=q.ay+q.uy*q.l;for(const k of nearEdges((q.ax+bx)/2,(q.ay+by)/2,q.l/2+30,e=>e.c>0&&e.c<3&&!e.br&&e.w>=6.5)){const p=E[k].p;for(let i=1;i<p.length;i++){const A=p[i-1],B=p[i],rx=B[0]-A[0],ry=B[1]-A[1],d=q.ux*ry-q.uy*rx;if(Math.abs(d)<Math.hypot(rx,ry)*.6)continue;const t=((A[0]-q.ax)*ry-(A[1]-q.ay)*rx)/d,u=((A[0]-q.ax)*q.uy-(A[1]-q.ay)*q.ux)/d;if(t<0||t>q.l||u<0||u>1)continue;
  const ex=-q.uy*sd,ey=q.ux*sd,ed=(sd>0?q.L+q.dL*t:q.R+q.dR*t),x=q.ax+q.ux*t+ex*ed,y=q.ay+q.uy*t+ey*ed,zt=q.za+q.dz*t,g=gy(x,y),z=Math.max(g+5.25,zt-1.0);if(z>zt+.1||Math.abs(q.dz)>.02||zoned(x,y)||over(x+ex*2.2,y+ey*2.2,.2))continue;const W=E[k].w>11?14:12,h=W/4;if(around(x,y,140,b=>b.t==='h')||around(x,y,14,()=>true))continue;
  let ok=true;for(let i=0;i<=16;i++){const s=(i/16-.5)*(W+.8),X=x+q.ux*s+ex*.9,Y=y+q.uy*s+ey*.9;if(inBuilding(X,Y)>=0||over(X,Y,.45)||!over(X-ex*1.6,Y-ey*1.6,.1)||tree(X,Y,z,.3)||lampAt(X,Y,z,1.1))ok=false}if(!ok)continue;const led=H(1)<.3;return put('h',hung({x,y,z,w:W,h,nx:ex,ny:ey,art:pick(W4,H(2)),kind:led?LIT.led:H(3)<.7?LIT.back:LIT.front,sd:H(4)}),x,y,W,z,z+h)}}return false};
// ---- along the main roads
const street=(e,k,s,H)=>{let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const A=e.p[i-1],B=e.p[i],l=e.cum[i]-e.cum[i-1]||1,t=(s-e.cum[i-1])/l,ux=(B[0]-A[0])/l,uy=(B[1]-A[1])/l,X=A[0]+(B[0]-A[0])*t,Y=A[1]+(B[1]-A[1])*t;if(zoned(X,Y))return false;const dt=DT(X,Y),g=gy(X,Y),r=H(1);
 // a gate over the carriageway
 if(!dt&&r<.13&&e.w>=8&&e.w<=20&&s>25&&s<e.len-25&&!around(X,Y,420,b=>b.t==='g')){const sp=e.w+2.6,z=g+6.1,h=3,W=Math.min(12,sp-1.6),a=[1,-1].every(q=>stand(X-uy*q*sp/2,Y+ux*q*sp/2,.5,.45));if(a&&!around(X,Y,40,()=>true)&&air(X,Y,ux,uy,sp,z-.3,z+h+.4,1.2)&&!nearEdges(X,Y,sp/2+1,o=>o!==e&&o.c>0&&!o.br).some(j=>j!==k&&project(E[j],X,Y).d<sp/2+E[j].w/2-1))return put('g',gantry({x:X,y:Y,g,z,span:sp,w:W,h,nx:-ux,ny:-uy,arts:[pick(W4,H(2)),pick(W4,H(3))],kind:LIT.back,sd:H(4)}),X,Y,sp,z,z+h)}
 for(const q of H(5)<.5?[1,-1]:[-1,1]){const ex=-uy*q,ey=ux*q;
  // a pole at the kerb with the board reaching out over the edge of the road
  if(!dt&&r<.62)for(const [W,h] of r<.22?[[12,4],[10,5]]:r<.38?[[12,3],[9,4.5]]:[[10,5],[8,4]])for(let o=1.3;o<6;o+=.8){const x=X+ex*(e.w/2+o),y=Y+ey*(e.w/2+o),gg=gy(x,y);if(!stand(x,y,.42,.55))continue;const z=gg+7.7+H(6)*1.8;for(const sh of[0,-W*.22,-W*.38,W*.25]){const cx=x+ex*sh,cy=y+ey*sh;if(clash(cx,cy,W,70,z,z+h)||!air(cx,cy,-ux,-uy,W,z-.7,z+h,1.8))continue;const k2=kindFor(H(7)),led=H(8)<.06&&W/h<2.1;return put('s',unipole({x,y,g:gg,z,w:W,h,nx:-ux,ny:-uy,sh:sh*Math.sign(uy*ex-ux*ey),arts:[artFor(W/h,H(9)),artFor(W/h,H(10))],kind:led?LIT.led:k2,rim:.2,sd:H(11)}),cx,cy,W,z,z+h)}}
  if(!dt&&r<.78&&e.w>7)for(let o=2.3;o<6;o+=.9){const x=X+ex*(e.w/2+o),y=Y+ey*(e.w/2+o),W=H(6)<.5?3.4:4.6,h=W>4?2.3:3.4;if(clash(x,y,W,40,0,9)||![-1,0,1].every(i=>stand(x+ex*i*(W/2-.4),y+ey*i*(W/2-.4),.3,.4)))continue;return put('b',small({x,y,g:gy(x,y),nx:-ux,ny:-uy,w:W,h,arts:W>4?[pick(W2,H(7)),pick(W2,H(8))]:[H(7)<.2?RENT:pick(SQ,H(7)),pick(SQ,H(8))],sd:H(9)}),x,y,W,0,9)}
  for(let o=1.25;o<3.2;o+=.6){const x=X+ex*(e.w/2+o),y=Y+ey*(e.w/2+o);if(clash(x,y,1.3,26,0,4)||!stand(x,y,.72,.2))continue;return put('m',mupi({x,y,g:gy(x,y),nx:-ux,ny:-uy,arts:[pick(TL,H(7)),pick(TL,H(8))],sd:H(9)}),x,y,1.3,0,4,false)}}
 return false};
// ---- the plan, worked out a little at a time; what is placed never moves
let job=null,seen='',still=0,first=true;
const plan=function*(){read();const n0=nB,D=DK.slice(nB);nB=DK.length;let run=[0,0],px=1e9,py=1e9,c=0;for(const q of D){if(++c%12===0)yield;if(Math.hypot(q.ax-px,q.ay-py)>1.5)run=[20,42];px=q.ax+q.ux*q.l;py=q.ay+q.uy*q.l;const wd=q.L+q.R;if(wd<5.4||q.za-gy(q.ax,q.ay)<3)continue;
  if(wd>6.5&&h3(q.ax,q.ay,3)<.9)for(const sd of[1,-1])if(across(q,sd,i=>h3(q.ax,q.ay,i+40*sd)))break;
  for(const [i,sd] of[[0,1],[1,-1]]){run[i]+=q.l;const near_=q.ax>-3300&&q.ax<2600&&q.ay>-1200&&q.ay<3400,gap=near_?58:92;if(run[i]<gap)continue;const X=q.ax+q.ux*q.l/2,Y=q.ay+q.uy*q.l/2,H=k=>h3(Math.round(X*4)/4,Math.round(Y*4)/4,k+sd*31);if(H(0)<.90?beside(q,q.l*.5,sd,H):false)run[i]=0;else run[i]-=9;yield}
  // roofs that look onto the deck
  if(h3(q.ax,q.ay,5)<.5){const X=q.ax,Y=q.ay,z=q.za;if(!zoned(X,Y,30))for(const b of bldg(X,Y,46)){if(done.has(b))continue;const o=b*4;if(Math.max(box[o]-X,X-box[o+2],box[o+1]-Y,Y-box[o+3])>34)continue;done.add(b);const H=k=>h3(b,7.7,k),t=base(b)+BL[b][0]/10;if(H(0)<(X<-1450&&X>-2500&&Y>600?.14:.36)&&t>z+2.5&&t<z+42&&roofed(b,X,Y,H,z+3,true))yield}}}
 if(!n0||!sqd){sqd=true;for(const [X,Y,r] of SQU)for(const b of bldg(X,Y,r)){if(done.has(b))continue;const o=b*4;if(Math.hypot((box[o]+box[o+2])/2-X,(box[o+1]+box[o+3])/2-Y)>r)continue;done.add(b);const H=k=>h3(b,3.3,k);if(H(0)<.38&&!zoned(X,Y)){roofed(b,X,Y,H,0,true);yield}}}
 for(;nE<E.length;nE++){const e=E[nE];if(e.br||e.c!==2&&!(e.c===1&&e.w>=9.5)||e.len<34)continue;const st=e.c===2?74:120;for(let s=st*.5*(.6+h3(e.p[0][0],e.p[0][1],1)*.8);s<e.len-10;s+=st){const i=nE;street(e,i,s,k=>h3(e.p[0][0]+s,e.p[0][1],k));yield}}};
const done=new Set();let sqd=false;
// ---- light boxes on lamp posts: whole runs of posts carry one campaign
const boxes=[];let bx=1e9,by=1e9,bv=-1,bl=-1;const R1=phone?230:620;
const lampBoxes=(x,y)=>{boxes.length=0;const add=(X,Y,z,ax,ay,hw,hh,k)=>{const cx=Math.floor(X/260),cy=Math.floor(Y/260),run=h3(cx,cy,k);const d=Math.hypot(X-x,Y-y);if(d>R1)return;const art=TL[(h3(cx,cy,9)*8|0)%8],nx=-ay,ny=ax,off=hw/2+.05-.38,o={d,f:[]};const PX=X-ax*off,PY=Y-ay*off;if(inBuilding(PX-ax*hw/2,PY-ay*hw/2)>=0||zoned(X,Y))return;for(const s of[1,-1])o.f.push(face(PX+nx*.21*s,PY+ny*.21*s,z+hh/2,nx*s,ny*s,hw,hh,.11,art,LIT.back,.06,.1+.8*h3(X,Y,s)));o.m=[.25,.85].map(t=>mem([X-ax*.05,Y-ay*.05,z+hh*t],[PX-ax*.35,PY-ay*.35,z+hh*t],.09,.12,BX,3,2,0,0));boxes.push(o)};
 if(BR&&BR.lamps)for(const o of BR.lamps){if(o.k!==1&&o.k!==3||o.nb)continue;if(Math.abs(o.x-x)>R1||Math.abs(o.y-y)>R1)continue;const h=h3(Math.floor(o.x/260),Math.floor(o.y/260),4);if(h>(o.k===1?.82:.35))continue;add(o.x,o.y,o.z+3.2,Math.cos(o.a),Math.sin(o.a),1.5,3,1)}
 const W=w.night;if(W&&W.lamp){const a=W.lamp.instanceMatrix.array;for(let i=0;i<W.lamp.count;i++){const X=a[i*16+12],Y=-a[i*16+14],s=Math.hypot(a[i*16+8],a[i*16+10]);if(!s)continue;const h=h3(Math.floor(X/260),Math.floor(Y/260),5);if(h>(DT(X,Y)?.16:.5))continue;if(!nearEdges(X,Y,16,e=>e.c===2&&!e.br).some(k=>project(E[k],X,Y).d<E[k].w/2+1.2))continue;add(X,Y,a[i*16+13]+3.0,a[i*16+8]/s,-a[i*16+10]/s,1.05,2.1,2)}}
 boxes.sort((p,q)=>p.d-q.d);boxes.length=Math.min(boxes.length,phone?46:230)};
// ---- buffers: every case within sight, steel by importance and distance
const Rx=phone?3600:7000;let fx=1e9,fy=1e9,fn=-1,drawn=0,want=Rx;U.uAd.value.w=-1;const pool=[];const fill=(x,y)=>{fx=x;fy=y;fn=all.length;pool.length=0;const Rf=Rx,Rn=U.uAd.value.z;for(const b of all){b.d=Math.hypot(b.x-x,b.y-y);if(b.d<(b.t==='m'?Math.min(420,Rf):b.t==='b'?1500:Rf+60))pool.push(b)}pool.sort((a,b)=>a.d-b.d);let i=0,j=0,cut=Rx;const B=boxes.length*2,V=U.uAd.value;for(const b of pool){if(i+b.f.length>NF-B){cut=Math.min(cut,b.d);break}for(const f of b.f)putFace(F,i++,f)}for(const b of boxes)for(const f of b.f)putFace(F,i++,f);
 for(const b of pool){if(b.d>cut)break;const n=b.d<Rn+45?b.n2:b.d<Rn*2.6+45?b.n1:b.n0;if(j+n>NM-boxes.length*2){cut=Math.min(cut,b.d);break}j=putMany(M,j,b,n)}for(const b of boxes)if(b.d<Rn)for(const m of b.m)if(j<NM)putMem(M,j++,m);
 // when there is no room for more, the edge of sight comes closer instead of boards vanishing one by one
 want=Math.max(300,cut-45);if(V.w<0)V.w=want;flush(F,i);flush(M,j);drawn=i};
// ---- night: boards throw their light on whatever is in front of them
const AV=[[1.6,1.5,.9],[1.5,.5,2],[1.5,1.7,1.7],[2.2,1.3,.3],[.8,1.6,2.2],[.7,.5,.8],[1.7,.5,.35],[.5,.9,.9]];
if(w.lights)w.lights.add((x,z,R,emit)=>{for(const b of pool){if(b.d>R*2+400)break;if(Math.abs(b.x-x)>R+25||Math.abs(-b.y-z)>R+25)continue;for(const f of b.f){if(f.kind>2||f.sd<.05)continue;const s=Math.min(1.6,f.w*f.h/70)*(f.kind===2?1.5:1),c=f.art<8?AV[f.art]:[1.6,1.5,1.3],p=(b.t==='m'?7:34)*Math.max(.35,s),o=over(f.x+f.nx*7,f.y+f.ny*7,1),h=Math.max(1.5,f.z-(o?o[0]:gy(f.x,f.y)));emit([f.x+f.nx*.6,-(f.y+f.ny*.6),f.z,b.t==='m'?6:phone?18:24,c[0]*p,c[1]*p,c[2]*p,1,f.nx,-f.ny,f.w*.42,h])}}});
const step=(P,riding)=>{const x=riding||!P?cam.position.x:P.x,y=riding||!P?-cam.position.z:-P.z;U.uAd.value.x=x;U.uAd.value.y=-y;if(U.uAd.value.w>0)U.uAd.value.w+=(want-U.uAd.value.w)*(want<U.uAd.value.w?.2:.04);
 if(job){const t=performance.now(),ms=riding?.9:3;while(performance.now()-t<ms)if(job.next().done){job=null;first=false;const A=w.adPosts;if(A&&trees&&!trees.some(q=>q[0]===A))trees.push([A,()=>true]);fn=-1;break}}
 else if(++still>25){still=0;const k=BS.segments.length+','+BL.length+','+E.length+','+more();if(k!==seen){const s=seen;seen=k;if(!s||!more())job=plan()}}
 const v=w.night&&w.night.lamp?w.night.lamp.instanceMatrix.version:0,L=BR&&BR.lamps?BR.lamps.length:0,mv=Math.hypot(x-bx,y-by)>30;if(mv||v!==bv||L!==bl){bx=x;by=y;bv=v;bl=L;lampBoxes(x,y);fn=-1}
 if(Math.hypot(x-fx,y-fy)>30||!job&&fn!==all.length)fill(x,y)};
// other modules ask before stringing a wire: does the line a-b pass through a board?
const cuts=(ax,ay,az,X,Y,Z)=>{const mx=(ax+X)/2,my=(ay+Y)/2,r=Math.hypot(X-ax,Y-ay)/2+12;return!!around(mx,my,r,b=>b.big&&[.1,.2,.3,.4,.5,.6,.7,.8,.9].some(t=>{const x=ax+(X-ax)*t,y=ay+(Y-ay)*t,z=az+(Z-az)*t;return z>b.z-1.5&&z<b.z1+.6&&Math.hypot(x-b.x,y-b.y)<b.w*.5+.5}))};
return w.ads={step,all,cuts,boxes,F,M,get stats(){const n={};for(const b of all)n[b.t]=(n[b.t]||0)+1;return{n,boards:all.length,faces:F.count,steel:M.count,boxes:boxes.length,tris:F.count*28+M.count*22,busy:!!job}}}}
