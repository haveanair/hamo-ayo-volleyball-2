// Independent preloaded percussion channel. A trusted gesture primes its
// WebAudio context so later story/match transitions need not be a click.
export class MenuPercussion{
 constructor({doc=document,storage=localStorage,makeAudio=()=>new Audio(),now=()=>performance.now(),createContext=()=>new (window.AudioContext||window.webkitAudioContext)(),fetchBytes=url=>fetch(url).then(r=>{if(!r.ok)throw Error('percussion load');return r.arrayBuffer()})}={}){
  this.doc=doc;this.storage=storage;this.now=now;this.createContext=createContext;
  this.last={drum:-Infinity,gong:-Infinity};this.serial={drum:0,gong:0};this.audio={drum:makeAudio(),gong:makeAudio()};this.bytes={};this.buffers={};this.nodes={};this.pending={};
  for(const [kind,file] of [['drum','se_menu_buk.wav'],['gong','se_start_jing.wav?v=18']]){
   const a=this.audio[kind];a.src=new URL('./assets/audio/'+file,import.meta.url).href;a.preload='auto';a.hidden=true;a.loop=false;a.id='menu-percussion-'+kind;doc.body?.append(a);
   this.bytes[kind]=Promise.resolve().then(()=>fetchBytes(a.src)).catch(()=>null);
  }
  const prime=()=>this.unlock();
  for(const event of ['pointerdown','pointerup','keydown'])doc.addEventListener?.(event,prime,{capture:true,passive:true});
  doc.addEventListener?.('visibilitychange',()=>{if(doc.hidden)this.stop()});
 }
 level(){try{const v=JSON.parse(this.storage.getItem('hamo-ayo-web.sound-levels')||'{}');return Number.isFinite(v.effects)?Math.max(0,Math.min(1,v.effects/100)):1}catch{return 1}}
 unlock(){
  if(this.doc.hidden)return;
  try{this.ctx??=this.createContext();if(this.ctx.state!=='running')this.resumePending=this.ctx.resume().catch(()=>{});else this.resumePending=Promise.resolve();for(const kind of ['drum','gong'])this.decode(kind)}catch{}
 }
 decode(kind){
  if(!this.ctx)return Promise.resolve(null);
  if(this.buffers[kind])return Promise.resolve(this.buffers[kind]);
  if(!this.pending[kind])this.pending[kind]=this.bytes[kind].then(bytes=>bytes?this.ctx.decodeAudioData(bytes.slice(0)):null).then(buffer=>{if(buffer)this.buffers[kind]=buffer;return buffer}).catch(()=>null);
  return this.pending[kind];
 }
 cancel(kind){
  this.serial[kind]++;this.audio[kind]?.pause();
  const node=this.nodes[kind];if(node){try{node.stop()}catch{}delete this.nodes[kind]}
 }
 playBuffer(kind,buffer,volume,token){
  if(!buffer||this.doc.hidden||this.serial[kind]!==token||!this.level()||this.ctx?.state!=='running')return false;
  const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=buffer;g.gain.value=volume;s.connect(g);g.connect(this.ctx.destination);this.nodes[kind]=s;
  s.onended=()=>{if(this.nodes[kind]===s)delete this.nodes[kind];s.disconnect();g.disconnect()};s.start();return true;
 }
 play(kind){
  const a=this.audio[kind],now=this.now(),level=this.level();
  if(!a||this.doc.hidden||level===0||now-this.last[kind]<(kind==='gong'?450:80))return false;
  this.last[kind]=now;this.cancel(kind);if(kind==='gong')this.cancel('drum');
  const token=this.serial[kind],volume=level*(kind==='gong'?.96:.44);this.unlock();
  if(this.playBuffer(kind,this.buffers[kind],volume,token))return true;
  // The first direct interaction can still use HTMLAudio before decode.
  // If autoplay rejects it, retry once through the already primed context,
  // and never play a stale tap after the event it belongs to.
  const fallback=()=>{void Promise.all([this.decode(kind),this.resumePending]).then(([b])=>{if(this.now()-now<700)this.playBuffer(kind,b,volume,token)})};
  try{a.volume=volume;a.currentTime=0;void a.play().catch(fallback);return true}catch{fallback();return false}
 }
 stop(){for(const kind of Object.keys(this.audio))this.cancel(kind)}
}
