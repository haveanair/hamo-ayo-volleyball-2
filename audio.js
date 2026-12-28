export const SHOP_BGM_FILE='shop-arcade-synth.mp3?v=20261223-r29';
export const CARD_BOOK_BGM_FILE='cards/moon.wav';
export const JOKBO_BGM_FILE='jokbo-manuscript-theme.mp3';
export const WEATHER_AUDIO_FILES=['title-surf.mp3','title-rain.mp3','title-birds.mp3'];
export class Sound {
 constructor(){this.music=new Audio();this.music.loop=true;this.surf=new Audio();this.surf.loop=true;this.surf.volume=.36;this.surf.src=new URL("./assets/audio/title-surf.mp3",import.meta.url).href;this.titleWeather=0;this.music.volume=.135;this.musicEnabled=true;this.paused=false;this.effectsEnabled=true;this.ctx=null;this.buffers=new Map();this.track=0;this.outputs=new Set();this.active=new Set();this.musicLevel=1;this.effectsLevel=1;this.testMusic=new Audio();this.testEffect=new Audio();this.stageTracks=new Map()}
 unlock(){try{const first=!this.ctx;this.ctx??=new (window.AudioContext||window.webkitAudioContext)();const ready=this.ctx.resume().catch(()=>{});if(first){this.loadClip('se_ur_reveal_sparkle');this.loadClip('se_ur_acquire_sparkle');this.loadClip('reward-reveal');this.loadClip('vc_hamo_super_call')}if(this.music.paused)this.syncMusic();if(this.surf.paused)this.syncSurf();return ready}catch{}}
 playTitle(master=false){if(this.academyMusicExternal)return;const track=master?'master-title':'title';if(this.track!==track){this.music.pause();this.music=new Audio();this.track=track;this.music.loop=true;this.music.src=master?'assets/audio/ending-jinju.wav':'assets/audio/title-jinju.mp3';this.music.volume=.32*this.musicLevel;this.music.load()}this.syncMusic();this.syncSurf()}
 setTitleWeather(weather){
  const index=((weather%3)+3)%3;if(index===this.titleWeather)return;
  this.titleWeather=index;this.surf.pause();this.surf.src='assets/audio/'+WEATHER_AUDIO_FILES[index];this.surf.load();this.setLevels(this.musicLevel,this.effectsLevel);
 }
 playShop(){
  if(this.academyMusicExternal)return;
  this.surf.pause();if(this.track!=='shop'){this.clearShopDuck();this.music.pause();this.music=new Audio();this.track='shop';this.music.loop=true;this.music.src='assets/audio/'+SHOP_BGM_FILE;this.music.load()}
  this.music.volume=(this.shopDuckActive?.115:.20)*this.musicLevel;this.syncMusic();
 }
 // Ticks follow the actual displayed scoring animation, not a timer detached
 // from game state. Mute/pause/backgrounding cancels progression sound.
 scoreTallyTick(a,f,preview=false){
  if(document.hidden||(!preview&&this.paused)||!this.effectsEnabled||!this.effectsLevel||this.ctx?.state!=='running'||a.to<=a.from||f<=0)return;
  const beat=Math.max(0,a.idx),step=Math.min(1,a.t/(a.duration*.58));
  if(a.tallyBeat!==beat){a.tallyBeat=beat;a.tallyNext=0}
  if(step>=1||a.t<a.tallyNext)return;
  const drive=Math.min(1,(beat+step)/Math.max(2,a.beats.length)),interval=.115-.076*step;
  a.tallyNext=a.t+interval;
  const pitch=420+drive*490+step*260+Math.log10(1+Math.max(0,a.from+(a.to-a.from)*f))*56;
  this.playCue([[0,pitch,pitch*1.10,.045,.057,'triangle'],[0,pitch*2,pitch*1.87,.026,.015,'square']]);
 }
 // Result-screen count: a short, accelerating arcade arpeggio, not a
 // single quiet sine beep. Cues span the 235ms visual score count.
 beginSettlementMix(){
  if(this.settlementMix||!Number.isInteger(this.track)||this.track<1||this.track>5)return;
  this.settlementMix=this.music;this.music.volume=.075*this.musicLevel;
 }
 endSettlementMix(){
  if(this.settlementMix){this.settlementMix.volume=.135*this.musicLevel;this.settlementMix=null}
  for(const source of this.settlementNotes||[])try{source.stop()}catch{}
  this.settlementNotes=[];
 }
 settlementScoreCue(score,index=1,preview=false){
  if(document.hidden||(!preview&&this.paused)||!this.effectsEnabled||!this.effectsLevel||this.ctx?.state!=='running')return;
  if(!preview)this.beginSettlementMix();
  const positive=score>0,notes=[];
  if(positive){
   const root=620+Math.min(9,Math.max(0,index-1))*65+Math.min(150,Math.log10(1+score)*27);
   [0,.056,.106,.151,.190].forEach((at,i)=>{
    const pitch=root*Math.pow(2,i*2/12),last=i===4;
    notes.push([at,pitch,pitch*1.035,last?.068:.045,last?.145:.125,'triangle']);
    notes.push([at+.004,pitch*2,pitch*2.015,last?.049:.027,.032,'sine']);
   });
  }else notes.push([0,280,190,.09,.075,'triangle'],[.012,420,250,.065,.022,'sine']);
  const nodes=this.playCue(notes)||[];
  if(!preview)this.settlementNotes=nodes;
 }
 scoreChainHit(beat,strength,land=false,preview=false){
  if(document.hidden||(!preview&&this.paused))return;
  const pitch=[392,494,587,698,831,988,1175,1397][Math.min(7,Math.max(0,beat))];
  if(!land){this.playCue([[0,pitch*.82,pitch,.085,.042,'triangle'],[0,170,95,.085,.045,'sine']]);return}
  this.playCue([[0,190+strength*55,72,.13,.055+strength*.065,'sine'],[0,pitch,pitch*1.12,.115,.075+strength*.035,'triangle'],[.035,pitch*1.5,pitch*1.5,.13,.027+strength*.025,'square']])
 }
 scoreChainFinal(score,won=false,preview=false){
  if(document.hidden||(!preview&&this.paused))return;
  const root=score>=100000?659:score>=10000?587:523,weight=won?1:.82;
  this.playCue([[0,145,53,.27,.14*weight,'sine'],[0,root,root,.19,.10*weight,'triangle'],[.07,root*1.5,root*1.5,.22,.095*weight,'triangle'],[.14,root*2,root*2,.30,.08*weight,'triangle'],[.18,root*3,root*3,.24,.034*weight,'sine']])
 }
 playEnding(final=false){if(this.academyMusicExternal)return;this.surf.pause();const track=final?'final-ending':'ending';if(this.track!==track){this.music.pause();this.music=new Audio();this.track=track;this.music.loop=true;this.music.src=final?'assets/audio/final-journey-arc.wav':'assets/audio/ending-jinju.wav';this.music.volume=(final?.48:.24)*this.musicLevel;this.music.load()}this.syncMusic()}
 prepareStage(stage){
  if(this.academyMusicExternal)return;
  if(stage<0||stage>=5||this.stageTracks.has(stage))return;
  const media=new Audio();
  media.preload='auto';
  media.loop=true;
  media.src='assets/audio/stage-'+(stage+1)+'.mp3';
  this.stageTracks.set(stage,media);
  media.load();
 }
 playMusic(stage){
  if(this.academyMusicExternal)return;
  this.surf.pause();
  const n=stage+1;
  if(n!==this.track){
   this.music.pause();
   this.prepareStage(stage);
   this.music=this.stageTracks.get(stage);
   this.music.currentTime=0;
   this.track=n;
  }
  this.music.volume=.135*this.musicLevel;
  this.syncMusic();
  this.prepareStage(stage+1);
 }
 setLevels(music,effects){
  this.musicLevel=music;this.effectsLevel=effects;if(!effects)this.stopLogoVoice();
  const base=(this.track==='title'||this.track==='master-title')?.32:this.track==='final-ending'?.48:this.track==='ending'?.24:this.track==='shop'?(this.shopDuckActive?.115:.20):.135;
  if(!effects)this.endSettlementMix();this.music.volume=(this.settlementMix===this.music ? .075 : base)*music;this.surf.volume=[.36,.22,.25][this.titleWeather]*effects;this.testMusic.volume=.32*music;this.testEffect.volume=(this.testEffectBase??.36)*effects;
  this.syncSurf();
 }
 previewTrack(file){
  if(this.academyMusicExternal)return;
  this.music.pause();this.surf.pause();
  this.stopEffectPreview();this.testMusic.src=file.startsWith('cards/')?file:'assets/audio/'+file;this.testMusic.volume=.32*this.musicLevel;
  this.testMusic.play().catch(()=>{});
 }
 previewEffectFile(file,base=.36){
  this.stopEffectPreview();if(!this.effectsEnabled||!this.effectsLevel||document.hidden)return;
  this.testEffectBase=base;this.testEffect.src='assets/audio/'+file;this.testEffect.volume=base*this.effectsLevel;this.testEffect.play().catch(()=>{});
 }
 stopEffectPreview(){this.testEffect.pause();this.testEffect.removeAttribute('src');this.testEffect.load()}
 stopPreview(){
  this.stopEffectPreview();this.testMusic.pause();this.testMusic.removeAttribute('src');this.testMusic.load();
  this.syncMusic();this.syncSurf();
 }

 setMusic(on){this.musicEnabled=on;this.syncMusic()}
 setPaused(paused){this.paused=paused;this.syncMusic();this.syncSurf()}
 syncMusic(){if(this.academyMusicExternal){this.music.pause();return}if(!document.hidden&&!this.testMusic.hasAttribute("src")&&!this.paused&&this.musicEnabled&&this.music.getAttribute('src'))this.music.play().catch(()=>{});else this.music.pause()}
 setEffects(on){this.effectsEnabled=on;this.syncSurf();if(!on)this.stopVoices()}
 syncSurf(){if(this.academyMusicExternal){this.surf.pause();return}if(!document.hidden&&!this.testMusic.hasAttribute("src")&&!this.paused&&this.effectsEnabled&&this.effectsLevel>0&&this.track==='title')this.surf.play().catch(()=>{});else this.surf.pause()}
 tone(freq=440,duration=.08,volume=.025){if(!this.effectsEnabled||!this.ctx||this.ctx.state!=='running')return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.72,t+duration);g.gain.setValueAtTime(volume*1.26*this.effectsLevel,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+duration);this.active.add(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect()}}
 loadClip(file){
  if(!this.buffers.has(file)){
   const ctx=this.ctx;
   const pending=fetch(new URL('./assets/audio/'+file+'.wav',import.meta.url)).then(r=>{
    if(!r.ok)throw Error(file);return r.arrayBuffer()
   }).then(b=>ctx.decodeAudioData(b)).catch(()=>{
    this.buffers.delete(file);return null
   });
   this.buffers.set(file,pending);
  }
  return this.buffers.get(file)
 }
 warmCalls(ids){
  if(!this.ctx||!this.effectsEnabled)return;
  for(const id of ids)this.loadClip(id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call');
 }
 primeStrike(){
  if(!this.ctx||!this.effectsEnabled)return;
  for(const file of ['se_glass_shatter_heavy','se_glass_shatter','sonic-0','sonic-1','sonic-2']){
   this.loadClip(file);
  }
 }
 stopLogoVoice(){
  this.logoVoiceSerial=(this.logoVoiceSerial||0)+1;
  for(const source of this.logoVoiceSources||[])try{source.stop()}catch{}
  this.logoVoiceSources?.clear();
  return this.logoVoiceSerial
 }
 async playLogoVoice(){
  const serial=this.stopLogoVoice();
  if(document.hidden||!this.effectsEnabled||!this.effectsLevel)return;
  await this.unlock();
  if(serial!==this.logoVoiceSerial||document.hidden||!this.effectsEnabled||!this.effectsLevel)return;
  return this.clip('vc_hamo_super_call',.75,false,serial)
 }
 async clip(file,volume=.6,harmony=false,logoSerial=null){

  const epoch=this.clipEpoch,requested=performance.now(),voice=file.startsWith('vc_');
  if(document.hidden||!this.effectsEnabled||!this.ctx)return;
  if(this.ctx.state!=='running'){if(!file.startsWith('vc_'))return;try{await this.ctx.resume()}catch{return}if(epoch!==this.clipEpoch||this.ctx.state!=='running')return;}
  const ctx=this.ctx;
  try{
   let buffer=await this.loadClip(file);
   if(!buffer&&file.startsWith('vc_')&&epoch===this.clipEpoch)buffer=await this.loadClip(file);
   if(epoch!==this.clipEpoch||logoSerial!==null&&logoSerial!==this.logoVoiceSerial||!buffer||!this.effectsEnabled||document.hidden||performance.now()-requested>(voice?1200:450))return;
   const output=ctx.createGain();
   output.gain.value=volume*1.26*this.effectsLevel;
   output.connect(ctx.destination);this.outputs.add(output);
   let remaining=harmony?2:1;
   const voices=harmony?[[0,-14,-.24,.79],[.026,-315,.28,.54]]:[[0,0,0,1]];
   const now=ctx.currentTime;
   for(const [offset,cents,pan,level] of voices){
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    const stereo=harmony?ctx.createStereoPanner():null;
    source.buffer=buffer;source.detune.value=cents;gain.gain.value=level;
    source.connect(gain);
    if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(output)}else gain.connect(output);
    const echoes=[];
    if(harmony)for(const [time,volume,side] of [[.077,.24,-.6],[.139,.14,.6],[.235,.07,-.35]]){
     const delay=ctx.createDelay(.3),wet=ctx.createGain(),space=ctx.createStereoPanner();
     delay.delayTime.value=time;wet.gain.value=volume;space.pan.value=side;
     gain.connect(delay);delay.connect(wet);wet.connect(space);space.connect(output);
     echoes.push(delay,wet,space);
    }
    this.active.add(source);if(logoSerial!==null)(this.logoVoiceSources??=new Set()).add(source);
    source.onended=()=>{
     this.logoVoiceSources?.delete(source);this.active.delete(source);source.disconnect();
     const release=()=>{gain.disconnect();stereo?.disconnect();for(const node of echoes)node.disconnect();if(--remaining===0){output.disconnect();this.outputs.delete(output)}};
     if(harmony)setTimeout(release,250);else release();
    };
    source.start(now+offset);
   }
  }catch{}
 }
 stopCardPaper(){
  const p=this.cardPaperSource;this.cardPaperSource=null;if(p)try{p.stop()}catch{}
 }
 cardPaper(kind,after){
  this.stopCardPaper();
  const ctx=this.ctx;if(document.hidden||!ctx||!this.effectsEnabled||!this.effectsLevel)return;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const spec={page:[.49,2850,680,.21],flip:[.115,3800,470,.27],out:[.31,810,4200,.20],insert:[.39,3550,640,.21]}[kind];
  if(!spec)return;
  const [len,lo,hi,vol]=spec,buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),a=buf.getChannelData(0);
  for(let i=0;i<a.length;i++){
   const u=i/a.length,env=Math.sin(Math.PI*u)**.74,tap=kind==='insert'?Math.exp(-((u-.93)**2)/.0005):0;
   a[i]=(Math.random()*2-1)*(env*(.86+.14*Math.sin(u*48))+tap*.65)
  }
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),at=ctx.currentTime;
  src.buffer=buf;filter.type='bandpass';filter.Q.value=.84;filter.frequency.setValueAtTime(lo,at);filter.frequency.exponentialRampToValueAtTime(hi,at+len);
  gain.gain.value=vol*this.effectsLevel;src.connect(filter).connect(gain).connect(ctx.destination);
  this.cardPaperSource=src;this.active.add(src);
  src.onended=()=>{const current=this.cardPaperSource===src;if(current)this.cardPaperSource=null;this.active.delete(src);src.disconnect();filter.disconnect();gain.disconnect();if(current&&!document.hidden&&this.effectsEnabled&&this.effectsLevel)after?.()};
  src.start()
 }
 cardDraw(grade,kind='acquire'){
  this.stopCardAcquire();
  this.cardPaper('out',()=>this.cardAcquire(grade,kind))
 }
 stopCardAcquire(){
  this.stopCardPaper();this.urSerial=(this.urSerial||0)+1;try{this.urSource?.stop()}catch{}
  this.urSource=null;for(const n of this.cardNotes||[])try{n.stop()}catch{}this.cardNotes=[]
 }
 cardAcquire(grade,kind='acquire'){
  if(document.hidden||!this.effectsEnabled||!this.effectsLevel||this.ctx?.state!=='running')return;
  const tier=typeof grade==='string'?['N','R','SR','UR'].indexOf(grade):grade;
  if(!Number.isInteger(tier)||tier<0||tier>5)return;
  this.stopCardAcquire();
  if(tier===3)return this.urSparkle(kind);
  if(tier>=4)return this.cardRewardClip('reward-reveal');
  if(kind==='reveal'){this.cardNotes=this.playCue([[0,[520,650,810][tier],[565,710,900][tier],.12,.056,'triangle']])||[];return}
  // A musical rarity ladder: single warm pickup, rising major triad, then
  // crystalline arpeggio/chord; UR keeps its dedicated stereo sparkle asset.
  const tunes=[
   [[0,659,739,.12,.092,'triangle'],[.075,880,880,.13,.047,'sine']],
   [[0,523,523,.13,.081,'triangle'],[.083,659,659,.14,.08,'triangle'],[.166,784,784,.24,.095,'sine'],[.166,1047,1047,.15,.037,'triangle']],
   [[0,659,659,.14,.07,'triangle'],[.075,880,880,.17,.078,'sine'],[.15,1047,1047,.20,.075,'triangle'],[.225,1319,1319,.28,.085,'sine'],[.225,1760,1760,.35,.047,'sine'],[.31,2093,2093,.28,.034,'triangle']]
  ];
  this.cardNotes=this.playCue(tunes[tier])||[];
 }
 urSparkle(kind='reveal'){return this.cardRewardClip(kind==='acquire'?'se_ur_acquire_sparkle':'se_ur_reveal_sparkle')}
 async cardRewardClip(file){
  if(document.hidden||!this.effectsEnabled||!this.ctx||this.ctx.state!=='running'||!this.effectsLevel)return;
  const serial=this.urSerial=(this.urSerial||0)+1,epoch=this.clipEpoch,ctx=this.ctx;
  try{const buffer=await this.loadClip(file);if(!buffer||serial!==this.urSerial||epoch!==this.clipEpoch||document.hidden||!this.effectsEnabled||!this.effectsLevel)return;
   try{this.urSource?.stop()}catch{}const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=.78*this.effectsLevel;source.connect(gain);gain.connect(ctx.destination);this.urSource=source;this.active.add(source);
   source.onended=()=>{this.active.delete(source);source.disconnect();gain.disconnect();if(this.urSource===source)this.urSource=null};source.start()
  }catch{}
 }
 stopVoices(){this.endSettlementMix();this.stopLogoVoice();if(this.testEffect?.hasAttribute?.('src'))this.stopEffectPreview();this.stopCardAcquire();this.clearShopDuck();for(const node of this.outputs)node.disconnect();this.outputs.clear();this.clipEpoch=(this.clipEpoch||0)+1;for(const s of this.active)try{s.stop()}catch{}this.active.clear()}
 phase(phase,id,golden=false){if(!phase)return;const files={1:'se_freeze_thunder_screen_shake',2:'se_cutin_slam_whoosh',3:'se_fire_ignite',4:'se_fire_shot_launch',5:'se_counter_clash',6:'se_big_explosion',7:'se_knockback_bounce',8:'se_knockdown'};if(files[phase])this.clip(files[phase],phase===6?.55:.45);if(phase===2&&['hamo','ayo','nongae','oso','powerduk','kimsimin'].includes(id))this.clip(id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call',.75,golden)}
 praise(){const epoch=this.clipEpoch;for(const [delay,freq]of [[0,784],[90,988],[190,1319]])setTimeout(()=>{if(epoch===this.clipEpoch)this.tone(freq,.20,.065)},delay)}
 playCue(notes){
  if(!this.effectsEnabled||this.ctx?.state!=='running')return;
  const ctx=this.ctx, start=ctx.currentTime,nodes=[];
  for(const [delay,from,to,duration,volume,type] of notes){
   const t=start+delay,o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume*1.26*this.effectsLevel,t+.006);
   g.gain.exponentialRampToValueAtTime(.001,t+duration);
   o.connect(g);g.connect(ctx.destination);this.active.add(o);nodes.push(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect()};
   o.start(t);o.stop(t+duration);
  }
  return nodes
 }
 jokboLearn(grand=false){const notes=[[0,173,73,.22,.09,'triangle'],[.10,392,392,.23,.09,'triangle'],[.20,440,440,.22,.075,'triangle'],[.30,523,523,.26,.075,'sine'],[.48,659,659,.42,.062,'triangle']];if(grand)notes.push([.62,784,784,.45,.065,'triangle'],[.72,1047,1047,.56,.045,'sine'],[.62,196,196,.38,.055,'sine']);this.playCue(notes)}
 pickup(stage){
  const cues=[
   [[0,780,430,.09,.13,'triangle'],[.035,1040,730,.08,.055,'sine']],
   [[0,1047,990,.075,.11,'sine'],[.055,1397,1330,.13,.10,'triangle']],
   [[0,330,500,.055,.16,'triangle'],[.046,660,880,.11,.11,'triangle']],
   [[0,988,988,.078,.17,'square'],[.072,1568,1568,.14,.14,'square']],
   [[0,1319,1319,.07,.11,'sine'],[.05,1760,1760,.085,.10,'sine'],[.10,2349,2190,.17,.075,'triangle']]
  ];
  this.playCue(cues[stage]);
 }
 // Short voiced, original electronic babble for the shopkeeper.
 clearShopDuck(){
  clearTimeout(this.shopDuckTimer);this.shopDuckActive=false;
  if(this.track==='shop')this.music.volume=.20*this.musicLevel
 }
 duckShopVoice(){
  if(this.track!=='shop')return;
  clearTimeout(this.shopDuckTimer);this.shopDuckActive=true;this.music.volume=.115*this.musicLevel;
  let step=0;
  const release=()=>{
   if(this.track!=='shop'){this.shopDuckActive=false;return}
   step++;this.music.volume=(.115+(.20-.115)*step/5)*this.musicLevel;
   if(step<5)this.shopDuckTimer=setTimeout(release,28);else this.shopDuckActive=false
  };
  this.shopDuckTimer=setTimeout(release,180)
 }
 shopVoice(character,index=0,preview=false){
  if(document.hidden||(!preview&&this.paused)||!this.effectsEnabled||!this.effectsLevel||this.ctx?.state!=='running'||!character||!/[\p{L}\p{N}]/u.test(character))return;
  const code=character.codePointAt(0),syllable=code>=0xac00&&code<=0xd7a3?(code-0xac00):code;
  const vowel=Math.floor(syllable/28)%21,pitch=395+((syllable*17+index*11)%9)*22;
  const formant=[1.8,2.6,2,2.8,1.7,2.4,1.9,2.5,1.6,2,2.7,2.3,1.75,1.5,1.8,2.5,2.2,1.6,1.45,2.15,2.85][vowel];
  if(!preview)this.duckShopVoice();this.playCue([[0,pitch,pitch*.88,.054,.115,'triangle'],[.003,pitch*formant,pitch*formant*.92,.043,.045,'sine'],[.001,pitch*3.01,pitch*2.82,.03,.018,'square']])
 }
 // Character-specific sacrifice sounds, separate from the glass impact.
 upgradeCue(phase,level=1){
  if(document.hidden||!this.effectsEnabled||!this.effectsLevel||this.ctx?.state!=='running')return;
  const f=392*Math.pow(2,Math.min(level-1,8)/12);
  if(phase==='charge')this.playCue([[0,f,f*1.55,.14,.075,'triangle'],[.08,f*1.6,f*2,.18,.035,'sine']]);
  else this.playCue([[0,f*2,f*2,.11,.095,'triangle'],[.07,f*2.52,f*2.52,.15,.085,'triangle'],[.14,f*3,f*3,.24,.09,'sine'],[.18,f*4,f*4,.27,.04,'triangle']])
 }
 sacrificeCue(kind,phase){
  if(document.hidden||!this.effectsLevel||!this.effectsEnabled||this.ctx?.state!=='running')return;
  if(kind==='absorb'){
   const cues={start:[[0,324,540,.17,.08,'square'],[.07,648,972,.12,.04,'triangle']],flow:Array.from({length:10},(_,i)=>[i*.062,350+i*92,510+i*113,.075,.05,i%3?'triangle':'square']),finish:[[0,784,784,.16,.09,'triangle'],[.07,1047,1047,.21,.085,'sine'],[.14,1568,1568,.28,.06,'triangle']]};this.playCue(cues[phase]||[]);return
  }
  if(kind==='life'){
   const cues={start:[[0,392,392,.35,.07,'sine'],[.12,523,523,.36,.05,'triangle']],flow:[[0,523,523,.36,.06,'sine'],[.15,659,659,.37,.065,'sine'],[.31,784,784,.4,.06,'triangle'],[.48,1047,1047,.4,.05,'sine']],finish:[[0,130,70,.105,.11,'sine'],[.17,140,68,.12,.105,'sine'],[.04,523,523,.48,.07,'sine'],[.17,659,659,.43,.055,'triangle'],[.28,1047,1047,.45,.06,'sine']]};this.playCue(cues[phase]||[]);return
  }
  const cues={base:[[0,440,630,.12,.09,'sine'],[.10,587,784,.22,.07,'triangle']],mult:[[0,784,980,.13,.08,'square'],[.08,1175,1397,.16,.08,'triangle'],[.17,1568,1760,.18,.06,'sine']],chance:[[0,659,659,.09,.1,'triangle'],[.1,880,880,.12,.09,'triangle'],[.2,1047,1047,.2,.09,'triangle']],seal:[[0,196,196,.27,.1,'triangle'],[.04,392,392,.3,.08,'triangle'],[.11,587,587,.34,.07,'sine'],[.24,784,784,.33,.07,'triangle']]};
  if(kind==='coin')this.coinTally(4);else this.playCue(cues[kind]||[])
 }
 coinTally(amount=1){
  const notes=[];for(let i=0;i<Math.min(9,Math.max(1,amount));i++){const f=930*Math.pow(2,i/9);notes.push([i*.052,f,f*1.08,.09,.07,'triangle'],[i*.052+.008,f*2.02,f*2.02,.055,.026,'sine'])}this.playCue(notes)
 }
 rouletteTick(){
  this.playCue([[0,960,640,.030,.07,'triangle']]);
 }
 rouletteConfirm(){
  this.playCue([[0,659,659,.09,.12,'triangle'],[.07,880,880,.11,.13,'triangle'],[.15,1175,1175,.21,.15,'triangle']]);
 }
 jump(preview=false){this.playCue([[0,240,540,.13,preview?.34:.11,'triangle']])}
 action(dive,preview=false){this.playCue([[0,dive?305:1060,dive?125:230,.13,preview?.32:.09,'triangle']])}
 // A short pressure transient followed by the resonant shell of the ball.
 ballImpact(kind){
  const ctx=this.ctx;
  if(!this.effectsEnabled||ctx?.state!=='running')return;
  const voices={
   receive:[172,.067,.13,.55],
   power:[145,.084,.19,.72],
   floor:[91,.097,.23,.27]
  };
  this.impactBuffers??=new Map();
  if(!this.impactBuffers.has(kind)){
   const [pitch,duration,volume,attack]=voices[kind],rate=ctx.sampleRate;
   const buffer=ctx.createBuffer(1,Math.ceil(duration*rate),rate),samples=buffer.getChannelData(0);
   let noise=0,previousNoise=0;
   for(let i=0;i<samples.length;i++){
    const t=i/rate;
    noise=.52*noise+.48*(Math.random()*2-1);
    const snap=(noise-.52*previousNoise)*attack*Math.exp(-t*150);
    previousNoise=noise;
    const phase=2*Math.PI*pitch*t;
    const body=(Math.sin(phase)+.47*Math.sin(phase*1.63)+.19*Math.sin(phase*2.82))*Math.exp(-t*58);
    samples[i]=Math.min(1,t/.0011)*(body*volume+snap)*1.26;
   }
   this.impactBuffers.set(kind,buffer);
  }
  const source=ctx.createBufferSource();
  source.buffer=this.impactBuffers.get(kind);const gain=ctx.createGain();gain.gain.value=this.effectsLevel;source.connect(gain);gain.connect(ctx.destination);this.active.add(source);
  source.onended=()=>{this.active.delete(source);source.disconnect();gain.disconnect()};
  source.start();
 }
 receive(power){this.ballImpact(power?'power':'receive')}
 speech(id){
  const pitch={hamo:660,ayo:820,nongae:560,oso:485,powerduk:930,kimsimin:375}[id]||620;
  this.playCue([[0,pitch,pitch*.86,.051,.065,id==='powerduk'?'square':'triangle']]);
 }
 hit(events){if(events&16)this.ballImpact('floor')}
}

export function miniTone(audio,hz,effectsLevel){
 if(!audio||!effectsLevel)return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.07*effectsLevel,t);
 v.gain.exponentialRampToValueAtTime(.001,t+.11);
 o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.11);
}
export function miniRaceImpact(audio,effectsLevel){
 if(!audio||!effectsLevel)return;
  const t=audio.currentTime,body=audio.createOscillator(),bass=audio.createGain();
  body.type='triangle';body.frequency.setValueAtTime(175,t);body.frequency.exponentialRampToValueAtTime(48,t+.15);
  bass.gain.setValueAtTime(.32*effectsLevel,t);bass.gain.exponentialRampToValueAtTime(.001,t+.19);
  body.connect(bass);bass.connect(audio.destination);body.start(t);body.stop(t+.2);
  const buffer=audio.createBuffer(1,Math.round(audio.sampleRate*.12),audio.sampleRate),samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.exp(-i/(samples.length*.18));
  const crack=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  crack.buffer=buffer;filter.type='highpass';filter.frequency.value=700;gain.gain.value=.26*effectsLevel;
  crack.connect(filter);filter.connect(gain);gain.connect(audio.destination);crack.start(t);
}
