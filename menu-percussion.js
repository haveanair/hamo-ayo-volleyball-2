// Distinct menu and match-start cues. The preloaded short one-shots are
// independent from music/voice cancellation and honor saved effects volume.
export class MenuPercussion{
 constructor({doc=document,storage=localStorage,makeAudio=()=>new Audio(),now=()=>performance.now()}={}){
  this.doc=doc;this.storage=storage;this.now=now;this.last={drum:-Infinity,gong:-Infinity};
  this.audio={drum:makeAudio(),gong:makeAudio()};
  for(const [kind,file] of [['drum','se_menu_buk.wav'],['gong','se_start_jing.wav']]){
   const a=this.audio[kind];a.src=new URL('./assets/audio/'+file,import.meta.url).href;a.preload='auto';a.hidden=true;a.loop=false;a.id='menu-percussion-'+kind;doc.body?.append(a)
  }
  doc.addEventListener?.('visibilitychange',()=>{if(doc.hidden)this.stop()});
 }
 level(){try{const v=JSON.parse(this.storage.getItem('hamo-ayo-web.sound-levels')||'{}');return Number.isFinite(v.effects)?Math.max(0,Math.min(1,v.effects/100)):1}catch{return 1}}
 play(kind){
  const a=this.audio[kind],now=this.now(),volume=this.level();if(!a||this.doc.hidden||volume===0||now-this.last[kind]<(kind==='gong'?450:80))return false;
  this.last[kind]=now;
  // A new decisive start clears the previous tiny menu tap; repeated cursor
  // movements never truncate the ringing tail of a separate start event.
  if(kind==='gong')this.audio.drum.pause();
  a.volume=volume*(kind==='gong'?.65:.44);
  try{a.currentTime=0;void a.play().catch(()=>{});return true}catch{return false}
 }
 stop(){for(const a of Object.values(this.audio))a.pause()}
}
