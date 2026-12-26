// The call to prayer as an event: when the city's clock passes a prayer time, 'athan' says the call has started, and again when it is over.
// It does not make any sound; city.js hands it the clock (setTime) and the frame time. The same rule as the game's own call: a prayer
// counts when the clock moves forward over its time and ends up no more than three quarters of an hour past it. Dawn is left out,
// as in the game, because there is no dawn recording yet.
export const ATHAN_SECONDS=206; // the length of the recording that is used (205.5 s)

export function createAthan({times,emit,seconds=ATHAN_SECONDS}){
 let seen=null,cur=null,left=0;
 const stop=()=>{if(!cur)return;const prayer=cur.prayer;cur=null;emit('athan',{playing:false,prayer})};
 return{
  // the clock now reads h (hours, 0 to 24)
  set(h){const a=seen;seen=h;
   if(cur&&(h<cur.at-.02||h>cur.at+1.1))stop();
   if(a===null||h<=a)return;
   const t=times();let hit=null;for(const k of['dhuhr','asr','maghrib','isha'])if(t[k]>a&&t[k]<=h&&h-t[k]<=.75)hit=k;
   if(!hit)return;stop();cur={prayer:hit,at:t[hit]};left=seconds;emit('athan',{playing:true,prayer:hit})},
  // real time passing, in seconds
  tick(dt){if(cur&&(left-=dt)<=0)stop()},
  get playing(){return!!cur},
  stop};
}
