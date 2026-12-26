// The old-city fixes (data: oldcity.json, made by tools/old-city.mjs from OpenStreetMap, ODbL). They are applied to the game's own
// lists as they are read, before anything is drawn:
//  - Al-Muizz Street south of Al-Azhar (to Bab Zuweila) joins the street list, and is drawn as a strip of the walking layer;
//  - the traced footprints that stand on that street are returned as a set of building numbers to leave out (`dead`).
// The names, places and landmarks of the same file are read by city-api.js.
const inRing=(r,x,y)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
// a strip along a line (points in decimetres, x east, y north) as triangles that face up: [left, right] pairs along the line
export function ribbon(p,width,xy,ix){const hw=width*5,n=p.length/2,b=xy.length/2;
 for(let i=0;i<n;i++){const a=Math.max(0,i-1),c=Math.min(n-1,i+1);let dx=p[c*2]-p[a*2],dy=p[c*2+1]-p[a*2+1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  xy.push(p[i*2]-dy*hw,p[i*2+1]+dx*hw,p[i*2]+dy*hw,p[i*2+1]-dx*hw)}
 for(let i=0;i<n-1;i++){const k=b+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
export function applyOldCity(oc,{ST,L,BL}){
 for(const s of oc.streets){ST.push(s);if(L.walk)ribbon(s[4],s[1]/10,L.walk[0],L.walk[1])}
 const dead=new Set();
 for(const k of oc.kill)for(let i=0;i<BL.length;i++){const b=BL[i];if(b[5]===9||b[0]!==k.h)continue;if(inRing(b[4][0],k.at[0]*10,k.at[1]*10))dead.add(i)}
 return dead}
