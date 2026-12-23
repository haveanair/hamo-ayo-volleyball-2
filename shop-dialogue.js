// Separate speech turns. The card mechanic LED is independently rendered.
// Canceling a turn (another focus, screen change) invalidates every queued
// callback, so the last selected card cannot get a stale spoken hint.
export function shopDialogueTurns({speak,delay=fn=>setTimeout(fn,1250),cancelDelay=id=>clearTimeout(id),current=()=>true}){
 let token=0,timer=null;
 function cancel(){token++;if(timer!==null)cancelDelay(timer);timer=null}
 function say(first,second=''){
  cancel();const turn=token,valid=()=>turn===token&&current();
  speak(first,()=>{if(!second||!valid())return;timer=delay(()=>{timer=null;if(valid())speak(second)})});
 }
 return {say,cancel};
}
