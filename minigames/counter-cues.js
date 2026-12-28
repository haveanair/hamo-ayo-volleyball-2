// The WASM counter serial is the scoring truth. A phase/cut-in alone is
// not a successful return. One serial transition gives exactly one clash
// and the returning character's original super voice.
export const COUNTER_CUE_FILES=Object.freeze(['se_counter_clash','se_fire_shot_launch','se_big_explosion','vc_hamo_super_call','vc_ayo_super_call','vc_nongae_super_call','vc_oso_super_call','vc_powerduk_coin_rush','vc_kimsimin_super_call']);
const voices=new Set(['hamo','ayo','nongae','oso','powerduk','kimsimin']);
export const counterVoice=id=>voices.has(id)?id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call':null;
export function counterCueEvents(previous,next,actors){
 const events=[],owner=actors[next.owner?1:0],voice=counterVoice(owner);
 if(next.phase===2&&previous.phase!==2&&voice)events.push({file:voice,volume:.60,kind:'call'});
 if(next.phase===4&&previous.phase!==4)events.push({file:'se_fire_shot_launch',volume:.37,kind:'launch'});
 if(Number.isInteger(next.serial)&&next.serial>previous.serial){
  events.push({file:'se_counter_clash',volume:.46,kind:'counter'});
  if(voice)events.push({file:voice,volume:.60,kind:'returnCall'});
 }
 return {state:{phase:next.phase,serial:Math.max(previous.serial,next.serial||0)},events}
}
