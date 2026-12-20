export class Sound {
 constructor(){this.music=new Audio();this.music.loop=true;this.surf=new Audio();this.surf.loop=true;this.surf.volume=.36;this.surf.src="assets/audio/title-surf.mp3";this.music.volume=.135;this.musicEnabled=true;this.paused=false;this.effectsEnabled=true;this.ctx=null;this.buffers=new Map();this.track=0;this.outputs=new Set();this.active=new Set();this.musicLevel=1;this.effectsLevel=1;this.testMusic=new Audio();this.stageTracks=new Map()}
 unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();const ready=this.ctx.resume().catch(()=>{});if(this.music.paused)this.syncMusic();if(this.surf.paused)this.syncSurf();return ready}catch{}}
 playTitle(master=false){const track=master?'master-title':'title';if(this.track!==track){this.music.pause();this.music=new Audio();this.track=track;this.music.loop=true;this.music.src=master?'assets/audio/ending-jinju.wav':'assets/audio/title-jinju.mp3';this.music.volume=.32*this.musicLevel;this.music.load()}this.syncMusic();this.syncSurf()}
 playEnding(final=false){this.surf.pause();const track=final?'final-ending':'ending';if(this.track!==track){this.music.pause();this.music=new Audio();this.track=track;this.music.loop=true;this.music.src=final?'assets/audio/final-journey-arc.wav':'assets/audio/ending-jinju.wav';this.music.volume=(final?.48:.24)*this.musicLevel;this.music.load()}this.syncMusic()}
 prepareStage(stage){
  if(stage<0||stage>=5||this.stageTracks.has(stage))return;
  const media=new Audio();
  media.preload='auto';
  media.loop=true;
  media.src='assets/audio/stage-'+(stage+1)+'.mp3';
  this.stageTracks.set(stage,media);
  media.load();
 }
 playMusic(stage){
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
  this.musicLevel=music;this.effectsLevel=effects;
  const base=(this.track==='title'||this.track==='master-title')?.32:this.track==='final-ending'?.48:this.track==='ending'?.24:.135;
  this.music.volume=base*music;this.surf.volume=.36*effects;this.testMusic.volume=.32*music;
  this.syncSurf();
 }
 previewTrack(file){
  this.music.pause();this.surf.pause();
  this.testMusic.src='assets/audio/'+file;this.testMusic.volume=.32*this.musicLevel;
  this.testMusic.play().catch(()=>{});
 }
 stopPreview(){
  this.testMusic.pause();this.testMusic.removeAttribute('src');this.testMusic.load();
  this.syncMusic();this.syncSurf();
 }

 setMusic(on){this.musicEnabled=on;this.syncMusic()}
 setPaused(paused){this.paused=paused;this.syncMusic();this.syncSurf()}
 syncMusic(){if(!document.hidden&&!this.testMusic.hasAttribute("src")&&!this.paused&&this.musicEnabled&&this.music.getAttribute('src'))this.music.play().catch(()=>{});else this.music.pause()}
 setEffects(on){this.effectsEnabled=on;this.syncSurf();if(!on)this.stopVoices()}
 syncSurf(){if(!document.hidden&&!this.testMusic.hasAttribute("src")&&!this.paused&&this.effectsEnabled&&this.effectsLevel>0&&this.track==='title')this.surf.play().catch(()=>{});else this.surf.pause()}
 tone(freq=440,duration=.08,volume=.025){if(!this.effectsEnabled||!this.ctx||this.ctx.state!=='running')return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.72,t+duration);g.gain.setValueAtTime(volume*1.26*this.effectsLevel,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+duration);this.active.add(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect()}}
 loadClip(file){
  if(!this.buffers.has(file)){
   const ctx=this.ctx;
   const pending=fetch('assets/audio/'+file+'.wav').then(r=>{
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
 async clip(file,volume=.6,harmony=false){
  const epoch=this.clipEpoch,requested=performance.now(),voice=file.startsWith('vc_');
  if(document.hidden||!this.effectsEnabled||!this.ctx)return;
  if(this.ctx.state!=='running'){if(!file.startsWith('vc_'))return;try{await this.ctx.resume()}catch{return}if(epoch!==this.clipEpoch||this.ctx.state!=='running')return;}
  const ctx=this.ctx;
  try{
   let buffer=await this.loadClip(file);
   if(!buffer&&file.startsWith('vc_')&&epoch===this.clipEpoch)buffer=await this.loadClip(file);
   if(epoch!==this.clipEpoch||!buffer||!this.effectsEnabled||document.hidden||performance.now()-requested>(voice?1200:450))return;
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
    this.active.add(source);
    source.onended=()=>{
     this.active.delete(source);source.disconnect();
     const release=()=>{gain.disconnect();stereo?.disconnect();for(const node of echoes)node.disconnect();if(--remaining===0){output.disconnect();this.outputs.delete(output)}};
     if(harmony)setTimeout(release,250);else release();
    };
    source.start(now+offset);
   }
  }catch{}
 }
 stopVoices(){for(const node of this.outputs)node.disconnect();this.outputs.clear();this.clipEpoch=(this.clipEpoch||0)+1;for(const s of this.active)try{s.stop()}catch{}this.active.clear()}
 phase(phase,id,golden=false){if(!phase)return;const files={1:'se_freeze_thunder_screen_shake',2:'se_cutin_slam_whoosh',3:'se_fire_ignite',4:'se_fire_shot_launch',5:'se_counter_clash',6:'se_big_explosion',7:'se_knockback_bounce',8:'se_knockdown'};if(files[phase])this.clip(files[phase],phase===6?.55:.45);if(phase===2&&['hamo','ayo','nongae','oso','powerduk','kimsimin'].includes(id))this.clip(id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call',.75,golden)}
 praise(){const epoch=this.clipEpoch;for(const [delay,freq]of [[0,784],[90,988],[190,1319]])setTimeout(()=>{if(epoch===this.clipEpoch)this.tone(freq,.20,.065)},delay)}
 playCue(notes){
  if(!this.effectsEnabled||this.ctx?.state!=='running')return;
  const ctx=this.ctx, start=ctx.currentTime;
  for(const [delay,from,to,duration,volume,type] of notes){
   const t=start+delay,o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume*1.26*this.effectsLevel,t+.006);
   g.gain.exponentialRampToValueAtTime(.001,t+duration);
   o.connect(g);g.connect(ctx.destination);this.active.add(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect()};
   o.start(t);o.stop(t+duration);
  }
 }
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
