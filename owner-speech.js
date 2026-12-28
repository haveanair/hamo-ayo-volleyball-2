// Same cadence and syllable source as the original shop: one character per
// 32 ms, animal-language voice on alternating printable letters/numbers.
// Full hidden tail reserves the final text layout; no auto page advance.
export const OWNER_CHAR_MS=32;
export function ownerBlip(voice,character,index,last=-2){
 if(index-last<2||!/[\p{L}\p{N}]/u.test(character||''))return last;
 voice?.(character,index);
 return index;
}
const states=new WeakMap(),running=new Set();
const docHidden=()=>Boolean(globalThis.document?.hidden);
const reducedMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
function end(state,reveal,notify){
 clearTimeout(state.timer);state.timer=0;state.complete=true;running.delete(state);
 if(reveal){state.n=state.chars.length;state.typed.textContent=state.line;state.rest.textContent=''}
 if(notify)state.onDone?.();
}
export function finishOwnerSpeech(el){
 const s=states.get(el);if(!s||s.complete)return false;
 end(s,true,true);return true;
}
export function cancelOwnerSpeech(el,{reveal=true}={}){
 const s=states.get(el);if(!s)return false;
 end(s,reveal,false);states.delete(el);return true;
}
export function isOwnerSpeaking(el){const s=states.get(el);return !!s&&!s.complete;}
export function typeOwnerSpeech(el,line,voice,{active=()=>true,onDone=null,defer=false,force=false,accessible=true}={}){
 if(!el)return null;
 line=String(line??'');const previous=states.get(el);
 if(!force&&previous?.line===line)return previous;
 cancelOwnerSpeech(el,{reveal:false});
 const d=el.ownerDocument,typed=d.createElement('span'),rest=d.createElement('span');
 typed.className='ownerTyped';rest.className='ownerUntyped';typed.setAttribute('aria-hidden','true');rest.setAttribute('aria-hidden','true');
 rest.style.visibility='hidden';rest.textContent=line;
 const children=[typed,rest];
 if(accessible&&el.getAttribute('aria-hidden')!=='true'){
  const full=d.createElement('span');full.className='ownerSpeechA11y';full.textContent=line;
  full.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none;';
  children.push(full);
 }
 el.replaceChildren(...children);
 const s={el,line,chars:Array.from(line),typed,rest,n:0,last:-2,timer:0,complete:false,started:false,onDone};
 states.set(el,s);
 const current=()=>states.get(el)===s&&!s.complete&&el.isConnected;
 const tick=()=>{
  if(!current()){end(s,false,false);return}
  if(!active()||el.closest?.('[hidden],dialog:not([open])')){end(s,true,false);return}
  if(docHidden()){s.timer=setTimeout(tick,120);return}
  const reduced=reducedMotion();
  s.n=reduced?s.chars.length:Math.min(s.n+1,s.chars.length);
  typed.textContent=s.chars.slice(0,s.n).join('');rest.textContent=s.chars.slice(s.n).join('');
  if(!reduced)s.last=ownerBlip(voice,s.chars[s.n-1],s.n,s.last);
  if(s.n<s.chars.length)s.timer=setTimeout(tick,OWNER_CHAR_MS);else end(s,true,true);
 };
 s.start=()=>{if(s.started||s.complete)return;s.started=true;running.add(s);tick()};
 if(!defer)s.start();
 return s;
}
globalThis.addEventListener?.('pagehide',()=>{for(const state of [...running])cancelOwnerSpeech(state.el,{reveal:true})});
