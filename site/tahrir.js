import {rg,ri} from './lod.js';
// Tahrir Square as it has looked since its rebuilding of 2020-21: the obelisk of Ramses II on its stepped round island,
// ringed by four ram sphinxes, the paved and planted plazas, the garden on the garage roof, and the fronts that face them.
// tahrir.json is made by build_tahrir.py. prepTahrir() corrects the map data before the city is built from it; initTahrir() draws the square.
const inR=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
// the questions the rest of the city asks of the square (what is renewed ground, what is bare); they need only the outlines, not the models
const geo=({cut,bare})=>{const cbox=cut.map(r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1])}return[a,b,c,d]});
 const inCut=(x,y)=>{for(let i=0;i<cut.length;i++){const b=cbox[i];if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&inR(cut[i],x,y))return true}return false};
 return{inCut,area:(x,y)=>inCut(x*10,y*10),bare:(x,y)=>inCut(x*10,y*10)&&bare.some(p=>inR(p[0],x*10,y*10)&&!p.slice(1).some(h=>inR(h,x*10,y*10)))}};
// tools/split-data.mjs keeps these three for the light details; the models (tahrir.json) come after the first picture and are put on as Q.D
export const tahrirMeta=Q=>({cut:Q.D.cut,bare:Q.D.bare,posts:Q.posts});
export const tahrirLite=m=>{const g=geo(m);return{D:null,posts:m.posts,area:g.area,bare:g.bare}};
export async function prepTahrir({get,L,BL,ST,phone}){
 let D;try{D=await get('tahrir.json')}catch(e){console.error(e);return null}
 const {inCut,area,bare}=geo(D),cut=D.cut;
 // streets take their real width and line
 for(const [i,x,y,c,w,p] of D.streets){const ok=e=>e&&!e[3]&&e[4][0]===x&&e[4][1]===y,k=ok(ST[i])?i:ST.findIndex(ok);if(k<0)continue;const o=ST[k];ST[k]=[c,w,c?o[2]:0,0,p,...(c?o.slice(5):[])]}
 // buildings that are gone, or modelled here: the name stays findable, the box goes
 const gone=[];for(const [i,x,y] of D.gone){const ok=b=>b&&b[4][0][0]===x&&b[4][0][1]===y,k=ok(BL[i])?i:BL.findIndex(ok);if(k<0)continue;const b=BL[k],r=b[4][0];gone.push(r);let X=0,Y=0;for(let j=0;j<r.length;j+=2){X+=r[j];Y+=r[j+1]}X=Math.round(X*2/r.length);Y=Math.round(Y*2/r.length);BL[k]=[b[0],b[1],b[2],b[3],[[X,Y,X+1,Y,X,Y+1]],9]}
 for(const [h,r] of D.solids)BL.push([h,'w','',0,r,9]);
 const inGone=(x,y,m)=>gone.some(r=>inR(r,x,y)||m&&(inR(r,x+m,y)||inR(r,x-m,y)||inR(r,x,y+m)||inR(r,x,y-m)));
 const keep=(a,n,f)=>{const o=[];for(let i=0;i<a.length;i+=n)if(f(a[i],a[i+1]))for(let j=0;j<n;j++)o.push(a[i+j]);return o};
 L.trees0[0]=keep(L.trees0[0],3,(x,y)=>!inCut(x,y)&&!inGone(x,y));for(let i=0;i<D.palms.length;i+=3)if(!phone||i%2===0)L.trees0[0].push(D.palms[i],D.palms[i+1],D.palms[i+2]);
 for(const k of['domes','minarets'])if(L[k])L[k][0]=keep(L[k][0],4,(x,y)=>!inCut(x,y)&&!inGone(x,y,25));
 if(L.signs)L.signs[0]=L.signs[0].filter(s=>!inCut(s[0],s[1])&&!inGone(s[0],s[1],30));
 const posts=[];for(const k of['lamp','signal','bollard','olive','shrub','metro']){const l=D.inst[k]?.l||[];for(let i=0;i<l.length;i+=4)posts.push([l[i],l[i+1],k==='shrub'?.5:k==='olive'?.3:.13])}
 // area: the renewed ground. bare: its roads, traffic islands and the round island, where nothing may be put down
 return{D,posts,area,bare};
}
const inflate=async b64=>{const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
export function initTahrir({T,S,U,FL,shade,cam,phone,wp,mons,lights,uv2},Q){
 if(!Q||!Q.D)return{frame(){},mats:[]};const D=Q.D;
 const decode=async q=>{const b=await inflate(q.d),n=q.nv,t=q.nt*3,p=new Float32Array(n*3),w=new Float32Array(n*2),c=new Uint8Array(n*4),m=new Uint8Array(n*4),nr=new Int8Array(n*4);let o=0;
  for(let k=0;k<5;k++){let v=0;for(let i=0;i<n;i++){v=(v+(b[o+i]|b[o+n+i]<<8))<<16>>16;if(k<3)p[i*3+k]=v*q.s;else w[i*2+k-3]=v/64}o+=n*2}
  for(let k=0;k<11;k++){let v=0;for(let i=0;i<n;i++){v=v+b[o+i]&255;if(k<3)nr[i*4+k]=v<<24>>24;else if(k<5)m[i*4+k-3]=v;else if(k<9)c[i*4+k-5]=v;else m[i*4+k-7]=v}o+=n}
  const ix=n>65535?new Uint32Array(t):new Uint16Array(t);let v=0;for(let i=0;i<t;i++){v=v+(b[o+i]|b[o+t+i]<<8|b[o+2*t+i]<<16|b[o+3*t+i]<<24)|0;ix[i]=v}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('aC',new T.BufferAttribute(c,4,true));g.setAttribute('aQ',new T.BufferAttribute(m,4));g.setAttribute('aW',new T.BufferAttribute(w,2));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();return g};
 // ---- lettering: plain capitals, no logos
 {const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0b5f66';g.fillRect(0,0,1024,128);g.fillStyle='#fff';g.font='600 74px Georgia,"Times New Roman",serif';g.fillText('THE NILE RITZ-CARLTON',512,68,980);
  g.fillStyle='#e9e6da';g.fillRect(0,128,1024,96);g.fillStyle='#0e7a48';for(let i=0;i<7;i++){const x=90+i*140;g.fillRect(x-7,142,14,40);g.beginPath();g.moveTo(x-28,178);g.lineTo(x+28,178);g.lineTo(x,212);g.fill()}
  g.fillStyle='#1b4b9c';g.fillRect(0,256,512,256);g.fillStyle='#f3efe2';g.fillRect(12,312,488,190);g.fillStyle='#fff';g.font='700 40px "Reem Kufi","Noto Naskh Arabic",sans-serif';g.fillText('السادات   Sadat',256,284);g.lineWidth=7;for(const [q,a] of[['#c02a2a',.2],['#d8a11c',1.1],['#2c8a4e',-.5]]){g.strokeStyle=q;g.beginPath();g.moveTo(256-210*Math.cos(a),408-80*Math.sin(a));g.lineTo(256,408);g.lineTo(256+215*Math.cos(a+.25),408+82*Math.sin(a+.25));g.stroke()}g.fillStyle='#222';for(let i=0;i<34;i++){const x=40+i*13.1%430,y=325+(i*47)%165;g.fillRect(x,y,14+i%4*6,3)}
  g.fillStyle='#17428f';g.fillRect(512,256,512,128);g.fillStyle='#fff';g.fillRect(530,274,92,92);g.fillStyle='#17428f';g.font='700 84px Figtree,sans-serif';g.fillText('P',576,322);g.fillStyle='#fff';g.font='700 46px "Reem Kufi","Noto Naskh Arabic",sans-serif';g.fillText('جراج التحرير',820,298);g.font='600 34px Figtree,sans-serif';g.fillText('Tahrir Garage',820,350);
  g.fillStyle='#8a5e52';g.fillRect(512,390,512,122);g.fillStyle='#fff';g.font='600 84px Georgia,"Times New Roman",serif';g.fillText('SEMIRAMIS',768,452,490);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.flipY=false;U.uTqT={value:t}}
 // ---- one material for everything that is built. aQ: what it is made of, wall pattern, how strongly it is lit from below, height above that lamp
 const VH='attribute vec4 aC,aQ;attribute vec2 aW;varying vec4 vC,vQ;varying vec2 vW;varying vec3 vNw,vO;\n';
 const VB='vC=aC;vQ=aQ;vW=aW;vO=position;{mat3 im=mat3(1.);\n#ifdef USE_INSTANCING\nim=mat3(instanceMatrix);vP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\nvNw=mat3(modelMatrix)*im*normal;}if(aQ.x>18.5){float k=aW.x;transformed.z+=k*.35*sin(uTime*3.+k*4.);transformed.y-=k*k*.5;}';
 const FH='uniform sampler2D uTqT;varying vec4 vC,vQ;varying vec2 vW;varying vec3 vNw,vO;\n// leaves: one pointed oval per cell, turned and shifted at random\nvec3 lfs(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=h21(i),t=r*6.28,o=h21(i+9.1);f-=(vec2(h21(i+3.7),o)-.5)*.35;f=vec2(cos(t)*f.x+sin(t)*f.y,cos(t)*f.y-sin(t)*f.x);return vec3(step(abs(f.y)+f.x*f.x*1.1,.27),o,r);}\nfloat gA=0.,gY=0.;vec3 gI=vec3(0.),gX=vec3(0.);\nfloat bx(float a,float b,float x,float f){return clamp((x-a)/f+.5,0.,1.)*clamp((b-x)/f+.5,0.,1.);}\n';
 // bay, floor height, window width, sill / head, depth, kind, share of windows lit at night
 const PA=[[0,0,0,0],[3.7,3.5,1.55,1.0],[3.7,5.2,1.75,.9],[4,3.3,3.7,.12],[5.2,3.8,1.9,.95],[7.6,4.7,2.1,.9],[3.1,3.8,1.25,.12],[3.6,3.3,2.2,.85],[3.2,3.5,3.0,1.0],[3.7,5,3.1,0],[4.2,7.8,1.7,1.1],[3.2,3.4,2.7,.7],[3.3,5.5,1.15,1.5],[3.2,3.8,.85,1.0],[3,3.1,2.3,.6],[3.6,4.8,2.2,1.2]],
  PB=[[0,0,0,0],[2.85,.30,0,0],[4.3,.4,0,0],[3.12,1.05,3,.42],[3.0,.3,0,.22],[3.3,.25,5,.15],[2.85,.32,1,.30],[2.35,.25,1,.34],[2.4,.2,2,.35],[3.1,.3,0,.8],[5.6,.4,4,.3],[3.1,.35,2,.28],[3.6,.3,4,.25],[2.7,.25,0,.15],[2.3,.12,6,0],[3.0,.25,0,.2]];
 const arr=(n,a)=>`vec4 ${n}(int i){${a.map((v,i)=>`if(i==${i})return vec4(${v.map(x=>x.toFixed(3)).join()});`).join('')}return vec4(0.);}\n`;
 const FB=`int m=int(vQ.x+.5),pt=int(vQ.y+.5);vec3 N=normalize(vNw);if(!gl_FrontFacing)N=-N;bool up=abs(N.y)>.75;vec3 Tw=normalize(vec3(N.z,0.,-N.x)+vec3(1e-5,0.,0.));vec2 q=up?vP.xz:vec2(dot(vP,Tw),vP.y);
 vec2 fq=fwidth(q)+1e-4;float fw=max(fq.x,fq.y),nr=1.-smoothstep(.02,.14,fw),md=1.-smoothstep(.10,.6,fw),n1=ns(q*.33+7.),n2=ns(q*2.1);vec3 tint=vC.rgb*2.55,c;float ao=vC.a;gR=.9;gM=0.;gA=vQ.z*.01;gY=vQ.w*.25;
 if(m==0||m==1||m==12||m==15||m==14){ // painted render and what is cut into it
  c=m==14?vec3(.030,.155,.165):m==12?vec3(.50,.495,.47):vec3(.47,.44,.40);c*=mix(vec3(1.),${phone?'tx(q/3.2,0.)':'tx2(q,0.,3.2)'},.45)*(.90+.14*n1)*tint;if(!up)c*=1.-.10*smoothstep(.55,.95,ns(vec2(q.x*1.3,q.y*.12)));bmp(q/3.2,0.,.005);if(up)c*=.72+.2*n1;
  if(m==14){float r=abs(fract(q.x/.42)-.5)*2.;c*=.62+.5*mix(.7,r,1.-smoothstep(.08,.4,fq.x));gR=.45;gM=.2;}
  if(m==1){vec4 A=pa(pt),B=pb(pt);vec2 id=floor(vW+vec2(1e-3)),cs=A.xy,p=(vW-id)*cs;float hs=h21(id+floor(vC.r*255.+.5)*.37+vec2(pt)*3.),h2=h21(id.yx+31.+vec2(pt)),h3=h21(vec2(id.x,7.)+vec2(pt));int kd=int(B.z+.5);
   vec3 Vw=normalize(cameraPosition-vP);float vn=max(dot(Vw,N),.12);vec2 par=-vec2(dot(Vw,Tw),Vw.y)/vn;float cx=cs.x*.5,x0=cx-A.z*.5,x1=cx+A.z*.5,y0=A.w,y1=B.x;if(kd==5&&id.y<.5){y0=.5;y1=3.5;}if(kd==4){float t=clamp((p.x-cx)/(A.z*.5),-1.,1.);y1-=A.z*.5*(1.-sqrt(1.-t*t));}
   float in0=bx(x0,x1,p.x,fq.x)*bx(y0,y1,p.y,fq.y);vec2 p2=p+par*B.y;float in1=bx(x0,x1,p2.x,max(fq.x,.02))*bx(y0,y1,p2.y,max(fq.y,.02));vec3 rv=c*(.55+.25*step(p2.y,y0))*(kd==3?.8:.72);
   // a raised frame and sill
   if(kd<2||kd==4){float sl=bx(x0-.14,x1+.14,p.x,fq.x)*bx(y0-.16,y0-.02,p.y,fq.y);c*=1.+.16*sl;c*=1.-.22*bx(x0-.1,x1+.1,p.x,fq.x)*smoothstep(y0-.9,y0-.16,p.y)*step(p.y,y0-.16)*md;c*=1.-.30*bx(y1,y1+.10,p.y,fq.y)*bx(x0,x1,p.x,fq.x);}
   vec2 w=p2;vec3 gl=vec3(.022,.030,.034)*(.7+.8*n2);float rg=.09;vec3 fr=pt<3?vec3(.10,.105,.10):kd==1?vec3(.17,.095,.05):kd==3?vec3(.42,.42,.40):pt==4||pt==5||pt==13?vec3(.045,.045,.05):vec3(.20,.16,.12);
   float cu=smoothstep(.30,.7,hs);gl=mix(gl,vec3(.19,.17,.14)*(.8+.3*sin(w.x*34.)*nr),cu*(kd==3?.55:.32)*step(w.y,y1-.15+.8*h2));if(kd==3)gl*=vec3(.75,1.05,1.02);
   float d=kd==3?A.z/2.:kd==2?.95:A.z/2.;float mx=abs(fract((w.x-x0)/d+.5)-.5)*d,bar=max(1.-smoothstep(.028,.028+fq.x*1.2,mx),kd==3?0.:1.-smoothstep(.025,.025+fq.y*1.2,abs(w.y-(y0+(y1-y0)*.70))));if(kd<2&&pt<6)bar=max(bar,1.-smoothstep(.02,.02+fq.y,abs(w.y-(y0+(y1-y0)*.35))));vec3 gw=mix(gl,fr,bar*md);
   float lt=step(h2,B.w)*step(.02,B.w);gI=mix(vec3(1.,.70,.40),vec3(1.,.90,.74),step(.6,hs))*(.45+.55*cu)*vec3(1.,.93,.82)*lt*in1*(1.-bar*md)*(kd==3?.30:.42);
   if(kd==1){ // brown louvred shutters: shut, ajar or folded back beside the window
    float s=hs;vec3 sc=vec3(.135,.072,.036)*(.75+.5*h3);float lv=.62+.6*mix(.5,fract(w.y/.075),1.-smoothstep(.015,.06,fq.y));float shut=s<.42?1.:s<.62?step(w.x,cx):0.;gw=mix(gw,sc*lv*(1.-.5*(1.-smoothstep(.012,.012+fq.x,abs(w.x-cx)))),shut);rg=mix(rg,.7,shut);gI*=1.-shut;float sd=max(bx(x0-A.z*.42,x0-.03,p.x,fq.x),bx(x1+.03,x1+A.z*.42,p.x,fq.x))*bx(y0,y1,p.y,fq.y)*step(.62,s)*step(pt==6?0.:2.,1.);c=mix(c,sc*(.62+.6*mix(.5,fract(p.y/.075),1.-smoothstep(.015,.06,fq.y))),sd);}
   if(kd==5&&id.y<.5){vec2 g=fract(vec2(w.x+w.y,w.x-w.y)/.42);float k=step(.30,abs(g.x-.5))+step(.30,abs(g.y-.5));gw=mix(vec3(.03),vec3(.55,.54,.5),clamp(mix(k,.62,1.-nr),0.,1.));gI*=0.;rg=.8;}
   if(kd==6){gw=vec3(.30,.27,.23)*(.45+.75*mix(.5,fract(w.y/.14),1.-smoothstep(.03,.1,fq.y)));rg=.7;gI*=0.;}
   vec3 wn=mix(rv,gw,in1);c=mix(c,wn,in0);gR=mix(gR,mix(.85,rg,in1),in0);gI*=in0;gQ=mix(gQ,1.,in0);gA*=(1.-in0*.9);if(pt<3||pt==7)gA*=.16+1.5*pow(abs(p.x/cs.x-.5)*2.,4.);if(pt==11)gA*=.3+1.2*pow(abs(p.x/cs.x-.5)*2.,3.);
   float ac=step(.80,h3*.5+h21(id+3.7)*.5)*bx(x1+.10,min(x1+.80,cs.x-.02),p.x,fq.x)*bx(1.1,1.62,p.y,fq.y)*step(kd==1?0.:1.,0.);c=mix(c,vec3(.42,.41,.38)*(1.-.5*step(length((p-vec2(x1+.42,1.36))/vec2(1.))*5.,1.)),ac);
  }else if(m==15){ // shops under the arcades: glass or a roller shutter, a painted board above
   float bay=3.7,k=floor(vW.x+1e-3),h=h21(vec2(k,floor(vC.g*255.+.5))),h4=fract(h*37.7);vec2 p=vec2((vW.x-k)*bay,vW.y*5.);float dr=bx(.28,bay-.28,p.x,fq.x)*bx(.0,3.05,p.y,fq.y);vec2 p2=p-vec2(0.);float open=step(.24,h);
   vec3 sh=vec3(.20,.19,.175)*(.6+.55*mix(.5,fract(p.y/.11),1.-smoothstep(.02,.09,fq.y)));vec3 ins=vec3(.10,.085,.065)*(.5+1.2*ns(vec2(p.x*2.7+k*5.,p.y*3.1)))+.05*step(.5,fract(p.y/.62))*step(.4,p.y);vec3 fr=vec3(.10,.10,.105);float bar=max(1.-smoothstep(.035,.035+fq.x,abs(abs(p.x-bay*.5)-.52)),1.-smoothstep(.03,.03+fq.y,abs(p.y-2.35)));
   vec3 g=mix(sh,mix(ins,fr,bar*md),open);c=mix(c,g,dr);gR=mix(gR,mix(.6,.14,open*(1.-bar)),dr);gI=mix(vec3(1.,.90,.72),vec3(.85,1.,.96),step(.6,h4))*dr*open*(1.-bar)*(.10+3.2*ins.r)*.62;
   float sg=bx(.16,bay-.16,p.x,fq.x)*bx(3.3,4.25,p.y,fq.y)*step(.14,h4);float ix=floor(h4*63.);vec2 kk=vec2(.25,.0625),uv=(vec2(mod(ix,4.),floor(ix/4.))+vec2(clamp((p.x-.16)/(bay-.32),.012,.988),clamp(1.-(p.y-3.3)/.95,.03,.97)))*kk;vec3 t=texture2D(uSign,uv).rgb;c=mix(c,t*.85,sg);gI+=t*sg*.55;gA*=1.-max(dr,sg);}
  if(!up&&m!=14&&m!=15)c*=1.-.20*smoothstep(1.2,.0,vP.y)*(.5+n2);
 }else if(m==2||m==5||m==7||m==8||m==16||m==13&&false){ // cut stone
  vec2 b=m==16?vec2(1.2,.6):vec2(1.05,.52),u=q/b;u.x+=up?0.:.5*mod(floor(u.y),2.);vec2 f=fract(u),e=min(f,1.-f)*b;float id=h21(floor(u)),j=1.-smoothstep(.004,.012+fw*.8,min(e.x,e.y)),sp=ns(q*34.)*.6+ns(q*71.)*.4;j*=m==7||m==8?0.:md;
  c=m==16?vec3(.53,.50,.45):m==8?vec3(.52,.41,.26):m==5?vec3(.33,.29,.23):vec3(.50,.40,.355);c*=(.92+.16*(id-.5)*md)*(.92+.14*n1)*tint;if(m==2||m==7)c*=mix(1.,.72+.56*sp,nr);else c*=mix(vec3(1.),tx(q/2.4,3.),.55);
  if(m==8){c*=.80+.38*ns(vO.xz*3.1+vO.y*4.);bmp(q/1.7,3.,.03);}c*=1.-.42*j;gR=m==2?.50:m==7?.42:.78;if(m==2&&pt==1){vec2 r=vec2(vW.x,vW.y);float ln=step(.38,fract(r.y/.24))*step(.25,r.y)*step(r.y,3.2)*step(abs(r.x-1.15),.98-.25*h21(vec2(floor(r.y/.24),2.)));float g=step(.42,ns(vec2(r.x*13.,floor(r.y/.24)*7.)));c*=1.-.42*mix(ln*g,ln*.5,1.-nr);}
  if(up&&m==16)c*=.86+.18*n1;
 }else if(m==3){ // red granite with water running down it
  vec2 u=vec2(vW.x/.62,vW.y/.34);u.x+=.5*mod(floor(u.y),2.);vec2 f=fract(u),e=min(f,1.-f)*vec2(.62,.34);float id=h21(floor(u)),j=(1.-smoothstep(.004,.014+fw*.8,min(e.x,e.y)))*md;c=vec3(.27,.120,.088)*(.72+.62*id*md)*(.85+.3*ns(q*31.)*nr);c*=1.-.45*j;
  float s1=ns(vec2(vW.x*2.3,vW.y*.55+uTime*1.15)),s2=ns(vec2(vW.x*7.1+3.,vW.y*1.4+uTime*1.9)),ft=smoothstep(.66,.95,s1*.55+s2*.55),wt=smoothstep(.12,.55,ns(vec2(vW.x*.55,3.))*.8+.3);c*=mix(1.,.70,wt);c=mix(c,vec3(.50,.50,.48),ft*wt*.42*(.4+.6*md));gR=mix(.60,.34,wt);gS=.5;gN=normalize(N+(vec3(s1,0.,s2)-.5)*.30*wt*nr);
 }else if(m==13){vec2 a=vP.xz*2.2;vec2 w=vec2(ns(a+uTime*.7)-.5,ns(a.yx*1.3-uTime*.6)-.5);c=tint*vec3(.10,.10,.09);gR=.06;gN=normalize(vec3(w.x*.35,1.,w.y*.35));}
 else if(m==4){c=vec3(.05,.058,.062)*tint;gR=.10;}
 else if(m==6){c=min(tint,vec3(1.))*.75;gI=tint*(.05+1.9*uNight)/max(uNight,.02);gR=.4;}
 else if(m==9){c=tint*(.85+.2*n2);gR=.42;gM=.35;if(pt==2)c*=.4+1.4*step(.62,fract(q.x/.10))*md+.5*(1.-md);}
 else if(m==10){c=tint*mix(vec3(1.),tx(q/1.2,2.),.5)*(.7+.5*ns(q*vec2(17.,3.)));}
 else if(m==11){vec2 lq=abs(N.y)>.62?vP.xz:abs(N.x)>abs(N.z)?vP.zy:vP.xy;vec3 L1=lfs(lq*13.),L2=lfs(lq.yx*10.+5.3);float lw=length(fwidth(vP))*.6,dv=1.-smoothstep(.012,.05,lw),k1=max(L1.x,L2.x);if(pt==2&&mix(L1.x,step(.52,ns(lq*9.)),1.-dv)<.5)discard;float a=mix(.5,L1.x>.5?.42+.62*L1.y:L2.x>.5?.22+.45*L2.y:.06,dv),b=ns(vP.xz*4.+vP.y*3.);if(pt!=2)a*=.78;c=vec3(.105,.140,.050)*2.1*tint*(.45+1.05*a)*(.78+.45*b);if(pt==1){float f=step(.79,ns(vP.xz*15.+vP.y*11.))*smoothstep(-.2,.5,N.y);c=mix(c,vec3(.52,.055,.07),f*mix(.35,1.,nr));}gK=.8;gS=.45;gR=.75;gN=normalize(N+(vec3(L1.y,L1.z,fract(L1.y*7.3))-.5)*1.5*dv);}
 else if(m==17){vec2 u=vW;float k=floor(u.x),h=h21(vec2(k,5.)),h2=fract(h*57.);vec2 f=fract(u)-.5;f.x*=1.05;vec3 a=h<.25?vec3(.55,.30,.12):h<.5?vec3(.10,.30,.34):h<.75?vec3(.60,.47,.26):vec3(.36,.13,.09),b=h2<.33?vec3(.62,.54,.38):h2<.66?vec3(.09,.22,.30):vec3(.50,.24,.10);float r=length(f*vec2(1.,1.)),z=h2<.5?step(.5,fract(r*4.)):step(.5,fract((abs(f.x)+f.y*(h<.5?1.:-1.))*3.));z=mix(z,.5,smoothstep(.05,.25,fwidth(u.x)));c=mix(a,b,z)*(.8+.3*ns(q*9.));}
 else if(m==18){vec2 u=vec2(clamp(vW.x,.004,.996),clamp(1.-vW.y,.01,.99));u=pt==1?vec2(u.x,u.y*.25):pt==2?vec2(u.x,.25+u.y*.1875):pt==3?vec2(u.x*.5,.5+u.y*.5):pt==5?vec2(.5+u.x*.5,.77+u.y*.21):vec2(.5+u.x*.5,.5+u.y*.25);c=texture2D(uTqT,u).rgb*.85;gR=.5;gI=c*(pt==1||pt==5?smoothstep(.25,.6,c.r)*.8:.8);}
 else{c=tint*(.8+.25*sin(vW.x*9.-uTime*3.));gR=.8;gK=.5;}
 c*=mix(.38,1.,ao);gS=min(gS,ao);diffuseColor.rgb=c;`,
 FE='{totalEmissiveRadiance+=gI*uNight*(vQ.x>5.5&&vQ.x<6.5?1.:1.);float hh=vQ.x>6.5&&vQ.x<8.5||vQ.x>1.5&&vQ.x<2.5?26.:11.;float e=gA*uNight*exp(-gY/hh)*(1.-exp(-(gY+.35)*1.6));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.69,.37)*e*1.25;}';
 const mk=(rail)=>shade(new T.MeshStandardMaterial({roughness:.9,side:rail?T.DoubleSide:T.FrontSide}),VH,VB,FH+arr('pa',PA)+arr('pb',PB),rail?`vec2 q=vW;float fx=fwidth(q.x)+1e-4;vec3 tint=vC.rgb*2.55;int pt=int(vQ.y+.5);float b;if(pt==0){float u=abs(fract(q.x/.13)-.5)*.13,s=abs(fract(q.x/.52+.12*sin(q.y*9.))-.5)*.52;b=max(max(step(.95,q.y),step(q.y,.05)),max(step(u,.011),step(s,.016)*step(.2,q.y)*step(q.y,.8)));}else{vec2 g=abs(fract(vec2(q.x/.36,q.y*3.2))-.5);b=max(step(.88,q.y)+step(q.y,.12),step(.30,abs(g.x+g.y-.5)*1.0+.12*step(.42,g.x)));}if(fx<.05){if(b<.5)discard;}else if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>(pt==0?.42:.72))discard;diffuseColor.rgb=pt==0?tint*.55:tint*vec3(.47,.44,.40);gR=pt==0?.5:.9;gA=vQ.z*.01;gY=vQ.w*.25;`:FB,FE);
 const mat=mk(false),rmat=mk(true);for(const m of[mat,rmat]){const o=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{o(s);if(m===rmat)s.fragmentShader=s.fragmentShader;};m.customProgramCacheKey=()=>'tq'+(m===rmat?1:0)}
 // ---- the ground. Drawn over the old layers without depth, like them
 const flat=([xy,ix,cl],m,ord)=>{const n=xy.length/2,p=new Float32Array(n*3),nr=new Float32Array(n*3),a=new Float32Array(cl);for(let i=0;i<n;i++){p[i*3]=xy[i*2]/100;p[i*3+2]=-xy[i*2+1]/100;nr[i*3+1]=1}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('aG',new T.BufferAttribute(a,1));g.setIndex(ix);g.computeBoundingSphere();const o=new T.Mesh(g,m);o.receiveShadow=true;o.renderOrder=ord;o.matrixAutoUpdate=false;S.add(o);return o};
 const top=Math.max(...Object.values(FL).map(f=>f.ord));flat(D.ground.road,FL.major.mat,top+.3);
 const gmat=shade(new T.MeshStandardMaterial({roughness:.9,depthTest:false,depthWrite:false}),'attribute float aG;varying float vG;\n','vG=aG;'+wp,'varying float vG;\nfloat jn(vec2 q,vec2 s,float w,vec2 f){vec2 e=.5-abs(fract(q/s)-.5);e*=s;return max(1.-smoothstep(w,w+f.x*1.3,e.x),1.-smoothstep(w,w+f.y*1.3,e.y));}\n',
  `int m=int(vG+.5);vec2 p=vP.xz;vec2 f=fwidth(p)+1e-4;float fw=max(f.x,f.y),nr=1.-smoothstep(.02,.10,fw),md=1.-smoothstep(.08,.45,fw),n1=ns(p*.16),n2=ns(p*1.3+5.),n3=ns(p*.031);vec3 c;gR=.86;
  if(m==0||m==5){vec2 r=vec2(p.x*.996-p.y*.087,p.x*.087+p.y*.996);vec2 s=m==0?vec2(1.2,.6):vec2(.6,.3);vec2 u=r;u.x+=.5*s.x*mod(floor(r.y/s.y),2.);float id=h21(floor(u/s)),j=jn(u,s,.006,f)*md,big=m==0?jn(r,vec2(4.8,4.8),.07,f):0.;c=m==0?vec3(.415,.378,.325):vec3(.335,.312,.28);c*=(.90+.17*(id-.5)*md*2.)*(.84+.16*n1+.14*n3)*mix(vec3(1.),tx(r/2.2,3.),.35);c=mix(c,vec3(.27,.245,.215),big*.55*(1.-smoothstep(.5,2.5,fw)));c*=1.-.36*j;c*=1.-.14*smoothstep(.62,.9,n2);bmp(r/2.2,3.,.010);gR=.80;}
  else if(m==2||m==6){float b=ns(p*17.)*.6+ns(p*43.)*.4,d=n1*.6+n2*.4;c=m==2?mix(vec3(.082,.140,.034),vec3(.165,.215,.065),d)*(.62+.40*n3+.62*mix(b,.5,1.-nr)):vec3(.13,.095,.06)*(.6+.7*b);gR=1.;if(m==2)c=mix(c,vec3(.27,.215,.14),smoothstep(.80,.95,d+.12*b)*.6);}
  else if(m==3){c=vec3(.40,.235,.135)*(.72+.35*n1+.25*n2)*mix(vec3(1.),tx(p/2.,6.),.7);gR=1.;bmp(p/2.,6.,.02);}
  else if(m==4){c=vec3(.10,.10,.10)*tx(p/3.,2.)*(1.-.35*step(.5,fract((p.x+p.y*.6)*1.6))*md);gR=.9;}
  else{float w=ns(p*3.)*.5+ns(p*11.)*.5;c=vec3(.60,.59,.55)*(.86+.2*n2);c=mix(c,vec3(.10),smoothstep(.72,.95,w)*.55);gR=.7;}
  diffuseColor.rgb=c;`);flat(D.ground.pave,gmat,top+.4);
 // ---- buildings and monuments: a light version from afar, the full one near by
 const LM=[],NR=phone?170:430,add=(g,m,q,name,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(q.o[0],0,-q.o[1]);o.castShadow=cast;o.receiveShadow=true;o.renderOrder=21;o.userData.name=name;o.updateMatrix();o.matrixAutoUpdate=false;S.add(o);return o};
 const NAME={island:'Obelisk of Ramses II',mogamma:'The Mogamma',hotel:'The Nile Ritz-Carlton',league:'Arab League',mosque:'Omar Makram Mosque',palace:'Tahrir Palace',small:'',east:''};
 let dirty=1;const ready=(async()=>{for(const [k,q] of Object.entries(D.models)){const f=add(await decode(q.far),mat,q.far,NAME[k]),n=add(await decode(q.near),mat,q.near,NAME[k]),r=q.rail?add(await decode(q.rail),rmat,q.rail,'',false):null;n.visible=false;if(r)r.visible=false;LM.push({n,f,r,x:q.near.o[0],z:-q.near.o[1],R:q.near.r});if(NAME[k])mons.push(n,f);dirty=1;await new Promise(e=>setTimeout(e))}})().catch(e=>console.error(e));
 // ---- lamps, tubs, benches: as many as stand near the viewer
 const IS=[],M=new T.Matrix4,QQ=new T.Quaternion,UP=new T.Vector3(0,1,0),V=new T.Vector3,V2=new T.Vector3,RG={bollard:ri(phone,45,130),bench:ri(phone,90,300),shrub:ri(phone,120,700),tub:ri(phone,130,800),flower:ri(phone,80,400),lamp:ri(phone,260,900),olive:ri(phone,200,900),signal:200,metro:ri(phone,160,500),spot:ri(phone,60,200)};
 const ready2=(async()=>{for(const [k,q] of Object.entries(D.inst)){const g=await decode(q.m),n=q.l.length/4,m=new T.InstancedMesh(g,mat,n);m.castShadow=!phone||k==='tub'||k==='olive';m.receiveShadow=true;m.renderOrder=21;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);IS.push({m,l:q.l,R:RG[k]||200});dirty=1}})().catch(e=>console.error(e));
 let fx=1e9,fz=1e9,fy=0;const refill=()=>{const p=cam.position;fx=p.x;fz=p.z;fy=p.y;for(const s of IS){let c=0;const l=s.l;for(let i=0;i<l.length;i+=4){const d=Math.hypot(l[i]-p.x,l[i+1]+p.z,p.y*.7),k=Math.min(1,(s.R-d)/(s.R*.18));if(k<=0)continue;M.compose(V.set(l[i],0,-l[i+1]),QQ.setFromAxisAngle(UP,l[i+2]),V2.setScalar(l[i+3]*k));s.m.setMatrixAt(c++,M)}s.m.count=c;s.m.visible=c>0;s.m.instanceMatrix.needsUpdate=true}};
 // ---- what lights the street at night: the posts and the floods at the foot of the obelisk
 const lp=D.inst.lamp.l,ic=D.models.island.near.o;lights.add((x,z,R,emit)=>{if(Math.abs(x+580)>R+260||Math.abs(z-480)>R+290)return;for(let i=0;i<lp.length;i+=4){const a=lp[i+2],X=lp[i]+Math.cos(a)*1.4,Z=-lp[i+1]-Math.sin(a)*1.4;if(Math.abs(X-x)<R+8&&Math.abs(Z-z)<R+8)emit([X,Z,8.9,phone?19:23,66,51,33,0,0,1,0,8.9])}
  for(let k=0;k<4;k++){const a=k*1.5708+.09;emit([ic[0]+Math.cos(a)*19,-ic[1]-Math.sin(a)*19,8,20,20,13.5,7.2,0,0,1,0,8])}});
 return{mats:[mat,rmat,gmat],ready:Promise.all([ready,ready2]),LM,IS,frame(){const p=cam.position;for(const l of LM){const d=Math.hypot(p.x-l.x,p.z-l.z,Math.max(0,p.y-50)*.8)-l.R,n=d<NR;l.n.visible=n;l.f.visible=!n;if(l.r)l.r.visible=n&&d<NR*.7}
  if(dirty||Math.hypot(p.x-fx,p.z-fz,(p.y-fy)*.7)>(phone?5:9)){const far=Math.hypot(p.x+580,p.z-480)>1500;if(!far||dirty||IS[0]?.m.count){dirty=0;refill()}}}};
}
