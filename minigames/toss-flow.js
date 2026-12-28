// The bundled core's Player layout is verified against its published C source.
// A ready-ball reposition is an isolated movement operation: never call practice()
// again while a player moves, because that reinitializes both players and the ball.
const PLAYER_SIZE=28, X=2, Y=4, STATE=14, RIGHT=17;
const layouts=new WeakMap();
export function prefeedLayout(core,probe){
 if(layouts.has(core))return layouts.get(core);
 // Discover the game location via two controlled initialization states in
 // the separate probe instance, and verify both players against core exports.
 probe.practice(73,86,0,91,-1);
 const old=new Uint8Array(probe.memory.buffer).slice();
 probe.practice(117,86,0,91,-1);
 const data=new DataView(probe.memory.buffer),before=new DataView(old.buffer);
 const candidates=[];
 for(let off=0;off+2*PLAYER_SIZE<=data.byteLength;off+=2){
  if(before.getInt16(off+X,true)!==73||data.getInt16(off+X,true)!==117||
     before.getInt16(off+PLAYER_SIZE+X,true)!==359||data.getInt16(off+PLAYER_SIZE+X,true)!==315)continue;
  if([0,1].every(s=>data.getInt16(off+s*PLAYER_SIZE+Y,true)===probe.get(1,s)&&data.getUint8(off+s*PLAYER_SIZE+STATE)===probe.get(2,s)&&data.getUint8(off+s*PLAYER_SIZE+RIGHT)===s))candidates.push(off);
 }
 if(candidates.length!==1)throw Error('Unknown practice core layout');
 const offset=candidates[0];layouts.set(core,offset);return offset;
}
export function placeReadyPlayer(core,offset,side,x,velocity=0){
 const view=new DataView(core.memory.buffer);
 if(![0,1].every(s=>view.getInt16(offset+s*PLAYER_SIZE+X,true)===core.get(0,s)&&view.getInt16(offset+s*PLAYER_SIZE+Y,true)===core.get(1,s)&&view.getUint8(offset+s*PLAYER_SIZE+STATE)===core.get(2,s)&&view.getUint8(offset+s*PLAYER_SIZE+RIGHT)===s))throw Error('Practice core layout mismatch');
 const min=side?248:32,max=side?400:184,position=Math.max(min,Math.min(max,Math.round(x)));
 view.setInt16(offset+side*PLAYER_SIZE+X,position,true);
 view.setInt8(offset+side*PLAYER_SIZE,velocity);
 return position;
}
export function moveReadyPlayer(core,offset,side,direction){
 const current=core.get(0,side),min=side?248:32,max=side?400:184;
 const x=Math.max(min,Math.min(max,current+6*(direction===1?-1:direction===2?1:0)));
 return placeReadyPlayer(core,offset,side,x,x-current);
}
export function autoTossReceiver(core){
 const x=core.get(0,1),ball=core.get(3,0),landing=core.get(47,0);
 const target=Math.max(248,Math.min(400,landing));
 return (ball<216&&landing<216?0:target<x-6?1:target>x+6?2:0)|(ball>216?32:0);
}
export function beginTossTransition(core,side){
 const opposite=1-side;
 return {opposite,previous:core.get(14,opposite),received:false,reboundTicks:0,terminalTicks:0,frames:0};
}
// Only real opposite contact can start the reflected-ball completion delay.
// A genuine dead ball remains visible before transitioning, regardless of who missed.
export function advanceTossTransition(state,core){
 state.frames++;
 if(!state.received&&core.get(14,state.opposite)>state.previous&&core.get(46,state.opposite)===1){state.received=true;state.reboundTicks=0;}
 else if(state.received)state.reboundTicks++;
 if(core.get(6,0)!==0)state.terminalTicks++;
 return state.received&&state.reboundTicks>=22||state.terminalTicks>=18;
}
