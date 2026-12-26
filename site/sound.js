// The sound of the city: traffic, horns, crowds, vendors, birds, river, desert wind and the call to prayer.
import {fetch} from './base.js';
// Nothing loads or plays before the visitor's first tap. The Sound button switches all of it. Metres; x east, y north.
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
// Recordings for the call. The one we have is an evening call (12 phrases). The dawn call has two more, so dawn stays silent until a dawn recording is put here.
const CALL={day:'adhan.json',fajr:null};

// ---- prayer times for Cairo: Egyptian General Authority of Survey, sun 19.5 degrees below the horizon for Fajr, 17.5 for Isha
const LAT=30.049,LON=31.241,RAD=Math.PI/180;
const lastDay=(y,m,wd)=>{const d=new Date(Date.UTC(y,m+1,0));return d.getUTCDate()-(d.getUTCDay()-wd+7)%7};
// hours ahead of UTC. Summer time: last Friday of April to last Thursday of October
export const cairoOffset=(y,m,d)=>{try{const t=Date.UTC(y,m-1,d,10),p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric'}).formatToParts(t).map(q=>[q.type,+q.value]));return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour)-t)/36e5)}catch(e){const n=m*100+d;return n>=400+lastDay(y,3,5)&&n<=1000+lastDay(y,9,4)?3:2}};
const sunAt=j=>{const n=j-2451545,L=(280.46646+.98564736*n)%360,g=(357.52911+.98560028*n)*RAD,l=(L+1.914602*Math.sin(g)+.019993*Math.sin(2*g))*RAD,e=(23.439291-3.563e-7*n)*RAD,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/RAD;return[Math.asin(Math.sin(e)*Math.sin(l)),((((L-.0057183-ra+180)%360)+360)%360-180)/15]};
export const prayerTimes=(y,m,d,off=cairoOffset(y,m,d))=>{const J=Date.UTC(y,m-1,d)/864e5+2440587.5,noon=u=>12-LON/15-sunAt(J+u/24)[1];
 const at=(alt,dir)=>{let u=12-LON/15+dir*5;for(let i=0;i<5;i++){const dl=sunAt(J+u/24)[0],h=alt(dl)*RAD,c=(Math.sin(h)-Math.sin(LAT*RAD)*Math.sin(dl))/(Math.cos(LAT*RAD)*Math.cos(dl));u=noon(u)+dir*Math.acos(clamp(c,-1,1))/RAD/15}return u+off};
 return{fajr:at(()=>-19.5,-1),dhuhr:noon(12-LON/15)+off+1/60,asr:at(dl=>Math.atan(1/(1+Math.tan(Math.abs(LAT*RAD-dl))))/RAD,1),maghrib:at(()=>-.833,1),isha:at(()=>-17.5,1)}};

// ---- the character of each quarter: x, y, radius, then how much of everything
// horn: how often drivers use it. talk: voices. day/eve: vendors' odds. tuk: tuk-tuks heard from side streets
const BASE={horn:1,talk:.5,birds:.5,dogs:.6,wind:.03,tuk:.1,gas:.5,bell:.6,cart:.5,cym:0,kosh:.25,hammer:0,ahwa:.6,hoof:0,shutter:.4,whistle:.1,roost:.1};
const ZONES=[
 ['downtown',96,-55,950,{horn:1.9,talk:.75,birds:.35,dogs:.25,tuk:0,gas:.05,bell:.35,cart:.12,cym:.12,kosh:1,ahwa:1,shutter:.8,whistle:.9,roost:0}],
 ['khan',2040,-130,430,{horn:.45,talk:1.5,birds:.3,dogs:.15,tuk:0,gas:.15,bell:.8,cart:.3,cym:1.2,kosh:.3,hammer:.9,ahwa:1.5,hoof:.25,shutter:.5,whistle:.05,roost:0}],
 ['muizz',1960,330,430,{horn:.25,talk:1.2,birds:.45,dogs:.2,tuk:0,gas:.2,bell:.8,cart:.4,cym:1,kosh:.2,hammer:1.6,ahwa:1,hoof:.2,shutter:.4,whistle:0,roost:0}],
 ['old city',1650,-950,800,{horn:.9,talk:.95,birds:.4,dogs:.7,tuk:.7,gas:.9,bell:1,cart:.9,cym:.5,kosh:.3,hammer:.35,ahwa:1.1,hoof:.1,whistle:0,roost:.6}],
 ['citadel',1880,-2180,420,{horn:.4,talk:.4,birds:.9,dogs:.5,wind:.11,tuk:.1,gas:0,bell:0,cart:0,kosh:0,ahwa:0,shutter:0}],
 ['bulaq',-880,820,430,{horn:1.2,talk:1,birds:.3,dogs:.6,tuk:.5,gas:.9,bell:1,cart:1,kosh:.4,ahwa:1.1,whistle:.1,roost:.4}],
 ['zamalek',-1960,1400,900,{horn:.55,talk:.35,birds:1.5,dogs:.35,tuk:0,gas:.25,bell:.45,cart:.35,kosh:.1,ahwa:.7,hoof:.15,shutter:.2,whistle:.1,roost:0}],
 ['gezira',-1650,-380,620,{horn:.5,talk:.35,birds:1.4,dogs:.3,tuk:0,gas:0,bell:.2,cart:0,kosh:0,ahwa:.4,hoof:.5,shutter:0,whistle:.2,roost:0}],
 ['dokki',-3950,100,1300,{horn:1.4,talk:.5,birds:.6,dogs:.5,tuk:.05,gas:.4,bell:.6,cart:.5,kosh:.4,ahwa:.7,whistle:.5}],
 ['bulaq dakrur',-5700,-1400,1100,{horn:1.3,talk:1.1,birds:.25,dogs:1.1,tuk:2,gas:1.3,bell:1.3,cart:1.3,kosh:.5,ahwa:1.2,roost:1.1,whistle:0}],
 ['ard el lewa',-6200,650,1000,{horn:1.2,talk:1.1,birds:.25,dogs:1.1,tuk:2,gas:1.3,bell:1.3,cart:1.3,kosh:.4,ahwa:1.2,roost:1.1,whistle:0}],
 ['faisal',-7000,-4300,1900,{horn:1.7,talk:1,birds:.25,dogs:1,tuk:1.5,gas:1.2,bell:1.2,cart:1.2,kosh:.6,ahwa:1.1,roost:.9,whistle:.1}],
 ['munib',-3500,-6900,1600,{horn:1.3,talk:1,birds:.4,dogs:1,tuk:1.8,gas:1.2,bell:1.2,cart:1.2,kosh:.4,ahwa:1,roost:1,whistle:0}],
 ['nazlet',-9500,-8150,430,{horn:.6,talk:.6,birds:.5,dogs:1.4,wind:.1,tuk:.9,gas:.8,bell:.8,cart:.8,kosh:.1,ahwa:.7,hoof:1.5,roost:1.4,whistle:0}],
 ['plateau',-10500,-8150,1150,{horn:.12,talk:.10,birds:.12,dogs:.7,wind:.42,tuk:0,gas:0,bell:0,cart:0,kosh:0,ahwa:0,hoof:.5,shutter:0,whistle:0,roost:0}],
 ['museum',-11724,-6105,650,{horn:.5,talk:.35,birds:.3,dogs:.4,wind:.2,tuk:0,gas:0,bell:0,cart:0,kosh:0,ahwa:.2,shutter:0,whistle:.2,roost:0}]];
const KEYS=Object.keys(BASE);
// how much of a thing there is through the day
const curve=(p,h)=>{h=(h%24+24)%24;for(let i=1;i<p.length;i++)if(h<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0]||1)}return p[p.length-1][1]};
const DAY={cars:[[0,.6],[3,.22],[5.5,.3],[7.5,.95],[10,1],[17,1],[22,.95],[24,.6]],talk:[[0,.7],[2,.2],[6,.12],[9,.6],[13,.8],[17,.9],[20,1.15],[23,1.05],[24,.7]],
 birds:[[0,0],[5,0],[5.8,1.5],[7.5,1.2],[10,.65],[15,.55],[17,1.3],[18.2,1],[18.9,0],[24,0]],dogs:[[0,1],[5.5,1],[7,.25],[9,.04],[18,.05],[19.5,.7],[21,1],[24,1]],bugs:[[0,1],[5,.8],[6.3,0],[18,0],[19.4,1],[24,1]],roost:[[0,0],[4,.6],[5,1],[7.5,.9],[9.5,.12],[16,.05],[17,0],[24,0]],
 bell:[[0,0],[5.5,0],[6.5,1.2],[10,.7],[14,.4],[18,.8],[20,.2],[21,0],[24,0]],work:[[0,0],[7.5,0],[9,1],[17,1],[18.5,.1],[19,0],[24,0]],eat:[[0,.4],[1,0],[10,0],[12,1],[22,1],[24,.4]],ahwa:[[0,.9],[2,.1],[7,.25],[10,.5],[17,.9],[21,1.2],[24,.9]],shut:[[0,.5],[1,0],[7,0],[8,1],[10,.8],[11,.1],[20,.1],[22,1],[24,.5]],cop:[[0,.1],[7,.2],[8,1],[19,1],[21,.3],[24,.1]]};
// ---- wandering and fixed sources. n: times it repeats, gap: pause between, v: metres a second, near/far: how far from you it may start, max: loudest, r: distance at which it has halved
const KINDS={bell:{s:['bell'],n:[2,5],gap:[2.5,7],v:3.2,far:[25,60],g:.30,r:14,day:'bell'},gas:{s:['gas1','gas2'],n:[3,7],gap:[.7,3.5],v:1.1,far:[25,75],g:.34,r:20,day:'work'},cym:{s:['cym'],n:[2,5],gap:[1,4.5],v:.8,far:[10,35],g:.22,r:12,day:'eat'},
 kosh:{s:['kosh'],n:[3,7],gap:[.4,4],v:0,far:[9,28],g:.20,r:9,day:'eat'},hammer:{s:['hammer'],n:[3,8],gap:[.4,3],v:0,far:[10,40],g:.26,r:13,day:'work'},cart:{s:['cart'],n:[3,6],gap:[-.9,-.5],v:1.1,far:[12,35],g:.26,r:10,day:'work'},
 hoof:{s:['hoof'],n:[5,10],gap:[-.18,-.12],v:1.7,far:[15,45],g:.24,r:12,day:'eat'},shutter:{s:['shutter'],n:[1,1],gap:[1,2],v:0,far:[15,50],g:.24,r:14,day:'shut'},whistle:{s:['whistle'],n:[1,3],gap:[.3,3],v:0,far:[20,60],g:.16,r:22,day:'cop'},
 ahwa:{s:['clink1','clink2','clink3','clink1','clink2','dice1','dice2','shisha'],n:[14,30],gap:[-.1,1.7],v:0,far:[7,16],g:.17,r:6,day:'ahwa'}};
const HORNS=['h_car1','h_car1','h_car1','h_car2','h_car2','h_car3'];
// horn habits: mostly one or two short taps to say 'I am here'; three when held up; a long one is rare
const TAPS=[[[0,.085]],[[0,.07],[.15,.10]],[[0,.07],[.14,.10]],[[0,.06],[.13,.06],[.26,.12]],[[0,.10],[.22,.34]],[[0,.55]]];

// ---- the mixer. X: an audio context, live or offline. w: the world (see initSound). Call tick() about 20 times a second
export function mixer(X,out,w,phone){
const NC=phone?4:6,NH=phone?2:4,NS=phone?5:9,NM=phone?3:5,A={},now=()=>X.currentTime,G=(v,to)=>{const g=X.createGain();g.gain.value=v;if(to)g.connect(to);return g},F=(t,f,to,q=.5)=>{const b=X.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b},P=to=>{const p=X.createStereoPanner?X.createStereoPanner():G(1);if(to)p.connect(to);return p},pan=(p,v,k)=>{if(p.pan)p.pan.setTargetAtTime(v,now(),k)};
const to=(p,v,k)=>p.setTargetAtTime(v,now(),k);
const comp=X.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=8;comp.ratio.value=12;comp.attack.value=.003;comp.release.value=.22;const end=G(.62,out);comp.connect(end);const top=F('highpass',38,comp),bus=G(1,top);
const veh=G(.95,bus),live=G(3.2,bus),beds=G(.5,bus),pray=G(1,bus);
// streets answer back: slaps between facing walls, then a short tail
const wet=G(1),conv=X.createConvolver(),wetOut=G(.9,bus);wet.connect(conv).connect(wetOut);{const sr=X.sampleRate,L=(phone?.5:.8)*sr|0,b=X.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const t=i/sr;lp+=((Math.random()*2-1)-lp)*.42;d[i]=i<.012*sr?0:lp*Math.exp(-t*(phone?11:7.5))*.34}for(let k=1;k<9;k++){const i=(.017*k+.0031*k*(c?1:-1)*.4+.004*c)*sr|0,g=.62*Math.pow(.62,k)*(k&1?1:-.8);for(let j=0;j<14&&i+j<L;j++)d[i+j]+=g*Math.sin(Math.PI*j/14)}}conv.normalize=false;conv.buffer=b}
const nb=X.createBuffer(1,X.sampleRate*4|0,X.sampleRate);{const d=nb.getChannelData(0);let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const v=Math.random()*2-1;a=.997*a+v*.03;b=.96*b+v*.09;c=.6*c+v*.2;d[i]=(a+b+c)*.55}const n=X.sampleRate*.1|0;for(let i=0;i<n;i++){const k=i/n;d[d.length-n+i]=d[d.length-n+i]*Math.sqrt(1-k)+d[i]*Math.sqrt(k)}}
const spin=(buf,rate,node,pad)=>{const s=X.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;if(pad){s.loopStart=.15;s.loopEnd=.15+buf.len}else{s.loopStart=.1;s.loopEnd=buf.duration}s.connect(node);s.start(0,s.loopStart+rnd(s.loopEnd-s.loopStart));return s};
const bed=(k,lo)=>{const g=G(0,beds),f=F('lowpass',lo,g);return{k,g,f,s:null}},B={far:bed('far',5e3),near:bed('near',9e3),talk:bed('talk',7e3),water:bed('water',6e3),cricket:bed('cricket',12e3)};
const wind={g:G(0,beds)};wind.f=F('bandpass',340,wind.g,.7);spin(nb,.8,wind.f);wind.g2=G(0,beds);wind.f2=F('bandpass',900,wind.g2,2.2);spin(nb,1,wind.f2);
// ---- where things are, as heard: left or right, near or far, behind you or behind a wall
const E={x:0,y:0,z:0,h:0,fx:0,fy:1,rx:1,ry:0,nf:1,enc:0,open:20,c:[0,0,0,0,0,0],z1:{...BASE},hour:12,crowd:0,call:0,vx:0,vy:0};
const hear=(x,y,z,r)=>{const dx=x-E.x,dy=y-E.y,dz=z-E.z,h=Math.hypot(dx,dy),d=Math.hypot(h,dz);return{d,g:r/(r+Math.max(0,d-1.5))*Math.min(1,Math.exp(-(d-60)/260)),pan:h<.3?0:clamp((dx*E.rx+dy*E.ry)/h,-1,1)*.82*Math.min(1,h/5),back:h<1?1:.72+.28*clamp((dx*E.fx+dy*E.fy)/h+.4,0,1),lp:14e3*Math.exp(-d/170)+650}};
const wall=(x,y)=>{if(E.h>28)return 0;const dx=x-E.x,dy=y-E.y,l=Math.min(80,Math.hypot(dx,dy)),n=l/3|0;let k=0;for(let i=1;i<n;i++)if(w.inside(E.x+dx*i/n*Math.min(1,l/Math.hypot(dx,dy)),E.y+dy*i/n*Math.min(1,l/Math.hypot(dx,dy))))if(++k>1)return 1;return k*.6};
// ---- one-shots, with a hard limit on how many sound at once
let voices=0;const shot=(k,x,y,z,g,r,{rate=1,send=.25,when=0,dst=live}={})=>{const b=A[k];if(!b||voices>=NS)return 0;const e=hear(x,y,z,r),v=g*e.g;if(v<.0025)return 0;const o=wall(x,y),s=X.createBufferSource(),f=F('lowpass',clamp(e.lp*e.back*(1-.82*o),420,2e4)),a=G(v*(1-.5*o)),p=P(dst),t=now()+when;s.buffer=b;s.playbackRate.value=rate;s.connect(f).connect(a);a.connect(p);const q=G(v*(send+.5*E.enc+.25*o)*.8,wet);f.connect(q);pan(p,e.pan,.001);voices++;s.onended=()=>{voices--;for(const n of[f,a,p,q])n.disconnect()};s.start(t);return b.duration/rate};
// ---- vehicles close by: each voice is bound to one real car and follows its speed
const cars=[...Array(NC)].map(()=>{const p=P(veh),g=G(0,p),f=F('lowpass',4e3,g),e=G(0,f),t=G(0,f),s=G(0,wet);f.connect(s);return{o:null,p,g,f,e,t,s,es:null,ts:null,d:0,occ:0,rate:.45,free:0}});
const kind=o=>{const k=String(o.snd??o.type??'');return/tuk|moto/i.test(k)?'tuk':/van|micro|bus/i.test(k)?'van':'car'};
const bind=(c,o)=>{c.o=o;const k=A['e_'+kind(o)]||A.e_car;if(!k||!A.tyre)return;c.es=spin(k,.45,c.e,1);c.ts=spin(A.tyre,1,c.t,1);c.d=Math.hypot(o.px-E.x,o.py-E.y);c.occ=wall(o.px,o.py);c.rate=.5;c.on=0;c.own=(.92+((o.i||0)*13%17)*.01)*(o.snd==='moto'?1.22:1)},drop=c=>{to(c.g.gain,0,.08);to(c.s.gain,0,.08);for(const s of[c.es,c.ts])if(s)s.stop(now()+.6);c.es=c.ts=null;c.o=null;c.free=now()+.65};
const GR=[0,3.2,6.6,11,30];let tCar=0;const near=[];
const traffic=dt=>{const R=E.h>60?0:E.h>20?70:95;if((tCar-=dt)<=0){tCar=.25;near.length=0;for(const o of w.cars()){if(!(o.e>=0)||o.f<.25)continue;const d=Math.hypot(o.px-E.x,o.py-E.y,(o.pz||0)+.6-E.z);o.dS=d;if(d<R)near.push(o)}near.sort((a,b)=>a.dS-b.dS);
  for(const c of cars)if(c.o&&(!(c.o.e>=0)||near.indexOf(c.o)<0||near.indexOf(c.o)>=NC+2))drop(c);for(let i=0;i<Math.min(NC,near.length);i++)if(!cars.some(c=>c.o===near[i])){const c=cars.find(c=>!c.o&&now()>=c.free);if(c&&A.e_car)bind(c,near[i])}for(const c of cars)if(c.o)c.want=wall(c.o.px,c.o.py)}
 for(const c of cars){const o=c.o;if(!o||!c.es)continue;const v=o.v||0,e=hear(o.px,o.py,(o.pz||0)+.6,4.2);let g=1;while(v>GR[g]&&g<4)g++;const fr=clamp((v-GR[g-1]*.55)/(GR[g]-GR[g-1]*.55),0,1),want=v<.2?.44:.55+.62*fr;c.rate+=(want-c.rate)*Math.min(1,dt*(want>c.rate?2.6:5));
  const vr=clamp((e.d-c.d)/dt,-28,28);c.dv=(c.dv||0)+(vr-(c.dv||0))*Math.min(1,dt*6);c.d=e.d;const dop=1-c.dv/343;c.occ+=((c.want||0)-c.occ)*Math.min(1,dt*4);c.on=Math.min(1,(c.on||0)+dt*2.5);const f=(o.f??1)*c.on*(1-.55*c.occ);
  to(c.es.playbackRate,c.rate*c.own*dop,.06);to(c.ts.playbackRate,(.7+v*.045)*dop,.06);to(c.e.gain,v<.2?.13:.42+.34*fr,.12);to(c.t.gain,Math.min(.85,v*v*.0075+v*.015),.08);to(c.f.frequency,clamp((e.lp+500)*e.back*(1-.85*c.occ),380,16e3),.08);to(c.g.gain,e.g*f*1.05,.07);to(c.s.gain,e.g*f*(.05+.42*E.enc),.1);pan(c.p,e.pan,.07)}};
// ---- horns: always from a car you could turn and look at
let horns=0,tHorn=0;const honk=(o,pat)=>{if(horns>=NH||E.h>75)return;const i=o.i||0,k=kind(o)==='tuk'?'h_tuk':kind(o)==='van'?(i%4?'h_van':'h_bus'):HORNS[(i*7+3)%6],b=A[k];if(!b)return;const e=hear(o.px,o.py,(o.pz||0)+.7,13),oc=wall(o.px,o.py),v=.62*e.g*(1-.5*oc);if(v<.006)return;
 const s=X.createBufferSource(),f=F('lowpass',clamp((e.lp+900)*e.back*(1-.8*oc),500,12e3)),a=G(0),p=P(veh),q=G(.35+.7*E.enc+.4*oc,wet),t=now()+.02,j=rnd(.94,1.08);s.buffer=b;s.loop=true;s.loopStart=.15;s.loopEnd=.15+b.len;const r=1+((i*37)%11-5)*.011;s.playbackRate.setValueAtTime(r*.985,t);let z=t;for(const [u,l] of pat){const c=t+u*j,d=c+l*j;a.gain.setValueAtTime(0,c);a.gain.linearRampToValueAtTime(v,c+.012);a.gain.setValueAtTime(v,d);a.gain.linearRampToValueAtTime(0,d+.022);s.playbackRate.setValueAtTime(r*.985,c);s.playbackRate.linearRampToValueAtTime(r,c+.03);z=d}
 s.connect(f).connect(a);a.connect(p);a.connect(q);pan(p,e.pan,.001);horns++;s.onended=()=>{horns--;for(const n of[f,a,p,q])n.disconnect()};s.start(t,.15);s.stop(z+.05);o.hS=now()+rnd(5,14)};
const hornTick=dt=>{if((tHorn-=dt)>0)return;tHorn=.12;const m=w.rider(),T=now(),city=curve(DAY.cars,E.hour)*(1-.6*E.call);for(const o of near){if(o.hb){o.hb=0;honk(o,TAPS[o.st>2?pick([1,3,3,4,5]):pick([0,0,1,1,1,2,2,3])])}if(o.hS>T)continue;let r=.011*E.z1.horn*city;
  if(o.st>1&&o.st<14)r*=7;if(m){const ax=m.x-o.px,ay=m.y-o.py,s=Math.sin(o.a),c=-Math.cos(o.a),f=ax*s+ay*c,l=Math.abs(ax*c-ay*s);if(f>0&&f<13&&l<2.4&&Math.abs((o.pz||0)-m.z)<3)r+=o.v<.4?.5:.35}
  if(Math.random()<r*.12){honk(o,TAPS[o.st>2?pick([1,3,3,4,5]):pick([0,0,1,1,1,2,2,3])]);const q=pick(near);if(q!==o&&Math.random()<.35)q.hS=Math.min(q.hS||0,T)}}
 // a tuk-tuk in the next lane over, out of sight
 if(Math.random()<.12*.035*E.z1.tuk*city*E.nf&&A.h_tuk){const a=rnd(TAU),d=rnd(45,90);honk({px:E.x+Math.cos(a)*d,py:E.y+Math.sin(a)*d,pz:E.z,i:rnd(99)|0,snd:'tuk'},pick(TAPS.slice(0,4)))}};
// ---- vendors, coffee houses, hammering, hooves
const spots=[];let tSpot=1.5;const spotTick=dt=>{const T=now();if((tSpot-=dt)<=0){tSpot=rnd(1.2,3);if(spots.length<(phone?2:3)&&E.nf>.35&&E.call<.5){let W=0;const c=[];for(const k in KINDS){const q=E.z1[k]*curve(DAY[KINDS[k].day],E.hour)*(k==='whistle'?Math.min(1,E.c[0]*1.6):k==='hoof'?.6:Math.min(1.2,.15+E.c[3]*1.3));if(q>.01&&E.z1[k]>.1&&!spots.some(s=>s.k===k)){W+=q;c.push([W,k])}}
   if(Math.random()<Math.min(.9,W*.17)){const r=Math.random()*W,k=c.find(q=>r<=q[0])[1],K=KINDS[k];let P0=null;const real=k==='ahwa'||k==='kosh'?w.cafes.filter(p=>Math.hypot(p[0]-E.x,p[1]-E.y)<45&&(k==='ahwa'?p[2]===1:p[2]===2)):[];if(real.length)P0=pick(real);else for(let i=0;i<9&&!P0;i++){const a=rnd(TAU),d=rnd(...K.far),x=E.x+Math.cos(a)*d,y=E.y+Math.sin(a)*d;if(!w.inside(x,y)&&w.land(x,y))P0=[x,y]}
    if(P0){const a=Math.atan2(E.y-P0[1],E.x-P0[0])+rnd(-.9,.9);spots.push({k,K,x:P0[0],y:P0[1],vx:Math.cos(a)*K.v,vy:Math.sin(a)*K.v,n:Math.round(rnd(...K.n)),t:T+.2,rate:rnd(.95,1.05)})}}}}
 for(let i=spots.length;i--;){const s=spots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;if(T>=s.t){if(s.n--<=0||Math.hypot(s.x-E.x,s.y-E.y)>130){spots.splice(i,1);continue}const n=pick(s.K.s),l=shot(n,s.x,s.y,w.ground(s.x,s.y)+1.2,s.K.g*(n==='shisha'?.4:1)*(1-.6*E.call)*rnd(.8,1),s.K.r,{rate:s.rate*rnd(.985,1.015)});s.t=T+Math.max(.12,(l||1)+rnd(...s.K.gap))}}};
// ---- animals
let tB=1,tD=3,tR=4,tM=1;const beasts=dt=>{const h=E.hour,T=now(),r=()=>rnd(TAU);
 if((tB-=dt)<=0){const q=E.z1.birds*(.35+1.3*E.c[4]+.25*E.c[3])*curve(DAY.birds,h)*E.nf;tB=q>.02?clamp(rnd(.35,1.6)/q,.25,9):2;if(q>.02){const a=r(),d=rnd(8,38),k=Math.random(),n=E.z1.wind>.25?'crow':k<.70?'spar'+(1+(rnd(3)|0)):k<.82?'dove':k<.92?(E.c[4]>.15?'bulbul':'spar1'):'crow';shot(n,E.x+Math.cos(a)*d,E.y+Math.sin(a)*d,w.ground(E.x,E.y)+rnd(4,14),n==='crow'?.07:n==='dove'?.045:.085,n==='crow'?24:15,{rate:rnd(.93,1.07),send:.35})}}
 if((tD-=dt)<=0){const q=E.z1.dogs*curve(DAY.dogs,h)*Math.min(1,E.nf*1.5);tD=q>.03?rnd(4,13)/q:4;if(q>.03){const a=r(),d=rnd(55,190),x=E.x+Math.cos(a)*d,y=E.y+Math.sin(a)*d,k='dog'+(1+(rnd(3)|0)),v=rnd(.86,1.05);shot(k,x,y,E.z,.30,30,{rate:v,send:.5});if(Math.random()<.45)shot('dog'+(1+(rnd(3)|0)),x+rnd(-90,90),y+rnd(-90,90),E.z,.26,30,{rate:rnd(.86,1.05),send:.5,when:rnd(1.2,2.8)})}}
 if((tR-=dt)<=0){const q=E.z1.roost*curve(DAY.roost,h)*E.nf;tR=q>.03?rnd(6,16)/q:6;if(q>.03){const a=r(),d=rnd(35,110);shot(pick(['roost1','roost2']),E.x+Math.cos(a)*d,E.y+Math.sin(a)*d,E.z+9,.22,26,{rate:rnd(.93,1.06),send:.45})}}
 if((tM-=dt)<=0){tM=1.1;for(const c of w.camels()){if(c.x>9e5||c.sS>T)continue;const d=Math.hypot(c.x-E.x,c.y-E.y,w.ground(c.x,c.y)+1-E.z);if(d<34){const l=shot('camel',c.x,c.y,w.ground(c.x,c.y)+1.2,.20*(c.mode?.35:1),7,{rate:rnd(.93,1.06),send:.02});c.sS=T+(c.mode?rnd(5,14):Math.max(1,l-.25))}}}};
// ---- the call to prayer: one voice relayed by every mosque, each heard as late as its distance makes it (343 m/s)
const mos=[...Array(NM)].map(()=>{const p=P(pray),g=G(0,p),lp=F('lowpass',4e3,g),hp=F('highpass',240,lp,.4),q=G(0,wet);lp.connect(q);return{m:null,p,g,lp,hp,q,s:null,free:0}});let call=null,tMos=0;
const level=(m,d)=>(.7+.3*m[3])*.27/(1+Math.pow(d/140,1.1))*Math.min(1,Math.exp(-(d-700)/1000)),tone=d=>700+4300*Math.exp(-d/420);
const callOff=(k=.9)=>{if(!call)return;for(const v of mos)if(v.s){to(v.g.gain,0,k/2);to(v.q.gain,0,k/2);v.s.stop(now()+k*3);v.s=null;v.m=null;v.free=now()+k*3+.1}call=null};
const callOn=(buf,name)=>{callOff(.3);call={buf,name,t0:now()+.6};tMos=0};
const callTick=dt=>{const T=now();E.call+=((call?1:0)-E.call)*Math.min(1,dt*.6);if(!call)return;if(T>call.t0+call.buf.duration+6){callOff();return}if((tMos-=dt)>0)return;tMos=.4;
 const L=w.mosques.map(m=>[Math.hypot(m[0]-E.x,m[1]-E.y,w.ground(m[0],m[1])+m[2]*.75-E.z),m]).sort((a,b)=>a[0]-b[0]).slice(0,NM).filter((q,i)=>i<2||q[0]<1700);
 for(const v of mos)if(v.m&&!L.some(q=>q[1]===v.m)){const d=Math.hypot(v.m[0]-E.x,v.m[1]-E.y);if(d>L[L.length-1][0]*1.2){to(v.g.gain,0,.8);to(v.q.gain,0,.8);v.s.stop(T+3.5);v.s=null;v.m=null;v.free=T+3.6}}
 for(const [d,m] of L){let v=mos.find(v=>v.m===m);if(!v){v=mos.find(v=>!v.m&&T>=v.free);if(!v)continue;const lag=d/343+(Math.abs(Math.round(m[0]*7+m[1]*3))%13)*.006,st=call.t0+lag,s=X.createBufferSource();s.buffer=call.buf;s.connect(v.hp);const off=T+.05-st;if(off<call.buf.duration-.5){s.start(Math.max(T+.05,st),Math.max(0,off));v.s=s;v.m=m;v.lag=lag;v.fade=off>0?1.2:.15;v.t=T}else continue}
  const k=T-v.t<2?v.fade:.5,e=hear(m[0],m[1],E.z,50),g=level(m,d);to(v.g.gain,g,k);to(v.lp.frequency,tone(d),.5);to(v.q.gain,g*(.18+.25*E.enc+Math.min(.4,d/1600)),k);pan(v.p,e.pan*.9,.4)}};
// ---- everything together
let tEnc=0,ray=0,first=1;const rays=new Float32Array(12).fill(20);
const cell=(x,y)=>{const m=w.map,u=clamp((x-m.x0)/m.s-.5,0,m.w-1.001),v=clamp((y-m.y0)/m.s-.5,0,m.h-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*m.w+i;for(let k=0;k<6;k++){const c=m.c[k];E.c[k]=((c[o]*(1-a)+c[o+1]*a)*(1-b)+(c[o+m.w]*(1-a)+c[o+m.w+1]*a)*b)/255}};
const quarter=(x,y,k)=>{let W=.12;const z=E.t1||(E.t1={...BASE});for(const q of KEYS)z[q]=BASE[q]*.12;let bw=0;for(const q of ZONES){const d=Math.hypot(x-q[1],y-q[2])/q[3];if(d>1.7)continue;const g=Math.exp(-Math.pow(d,4)*1.4);W+=g;if(g>bw){bw=g;E.name=q[0]}for(const s of KEYS)z[s]+=(q[4][s]??BASE[s])*g}if(bw<.1)E.name='city';if(E.c[5]>.35){E.name='nile';z.hoof+=E.c[5]*.8*W;z.bell*=.5;z.kosh*=.3}for(const s of KEYS)E.z1[s]+=(z[s]/W-E.z1[s])*k};
const tick=dt=>{const L=w.ear(),k=first?1:Math.min(1,dt*2);E.x=L.x;E.y=L.y;E.z=L.z;E.h=L.h;E.fx=L.fx;E.fy=L.fy;E.rx=L.fy;E.ry=-L.fx;E.hour=w.hour();E.nf=1/(1+Math.pow(Math.max(0,E.h-4)/26,2));cell(E.x,E.y);quarter(E.x,E.y,k);
 for(let n=0;n<(first?12:2);n++){const a=ray*TAU/12;let d=2;while(d<20&&!w.inside(E.x+Math.cos(a)*d,E.y+Math.sin(a)*d))d+=1.7;rays[ray]=d;ray=(ray+1)%12}let s=0,c=0;for(let i=0;i<12;i++){s+=rays[i];if(rays[i]<8.5)c++}E.enc+=((E.h>14?0:clamp(c/9,0,1))-E.enc)*k;
 let cr=0;if(E.h<60)for(const p of w.people()){if(!(p.e>=0))continue;const dx=p.px-E.x,dy=p.py-E.y,d=dx*dx+dy*dy;if(d<1600)cr+=1/(1+d/90)}E.crowd+=(cr-E.crowd)*k;
 const [big,mid,foot,wallD,green,water]=E.c,h=E.hour,z=E.z1,cd=curve(DAY.cars,h),busy=(.35+.65*w.share()),up=clamp(E.h/160,0,1),hi=Math.max(0,E.h);
 // roar of the whole city: everywhere, thinner in the desert, dulled by height; street bed: only by real roads, by their size
 const road=Math.min(1.25,big*1.05+mid*.45)*cd*busy,duck=1-.38*E.call,q=1/(1+Math.pow(hi/420,1.3)),desert=clamp(z.wind*2.4,0,.85);
 to(B.far.g.gain,(.13+.27*Math.min(1,big+mid*.6+wallD*.15))*(.45+.55*cd)*(1-desert)*(1-.45*Math.min(1,foot*1.3)*E.nf)*(.72+.28*Math.min(1,z.horn))*(1+.55*up)*q*duck*(1-.25*E.enc),.6);to(B.far.f.frequency,clamp(2600-hi*3.5-900*E.enc,700,5e3),.6);
 to(B.near.g.gain,.62*road*(1-.75*desert)*(1-.5*E.enc)/(1+Math.pow(hi/38,1.5))*duck,.5);to(B.near.f.frequency,clamp(8e3*Math.exp(-hi/45)-3e3*E.enc,900,9e3),.5);
 to(B.talk.g.gain,Math.min(1.5,(.34*Math.sqrt(E.crowd)*(.35+.75*z.talk)+.30*z.talk*Math.min(1,foot*1.5+wallD*.55))*curve(DAY.talk,h)*(.4+.6*busy))*E.nf*(1-.3*E.call),.5);to(B.talk.f.frequency,1800+3800*E.nf,.5);
 to(B.water.g.gain,.85*Math.pow(clamp(water*1.15,0,1),1.5)*(1.25-.6*big)/(1+Math.pow(hi/30,2)),.6);to(B.cricket.g.gain,.40*clamp(green*1.3+water*.25+desert*.12,0,1)*curve(DAY.bugs,h)*E.nf*(1-.5*big),.8);
 const gust=.62+.38*Math.sin(now()*.23)*Math.sin(now()*.071+1.3)+.22*Math.sin(now()*.61+2),wd=z.wind*.95+.16*clamp((hi-25)/300,0,1)+.05*clamp(water-.4,0,1);to(wind.g.gain,wd*gust*1.5,.5);to(wind.f.frequency,250+210*gust+hi*.25,.6);to(wind.g2.gain,wd*Math.max(0,gust-.55)*.8,.6);to(wind.f2.frequency,620+420*gust,.7);
 to(veh.gain,.95*(1-.35*E.call),.8);traffic(dt);hornTick(dt);spotTick(dt);beasts(dt);callTick(dt);first=0};
const start=k=>{const b=B[k];if(b&&A[k]&&!b.s)b.s=spin(A[k],1,b.f,1)};
return{E,A,tick,has(k,buf,len){buf.len=len;A[k]=buf;start(k)},callOn,callOff,get call(){return call},get voices(){return voices+horns+cars.filter(c=>c.o).length*2+mos.filter(v=>v.s).length+7},mos,cars,spots,honk,shot,end,bus:{veh,live,beds,pray,wetOut},get near(){return near}}}

// ---- unpacking. Order matters: what you hear first comes first
const ORDER=['far','near','e_car','tyre','h_car1','talk','h_car2','h_car3','e_van','h_van','e_tuk','h_tuk','h_bus','spar1','spar2','spar3','dove'];
const decoder=(X,sr)=>{try{return new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,sr)}catch(e){return X}},decode=(c,b)=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);if(p)p.then(ok,no)});
export const unpack=async(X,buf,got,rest=()=>new Promise(r=>setTimeout(r,30)))=>{const n=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,ks=[...ORDER,...Object.keys(H).filter(k=>!ORDER.includes(k))],lo=decoder(X,24e3),hi=decoder(X,32e3);for(const k of ks){const [a,l,len]=H[k];try{got(k,await decode(/bell|cym|clink|cricket|spar|kosh/.test(k)?hi:lo,buf.slice(o+a,o+a+l)),len)}catch(e){try{got(k,await decode(X,buf.slice(o+a,o+a+l)),len)}catch(e){console.warn('sound skipped',k)}}await rest()}};
export const readMap=j=>({...j,c:['big','mid','foot','wall','green','water'].map(k=>Uint8Array.from(atob(j.g[k]),c=>c.charCodeAt(0)))});

// ---- hooking into the site
// A game page has the controls this reads (time slider, crowd slider, sound button, start screen). A host page that has none passes hour (and, if it likes, share) and host:true, and every control that is missing is left alone.
export function initSound({cam,life,gy,inBuilding,onLand,phone,moto,riding,hour:hostHour,share:hostShare,host=false}){
const $=i=>document.getElementById(i),tm=$('time')||{value:12,max:24},btn=$('bsnd'),started=()=>{const s=$('start');return!s||s.classList.contains('off')},bytes=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()});
tm.max=Math.max(+tm.max,22);  // in June the night prayer is at about half past nine
let X=null,mx=null,master=null,on=true,ready=false,acc=0,lastV=+tm.value,t0=performance.now(),seen=null,moved=0,times=null,callBytes=null;
// the site's clock: where the slider stands, running on in real time from there
const hour=hostHour?()=>hostHour():()=>{const v=+tm.value;if(v!==lastV){lastV=v;t0=moved=performance.now()}return v+(performance.now()-t0)/36e5};
const today=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date()).split('-').map(Number);return p};
const w={inside:(x,y)=>inBuilding(x,y)>=0,land:onLand,ground:gy,cars:()=>life.K,people:()=>life.P,camels:()=>life.camels||[],rider:()=>riding()?moto().me:null,share:hostShare||(()=>{const c=$('crowd');return c?+c.value/100:.7}),hour,mosques:[],cafes:[],map:null,
 ear:()=>{const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,x=e[12],y=-e[14];return{x,y,z:e[13],h:e[13]-gy(x,y),fx:-e[8]/l,fy:e[10]/l}}};
const boot=async()=>{X=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});X.resume();master=X.createGain();master.gain.value=0;if(phone){const up=X.createGain(),li=X.createDynamicsCompressor();up.gain.value=1.7;li.threshold.value=-9;li.ratio.value=12;li.attack.value=.004;master.connect(up).connect(li).connect(X.destination)}else master.connect(X.destination);
 const [m,b]=await Promise.all([fetch('soundmap.json').then(r=>r.json()),bytes('sounds.json')]);w.map=readMap(m);w.mosques=m.mosques;w.cafes=m.cafes;mx=mixer(X,master,w,phone);ready=true;if(dead){X&&X.close().catch(()=>{});return}if(on&&!muted)master.gain.setTargetAtTime(vol,X.currentTime,1.1);await unpack(X,b,mx.has);if(!navigator.connection?.saveData)setTimeout(()=>fetchCall().catch(()=>{}),8000)};
const fetchCall=()=>callBytes||(callBytes=bytes(CALL.day).catch(e=>{callBytes=null;throw e}));
// iPhones mute web page sound with the ring/silent switch unless the page counts as media. Say so, and keep a silent track running for older ones
let hush=null;const media=v=>{try{if(navigator.audioSession)navigator.audioSession.type=v?'playback':'auto'}catch(e){}
 if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return;
 if(!v){hush?.pause();return}if(!hush){const n=4000,b=new Uint8Array(44+n).fill(128),d=new DataView(b.buffer),t=(o,q)=>{for(let i=0;i<4;i++)b[o+i]=q.charCodeAt(i)};t(0,'RIFF');d.setUint32(4,36+n,true);t(8,'WAVE');t(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);t(36,'data');d.setUint32(40,n,true);
  hush=document.createElement('audio');hush.loop=true;hush.setAttribute('playsinline','');hush.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}if(hush.paused)hush.play().catch(()=>{})};
const wake=()=>{if(!on||document.hidden)return;if(dead||!started()&&!X)return;media(true);if(!X){boot().catch(e=>{console.error(e);X&&X.close();X=null;ready=false})}else if(X.state!=='running')X.resume()};
// the first gesture on the page starts the sound (a browser allows nothing before it)
const GEST=host?['pointerdown','keydown','click','touchend']:['click','keyup','touchend'];for(const e of GEST)addEventListener(e,wake,{passive:true});
let dead=false,vol=1,muted=false;
const setVolume=v=>{vol=Math.max(0,Math.min(1.5,+v||0));if(master&&ready&&on&&!muted)master.gain.setTargetAtTime(vol,X.currentTime,.1)};
const mute=m=>{muted=!!m;if(master&&ready)master.gain.setTargetAtTime(muted||!on?0:vol,X.currentTime,muted?.06:.15)};
const set=v=>{on=v;if(!v)media(false);if(!X){if(v)wake();return}if(v){if(!document.hidden){media(true);X.resume()}if(ready&&!muted)master.gain.setTargetAtTime(vol,X.currentTime,.15)}else{master.gain.setTargetAtTime(0,X.currentTime,.06);setTimeout(()=>{if(!on&&X)X.suspend()},450)}};
const vis=()=>{if(!X)return;if(document.hidden){X.suspend();hush?.pause()}else if(on){X.resume();hush?.play().catch(()=>{})}};document.addEventListener('visibilitychange',vis);
const keyM=e=>{if(e.code==='KeyM'&&!e.repeat&&!riding()&&!document.body.classList.contains('bird')&&e.target.type!=='range'&&wrapped&&btn)btn.click()};addEventListener('keydown',keyM);
let wrapped=false;
// when the clock passes a prayer time, going forward and by no more than three quarters of an hour, the call goes out
const prayers=async()=>{const h=hour(),n=performance.now();if(seen===null){seen=h;return}if(mx.call&&(h<mx.call.at-.02||h>mx.call.at+1.1))mx.callOff(1);if(n-moved<700||h===seen)return;const a=seen;seen=h;if(h<a)return;
 const d=today();if(!times||times.d!==d.join())times={d:d.join(),t:prayerTimes(...d)};let hit=null;for(const k in times.t)if(times.t[k]>a&&times.t[k]<=h&&h-times.t[k]<=.75)hit=k;if(!hit||hit==='fajr'&&!CALL.fajr)return;
 const at=times.t[hit],b=await(hit==='fajr'?bytes(CALL.fajr):fetchCall()),u=await decode(decoder(X,24e3),b.slice(0));if(Math.abs(hour()-at)<1.1){mx.callOn(u,hit);mx.call.at=at}};
let tp=0;const frame=()=>{const m=moto();if(m&&!wrapped){wrapped=true;const s=m.sound.set;m.sound.set=v=>{s(v);set(v)}}if(wrapped&&btn&&btn.hidden&&started())btn.hidden=false;
 const n=performance.now(),dt=(n-acc)/1000;if(dead||!ready||!on||X.state!=='running'||dt<(phone?.075:.05))return;acc=n;mx.tick(Math.min(.2,dt));if(n>tp){tp=n+300;prayers().catch(e=>console.error(e))}};
// everything undone: the listeners, the audio context
const dispose=()=>{if(dead)return;dead=true;for(const e of GEST)removeEventListener(e,wake);removeEventListener('keydown',keyM);document.removeEventListener('visibilitychange',vis);media(false);if(X)X.close().catch(()=>{});X=null;ready=false};
const api={frame,set,setVolume,mute,dispose,get volume(){return vol},get muted(){return muted},w,get mx(){return mx},get X(){return X},prayerTimes};window.__snd=api;return api}
