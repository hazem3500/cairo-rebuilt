// Talaat Harb Square: the bronze of Talaat Harb on his white pedestal, the round island with its chains, green lamps and
// bollards on the pavements, and the rounded corners that face the square. Shapes come from build_harb.py; the walls behind
// them stay with facade.js, which only gets the true, cut-off corner outlines from here.
const P5=[[.345,.30,.255],[.425,.375,.30],[.47,.335,.185],[.48,.39,.255],[.52,.475,.39],[.285,.25,.21]],P6=[[.375,.31,.235],[.33,.28,.225],[.415,.35,.265],[.36,.29,.205],[.52,.49,.43],[.395,.315,.22]],P0=[[.44,.335,.215],[.36,.305,.235],[.455,.315,.17],[.41,.285,.205],[.50,.42,.305],[.315,.28,.235],[.465,.365,.235]];
const fr=x=>x-Math.floor(x),paint=(ty,A)=>{const r=A/255,r2=fr(r*17.31+.11),r3=fr(r*41.7+.37),P=ty===5?P5:ty===6?P6:P0,k=ty===5?.92+.16*r3:ty===6?.88+.24*r3:.86+.28*r3;return P[Math.min(P.length-1,Math.floor(r2*P.length))].map(v=>v*k*.97)};
const VH='attribute vec4 aC,aM;varying vec4 vC;varying float vM;varying vec3 vW,vL;\n',FH='varying vec4 vC;varying float vM;varying vec3 vW,vL;float gE=0.;vec3 gEc=vec3(0.);\n';
const FB=`int m=int(vM+.5);vec3 wn=normalize(vW);vec3 c=vC.rgb*2.32;bool fl=abs(wn.y)>.72;vec3 dw=fwidth(vW);bool cv=dw.x+dw.y+dw.z>2e-5;vec2 hd=normalize(wn.xz+vec2(1e-5,0.)),q=fl?vL.xz:cv?vec2(abs(wn.x)>abs(wn.z)?vL.z:vL.x,vL.y):vec2(dot(vL.xz,vec2(-hd.y,hd.x)),vL.y);float fw=length(fwidth(q)),ff=1.-smoothstep(.01,.10,fw),f2=1.-smoothstep(.10,.7,fw),n1=ns(q*.35),n2=ns(q*2.3),st=ns(vec2(q.x*1.7,q.y*.13)),ao=vC.a;gR=.9;gM=0.;
 if(m==0){c*=mix(vec3(1.),tx2(q,0.,3.4),.85)*(.80+.26*n1+.16*st);bmp(q/3.4,0.,.04);if(!fl)c*=1.-.30*(1.-smoothstep(.0,.035+fw*.5,abs(fract(q.y/.62)-.5)*.62))*f2;c*=1.-.22*smoothstep(.55,.9,st);if(fl&&wn.y>0.)c=mix(c,vec3(.40,.33,.24),.45);}
 else if(m==1){float n3=ns(q*13.)*.6+ns(q*31.)*.4,rn=ns(vec2(q.x*15.,vL.y*.9)+7.),up=smoothstep(.15,.85,wn.y);c=vec3(.112,.094,.076)*(.80+.40*n2);gM=.50;gR=.40+.20*n3+.10*n2;float pa=smoothstep(.50,.82,(1.-ao)*.55+n2*.34+rn*.34);c=mix(c,vec3(.150,.195,.165),pa*.55);gM-=pa*.35;gR+=pa*.2;float ru=smoothstep(.62,.80,rn)*(1.-up);c=mix(c,vec3(.27,.25,.215),ru*.38);gM-=ru*.2;float du=up*(.40+.45*n3);c=mix(c,vec3(.31,.265,.20),du*.5);gM*=1.-du*.7;gR=mix(gR,.95,du);
  float b=smoothstep(.70,.76,ns(vL.xz*7.3+3.)*.75+ns(vL.xz*29.)*.25)*smoothstep(.62,.88,wn.y)*smoothstep(.55,.85,ao),bs=smoothstep(.84,.90,ns(vec2(q.x*21.+4.,vL.y*1.15))*.8+n3*.2)*(1.-up)*step(6.2,vL.y);c=mix(c,vec3(.62,.60,.54),max(b*.75,bs*.34));gM*=1.-max(b,bs);gR=mix(gR,.9,max(b,bs));bmp(q*1.7,2.,.0018);}
 else if(m==2){c=vec3(.52,.505,.48)*(.84+.16*n1+.12*ns(q*37.)*ff)*mix(vec3(1.),tx(q/2.3,0.),.35);float s2=ns(vec2(q.x*6.5,q.y*.35+3.));c*=1.-.34*smoothstep(.50,.86,s2)*(1.-abs(wn.y))*(.35+.65*smoothstep(3.6,4.9,vL.y));c=mix(c,vec3(.33,.27,.20),smoothstep(1.3,.1,vL.y)*(.25+.5*n2)*.75+(wn.y>.6?.30:0.));c=mix(c,vec3(.60,.585,.54),smoothstep(.72,.80,ns(vL.xz*8.))*smoothstep(.6,.9,wn.y)*.7);gR=.58+.25*n2;bmp(q/2.3,0.,.004);}
 else if(m==3){c*=.75+.4*n2;float w=smoothstep(.66,.80,ns(q*vec2(7.,3.))*.7+ns(q*23.)*.3);c=mix(c,vec3(.17,.085,.045),w*.75);c=mix(c,vec3(.30,.25,.18),smoothstep(.45,.0,vL.y)*.45);gR=.42+.4*w;gM=.15;}
 else if(m==4){c*=.7+.5*n2;c=mix(c,vec3(.12,.075,.04),smoothstep(.55,.8,ns(q*17.))*.7);gR=.45;gM=.55;}
 else if(m==5){c*=.72+.42*n2;c=mix(c,vec3(.27,.235,.19),smoothstep(.45,.78,ns(q*3.1+5.)*.6+ns(q*11.)*.4)*.8);gR=.8;}
 else if(m==6){float r=length(vL.xz),z=abs(fract(vL.x/.92)-.5)*.92,b=fract((vL.z+z)/.62),k=smoothstep(.0,.03+fw*1.5,b)-smoothstep(.5,.53+fw*1.5,b);vec2 ts=vL.xz/.075;float id=h21(floor(ts)),j=step(.86,max(fract(ts.x),fract(ts.y)));c=mix(vec3(.40,.375,.33),vec3(.105,.10,.095),mix(k,.45,smoothstep(.25,.9,fw)));c*=1.+(.30*(id-.5)-.25*j)*ff;c=mix(c,vec3(.32,.265,.19),.28+.40*smoothstep(.35,.75,n2*.6+n1*.4));gR=.75;}
 else if(m==7){float id=h21(floor(vP.xz/2.6)+floor(vP.y/4.2));c=mix(vec3(.022,.026,.032),vec3(.085,.075,.06),smoothstep(.5,.9,ns(vec2(q.x*9.,1.)))*.7);gR=.14;gM=.25;gE=step(.60,id)*(.5+.5*ns(vec2(q.x*7.,3.)))*.55;gEc=mix(vec3(1.,.62,.30),vec3(.82,.90,1.),step(.86,id));}
 else if(m==8){float l=abs(fract(q.y/.062)-.5);c*=(.75+.35*n2)*mix(1.,.45+1.1*smoothstep(.06,.30,l),ff);gR=.7;}
 else if(m==9){c*=.8+.4*n2;c=mix(c,vec3(.16,.08,.045),smoothstep(.6,.85,ns(q*7.))*.55);gR=.6;gM=.35;}
 else if(m==10){float rw=floor(vL.y/.24);vec2 t=vec2(q.x/.26+.5*mod(rw,2.),vL.y/.24),f=fract(t);c*=.72+.55*mix(h21(floor(t)),.5,smoothstep(.1,.5,fw));c*=1.-.45*ff*max(step(.93,f.x),smoothstep(.22,.0,f.y));c=mix(c,vec3(.30,.24,.18),.35*n1);gR=.85;}
 else if(m==11){c*=.7+.6*ns(q*19.);gK=1.;gR=.7;}
 else if(m==14){gR=.25;gE=1.;gEc=c*2.4;}
 else if(m==15){vec2 t=q/vec2(.62,.42),f=fract(t);float id=h21(floor(t));c=mix(vec3(.42,.335,.285),vec3(.56,.50,.44),id)*(.86+.2*n1)*(.95+.1*n2);c*=1.-.35*ff*step(.965,max(f.x,f.y));gR=.38+.2*n2;}
 else if(m==16){c=vec3(.27,.235,.195)*(.8+.4*ns(vec2(q.x*22.,q.y*5.)));bmp(q*1.3,0.,.012);}
 c*=mix(.40,1.,ao);diffuseColor.rgb=c;gS=min(gS,ao);`,
FE=`totalEmissiveRadiance+=gEc*gE*(m==14?.10+1.9*uNight:uNight);
 if(m==1||m==2){float h=vL.y-.5,r=max(length(vL.xz),.3);vec2 o=vL.xz/r;float fc=clamp(.62*dot(wn.xz,o)-.55*wn.y+.42,0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.80,.90,1.08)*uNight*fc*ao*(m==1?3.6:.42)*exp(-max(h-1.,0.)*.24);}`;
// ---- before the city is put together: outlines, trees, posts and solid shapes
// the outlines of the corner buildings, the solids and the trees go into the city's lists; tools/split-data.mjs does this ahead of time for the light details (baked)
export const patchHarb=(D,{L,BL})=>{for(const [i,x0,n,r] of D.rings){const o=BL[i]?.[4][0];if(o&&Math.round(x0*10)===o[0]&&o.length===n*2)BL[i][4][0]=r;else console.warn('harb: outline',i,'has changed')}
 for(const [h,r] of D.solid)BL.push([h,'w','',0,r,9]);for(const v of D.trees)L.trees0[0].push(v);L.harbP=D.posts};
export async function loadHarb({get,L,BL,baked}){const D=await get('harb.json');if(!baked)patchHarb(D,{L,BL});
// ---- once the landmark reader is ready
const start=async({T,S,U,cam,phone,shade,wp,get,rest,mons,gy,dirty,shiny},marks,BL)=>{while(!marks())await new Promise(r=>setTimeout(r,120));const {decode}=marks(),[X,Y]=D.at,g0=gy(X,Y),mat=shade(new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide}),VH,'vC=aC;vM=aM.x;vL=position;vW=normalize(mat3(modelMatrix)*normal);'+wp,FH,FB,FE);mat.envMapIntensity=1.;
 const tint=D.tint.map(b=>paint(BL[b][5],b*73%256)),mk=async(q,name)=>{const g=await decode(q),a=g.attributes.aC.array,k=g.attributes.aM.array;for(let i=0;i<a.length;i+=4)if(k[i]===0){const t=tint[Math.round(a[i]/11)],s=a[i+1]/55;for(let j=0;j<3;j++)a[i+j]=Math.min(255,Math.round(t[j]*s*110))}
  const m=new T.Mesh(g,mat);m.position.set(X,g0,-Y);m.castShadow=m.receiveShadow=true;m.renderOrder=21;m.userData.name=name;m.visible=false;m.updateMatrix();S.add(m);mons.push(m);await rest();return m};
 const N='Talaat Harb statue',C='Talaat Harb Square',far=await mk(D.far,N),mid=await mk(D.mid,N),cf=await mk(D.cfar,C),cn=phone?null:await mk(D.cnear,C);for(const k of['far','mid','cfar','cnear'])D[k]=null;let near=null,busy=false,was=-1;shiny.push(mat);
 const frame=()=>{const p=cam.position,d=Math.hypot(p.x-X,p.y-g0-4,p.z+Y);if(!phone&&!near&&!busy&&d<260){busy=true;get('harb_near.json').then(q=>mk(q,N)).then(m=>{near=m;was=-1}).catch(e=>{console.error(e);setTimeout(()=>busy=false,8000)})}
  const s=near&&d<75?3:d<(phone?70:300)?2:1,c=cn&&d<340?4:0;if(s+c===was)return;was=s+c;far.visible=s===1;mid.visible=s===2;if(near)near.visible=s===3;cf.visible=!c;if(cn)cn.visible=!!c;dirty()};
 frame();dirty();return{frame,mat}};
return{start}}
