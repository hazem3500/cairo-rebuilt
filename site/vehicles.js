// Cairo's traffic: ten kinds of vehicle, near and far models, and who drives where.
import {fetch} from './base.js';
// 0 boxy 1970s-80s sedan  1 rounded 1990s-2000s sedan  2 small hatchback  3 microbus  4 tuk-tuk  5 pickup  6 city minibus  7 commuter motorcycle  8 classic scooter  9 cargo tricycle
// Two and three wheels and the people on them are built by riders_build.py; how motorcycles pick their way is in riders.js.
// Geometry comes from cars.json (built by cars.py), shut lines, liveries and lettering from cars.webp (cars_atlas.py).
import * as T from 'three';
import {pack,sendPack} from './lod.js';
import {tuks,tukZone} from './riders.js';
const KN=['sedan80','sedan90','hatch','microbus','tuktuk','pickup','minibus','motorcycle','scooter','tricycle'];
// half length and half width as the traffic sees them (mirrors not counted), height, wheelbase
export const DIM=[[2.10,.83,1.45,2.42],[2.20,.85,1.43,2.50],[1.89,.80,1.43,2.29],[2.42,.86,2.02,2.62],[1.38,.67,1.76,1.98],[2.36,.86,1.66,2.77],[3.78,1.13,2.90,4.37],[.99,.38,1.74,1.26],[.98,.38,1.76,1.24],[1.67,.64,1.69,2.18]].map(([hl,hw,h,wb])=>({hl,hw,h,wb}));
// ---- neighbourhoods, by the city's own geography: 1 centre, 2 well-off, 3 informal, 0 everything between
const INF=[[-3278,3215,1400],[-5110,-1663,1150],[-6074,-4545,950],[-7327,-5099,900],[-3470,-4766,1000],[-9255,-7649,950],[3471,-1441,900],[1832,-887,480],[193,-7316,1000],[2796,-6540,1200],[-675,-4545,450],[2121,3990,800]];
export const zone=(x,y)=>{for(const [a,b,r] of INF)if((x-a)**2+(y-b)**2<r*r)return 3;if((x+20)**2+(y-250)**2<960*960||(x+900)**2+(y+600)**2<430*430)return 1;if(x>-2500&&x<-1180&&y>-1200&&y<1750||(x+867)**2+(y+1333)**2<380*380||x>-4200&&x<=-2500&&y>-800&&y<1900)return 2;return 0};
// share of traffic by zone: [sedan80, sedan90, hatch, microbus, tuk-tuk, pickup, minibus, white taxi, old two-tone taxi, motorcycle, scooter, cargo tricycle]
const MIX=[[.20,.21,.14,.13,0,.08,.03,.19,.02,.19,.05,.03],[.11,.20,.14,.05,0,.04,.05,.38,.03,.19,.06,.015],[.07,.36,.25,.02,0,.03,.02,.24,.01,.17,.07,.01],[.17,.07,.07,.14,0,.10,0,.04,.01,.18,.04,.06]];
const h1=(a,b)=>{let h=Math.imul(a|0,73856093)^Math.imul(b|0,19349663);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
const rgb=h=>new T.Color(h).toArray();
const PAINTS=[[0xd2cbb6,0xb7a882,0x8c2f22,0x2c4a66,0x57694f,0xc9c6ba,0x7d8890,0x9a6a2e,0x3b3f3d],[0xc9c8c3,0x9b9fa1,0x5f666b,0x222427,0x6a1d1c,0x24375a,0xa79c84,0xdad9d4],[0xc9c8c3,0x9b9fa1,0x8e1f1b,0x24538a,0x5f666b,0xb9b28f,0x3e5a48,0xdad9d4],[0xdedcd3,0xdedcd3,0xd3cfc0,0xc3bfb0,0x8fa3b0],[0x101113,0x101113,0x101113,0x131820,0x101113,0x3a0d0c],[0xd9d6cb,0xcfc8b4,0x7f878a,0x2f4d72,0x8c3428],[0xd8d5ca],[0x131416,0x131416,0x7d1210,0x8c1512,0x16315f,0x1f4a7d,0x9b9fa1],[0xd9d6cb,0xc3bda9,0x7d1a16,0x6f9aa6,0x35513f,0x9aa9a4,0x20334f],[0x7a2016,0x8c2a18,0x1f3f73,0x2c5a3c,0x6a3a1e]].map(l=>l.map(rgb));
// small vehicles: who and what is on them. Bits: 1 load or delivery box, 2 rider, 4 man behind, 8 woman behind, 16 child in front (tuk-tuk: fringe), 32 helmet, 64 sack
const trio=(u,k,liv,parked)=>{const p=PAINTS[k],q=.86+.2*u(),r=u();let o=parked?0:2;
 if(k===4)o+=(parked?0:(u()<.62?4:0)+(u()<.45?8:0))+(u()<.38?16:0);
 else if(k===9)o+=r<.36?1:r<.64?4:r<.80&&!parked?8:0;
 else if(!parked){o+=r<.22?1:r<.46?4:r<.66?8:r<.76?64:0;if(o&8?u()<.45:!(o&1)&&u()<.07)if(k===7)o+=16;if(u()<(o&1?.55:.16))o+=32}
 return{k,liv,col:p[u()*p.length|0].map(v=>v*q),age:k===4?.12+.45*u():.2+.6*u(),seed:u(),occ:o}};
// everything one vehicle is: kind, colour, wear, livery, load. u() gives its random numbers.
const make=(u,z,c,parked,tz=z===3?3:0)=>{const m=MIX[z],w=[...m];if(c===1){w[3]*=z===3?.7:.22;w[6]=0}else w[3]*=1.5;{let r=0;for(const v of w)r+=v;const t=tuks(tz,c);w[4]=t*r/(1-t)}if(parked){w[9]=w[10]=0;w[11]*=.5;w[6]=0;w[3]*=.45;w[7]*=.35;w[4]*=.6}
 let s=0;for(const v of w)s+=v;let r=u()*s,i=0;while(i<11&&(r-=w[i])>0)i++;let k=i,liv=0;if(i===7){r=u();k=r<.22?0:r<.80?1:2;liv=1}else if(i===8){k=0;liv=2}else if(i>8)k=liv=i-2;else if(i>2)liv=i;
 if(k===4||k>6)return trio(u,k,liv,parked);const p=PAINTS[k],q=.86+.2*u(),col=(liv===1?[.72,.715,.69]:p[u()*p.length|0]).map(v=>v*q);
 const old=k===0?.45+.55*u():k===5||k===3?.25+.65*u():k===6?.35+.4*u():k===4?.15+.45*u():k>6?.2+.6*u():u()**1.7*.75;
 const rk=k===5?u()<.55:k===3?u()<.42:liv===2?u()<.75:k===0?u()<.12:(k===1||k===2)&&liv===1?u()<.10:0;
 return{k,liv,col,age:old,seed:u(),occ:(rk?1:0)+(parked?0:2)+(parked?0:u()<(k===3||k===6?.92:.35)?4:0)+(parked?0:u()<(k===3||k===6?.8:.4)?8:0)+(k===4&&u()<.6||0?16:0)+(!parked&&(k===3||k===6)&&u()<.5?32:0)}};
export async function loadVehicles(phone){const [r,w]=await Promise.all([fetch('cars.json'),fetch('cars.webp')]);if(!r.ok||!w.ok)throw Error('cars');const s=atob((await r.json()).b64),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);const b=await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),hl=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl))),o0=4+hl;
 const im=await createImageBitmap(await w.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(phone?{resizeWidth:512,resizeHeight:1184,resizeQuality:'medium'}:{})}),map=new T.Texture(im);Object.assign(map,{flipY:false,premultiplyAlpha:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:phone?4:8,needsUpdate:true});
 const rd=([o,nv,ni,e])=>{let p=o0+o;const V=new Int16Array(b,p,nv*3);p+=nv*6;const U=new Uint16Array(b,p,nv*2);p+=nv*4;const F=new Uint16Array(b,p,ni);p+=ni*2;const N=new Int8Array(b,p,nv*3);p+=nv*3;const P=new Uint8Array(b,p,nv);p+=nv;const A=new Uint8Array(b,p,nv);p+=nv;return{V,U,F,N,P,A,O:new Uint8Array(b,p,nv),D:e&&new Int16Array(b,o0+e,nv*3),C:e&&new Uint8Array(b,o0+e+nv*6,nv),nv,ni}};
 // one mesh out of the pieces; mirrored halves and the wheels are filled in here
 const join=(list)=>{let nv=0,ni=0;for(const q of list){nv+=q.m.nv;ni+=q.m.ni}const V=new Float32Array(nv*3),N=new Int8Array(nv*4),P=new Uint8Array(nv*4),U=new Uint16Array(nv*2),W=new Float32Array(nv*3),F=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,f=0;
  for(const {m,s,h,w=0} of list){for(let i=0;i<m.nv;i++){const j=a+i;V[j*3]=m.V[i*3]/5000*s+(h?h[0]:0);V[j*3+1]=m.V[i*3+1]/5000+(h?h[1]:0);V[j*3+2]=m.V[i*3+2]/5000+(h?h[2]:0);N[j*4]=m.N[i*3]*s;N[j*4+1]=m.N[i*3+1];N[j*4+2]=m.N[i*3+2];P[j*4]=m.P[i];P[j*4+1]=m.A[i];P[j*4+2]=m.O[i];P[j*4+3]=w||(m.C?m.C[i]:0);U[j*2]=m.U[i*2];U[j*2+1]=m.U[i*2+1];if(h){W[j*3]=h[0];W[j*3+1]=h[1];W[j*3+2]=h[2]}else if(m.D){W[j*3]=m.D[i*3]/5000*s;W[j*3+1]=m.D[i*3+1]/5000;W[j*3+2]=m.D[i*3+2]/5000}}
   for(let i=0;i<m.ni;i+=3){F[f+i]=a+m.F[i];F[f+i+1]=a+m.F[i+(s>0?1:2)];F[f+i+2]=a+m.F[i+(s>0?2:1)]}a+=m.nv;f+=m.ni}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(V,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('aP',new T.BufferAttribute(P,4));g.setAttribute('aT',new T.BufferAttribute(U,2,true));g.setAttribute('aW',new T.BufferAttribute(W,3));g.setIndex(new T.BufferAttribute(F,1));return g};
 return{map,kinds:H.map(h=>{const body=([s,o])=>{const a=rd(s),c=rd(o);return[{m:a,s:1},{m:a,s:-1},{m:c,s:1}].filter(q=>q.m.nv)},wh=q=>{const m=rd(q);return h.wheels.flatMap(([x,y,z,t])=>{const w=(t===1||t===2?2:1)+4*h.ws;return t>1?[{m,s:1,h:[0,y,z],w}]:[{m,s:1,h:[x,y,z],w},{m,s:-1,h:[-x,y,z],w}]})};return{...h,near:join([...body(h.n),...wh(h.wn)]),glass:join(body(h.g)),far:join([...body(h.f),...wh(h.wf)])}})}}
// ---- shaders
const VH='attribute vec4 aP,iM,iB,iV;attribute vec3 aW,iA;attribute vec2 aT;attribute float iF;varying vec3 vMv,vO,vU;flat varying vec3 vK;varying vec2 vT;flat varying vec4 vB,vC,vQ;\n';
const TURN='float cr=cos(iM.x),sr_=sin(iM.x),cy_=cos(iM.y),sy_=sin(iM.y),wf=mod(aP.w,4.),sc=floor(aP.w*.25+.01);vec3 ax=sc>2.5||abs(iB.z-9.)<.5?vec3(0.,.8961,-.4439):vec3(0.,1.,0.);bool stq=wf>1.5||sc>3.5&&sc<4.5;\n#define ROLL(p) {if(wf>.5)p.yz=vec2(cr*p.y-sr_*p.z,sr_*p.y+cr*p.z);if(stq)p=p*cy_+cross(ax,p)*sy_+ax*dot(ax,p)*(1.-cy_);}\n';
const POS='vec3 transformed=position;if(wf>.5||stq){transformed-=aW;ROLL(transformed)transformed+=aW;}else if(sc>5.5)transformed+=aW*floor(iM.w*.5)/32.;else if(sc>4.5)transformed+=aW*iM.y;{float o=aP.z;if(o>.5&&(o<1.5?abs(iB.z-1.)>.5:mod(floor(iB.w/exp2(o-2.)),2.)<.5))transformed=vec3(0.,.4,0.);}\n';
const VB='vMv=iV.xyz;vO=position;vU=objectNormal;vK=iA;vT=aT;vQ=vec4(aP.x,aP.w,0.,0.);vB=iB;vC=vec4(iM.z,mod(iM.w,2.),iF,iV.w);vAo=aP.y/255.;vP=(instanceMatrix*vec4(transformed,1.)).xyz;';
const FH='#define ILIT (mod(floor(vB.w/32.),2.)>.5&&vB.z<6.5)\nuniform sampler2D uCar;varying vec3 vO,vU;flat varying vec3 vK;varying vec2 vT;varying float vAo;flat varying vec4 vB,vC,vQ;\n'+`
float hs(float a){return h21(vec2(a*37.7+vB.y*91.3,vB.y*53.1+a*3.1));}
float ink(vec2 q,vec2 o,vec2 s,vec2 gx,vec2 gy){if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;vec2 k=s/vec2(1024.,2368.);float v=textureGrad(uCar,(o+q*s)/vec2(1024.,2368.),gx*k,gy*k).b,a=clamp(max(length(gx*s),length(gy*s))*.045,.03,.45);return smoothstep(.5-a,.5+a,v);}
vec3 dusty(){return mix(vec3(.30,.245,.175),vec3(.40,.345,.265),ns(vO.zx*1.7+vB.y*30.));}
`;
// number plate: country strip, digits on the left, letters on the right. A zero never appears on a real plate, so every plate here carries one.
const PLT=`{vec2 q=vT,gx=dFdx(q),gy=dFdy(q);float lv=vB.z;vec3 st=lv>.5&&lv<3.5?vec3(.80,.27,.03):lv<4.5||lv>6.5?vec3(.16,.38,.68):lv<5.5?vec3(.52,.05,.04):vec3(.35);c=vec3(.66,.66,.62);float k=0.;
 if(q.y<.34){c=st;vec2 e=vec2(q.x,q.y/.34);k=max(ink(vec2(e.x*2.4-.12,e.y),vec2(0.,1728.),vec2(256.,64.),gx*vec2(2.4,2.94),gy*vec2(2.4,2.94)),ink(vec2(e.x*2.4-1.3,e.y),vec2(256.,1728.),vec2(256.,64.),gx*vec2(2.4,2.94),gy*vec2(2.4,2.94)));}
 else{float y=(q.y-.36)/.60,n=q.x<.52?4.:3.,x=q.x<.52?(q.x-.03)/.47:(q.x-.545)/.43,i=floor(x*n),z=floor(hs(9.)*3.)+1.;if(x>0.&&x<1.){float g=n>3.5?(i==z?0.:1.+floor(hs(i+1.)*8.99)):10.+floor(hs(i+5.)*16.99);vec2 s=vec2(n/(n>3.5?.47:.43),1./.60);k=ink(vec2(fract(x*n)*.86+.07,y),vec2(mod(g,16.)*64.,1536.+floor(g/16.)*96.),vec2(64.,96.),gx*s,gy*s);}k=max(k,smoothstep(.006,.003,abs(q.x-.522)));}
 vec2 b=min(q,1.-q)*vec2(2.,1.);k=max(k,1.-smoothstep(.015,.03,min(b.x,b.y)));c=mix(c,vec3(.018),k);gR=.45;dst*=.9;}`;
const FB=(phone)=>`
if(fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr,vec2(.06711056,.00583715))))>vC.z||fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr,vec2(.06711056,.00583715))))<vC.w)discard;
float pt=vQ.x,age=vB.x,nite=uNight*vC.y,ao=vAo,sm=0.,rust=0.;vec3 c=vK,em=vec3(0.);bool bk=!gl_FrontFacing;
vec2 q0=vec2(vO.z+vO.y*.8,vO.x+vO.y)+vB.y*vec2(17.,9.);float n1=ns(q0*2.1),n2=ns(q0*9.),n3=ns(q0*37.),up=smoothstep(.35,.95,vU.y),low=smoothstep(.85,.18,vO.y),grime=.55+.75*hs(3.);
float dst=clamp((up*.36+low*low*.62+.035)*(.35+.95*n1)*(.55+.75*n2)*grime+.085*smoothstep(.45,.95,ns(vec2(vO.z*31.,vO.y*1.3)+vB.y*9.)*.75+n3*.35)*(1.-up)*grime,0.,.86);if(vB.z>6.5)dst*=.42;else if(vB.z>3.5&&vB.z<4.5)dst*=.6;gR=.5;gM=0.;
if(bk&&pt<.5){c=vec3(.085,.078,.066);gR=.9;dst*=.4;}
else if(pt<.5){vec3 at=texture2D(uCar,vT).rgb;float lv=vB.z,y=vO.y;if(vT.y>.6486)at.b=lv>5.5&&lv<6.5?step(y,1.16)+step(1.185,y)*step(y,1.215):lv>2.5&&lv<3.5?step(.60,y)*step(y,.70)+step(.725,y)*step(y,.745):0.;float id=floor(texelFetch(uCar,ivec2(vT*vec2(textureSize(uCar,0))),0).g*255./32.+.5),px=length(fwidth(vO))*.55+1e-5,d=at.r*.04;
 if(lv>.5&&lv<1.5){c=mix(c,vec3(.02),smoothstep(.4,.6,at.b)*(.93-.25*n2*age));}
 else if(lv>1.5&&lv<2.5)c=id==1.||id==4.?vec3(.62,.61,.57):vec3(.022,.023,.026);
 else if(lv>2.5&&lv<3.5){if(hs(21.)<.55){float t=hs(22.);c=mix(c,t<.3?vec3(.05,.13,.36):t<.6?vec3(.40,.05,.04):t<.8?vec3(.04,.22,.12):vec3(.45,.20,.03),smoothstep(.4,.6,at.b)*.93);}}
 else if(lv>4.5&&lv<5.5){if(hs(21.)<.5)c=mix(c,hs(22.)<.5?vec3(.40,.05,.04):vec3(.05,.13,.36),smoothstep(.4,.6,at.b)*.9);}
 else if(lv>5.5&&lv<6.5)c=mix(c,hs(22.)<.4?vec3(.035,.17,.30):hs(22.)<.75?vec3(.34,.045,.035):vec3(.04,.22,.13),smoothstep(.4,.6,at.b)*.96);
 // doors and wings that came from another car, or were resprayed on the pavement
 float pq=hs(id+30.);if(id>.5&&(lv<.5||lv>2.5)){c*=1.+(hs(id+40.)-.5)*.20*age;if(pq>1.05-.24*age)c=pq>1.-.10*age?mix(vec3(.15,.145,.14),vec3(.22,.09,.06),step(.5,hs(id+50.))):c*vec3(.62+.7*hs(id+51.),.62+.7*hs(id+52.),.66+.6*hs(id+53.));}
 float L=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(L)*1.05+.02,age*(.10+.34*up*n1));
 float fl=smoothstep(.60,.70,n1*.55+n2*.45+up*.06)*smoothstep(.55,.95,age)*up;c=mix(c,c*.55+vec3(.09),fl*.6);
 // shut lines
 float w=.0030;sm=(1.-smoothstep(max(0.,w-px),w+px,d))*min(1.,w*1.7/px);gD+=vec2(dFdx(d),dFdy(d))*step(d,.0085)*.55*smoothstep(.0,.002,d);
 float sp=smoothstep(.030,.004,d);dst=max(dst,sp*.22*grime);
 rust=smoothstep(.66,.90,n2*.30+n3*.30+ns(q0*19.)*.14+low*.20+sp*.16+n1*.16+(age-.5)*.30)*smoothstep(.45,.95,age);
 // dents and wavy panels, seen only in the reflections
 ${phone?'':'{float h=(ns(q0*2.7+4.)+.35*ns(q0*7.3))*.0052*(.25+age);gD+=vec2(dFdx(h),dFdy(h));}'}
 float sc=smoothstep(.93,.99,ns(vec2(vO.z*2.3+vO.y*5.,vO.y*170.+vB.y*70.)))*age*.35*(1.-up);c=mix(c,vec3(.42),sc*step(.3,vO.y));
 c=mix(c,mix(c*vec3(.62,.42,.28),vec3(.115,.045,.018)*(.55+.9*n3),smoothstep(.25,.75,rust)),min(1.,rust*2.));c*=1.-.90*sm;gR=mix(.17+.25*age,.92,max(rust,fl*.7));gM=0.;gR=mix(gR,.85,clamp(dst*1.25,0.,1.));}
else if(pt<1.5){float t=hs(60.);c=t<.4?vec3(.020,.020,.021):t<.7?vec3(.055,.054,.052):vec3(.095,.070,.045);gR=.7;dst*=.35;}
else if(pt<2.5){float t=hs(61.);c=t<.3?vec3(.06,.06,.065):t<.5?vec3(.13,.095,.06):t<.7?vec3(.035,.05,.10):t<.85?vec3(.12,.025,.025):vec3(.17,.15,.12);c*=.72+.28*step(.35,fract(vO.x*17.))+.12*n3;gR=.95;dst*=.4;}
else if(pt<3.5){if(vQ.y>.5){float r=vT.x,a=vT.y;gR=.93;c=vec3(.017)+.016*n2;float t=abs(fract(a*58.)-.5);if(abs(vU.x)<.75)c*=.45+.75*smoothstep(.10,.22,t);else c*=.85+.3*step(.5,fract(a*3.))*smoothstep(.02,.0,abs(fract(r*31.)-.5));dst=(.10+.36*n1)*grime*.8;}else{c=vec3(.011,.009,.008);gR=.8;dst=0.;}}
else if(pt<4.5){c=mix(vec3(.016),vec3(.075,.073,.070),age*(.35+.65*n1)*(.4+.6*up));gR=.62+.2*age;}
else if(pt<5.5){c=mix(vec3(.60,.60,.585),vec3(.22,.15,.09),smoothstep(.58,.74,n2*.6+n3*.4+age*.13));gM=.92;gR=.14+.35*age*n1+dst*.5;dst*=.6;}
else if(pt<6.5){float r=vT.x,a=vT.y,st=floor(vQ.y/4.),s=0.;gM=.55;gR=.42;c=vec3(.40,.395,.38)*(.8+.3*hs(70.));if(st<.5){c=mix(c,vec3(.13,.13,.125),step(.6,hs(71.)));s=smoothstep(.03,.0,length(vec2((abs(fract(a*12.)-.5))*r*.52,r-.74))-.035);}else if(st<1.5){float k=abs(fract(a*7.)-.5)*2.;s=smoothstep(.30,.38,r)*smoothstep(.88,.82,r)*smoothstep(.30,.40,k)*.9;s=max(s,smoothstep(.02,.0,abs(r-.90))*.6);}else{s=smoothstep(.04,.0,length(vec2((abs(fract(a*8.)-.5))*r*.785,r-.58))-.045);c*=.8;}c*=1.-.93*s;gM*=1.-s;c=mix(c,vec3(.10,.045,.02),smoothstep(.62,.8,n2*.7+age*.25));dst=(.12+.40*n1)*grime*.9;}
else if(pt<7.5){c=vec3(.52,.52,.50)*(.75+.35*step(.5,fract(vO.x*46.)));gM=.65;gR=.14;dst*=.15;em=vec3(1.,.87,.63)*nite*5.5;}
else if(pt<8.5)${PLT}
else if(pt<9.5){float r=.75+.35*smoothstep(.2,.8,abs(fract(vO.y*62.)-.5)*2.);c=vec3(.34,.012,.010)*r;gR=.16;dst*=.45;em=vec3(1.,.028,.012)*r*(nite*.55+vC.x*(1.5+1.1*uNight));}
else if(pt<10.5){c=vec3(.58,.17,.012)*(.75+.35*step(.5,fract(vO.y*70.)));gR=.18;dst*=.45;}
else if(pt<11.5){c=vec3(.60,.60,.57)*(.8+.3*step(.5,fract(vO.y*70.)));gR=.2;dst*=.4;}
else if(pt<12.5){c=vec3(.010)*(1.+2.*step(.75,fract(vO.y*52.)));gR=.7;dst*=.5;}
else if(pt<13.5){c=hs(80.)<.75?vec3(.78,.47,.03):vec3(.70,.67,.55);gR=.4;if(vT.y>.4){vec2 q=vec2((vT.x-.3333)*3.,(vT.y-.5)*2.);float k=max(ink(vec2(q.x,q.y*2.-.02),vec2(768.,1728.),vec2(256.,64.),dFdx(q)*vec2(1.,2.),dFdy(q)*vec2(1.,2.)),ink(vec2(q.x,q.y*2.-.98),vec2(512.,1728.),vec2(256.,64.),dFdx(q)*vec2(1.,2.),dFdy(q)*vec2(1.,2.)));c=mix(c,vec3(.02),k);}dst*=.6;em=c*uNight*vC.y*step(.45,hs(80.))*1.5;}
else if(pt<14.5){c=vec3(.014,.012,.010);gR=.95;dst=.25*n1;}
else if(pt<15.5){c=mix(vec3(.34,.195,.125),vec3(.125,.064,.040),h21(vec2(floor(vT.x*256.+.5)*.23,vB.y*40.)));gR=.6;dst=0.;}
else if(pt<16.5){float t=h21(vec2(floor(vT.x*256.+.5)*.17,vB.y*60.));c=.5+.45*cos(6.283*(t+vec3(0.,.09,.2)));c=mix(vec3(dot(c,vec3(.33))),c,.35)*(.05+.38*fract(t*7.7));if(vT.y<.3){c=mix(c,vec3(.52,.50,.46),step(.72,fract(t*13.3))*.8);float k=fract(t*23.);if(k<.22)c*=.45+.75*step(.5,fract(vO.y*15.));else if(k<.40)c*=(.6+.5*step(.5,fract(vO.y*24.)))*(.7+.4*step(.5,fract((vO.x+vO.z)*24.)));}else if(vT.y>.7&&vT.y<.8){float k=fract(t*5.);c=(k<.45?vec3(.045,.065,.12):k<.7?vec3(.022,.022,.025):k<.87?vec3(.13,.115,.085):vec3(.10,.10,.105))*(.8+.4*n2);}else if(vT.y>.85)c=fract(t*9.)<.7?vec3(.012,.012,.014):vec3(.03,.035,.07);c*=.82+.3*n2;gR=.95;dst=0.;}
else if(pt<17.5){float t=hs(90.);vec3 a=t<.62?vec3(.014):t<.84?vec3(.62,.32,.018):t<.90?vec3(.016,.030,.085):t<.95?vec3(.115,.014,.016):vec3(.015,.070,.045),b=t>.62&&t<.84?vec3(.03,.03,.035):hs(91.)<.5?vec3(.52,.36,.05):hs(91.)<.8?vec3(.50,.49,.45):vec3(.42,.05,.04);c=a;float y=vO.y,x=vO.x;vec2 gx=dFdx(vO.zy),gy=dFdy(vO.zy),hx=dFdx(vO.xy),hy=dFdy(vO.xy);
 float dk=hs(98.);float tr=step(1.52,y)*step(y,1.553)*step(.45,fract((vO.z+x)*16.))*step(dk,.25);c=mix(c,b,max(tr,step(abs(y-1.522),.004)*step(dk,.6)));
 if(abs(vU.x)>.6&&hs(99.)<.45){float i=floor(hs(92.)*5.99);vec2 q=vec2((vO.z*sign(x)*-1.-(sign(x)>0.?.72:-1.12))/.40+(sign(x)>0.?-0.:0.),1.-(y-1.03)/.40);c=mix(c,b,ink(q,vec2(i*128.,2048.),vec2(128.),gx/vec2(-.40*sign(x),-.40),gy/vec2(-.40*sign(x),-.40)));}
 if(vU.z<-.5){float i=floor(hs(93.)*3.99);vec2 q=vec2(.5-x/.92,1.-(y-.935)/.165);c=mix(c,b,ink(q,vec2(mod(i,2.)*512.,1792.+floor(i/2.)*64.),vec2(512.,64.),hx/vec2(-.92,-.165),hy/vec2(-.92,-.165)));}
 c*=.8+.35*n1;c=mix(c,vec3(dot(c,vec3(.33)))+.03,age*.35*up);{float h=ns(vec2(vO.z*4.,y*1.5+x))*.006;gD+=vec2(dFdx(h),dFdy(h));}gR=.82;dst=max(dst,up*.42*grime*n1);if(bk){c*=.5;dst=0.;}}
else if(pt<18.5){float t=h21(vec2(floor(vT.x*256.+.5)*.31,vB.y*20.));c=t<.45?vec3(.25,.155,.08):t<.65?vec3(.32,.28,.20):t<.8?vec3(.03,.09,.22):t<.9?vec3(.26,.05,.03):vec3(.05,.16,.07);c*=.75+.4*n2;gR=.92;}
else if(pt<19.5){c=mix(vec3(.013,.014,.015),vec3(.030,.028,.026),smoothstep(1.1,.9,vO.y));gR=.05;gM=.0;c+=dusty()*(.02+.05*n1*grime);dst*=.25;ao=1.;if(ILIT)em=vec3(.55,.75,1.)*.10*uNight;}
else if(pt<20.5){c=hs(62.)<.5?vec3(.10,.092,.08):vec3(.15,.125,.095);gR=.85;dst*=.3;}
else if(pt<21.5){if(vT.x>.8){vec3 k=.5+.5*cos(6.283*(vT.y+vec3(0.,.33,.67)));c=k*k*.55;gR=.6;em=k*k*uNight*1.3*step(.35,fract(uTime*.7+vT.y*2.+vB.y));}else{vec2 q=(fract(vT*vec2(2.,1.))-.5)*vec2(1.,1.);float r=length(q);c=vec3(.012)+.35*smoothstep(.03,.0,abs(r-.40))+.4*smoothstep(.05,.0,abs(q.x*.6+q.y))*step(r,.36)*step(0.,-q.x);em=c*vec3(.3,1.,.5)*nite*1.2;gR=.3;dst=0.;}}
else if(pt>22.5){
 if(pt<23.5){float t=hs(97.);c=t<.86?vec3(.80,.365,.012):t<.94?vec3(.66,.53,.27):t<.98?vec3(.70,.20,.01):vec3(.05,.22,.08);c*=.9+.15*n1;gR=mix(.24+.25*age,.85,clamp(dst*1.2,0.,1.));dst*=.6;float ch=smoothstep(.80,.86,n2*.5+n3*.35+age*.22);c=mix(c,vec3(.05),ch*.8);}
 else if(pt<24.5){float t=hs(100.);c=t<.40?vec3(.56,.55,.52):t<.60?vec3(.45,.03,.025):t<.75?vec3(.62,.34,.02):t<.88?vec3(.02,.33,.18):vec3(.03);gR=.45;dst*=.7;}
 else if(pt<25.5){c=mix(vec3(.34,.335,.32),vec3(.10,.085,.07),clamp(low*.55+n2*.5*age+(1.-ao)*.5,0.,.85));gM=.75*(1.-dst);gR=.42+.3*n3;dst*=.6;}
 else if(pt<26.5){float t=hs(101.);c=t<.3?vec3(.42,.022,.018):t<.5?vec3(.62,.17,.012):t<.68?vec3(.62,.38,.02):t<.86?vec3(.022):vec3(.03,.20,.09);c=mix(c,vec3(.55),step(abs(vO.y-.965),.012)*.8);gR=.62;dst*=.5;}
 else if(pt<27.5){float t=hs(102.);c=t<.45?vec3(.018):t<.7?vec3(.55,.54,.51):t<.85?vec3(.36,.02,.02):vec3(.03,.06,.20);c=mix(c,vec3(.5),step(abs(vO.x),.02)*step(.6,hs(103.)));gR=.2;dst*=.15;}
 else{float t=h21(vec2(floor(vT.x*256.+.5)*.27,vB.y*33.));c=t<.5?vec3(.020,.018,.017):t<.75?vec3(.09,.05,.03):vec3(.40,.39,.37);gR=.7;dst=.12*n1;}}
else{vec2 q=vT;float i=floor(hs(95.)*3.99);c=vec3(.012);vec2 k=vec2(1.04,1.1);c=mix(c,vec3(.75,.42,.05),ink((q-.5)*k+.5,vec2(mod(i,2.)*512.,1920.+floor(i/2.)*64.),vec2(512.,64.),dFdx(q)*k,dFdy(q)*k));em=c*(.25+uNight*1.6);dst=0.;gR=.3;}
if(ILIT&&(pt>.5&&pt<2.5||pt>14.5&&pt<16.5||pt>19.5&&pt<20.5||bk))em+=c*vec3(.75,.9,1.)*uNight*1.1;
c=mix(c,dusty(),dst);gR=mix(gR,max(gR,.82),smoothstep(.04,.45,dst));gM*=1.-dst;gC=mix(.10,1.,ao);c*=mix(.55,1.,ao);diffuseColor.rgb=c;vec3 emC=em;`;
const FE='totalEmissiveRadiance+=emC;if(vQ.x<1.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.48)*.05*uNight;';
// glass: what is behind it really shows. Dust sits on it except where the wipers go.
const GB=`float pt=vQ.x,gd=1.;float n1=ns(vO.zy*2.3+vB.y*30.),n2=ns(vO.xy*13.+vO.z*11.),grime=.55+.75*hs(3.),du,tint=.16;vec3 tc=vec3(.010,.014,.013),em=vec3(0.);gR=.045;gM=0.;
if(pt<.5){float k=vO.z>3.?1.55:vB.z>3.5&&vB.z<4.5?.72:1.;vec2 q=vec2((vT.x-.5)*4.,vT.y*4.)/k;du=(.17+.30*n1+.12*n2)*grime;float s=0.;for(int i=0;i<2;i++){vec2 a=q-vec2(i==0?.10:-.44,-.035);float r=length(a),t=atan(a.y,a.x);float m=smoothstep(.505,.495,r)*smoothstep(.09,.10,r)*smoothstep(.12,.15,t)*smoothstep(2.35,2.32,t);s=max(s,m*(.88+.12*smoothstep(.2,.9,ns(vec2(r*130.,t*2.)))));du+=.22*smoothstep(.012,.0,abs(r-.507))*step(.12,t)*step(t,2.35)*n2;}du*=1.-.88*s;tint=.10+.62*smoothstep(.47,.54,q.y)*step(.5,hs(5.))*step(vO.z,3.);}
else if(pt<1.5){float lv=vB.z;tint=lv<.5&&hs(6.)<.35?.62:.20;if(vU.z<-.5)tint=max(tint,.34);du=(.09+.22*n1+.09*n2)*grime+.16*smoothstep(1.25,.92,vO.y)*grime;
 if(vU.z<-.5&&lv>2.5&&lv<3.5&&hs(94.)<.75){float i=floor(hs(93.)*3.99);vec2 q=vec2(.5-vO.x/1.1,1.-(vO.y-1.52)/.18);float k=ink(q,vec2(mod(i,2.)*512.,1792.+floor(i/2.)*64.),vec2(512.,64.),dFdx(vO.xy)/vec2(-1.1,-.18),dFdy(vO.xy)/vec2(-1.1,-.18));gd=1.-k;tc=mix(tc,hs(95.)<.5?vec3(.60,.58,.52):vec3(.52,.05,.04),k);tint=mix(tint,1.,k);}}
else{tint=.10;tc=vec3(.10,.10,.095);du=(.05+.14*n1)*grime;float h=.0016*abs(fract(vO.x*58.)-.5);gD+=vec2(dFdx(h),dFdy(h));em=vec3(1.,.87,.63)*uNight*vC.y*1.3;}
du=clamp(du,0.,.8);gR=mix(.045,.75,du);float fre=.04+.96*pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),5.);diffuseColor.rgb=(tc*tint+dusty()*du*gd);diffuseColor.a=clamp(1.-(1.-tint)*(1.-du)*(1.-fre*.9),0.,1.);vec3 emC=em;`;
// ---- the fleet: moving and parked vehicles share the same models, so a kind costs three draws at most
export function initVehicles(w,C,{NV,NPK,K}){const {S,U,shade,phone}=w,N=NV+NPK,NEAR=phone?17:34,FAR=phone?420:1100,NK=C.kinds.length;
 const st={kind:new Uint8Array(N),M:new Float32Array(N*16),col:new Float32Array(N*3),mv:new Float32Array(N*4),bd:new Float32Array(N*4),fd:new Float32Array(N).fill(1),pp:new Float32Array(N*3),v0:new Float32Array(N),a0:new Float32Array(N),key:new Float64Array(N),stp:new Float32Array(N),lean:new Float32Array(N)};
 const set=(i,d,lit)=>{st.kind[i]=d.k;st.col.set(d.col,i*3);st.bd.set([d.age,d.seed,d.liv,d.occ],i*4);st.mv[i*4+3]=lit?1:0;st.mv[i*4+2]=0;st.mv[i*4+1]=0};
 const uCar={value:C.map},hook=(m,main,key)=>{const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.uniforms.uCar=uCar;s.vertexShader=(main?'varying float vAo;\n':VH)+s.vertexShader.replace('#include <beginnormal_vertex>',TURN+'vec3 objectNormal=normal;ROLL(objectNormal)').replace('#include <begin_vertex>',(main?'':TURN)+POS)};m.customProgramCacheKey=()=>key;return m};
 const body=shade(new T.MeshStandardMaterial({side:T.DoubleSide}),VH,'@@'+VB,FH,FB(phone),FE);{const o=body.onBeforeCompile;body.onBeforeCompile=s=>{o(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>\n@@',POS)}}body.defines.MOVING='';hook(body,true,'veh');
 const glass=shade(new T.MeshStandardMaterial({side:T.FrontSide,transparent:true,depthWrite:false}),VH,'@@'+VB,FH,GB,'totalEmissiveRadiance+=emC;');{const o=glass.onBeforeCompile;glass.onBeforeCompile=s=>{o(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>\n@@',POS);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor*=vC.z;')}}hook(glass,true,'vehg');
 Object.assign(glass,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=s=>{s.vertexShader='attribute vec4 aP,iM,iB;attribute vec3 aW;\n'+s.vertexShader.replace('#include <begin_vertex>',TURN+POS)};depth.customProgramCacheKey=()=>'vehd';
 const mesh=(g0,mat,cap,cast,ro)=>{const g=g0.clone(),m=new T.InstancedMesh(g,mat,1);pack(m,cap,[['iA',3],['iM',4],['iB',4],['iV',4],['iF',1]]);m.frustumCulled=false;m.renderOrder=ro;m.castShadow=cast;m.receiveShadow=mat!==glass||!phone;m.customDepthMaterial=depth;m.count=0;m.visible=false;S.add(m);return m};
 const cN=phone?22:60,ms=C.kinds.map(k=>({n:mesh(k.near,body,cN,!phone,23),g:k.glass.index.count?mesh(k.glass,glass,cN,false,26):null,f:mesh(k.far,body,N,!phone,23)})),all=ms.flatMap(m=>[m.n,m.g,m.f]).filter(m=>m);
 let on=true,pc=0,pOn=true,cast=!phone;const put=(m,i,fd,lo)=>{const j=m.count;if(j>=m.instanceMatrix.count)return false;m.count++;const X=m.pk.array,o=i*16,q=j*32;for(let k=0;k<16;k++)X[q+k]=st.M[o+k];const ln=st.lean[i];if(i<NV&&ln){const c=Math.cos(ln),s=Math.sin(ln);for(let k=0;k<3;k++){const x=X[q+k],y=X[q+4+k];X[q+k]=x*c-y*s;X[q+4+k]=y*c+x*s}}for(let k=0;k<3;k++)X[q+16+k]=st.col[i*3+k];const p=i*3,vx=st.M[o+12]-st.pp[p],vy=st.M[o+13]-st.pp[p+1],vz=st.M[o+14]-st.pp[p+2],ok=i<NV&&vx*vx+vy*vy+vz*vz<9;X[q+27]=ok?vx:0;X[q+28]=ok?vy:0;X[q+29]=ok?vz:0;X[q+30]=lo;for(let k=0;k<4;k++){X[q+19+k]=st.mv[i*4+k];X[q+23+k]=st.bd[i*4+k]}if(i<NV)X[q+22]+=2*Math.round(st.stp[i]*32);X[q+31]=fd;return true};
 const PF=new T.Matrix4,FR=new T.Frustum,SPH=new T.Sphere(new T.Vector3,2.6);
 const moving={A:{},fd:st.fd.subarray(0,NV),fade:null,far:FAR,near:NEAR,instanceMatrix:{needsUpdate:false},get visible(){return on},set visible(v){on=v;if(!v)for(const m of all)m.visible=false},shadows(v){cast=v;for(const m of ms)m.n.castShadow=m.f.castShadow=v},
  setMatrixAt(i,M){M.toArray(st.M,i*16)},
  flush(cam){const e=cam.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],N2=NEAR*NEAR,F2=FAR*FAR;for(const m of all)m.count=0;FR.setFromProjectionMatrix(PF.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(let i=0;i<NV;i++){const o=i*16,p=i*3,M=st.M,k=K[i];if(!M[o+5])continue;const vx=M[o+12]-st.pp[p],vz=M[o+14]-st.pp[p+2],ds=vx*M[o+8]+vz*M[o+10],a=k.a;if(Math.abs(ds)<3){const q=i*4;st.mv[q]=(st.mv[q]+ds/C.kinds[st.kind[i]].r)%6.283185307;if(ds>.004){let da=a-st.a0[i];da=Math.atan2(Math.sin(da),Math.cos(da));const s=Math.max(-.55,Math.min(.55,Math.atan(da/ds*DIM[st.kind[i]].wb)));const bi=st.kind[i]===7||st.kind[i]===8;st.mv[q+1]+=((bi?Math.max(-.35,Math.min(.35,s)):s)-st.mv[q+1])*.18;if(bi){const l=Math.max(-.5,Math.min(.5,Math.atan(k.v*k.v*da/ds/9.81*1.15)));st.lean[i]+=(l-st.lean[i])*.12}}if(st.kind[i]===7||st.kind[i]===8){const s=k.v<.3?1:0;st.stp[i]+=(s-st.stp[i])*(s?.14:.2);if(st.stp[i]<.004)st.stp[i]=0;if(s)st.lean[i]+=(.055-st.lean[i])*.10}else st.stp[i]=st.lean[i]=0;const b=k.v<.25||k.v<st.v0[i]-.02?1:0;st.mv[q+2]+=(b-st.mv[q+2])*(b?.5:.2)}st.v0[i]=k.v;st.a0[i]=a}
   const T2=on?NV+(pOn?pc:0):0;for(let i=0;i<T2;i++){const o=i*16,M=st.M;if(!M[o+5])continue;const dx=M[o+12]-cx,dy=M[o+13]+.8-cy,dz=M[o+14]-cz,d=dx*dx+dy*dy+dz*dz;if(d>F2)continue;SPH.center.set(M[o+12],M[o+13]+.9,M[o+14]);SPH.radius=DIM[st.kind[i]].hl+1.2;const see=FR.intersectsSphere(SPH);if(!see&&(!cast||d>3600))continue;
    let fd=st.fd[i];if(i>=NV&&parked.fade){const [X,Z,R]=parked.fade,t=Math.max(0,Math.min(1,(R-Math.hypot(M[o+12]-X,M[o+14]-Z))/(R*.28)));fd=t*t*(3-2*t)}if(fd<=.004)continue;const m=ms[st.kind[i]],t=Math.max(0,Math.min(1,(NEAR-Math.sqrt(d))/(NEAR*.14)));let lo=0;if(d<N2&&see&&put(m.n,i,Math.min(fd,t),0)){lo=t;if(m.g)put(m.g,i,Math.min(fd,t),0)}if(lo<1)put(m.f,i,fd,lo)}
   for(const m of all){m.visible=on&&m.count>0;if(m.visible)sendPack(m)}
   for(let i=0;i<N;i++){const o=i*16+12,p=i*3;st.pp[p]=st.M[o];st.pp[p+1]=st.M[o+1];st.pp[p+2]=st.M[o+2]}}};
 // a parked car belongs to its place at the kerb: the same one is there whenever you come back
 const parked={A:{},fade:[0,0,1e9],instanceMatrix:{needsUpdate:false},get count(){return pc},set count(v){pc=v},get visible(){return pOn},set visible(v){pOn=v},setMatrixAt(i,M){const j=NV+i,x=M.elements[12],y=-M.elements[14];M.toArray(st.M,j*16);set(j,spot(x,y),0)}};
 const redeal=i=>{const o=K[i];if(o.car)set(i,o.car,o.car.seed>.07)};for(let i=0;i<NV;i++)redeal(i);hooks.deal=(o)=>{if(o.i!==undefined){redeal(o.i);st.v0[o.i]=3}};
 // for the lighting: nearest moving vehicles with their lamps on, eight numbers each: x,y,z of the front, heading x,z, half the lamp spacing, distance to the tail lamps, tail lamp height
 const near=new Float32Array(16*8),lamps=(x,z,n=8,max=70)=>{const l=[];for(let i=0;i<NV;i++){const o=i*16;if(!st.M[o+5]||st.fd[i]<.5||!st.mv[i*4+3])continue;const d=Math.hypot(st.M[o+12]-x,st.M[o+14]-z);if(d<max)l.push([d,i])}l.sort((a,b)=>a[0]-b[0]);const m=Math.min(n,16,l.length);for(let j=0;j<m;j++){const i=l[j][1],o=i*16,M=st.M,f=C.kinds[st.kind[i]].lf[0],r=C.kinds[st.kind[i]].lr[0];near.set([M[o+12]+M[o+8]*f[2],M[o+13]+f[1],M[o+14]+M[o+10]*f[2],M[o+8],M[o+10],f[0],f[2]-r[2],r[1]],j*8)}return{n:m,data:near}};
 return{moving,parked,mats:[body,glass],lamps,kinds:C.kinds.map(({name,L,W,H,lf,lr})=>({name,L,W,H,lf,lr})),state:st,meshes:ms,names:KN}}
const hooks={deal:null},lru=new Map();
// what stands at this place at the kerb
export const spot=(x,y)=>{const a=Math.round(x*4),b=Math.round(y*4),k=a*1e6+b;let d=lru.get(k);if(!d){let n=0;d=make(()=>h1(a+n++*7919,b+n*104729),zone(x,y),1,true,tukZone(x,y));lru.set(k,d);if(lru.size>4000)lru.delete(lru.keys().next().value)}return d};
const SND=['car','car','car','van','tuk','car','bus','moto','moto','moto trike'];
export const spotDim=(x,y)=>DIM[spot(x,y).k];
// a newcomer to the traffic: what it is depends on where it turns up
export const deal=(o,x,y,c,wide)=>{do o.car=make(Math.random,zone(x,y),c,false,tukZone(x,y));while(o.car.k===6&&!wide);o.bk=o.car.k===7||o.car.k===8;o.sh=0;o.tw=0;o.pace=o.bk?1.18:o.car.k===4?.86:o.car.k===9?.72:1;o.snd=SND[o.car.k];const d=DIM[o.car.k];o.kind=o.car.k;o.hl=d.hl;o.hw=d.hw;if(hooks.deal){o.sc=[1,1,1];hooks.deal(o)}else o.sc=[d.hw/.86,d.h/1.55,d.hl/2.1];return o};
// tuk-tuks keep to the side streets and the smaller local main roads, never the Downtown core or Zamalek; the minibuses keep to the main roads
export const may=(o,e)=>o.kind===4?tuks(e.tz??(e.tz=tukZone(...e.p[e.p.length>>1])),e.c)>0&&(e.c===1||e.w<15&&!e.br):o.kind===6?e.c===2&&e.w>=11:true;
