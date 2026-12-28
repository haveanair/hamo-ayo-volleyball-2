// Each speech turn advances only from an explicit player action; cancellation
// invalidates the callback from an earlier card or removed shop panel.
export function shopDialogueTurns({speak,current=()=>true}){
 let token=0;
 function cancel(){token++}
 function say(first,second=''){
  cancel();const turn=token;let consumed=false;
  speak(first,second?()=>{if(!consumed&&turn===token&&current()){consumed=true;speak(second,null)}}:null)
 }
 return {say,cancel}
}
