// One persistent media element, owned by the academy document, never by a lesson.
export const ACADEMY_THEME='academy-first-serve-loop.ogg';
const VOLUME_KEY='hamo-ayo-web.sound-levels';
export class AcademyMusic {
 constructor({audio=new Audio(),storage=localStorage,doc=document}={}){
  this.audio=audio;this.storage=storage;this.doc=doc;this.wantsMusic=false;
  audio.src=new URL('./assets/audio/'+ACADEMY_THEME,import.meta.url).href;audio.preload='auto';audio.loop=true;
  this.updateVolume();
 }
 updateVolume(){let level=1;try{const v=JSON.parse(this.storage.getItem(VOLUME_KEY)||'{}');if(Number.isFinite(v.music))level=Math.min(1,Math.max(0,v.music/100))}catch{}this.audio.volume=.22*level;this.sync()}
 start(){this.wantsMusic=true;this.sync()}
 sync(){if(!this.wantsMusic||this.doc.hidden||this.audio.volume===0){if(!this.audio.paused)this.audio.pause();return}if(this.audio.paused)this.audio.play().catch(()=>{})}
 stop(){this.wantsMusic=false;this.sync()}
}
export function academyHost(){try{return window.parent!==window&&window.parent.location.origin===location.origin?window.parent.__academyHost||null:null}catch{return null}}
export function returnToAcademy(fallback){const host=academyHost();if(host)host.returnToLobby();else location.assign(fallback)}

// Follow only the same-origin Academy lesson and its optional fullscreen title
// wrapper, not unrelated frames. The top owner remains stable across lessons.
export function academyEntryHost(){try{return window.parent!==window&&window.parent.location.origin===location.origin&&window.parent.__academyEntryHost?.owns(window)?window.parent.__academyEntryHost:null}catch{return null}}
export function academyFullscreenDocument(){
 try{const host=academyHost();if(host?.fullscreenDocument)return host.fullscreenDocument();const entry=academyEntryHost();if(entry?.fullscreenDocument)return entry.fullscreenDocument()}catch{}
 return document;
}
