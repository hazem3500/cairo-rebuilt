// Glow markers for a host page: a soft light that breathes, to show where something is. One shared texture and geometry, additive blending, no lights,
// no shadows, no fog and one flat square that turns to the camera each, so a phone can hold dozens. (A Mesh, not a Sprite: the city's speed controller
// culls plain meshes the way it knows.) Drawn at the host's draw order (after the whole city, still hidden behind buildings).
import * as T from 'three';

let tex=null,quad=null;
const glow=()=>{if(tex||typeof document==='undefined')return tex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 for(const [o,a] of[[0,1],[.2,.6],[.5,.18],[1,0]])r.addColorStop(o,'rgba(255,255,255,'+a+')');g.fillStyle=r;g.fillRect(0,0,64,64);tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex};

export function createMarkers({scene,groundAt,order,changed=()=>{}}){
 const list=[];
 const add=({x,z,y,colour,color,size=4}={})=>{
  const c=new T.Color(colour??color??0xffd27a),mat=new T.MeshBasicMaterial({map:glow(),color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,fog:false,toneMapped:false}),s=new T.Mesh(quad||(quad=new T.PlaneGeometry(1,1)),mat);
  const m={s,size,ph:Math.random()*6.28,up:y===undefined,y,dead:false};s.renderOrder=order;s.matrixAutoUpdate=true;
  const put=()=>{s.position.set(m.x,m.up?groundAt(m.x,m.z)+m.size*.6:m.y,m.z)};m.x=x;m.z=z;put();s.scale.setScalar(size);scene.add(s);list.push(m);changed();
  return{
   move(nx,nz,ny){if(m.dead)return;m.x=nx;m.z=nz;if(ny!==undefined){m.up=false;m.y=ny}put();changed()},
   colour(v){if(!m.dead)mat.color.set(v)},
   remove(){if(m.dead)return;m.dead=true;scene.remove(s);mat.dispose();const i=list.indexOf(m);if(i>=0)list.splice(i,1);changed()}}};
 // a gentle breathing, and a turn to the camera, once a frame
 const tick=(t,camera)=>{for(const m of list){if(camera)m.s.quaternion.copy(camera.quaternion);const k=1+.12*Math.sin(t*2.6+m.ph);m.s.scale.setScalar(m.size*k);m.s.material.opacity=.8+.2*Math.sin(t*2.6+m.ph)}};
 return{add,tick,get count(){return list.length}};
}
