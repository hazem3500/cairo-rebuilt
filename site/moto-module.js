// The motorcycle as its own piece next to the city: createMoto(city, {phone}) loads the bike and rider and puts them in the city's scene.
// Metres; x east, y up, z south. input for step(): {thr: 0..1, brk: 0..1, steer: -1 left .. 1 right, hand: 0|1 (hand brake)}.
import * as T from 'three';
import {initMoto} from './moto.js';
export async function createMoto(city,{phone=false}={}){
 const c=city.core,m=await initMoto({BR:c.BS,get:c.get,S:city.scene,U:c.U,cam:c.cam,shade:c.shade,phone,gy:c.gy,life:c.life,inBuilding:c.inBuilding,onLand:c.onLand,BL:c.BL,baseZ:b=>c.BASE[b]||0});
 for(const q of m.mats){q.envMapIntensity=1;c.shiny.push(q)}c.redraw(false,true);
 const p=new T.Vector3,v=new T.Vector3,{me,B}=m;
 // live numbers: position in the world, velocity, heading and speed, lean in radians (right is positive), and whether both wheels are off the ground
 const state={get position(){return p.set(me.x,me.z,-me.y)},get velocity(){return v.set(me.vx,B.vz,-me.vy)},get heading(){return me.a},get speed(){return me.v},get lean(){return B.lean},get air(){return B.air>0}};
 // the raw bike works with y pointing north; place() here takes the same x, z and heading as everything else in the city. heading a points along (sin a, cos a)
 return{...m,state,place:(x,z,heading)=>m.place(x,-z,heading),raw:m,camera:m.camera,wall:m.wall,touch:m.touch,footing:m.footing}}
