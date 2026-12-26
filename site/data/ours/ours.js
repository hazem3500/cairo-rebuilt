// Our data beside theirs (loadCity({data:'ours'}), ?data=ours): the Downtown buildings and ground made by builder/, read
// in the game's own file shapes (docs/OURS.md). Theirs stays the default; nothing here runs unless it is asked for.
// Units are metres and decimetres exactly as in the game's files: x east, y north (the game draws z = -y).

const DIR='data/ours/downtown/',MARGIN=250,FLOOR=-3,STEP=25,CELL=400;
const inR=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
const mid=r=>{let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1]}return[x*2/r.length,y*2/r.length]};
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

export async function loadOurs(get){
 const [B,T,X]=await Promise.all([get(DIR+'buildings.json'),get(DIR+'terrain.json'),get(DIR+'export.json')]);
 const [x0,y0,R,W,H]=T[0],HT=Int16Array.from(T[1]),off=X.terrain.riverBelowTahrirStreet,x1=x0+(W-1)*R,y1=y0+(H-1)*R;
 // the height of our ground above the street of Tahrir Square, on the same two triangles per cell as the game's own grids.
 // Below the Nile's bank it is held at FLOOR: the river itself is drawn and tested as water.
 const raw=(x,y)=>{const a=Math.min(W-1.001,Math.max(0,(x-x0)/R)),b=Math.min(H-1.001,Math.max(0,(y-y0)/R)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*W+i,A=HT[k],D=HT[k+W+1];
  return Math.max(FLOOR,(u>v?A+(HT[k+1]-A)*u+(D-HT[k+1])*v:A+(HT[k+W]-A)*v+(D-HT[k+W])*u)/10-off)};
 // how much of the result is ours: all of it inside the exported area, none beyond a margin of its edge
 const weight=(x,y)=>sm(0,MARGIN,Math.min(x-x0,x1-x,y-y0,y1-y));
 const wrap=theirs=>(x,y)=>{const w=weight(x,y);return w<=0?theirs(x,y):w>=1?raw(x,y):theirs(x,y)*(1-w)+raw(x,y)*w};
 // flat map layers (streets, land, parks) lie at one height; here they are cut finer than STEP metres inside our area and lifted onto the ground
 const bb=[(x0-1)*10,(y0-1)*10,(x1+1)*10,(y1+1)*10],S2=(STEP*10)**2;
 const refine=(xy,ix)=>{const P=Array.from(xy),I=Array.from(ix),K=2097152;
  for(let pass=0;pass<16;pass++){const marked=new Set(),n=I.length;
   for(let t=0;t<n;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ax=P[a*2],ay=P[a*2+1],bx=P[b*2],by=P[b*2+1],cx=P[c*2],cy=P[c*2+1];
    if(Math.max(ax,bx,cx)<bb[0]||Math.min(ax,bx,cx)>bb[2]||Math.max(ay,by,cy)<bb[1]||Math.min(ay,by,cy)>bb[3])continue;
    for(const [p,q] of[[a,b],[b,c],[c,a]]){const dx=P[p*2]-P[q*2],dy=P[p*2+1]-P[q*2+1];if(dx*dx+dy*dy>S2)marked.add(p<q?p*K+q:q*K+p)}}
   if(!marked.size)break;
   const m=new Map(),M=(p,q)=>{const k=p<q?p*K+q:q*K+p;if(!marked.has(k))return-1;let v=m.get(k);if(v===undefined){v=P.length/2;P.push((P[p*2]+P[q*2])/2,(P[p*2+1]+P[q*2+1])/2);m.set(k,v)}return v},out=[];
   for(let t=0;t<n;t+=3){let v=[I[t],I[t+1],I[t+2]],e=[M(v[0],v[1]),M(v[1],v[2]),M(v[2],v[0])];const c=(e[0]>=0)+(e[1]>=0)+(e[2]>=0);
    if(!c){out.push(v[0],v[1],v[2]);continue}
    if(c===3){const [a,b,d]=v,[p,q,r]=e;out.push(a,p,r,p,b,q,r,q,d,p,q,r);continue}
    // turn the triangle so that the cut edge (one cut) or the uncut edge (two cuts) is the last
    for(let k=0;k<3;k++){if(c===1?e[0]>=0:e[2]<0)break;v=[v[1],v[2],v[0]];e=[e[1],e[2],e[0]]}
    const [a,b,d]=v;
    if(c===1)out.push(a,e[0],d,e[0],b,d);
    else{const p=e[0],q=e[1];out.push(p,b,q);const dx=P[q*2]-P[a*2],dy=P[q*2+1]-P[a*2+1],ex=P[p*2]-P[d*2],ey=P[p*2+1]-P[d*2+1];
     if(dx*dx+dy*dy<ex*ex+ey*ey)out.push(a,p,q,a,q,d);else out.push(a,p,d,p,q,d)}}
   I.length=0;for(const v of out)I.push(v)}
  return[P,I]};
 // the buildings: theirs inside our area go, ours come in, and nothing stands twice where a hand-built landmark is
 const cells=new Set();for(const b of B){const [cx,cy]=mid(b[4][0]),i=Math.floor(cx/CELL),j=Math.floor(cy/CELL);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)cells.add((i+a)*4096+j+c)}
 const ours=(x,y)=>cells.has(Math.floor(x/CELL)*4096+Math.floor(y/CELL));
 const swap=async(BL,orig)=>{
  const keep=new Set(),foot=[],push=r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1])}foot.push({r,m:mid(r),a,b,c,d})};
  // their buildings a model stands on (gone, or turned into a stand-in) and the ones the Harb square model re-cuts
  BL.forEach((b,i)=>{if(i<orig.length&&b[5]===9&&b[4][0]!==orig[i]&&orig[i].length>=6)push(orig[i]);if(b[1]==='w'&&b[5]===9&&b[4][0].length>=6)push(b[4][0])});
  try{for(const r of (await get(DIR+'forecourts.json')).rings)if(r.length>=6)push(r)}catch(e){console.error(e)}
  try{for(const [,r] of await get('lm_solid.json'))push(r)}catch(e){console.error(e)}
  try{const D=await get('harb.json');for(const i of D.tint)keep.add(i);for(const [i] of D.rings)keep.add(i)}catch(e){console.error(e)}
  for(const i of keep)if(BL[i]&&i<orig.length)push(BL[i][4][0]);
  const dead=new Set();let n=0;
  for(let i=0;i<orig.length;i++){const b=BL[i];if(b[5]===9||keep.has(i))continue;const [cx,cy]=mid(orig[i]);if(ours(cx,cy)){dead.add(i);n++}}
  let added=0,fromTheirs=0,capE=0,spikeTheirs=0,spikeCap=0;
  const ar=r=>{let a=0;for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length;a+=r[i]*r[j+1]-r[j]*r[i+1]}return Math.abs(a)/2},med=l=>{l.sort((a,b)=>a-b);return l[l.length>>1]};
  const bx=r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1])}return[a,b,c,d]};
  // their buildings that ours replaces, with a box each, to read a matching height from
  const th=[...dead].map(i=>{const r=orig[i];return{h:BL[i][0],r,a:ar(r),m:mid(r),bb:bx(r)}});
  const match=(r,m,A,b4)=>{for(const t of th){if(t.bb[2]<b4[0]||t.bb[0]>b4[2]||t.bb[3]<b4[1]||t.bb[1]>b4[3])continue;
    const q=A/t.a;if(Math.hypot(t.m[0]-m[0],t.m[1]-m[1])<60&&q>=.6&&q<=1.6)return t;
    let k=0,n=0;for(let x=b4[0]+(b4[2]-b4[0])/12;x<b4[2];x+=(b4[2]-b4[0])/6)for(let y=b4[1]+(b4[3]-b4[1])/12;y<b4[3];y+=(b4[3]-b4[1])/6)if(inR(r,x,y)){n++;if(inR(t.r,x,y))k++}
    if(n&&k*2>n)return t}return null};
  // one rule for our guesses and our spikes (docs/OURS.md): the heights come from the rows as exported, before any change below
  const info=B.map(b=>{const r=b[4][0];return{m:mid(r),a:ar(r),bb:bx(r),h:b[0],s:b[1]}});
  const meas=info.filter(o=>'mfgt'.includes(o.s)),near=(o,d,only)=>meas.filter(n=>n!==o&&Math.hypot(n.m[0]-o.m[0],n.m[1]-o.m[1])<d&&(!only||only.includes(n.s))).map(n=>n.h);
  const fix=B.map((b,k)=>{const o=info[k];
   if(b[1]==='e'){const t=match(b[4][0],o.m,o.a,o.bb);if(t){fromTheirs++;return t.h}let l=near(o,600);if(!l.length)l=near(o,1200);if(!l.length)l=near(o,2500);if(l.length){const m=med(l);if(b[0]>m){capE++;return m}}return b[0]}
   if((b[1]==='g'||b[1]==='t')&&o.a<12000){const l=near(o,400);if(l.length){const m=med(l);if(b[0]>2*m){const t=match(b[4][0],o.m,o.a,o.bb);if(t){spikeTheirs++;return t.h}spikeCap++;return m}}}
   return b[0]});
  for(let k=0;k<B.length;k++){const b=B[k],r=b[4][0],[cx,cy]=mid(r);if(fix[k]!==b[0])B[k]=[fix[k],...b.slice(1)];
   const b2=B[k];
   let under=false,a=1e9,e=1e9,c=-1e9,d=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);e=Math.min(e,r[i+1]);d=Math.max(d,r[i+1])}
   for(const f of foot){if(f.c<a||f.a>c||f.d<e||f.b>d)continue;if(inR(f.r,cx,cy)||inR(r,f.m[0],f.m[1])){under=true;break}
    let k=0;for(let i=0;i<r.length;i+=2)if(inR(f.r,r[i],r[i+1]))k++;if(k*4>r.length){under=true;break}}
   if(!under){BL.push(b2);added++}}
  return{dead,dropped:n,added,landmarks:foot.length,heights:{fromTheirs,capE,spikeTheirs,spikeCap}}};
 return{wrap,refine,raw,swap,x0,y0,x1,y1,
  credits:['Downtown (with ?data=ours): buildings © OpenStreetMap contributors (ODbL 1.0) and Open Buildings by Google (CC BY 4.0 or ODbL 1.0), ground produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.']}}
