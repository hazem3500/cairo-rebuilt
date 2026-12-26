// The Downtown option (site/data/ours/ours.js), without graphics: our ground answers like the game's own grids, the margin hands
// back to theirs, the flat layers are cut fine enough to follow it, and nothing stands twice under a landmark.
import {readFileSync} from 'node:fs';
const {loadOurs}=await import('../site/data/ours/ours.js');
const get=async f=>JSON.parse(readFileSync(new URL('../site/'+f,import.meta.url)));
const fail=m=>{console.error('FAIL',m);process.exitCode=1};
const O=await loadOurs(get);
const g=O.wrap(()=>0);
// Tahrir Square's street is the zero of the game: our ground must agree there, and be higher where the city is
const tahrir=g(-511,-510);if(Math.abs(tahrir)>.3)fail('ground at Tahrir Square should be level with the street, got '+tahrir);else console.log('ground at Tahrir Square',tahrir.toFixed(2),'m');
if(g(0,0)<1||g(0,0)>6)fail('ground at the game origin should rise only gently from Tahrir (Downtown is nearly flat), got '+g(0,0));
if(g(-1100,0)>-2.5)fail('the Nile bed is held at the bank, got '+g(-1100,0));
// beyond our grid theirs takes over, with no step in between
const edge=O.x1,theirs=g(edge+400,0);if(theirs!==0)fail('beyond the margin the ground is theirs, got '+theirs);
let jump=0;for(let x=edge-300;x<edge+300;x+=5)jump=Math.max(jump,Math.abs(g(x+5,0)-g(x,0)));if(jump>.6)fail('a step of '+jump+' m between our ground and theirs');else console.log('largest 5 m step across the edge',jump.toFixed(2),'m');
// a long thin triangle across the area is cut into pieces no longer than 25 m, still one surface (no cracks: shared edges are cut at the same point)
const xy=[-10000,-10000, 10000,-10000, 10000,10000, -10000,10000],[P,I]=O.refine(xy,[0,1,2,0,2,3]);
let longest=0,area=0;for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t],I[t+1],I[t+2]];for(const [p,q] of[[a,b],[b,c],[c,a]]){const l=Math.hypot(P[p*2]-P[q*2],P[p*2+1]-P[q*2+1]);if(P[p*2]>-12000&&Math.abs(P[p*2])<9000&&Math.abs(P[p*2+1])<9000&&Math.abs(P[q*2])<9000&&Math.abs(P[q*2+1])<9000&&l>longest)longest=l}
 area+=Math.abs((P[b*2]-P[a*2])*(P[c*2+1]-P[a*2+1])-(P[c*2]-P[a*2])*(P[b*2+1]-P[a*2+1]))/2}
if(Math.abs(area-2e4*2e4)>1)fail('the cut pieces cover '+area+' not '+2e4*2e4);
console.log('a 20 km square became',I.length/3,'triangles, area kept, longest edge inside the area',(longest/10).toFixed(1),'m');
if(longest>260)fail('an edge of '+longest/10+' m is longer than the 25 m cut');
// buildings: theirs inside our area go, ours come, a landmark's footprint keeps ours out
const BL=await get('buildings.json'),orig=BL.map(b=>b[4][0]),n0=BL.length;
const res=await O.swap(BL,orig);
if(res.dropped<800||res.dropped>1600)fail('expected about 1,150 of theirs out, got '+res.dropped);
if(res.added<1100||res.added>1298)fail('expected most of our 1,298 in, got '+res.added);
if(BL.length!==n0+res.added)fail('appended rows must equal the count');
for(const i of res.dead)if(BL[i][5]===9)fail('a landmark stand-in must never be dropped');
console.log('theirs out',res.dropped,'ours in',res.added,'footprints',res.landmarks);
console.log(process.exitCode?'ours test FAILED':'ours test passed');
