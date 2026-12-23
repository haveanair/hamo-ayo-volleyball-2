// A real WASM match, deterministic controls, and the same card scoring used by players.
// Advertisement only: never reads or writes the user's save or collection.
import {session,round,contact,settle} from './scoring.js?v=20261223-r30';
export const ATTRACT_DECK=Object.freeze([49,83,60,50,78]);
export const ATTRACT_COUNTERS=6;
export function startAdventureDemo(core){
 core.init(1,3,50); // local two-player engine; scripted controls for both sides
 core.equip(0); // card-adventure point mode, no ordinary chain score multiplier
 const s=session([...ATTRACT_DECK],12800,6);
 round(s,core.get(42,0));
 return {s,ticks:0,counters:0,result:null,scoreUI:null};
}
export function adventureDemoInputs(core,demo){
 let a=0,b=0,phase=core.get(17,0),k=demo.ticks++;
 // Actual serve and power hit in an unmodified full match.
 if(!phase){if(k===73)a=4;if(k===74)a=20}
 else if(core.get(22,0)<ATTRACT_COUNTERS){
  const mask=core.counter_probe(0)===0?16:core.counter_probe(4)>=0?4:0;
  if(core.get(20,0))b=mask;else a=mask;
 }
 // A demonstration starts with the skill gauge full; no points are directly set.
 return [a|8192,b|8192];
}
export function recordAdventureDemo(core,demo,before,contacts,charges,phase){
 const r=demo.s.r,ph=core.get(17,0);
 demo.counters=Math.max(demo.counters,core.get(22,0));
 for(let side=0;side<2;side++){
  const reflect=ph===5&&phase!==5&&core.get(19,0)===side;
  if(!reflect&&core.get(14,side)===contacts[side])continue;
  const dir=core.get(91,0);
  let type=reflect?'counter':['plain','toss','dive','pow','jump'][core.get(46,side)];
  if(!reflect){if(ph===1)type='super';else if(!side&&type==='pow'&&!dir)type='hit'}
  if(!type)continue;
  if(!side&&type==='pow'&&r.rec.length)r.prepared=true;
  if(!side&&reflect&&r.prepared)r.triad=true;
  contact(r,{side,type,x:core.get(0,side),moving:core.get(30,side)!==0,full:charges[side]>=10,dir});
 }
 const state=core.get(6,0);
 if(!demo.result&&before===0&&(state===1||state===3)){
  demo.result=settle(demo.s,core.get(92,0)===0);
 }
 return demo.result;
}
