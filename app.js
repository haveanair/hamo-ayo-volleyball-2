import {rewardChime} from './reward-sound.js';
import {albumTab,readBook,reward,announce,resetBook} from './album-ui.js?v=reward173';
let releaseBook=null;
function stopBookAudio(){art.stopPaper?.();releaseBook?.();releaseBook=null}
async function cardLoad(ids){
 art.paper=kind=>{
 if(screen!=="cardbook"&&!document.querySelector("dialog.card-popup.view[open]"))return;
 const ctx=sound.ctx;if(!ctx||!sound.effectsEnabled||!sound.effectsLevel||art.replaying)return;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 art.stopPaper?.();
 const [len,lo,hi,vol]={
  page:[.49,2850,680,.21],flip:[.115,3800,470,.27],
  out:[.31,810,4200,.20],insert:[.39,3550,640,.21]
 }[kind];
 const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),a=buf.getChannelData(0);
 for(let i=0;i<a.length;i++){
  const u=i/a.length,env=Math.sin(Math.PI*u)**.74;
  const tap=kind==='insert'?Math.exp(-((u-.93)**2)/.0005):0;
  a[i]=(Math.random()*2-1)*(env*(.86+.14*Math.sin(u*48))+tap*.65)
 }
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),at=ctx.currentTime;
 src.buffer=buf;filter.type='bandpass';filter.Q.value=.84;filter.frequency.setValueAtTime(lo,at);filter.frequency.exponentialRampToValueAtTime(hi,at+len);
 gain.gain.value=vol*sound.effectsLevel;src.connect(filter).connect(gain).connect(ctx.destination);
 const stop=()=>{gain.disconnect();src.stop()};
 art.stopPaper=stop;src.onended=()=>{if(art.stopPaper===stop)art.stopPaper=null;src.disconnect();filter.disconnect();gain.disconnect()};src.start()
 };
 await Promise.all([...Array.from({length:5},(_,i)=>{const key='cards/court-'+(i+1)+'.webp';return [key,key+'?v=147']}),...ids.map(n=>[n<72?'sample-'+n:'ur-'+n,'cards/'+n+(n<24?'.png?v=147':'.webp?v=147')]),['assets/brand/card-logo.png','assets/brand/card-logo.png']].map(async ([key,url])=>{if(art.images.has(key))return;let im=new Image;im.src=url;await im.decode();art.images.set(key,im)}))
}
async function openCards(demo=false){
 if(screen!=='title')return;show('cardbook');
 const d=document.createElement('dialog');d.className='card-popup collection';document.body.append(d);const close=document.createElement('button');close.textContent='타이틀로';close.onclick=()=>d.close();d.id='card-library';const full=$('fullscreen').cloneNode(true);full.id='book-full';full.onclick=fullscreen;const sync=()=>{full.title=document.fullscreenElement?'전체 화면 종료':'전체 화면';full.setAttribute('aria-label',full.title);full.querySelector('path').setAttribute('d',document.fullscreenElement?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5')};sync();document.addEventListener('fullscreenchange',sync);d.append(close,full,' 카드북을 열고 있어요…');d.showModal()
 sound.stopVoices();sound.setPaused(true);
 let bg;releaseBook=()=>{bg?.();bg=null};
 if(sound.musicEnabled){
 const ctx=sound.ctx;
 (async()=>{
 if(!ctx)throw Error('audio');
 await ctx.resume();
 const buffer=await (sound.albumLoop??=fetch('cards/moon.wav').then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)));
 if(!d.open||!releaseBook)return;
 const gain=ctx.createGain();gain.gain.value=.43*sound.musicLevel;gain.connect(ctx.destination);
 const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(gain);src.start();
 bg=()=>{src.stop();src.disconnect();gain.disconnect()}
 })().catch(()=>{sound.albumLoop=null;if(!d.open||!releaseBook)return;const track=new Audio('cards/moon.wav');track.loop=true;track.volume=.43*sound.musicLevel;track.play().catch(()=>{});bg=()=>track.pause()})
 }
 let timer,finished=false;
 const finish=()=>{if(d.open){finished=true;d.close()}};
 if(demo)timer=setTimeout(finish,30000);
 d.onclose=()=>{clearTimeout(timer);document.removeEventListener('fullscreenchange',sync);stopBookAudio();d.remove();sound.setPaused(false);if(finished)sponsors();else home()}
 try{
  await cardLoad(demo?Array.from({length:12},(_,i)=>72+i):readBook().cards.filter(n=>n<84));
  if(d.open){
   d.replaceChildren(close,full,albumTab(art,document.createElement('div'),demo));
   if(demo){clearTimeout(timer);timer=setTimeout(finish,12000)}
  }
 }catch(e){d.replaceChildren(close,full,' 그림을 불러오지 못했습니다. 다시 열어 주세요.');console.error(e)}
}
import {tracks,goalText,webProgress,webQuests} from './quests.js?v=book128';
let deathRun=false;
import {vibrationPatterns} from './vibration-patterns.js?v=glass-heavy';
const finalPreview=location.hostname==='127.0.0.1'&&location.port==='8777'&&new URLSearchParams(location.search).get('preview')==='final';
const endingPreview = new URLSearchParams(location.search).get('preview') === 'endings';
import {medalColumn,heroes,challenges,normalizeSave,available,opponentFor,achieved,recordStoryWin,endingUnlocked,finalEndingUnlocked,endingStageCount,storySpeed,storyResumeStage,minigameHosts,minigameCharacterSelectUnlocked,deathmatchUnlocked,masterRewardsUnlocked,masterTitleUnlocked} from './progression.js?v=medal-route-24';
import {VictoryEnding} from './ending.js?v=arc161';
import {versusEncounter,varyEncounter,deathmatchEncounter} from './versus-dialogue.js?v=court-specific-encounters';
import {installTitleMotion} from './title-motion.js?v=20261209-final-journey';
import {characters,stages,encounters,victories} from './story.js?v=20261209-final-journey';
import {Artwork,trophyFinish,defaultMedalPositions,drawVolleyballCoin,volleyballCoin,collectionMedalPath,collectionTrophyPath} from './art.js?v=release169';
import {Sound} from './audio.js?v=release169';
import {CombatEffects} from './effects.js?v=reward173';
const foregroundOverlay=document.createElement('canvas');foregroundOverlay.id='portrait-foreground';foregroundOverlay.setAttribute('aria-hidden','true');document.getElementById('game').append(foregroundOverlay);
const combat=new CombatEffects();let lastHitter=0;
const $=id=>document.getElementById(id),art=new Artwork(),sound=new Sound(),touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(touch)document.body.classList.add('touch');
const endingPlayer=new VictoryEnding($('ending'),art,sound,()=>{stage=0;home()},()=>{saved.basicEndingSeen=true;storeSave()});
const saveKey='hamo-ayo-web.v1';let matchDifficulty=2,matchTarget=15;const backupKey=saveKey+'.backup';
function readProgress(key){
 const raw=JSON.parse(localStorage.getItem(key));
 if(!raw||Array.isArray(raw)||typeof raw!=='object'||(!Number.isInteger(raw.cleared)&&!raw.routes))return null;
 return normalizeSave(raw);
}
function loadProgress(){
 for(const key of [saveKey,backupKey]){
  try{
   const data=readProgress(key);
   if(!data)continue;
   if(key===backupKey)try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}
   return data;
  }catch{}
 }
 return normalizeSave();
}
let saved=loadProgress();
function storeSave(reset=false){
 try{
  if(reset)localStorage.removeItem(backupKey);
  const data=JSON.stringify(saved);
  localStorage.setItem(saveKey,data);
  try{localStorage.setItem(backupKey,data)}catch{console.warn('진행 기록 백업 실패')}
  document.getElementById('save-warning')?.remove();
 }catch{
  if(document.getElementById('save-warning'))return;
  const msg=document.createElement('div');
  msg.id='save-warning';msg.setAttribute('role','alert');
  msg.style.cssText='position:fixed;top:4%;left:50%;transform:translateX(-50%);background:#fff4dd;color:#902607;padding:10px;z-index:9999;pointer-events:none';
  msg.textContent='진행 기록 저장 실패 · 저장 공간과 브라우저 설정을 확인해 주세요.';
  document.body.append(msg);setTimeout(()=>msg.remove(),6500);
 }
}
let core=null,screen='loading',mode='story',stage=Math.min(saved.cleared,4),chosen=['hamo','ayo'],storyHero='hamo',replayHero='hamo',side=0,cursor=0,paused=false,handled=false,last=performance.now(),acc=0,t=0,lastPhase=0,voiceScore='',haptics=true;
const analogs=new Map();
const marketSnacks=['kimbap','tteokbokki','fruit','fishcake'];
function drawCollectible(ctx,kind,size,animation=0,snack='kimbap'){
 ctx.save();
 ctx.scale(size/28,size/28);
 ctx.lineWidth=1.4;ctx.lineJoin='round';ctx.lineCap='round';
 const path=(commands,fill,stroke)=>{
  ctx.beginPath();commands();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
 };
 const oval=(x,y,rx,ry,fill,stroke)=>path(()=>ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2),fill,stroke);
 switch(kind){
  case 0:{
   const bend=Math.sin(animation)*2;
   path(()=>{ctx.moveTo(-10,8);ctx.quadraticCurveTo(-16,-8,11,-12);ctx.quadraticCurveTo(15,8+bend,-10,8);ctx.closePath()},'#82ca52','#315638');
   path(()=>{ctx.moveTo(-13,12);ctx.quadraticCurveTo(-2,0,8,-8);ctx.moveTo(-4,3);ctx.lineTo(-6,-4);ctx.moveTo(0,-1);ctx.lineTo(7,1)},null,'#397349');
   break;
  }
  case 1:
   path(()=>{ctx.moveTo(0,-10);ctx.bezierCurveTo(5,-16,13,-9,9,-2);ctx.quadraticCurveTo(6,5,0,12);ctx.quadraticCurveTo(-8,6,-10,-3);ctx.bezierCurveTo(-13,-10,-5,-15,0,-10);ctx.closePath()},'#ffb3ca','#a94e75');
   path(()=>{ctx.moveTo(-2,7);ctx.quadraticCurveTo(-6,0,-5,-5);},null,'#ffe8f2');
   break;
  case 2:
   switch(snack){
    case 'kimbap':
     for(const [x,y] of [[-4,-4],[4,3]]){
      oval(x,y+3,7.8,6.7,'#30433b','#132721');
      oval(x,y,7.8,6.4,'#20332d','#132721');
      oval(x,y,6.1,4.8,'#fff2ce');
      oval(x-2,y+.3,1.5,1.7,'#f58138');oval(x+1.6,y-1.2,1.8,1.2,'#e6c348');
      oval(x+1,y+1.8,2,1,'#65a45a');
     }
     break;
    case 'tteokbokki':
     path(()=>{ctx.moveTo(-12,0);ctx.lineTo(-9,8);ctx.quadraticCurveTo(0,13,9,8);ctx.lineTo(12,0);ctx.closePath()},'#fff2d5','#722b29');
     oval(0,0,12,5,'#d84027','#722b29');
     ctx.lineWidth=4;path(()=>{ctx.moveTo(-7,-2);ctx.lineTo(-2,.5);ctx.moveTo(0,-3);ctx.lineTo(5,-1);ctx.moveTo(2,3);ctx.lineTo(7,2)},null,'#ffb47c');
     break;
    case 'fruit':
     oval(4,4,7.6,7.1,'#ffa63d','#9e482a');
     oval(-4,1,7.5,8,'#e65e49','#963733');
     oval(-6,-2,2,3,'#ff9b79');
     path(()=>{ctx.moveTo(-4,-5);ctx.lineTo(-3,-11);ctx.moveTo(-3,-8);ctx.quadraticCurveTo(0,-14,5,-10);ctx.quadraticCurveTo(1,-6,-3,-8);},'#80bb4c','#4b723a');
     break;
    case 'fishcake':
     path(()=>{ctx.moveTo(-10,13);ctx.lineTo(9,-12)},null,'#855032');
     path(()=>{ctx.moveTo(6,-10);ctx.quadraticCurveTo(13,-8,7,-4);ctx.lineTo(-1,-3);ctx.quadraticCurveTo(9,0,4,5);ctx.lineTo(-6,6);ctx.quadraticCurveTo(-1,8,-5,10);ctx.lineTo(-10,6);ctx.quadraticCurveTo(-11,1,-5,0);ctx.lineTo(-1,-1);ctx.quadraticCurveTo(-8,-5,-3,-8);ctx.closePath()},'#efb670','#98562f');
     path(()=>{ctx.moveTo(5,-7);ctx.lineTo(-2,-5);ctx.moveTo(3,1);ctx.lineTo(-5,4)},null,'#ffe1a0');
     break;
   }
   break;
  case 3:
   drawVolleyballCoin(ctx,art.images.get(volleyballCoin),0,0,26,animation);
   break;
  case 4:{
   const pulse=.78+.22*Math.sin(animation);
   const halo=ctx.createRadialGradient(0,0,1,0,0,15);
   halo.addColorStop(0,'#fff9b8');halo.addColorStop(.24,'#faff7bf5');
   halo.addColorStop(.53,'#d9ff5b8f');halo.addColorStop(1,'#caff4300');
   oval(0,0,15,15,halo);
   oval(0,0,4.6*pulse,4.6*pulse,'#ffffe5');
   break;
  }
 }
 ctx.restore();
}
const coinSpots=[[58,230],[100,198],[153,216],[183,185],[249,185],[279,216],[332,198],[374,230]];
let stopRetryRoulette=null;
const reelBrakeTicks=70;
const reelSpeed=.85;
function reelOffset(age,stop=null){
 if(stop===null||age<=stop)return age*reelSpeed;
 const p=Math.min(1,(age-stop)/reelBrakeTicks);
 return stop*reelSpeed+reelSpeed*reelBrakeTicks*(1-(1-p)**3)/3;
}
function skyCut(){
 const phase=core.get(17,0);
 return phase>=1&&phase<=3&&combat.masterGold?.[names()[core.get(19,0)]];
}
function spinPool(side){
 const pool=[];
 matchRewards().forEach(([name],i)=>{
  if(!classic&&((name==='체력 20 회복'&&core.get(44,side)>=100)||
     (name==='상대 점수 −1'&&!core.get(5,1-side))||
     (name==='필살기 게이지 MAX'&&core.get(7,side)>=10)||
     (name==='황금 초필살기'&&roulette.gold[side])))return;
  pool.push(i)
 });
 return pool
}
function consumeRouletteAttack(side){
 if(screen==='match'&&!handled&&skyCut())return false;
 if(screen!=='match'||paused)return false;
 if(handled&&side===0&&stopRetryRoulette){stopRetryRoulette();return true;}
 if(handled)return false;
 if(screen==='match'&&!paused&&roulette?.roll?.side===side&&!roulette.roll.stopping){
  const r=roulette.roll;
  r.stopping=true;r.stop=roulette.tick-r.born;r.end=roulette.tick+reelBrakeTicks;
  r.effect=r.pool[Math.floor(reelOffset(r.stop+reelBrakeTicks,r.stop))%r.pool.length];
  return true;
 }
 return false;
}

const rouletteRewards=[
 ['득점 2배','#ffd66e',1,false],
 ['상대 감속','#ed8cff',4,true],['상대 코트 결빙','#83dcff',8,true],
 ['상대 점수 −1','#ff927c',0,true],['필살기 게이지 MAX','#fff3ad',0,false],
 ['이동 가속 1.5배','#9dff83',64,false]
];
const deathmatchRewards=[
 ['공격력 2배','#ffd66e',1,false],
 ['상대 감속','#ed8cff',4,true],['상대 코트 결빙','#83dcff',8,true],
 ['체력 20 회복','#ff9fd2',0,false],['필살기 게이지 MAX','#fff3ad',0,false],
 ['피해 무효 1회','#a6f7ff',16,false],['피해 절반','#ffe0a1',32,false],['이동 가속 1.5배','#9dff83',64,false]
];
for(const pool of [rouletteRewards,deathmatchRewards])pool.push(['황금 초필살기','#ffca38',0,false]);
function scoreLabel(side){
 const power=core.get(53,side),base=core.get(54,side);
 if(!power)return core.get(5,side);
 if(power>52)return (base?base+'+':'')+'2^'+power;
 return 2**power+base;
}
function chainFactor(){const n=core.get(51,0);return n<2?'1':n<=32?String(2**(n-1)):'2^'+(n-1)}
function wireStrike(){
 combat.onBoom=i=>{sound.clip('sonic-'+i,.94);buzz([55,15,24])};
 combat.onTear=()=>sound.clip('se_glass_shatter',.34);
}
function shotInput(i){return (screen==='demo'?Object.values(combat.masterGold).some(Boolean):combat.masterGold?.[names()[i]]||roulette?.gold?.[i])?8388608:0}
function prepareShot(){const ids=names();
 const owner=core.get(19,0);
 combat.baseGold??=combat.masterGold;
 if(screen==='demo')return;combat.masterGold={...combat.baseGold,[ids[owner]]:!!(combat.baseGold?.[ids[owner]]||roulette?.gold?.[owner])};
 if(roulette?.gold)roulette.gold[owner]=false;
}
const localRouletteRewards=[...rouletteRewards,['상대 점수 +1','#ffa08e',0,true]];
const matchRewards=()=>deathRun?deathmatchRewards:mode==='local'?localRouletteRewards:rouletteRewards;
const rouletteSetting=$('roulette-setting');
try{rouletteSetting.checked=localStorage.getItem('hamo-ayo.roulette')!=='off'}catch{}
rouletteSetting.onchange=()=>{try{localStorage.setItem('hamo-ayo.roulette',rouletteSetting.checked?'on':'off')}catch{}};
let roulette;
const retryRewards=['난이도 한 단계 완화','2점 먼저 시작','필살기 게이지 MAX','1분 이동 가속 1.5배','5점 먼저 시작'];
function resetRoulette(){
 roulette={enabled:deathRun||rouletteSetting.checked,tick:0,next:24,item:null,
  gold:[false,false],counts:[0,0],snackDirection:1,roll:null,effects:[new Map(),new Map()],active:[null,null],iceBrokenAt:[-Infinity,-Infinity],notice:null};
}
function syncEffects(side){
 const list=[...roulette.effects[side].values()];
 roulette.active[side]=list.find(e=>e.flag===8)||list.at(-1)||null;
}
function addEffect(side,effect){
 const effects=roulette.effects[side];
 if(effect.flag===4||effect.flag===64)effects.delete(effect.flag===4?64:4);
 const prior=effects.get(effect.flag);
 if(prior)effect.until=Math.max(effect.until,prior.until);
 effects.set(effect.flag,effect);
 syncEffects(side);
}
function rouletteInput(){
 const flags=[0,0];
 if(!roulette?.enabled||screen!=='match'||skyCut())return flags;
 const r=roulette,live=core.get(6,0)===0;
 if(!live&&!r.roll)return flags;
 const t=++r.tick;
 for(let i=0;i<2;i++)for(const [flag,effect] of r.effects[i])if(effect.until<=t){
  if(flag===8){
   r.iceBrokenAt[i]=matchClock(performance.now());
   sound.playCue([[0,1730,740,.16,.14,'triangle'],[.055,2360,1100,.15,.085,'triangle']]);
   buzz('ice');
   sound.tone(610,.14,.03);
  }
  r.effects[i].delete(flag);syncEffects(i);
 }
 if(r.roll){
  const reel=r.roll;
  const slot=Math.floor(reelOffset(t-reel.born,reel.stop??null));
  if(slot!==reel.lastAudioSlot&&t<reel.end){reel.lastAudioSlot=slot;sound.rouletteTick();}
 }
 if(r.roll&&t>=r.roll.end){
  const side=r.roll.side,effect=r.roll.effect,[name,color,flag,opponent]=matchRewards()[effect];
  if(flag)addEffect(opponent?1-side:side,{name,color,flag,until:t+(flag===4?250:500)*storySpeed(matchDifficulty)});
  else if(name==='황금 초필살기'){r.gold[side]=true;flags[side]=8192;}
  else if(name==='상대 점수 +1')flags[side]=2097152;
  else if(effect===3)flags[side]=deathRun?65536:4096;
  else flags[side]=deathRun?131072:8192;
  sound.rouletteConfirm();buzz('roll');r.notice={name,color,side,until:t+50};r.roll=null;
 }
 if(live&&!r.roll&&!r.item&&t>=r.next){
  const origin=65+Math.random()*302;
  const [x,y]=stage===3?coinSpots[Math.floor(Math.random()*coinSpots.length)]:[origin,70];
  r.item={origin,x,y,born:t,rotation:0,scale:1,alpha:1,phase:Math.random()*Math.PI*2};
  if(stage===2){
   r.item.snack=marketSnacks[Math.floor(Math.random()*marketSnacks.length)];
   const direction=r.snackDirection;
   r.snackDirection=-direction;
   r.item.flight={direction,duration:76+Math.random()*25,
    center:216,radius:232,
    height:192+Math.random()*23,arc:104+Math.random()*36};
  }
 }
 if(live&&r.item){
  const item=r.item,age=t-item.born,wave=age*.13+item.phase;
  let expired=false;
  switch(stage){
   case 0:
    item.x=item.origin+37*Math.sin(wave)+17*Math.sin(wave*.4);
    item.y+=1.4+Math.sin(wave)*.6;item.rotation=Math.sin(wave)*.8;
    break;
   case 1:
    item.x=item.origin+55*Math.sin(wave*.80)+9*Math.sin(wave*1.7);
    item.y+=1.25+Math.cos(wave*.8)*.55;item.rotation=Math.sin(wave)*1.35;
    break;
   case 2:
    {
     const {direction,duration,center,radius,height,arc}=item.flight;
     const progress=Math.min(1,age/duration);
     // Traverse a single half-ellipse and leave the opposite side.
     const angle=Math.acos(1-2*progress);
     item.x=center-direction*radius*Math.cos(angle);
     item.y=height-arc*Math.sin(angle);
     item.rotation=-direction*.38*Math.cos(angle);
     expired=progress===1;
    }
    break;
   case 3:
    item.alpha=age<6?.45+age/12:age<20?1:Math.floor(age/3)%2?.22:1;
    expired=age>=38;break;
   case 4:
    item.x=item.origin+31*Math.sin(wave*.7)+10*Math.sin(wave*1.7);
    item.y+=1.08+Math.sin(wave)*.82;
    item.scale=1+Math.sin(wave)*.3;
    item.alpha=.55+.45*Math.sin(age*.11)**4;
    break;
  }
  if(expired||(stage!==2&&item.y>258)){r.item=null;r.next=t+24;}
  if(r.item&&item.alpha>=.3){
   const {width:w,height:h}=$('court'),ids=names();
   const itemX=item.x/432*w,itemY=art.worldY(item.y,w,h);
   const radius=Math.max(8,w*([.01,.01,.018,.020,.015][stage]));
   const height=Math.min(h*.32,w*.25);
   for(let side=0;side<2;side++){
    const id=ids[side],meta=id==='powerduk'?art.frames[id][side?'left':'right']:art.frames[id];
    const frame=meta.frames[0],visualHeight=height*art.actorScale(id);
    const scale=id==='hamo'||id==='ayo'?visualHeight*.61/(id==='hamo'?255:275):visualHeight/frame.h;
    const halfWidth=frame.w*scale/2;
    const x=Math.max(halfWidth+7+art.camera.x,Math.min(w-halfWidth-7+art.camera.x,core.get(0,side)/432*w));
    const feet=art.worldY(core.get(1,side)+30,w,h);
    if(Math.abs(x-itemX)>halfWidth+radius||itemY<feet-frame.h*scale-radius||itemY>feet+radius)continue;
   r.item=null;r.next=t+40;
   if(++r.counts[side]===3){r.counts[side]=0;const pool=spinPool(side);r.roll={pool,side,born:t,end:side===1&&mode!=='local'?t+35:Infinity,effect:pool[Math.floor(Math.random()*pool.length)]};}
    sound.pickup(stage);
    break;
   }
  }
 }
 return flags.map((flag,side)=>{
  let active=0;for(const bit of r.effects[side].keys())active|=bit;
  return flag|((active&15)<<8)|((active&112)<<14);
 });
}
function drawRoulette(c,w,h,ids){
 if(screen==='match'&&skyCut())return;
 if(!roulette?.enabled||screen!=='match')return;
 const r=roulette,t=r.tick;
 c.save();c.textAlign='center';c.textBaseline='middle';
 const label=(text,x,y,size,color)=>{c.font=size+'px Jua, sans-serif';c.lineWidth=Math.max(3,size*.13);c.strokeStyle='#153346';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)};
 const size=Math.max(15,w*.017);
 const courtRect=$('court').getBoundingClientRect();
 const scaleY=h/courtRect.height;
 const meterAnchor=side=>{
  const rect=$('charge'+(side+1)).parentElement.getBoundingClientRect();
  return (rect.bottom-courtRect.top)*scaleY+size*.85;
 };

 if(r.item){
  const item=r.item;
  c.save();c.translate(item.x/432*w,art.worldY(item.y,w,h));
  c.rotate(item.rotation);c.scale(item.scale,stage===3?1:item.scale);
  c.globalAlpha=item.alpha;
  drawCollectible(c,stage,size*[1.22,1.22,1.85,1.92,1.65][stage],(t-item.born)*.24,item.snack);
  c.restore();
 }
 for(let i=0;i<2;i++){
  const edgeY=meterAnchor(i),edge=Math.max(size*.65,w*.018);
  const iconX=i?w-edge-size*1.75:edge+size*.5;
  const countX=i?w-edge:edge+size*1.75;
  c.save();c.translate(iconX,edgeY);drawCollectible(c,stage,size);c.restore();
  c.textAlign=i?'right':'left';label(r.counts[i]+'/3',countX,edgeY,size,'#fff');c.textAlign='center';
  if(r.active[i]){
   const id=ids[i],effects=[...r.effects[i].values()],effect=effects[Math.floor(t/(35*storySpeed(matchDifficulty)))%effects.length];
   const meta=id==='powerduk'?art.frames[id][i?'left':'right']:art.frames[id];
   const state=visualCore.get(2,i);
   const frame=meta.frames[state===1?2:state===2?3:state===3||state===4?4:state===5?5:0]||meta.frames[0];
   const actorHeight=Math.min(h*.32,w*.25)*art.actorScale(id);
   const scale=id==='hamo'||id==='ayo'?actorHeight*.61/(id==='hamo'?255:275):actorHeight/meta.frames[0].h;
   const inset=meta.frames[0].w*scale/2+7;
   const x=Math.max(inset,Math.min(w-inset,visualCore.get(0,i)/432*w-art.camera.x));
   const y=art.worldY(visualCore.get(1,i)+30,w,h)-art.camera.y-frame.h*scale-size*.65;
   const seconds=Math.ceil((effect.until-t)/(25*storySpeed(matchDifficulty)));
   const caption=effect.name+' · '+seconds+'초'+(effects.length>1?' +'+(effects.length-1):'');
   const fontSize=size*.84,centerY=Math.max(fontSize,y);
   c.font=fontSize+'px Jua, sans-serif';
   const boxWidth=c.measureText(caption).width+fontSize;
   const centerX=Math.max(boxWidth/2+4,Math.min(w-boxWidth/2-4,x));
   c.fillStyle='#172335e6';
   c.beginPath();
   c.roundRect(centerX-boxWidth/2,centerY-fontSize*.73,boxWidth,fontSize*1.46,fontSize*.34);
   c.fill();
   label(caption,centerX,centerY,fontSize,effect.color);
  }
 }
 if(r.roll){
  const r0=r.roll, option=matchRewards()[r0.pool[Math.floor(reelOffset(t-r0.born,r0.stop??null))%r0.pool.length]];
  const edgeY=meterAnchor(r0.side),edge=Math.max(size*.65,w*.018),x=r0.side?w-edge:edge;
  c.textAlign=r0.side?'right':'left';
  label('랜덤 주사위!',x,edgeY+size*1.2,size*.8,'#fff3ad');
  label(option[0],x,edgeY+size*2.2,size,option[1]);
  if(!r0.stopping&&(r0.side===0||mode==='local'))label(touch?'공격으로 정지':(r0.side?'Enter':'Space')+'로 정지',x,edgeY+size*3.2,size*.78,'#fff');
 }else if(r.notice?.until>t){
  const side=r.notice.side===1?1:0,edgeY=meterAnchor(side),edge=Math.max(size*.65,w*.018),x=side?w-edge:edge;
  c.textAlign=side?'right':'left';
  label(r.notice.name,x,edgeY+size*1.3,size,r.notice.color);
 }
 c.restore();
}
const recentTouchDirection=[null,null];
let counterBannerTimer;
let story=null,storyIndex=0,storyAt=0,storyDone=null,storyOpponent='ayo',autoStory=false,titleAt=0,demoAt=0,demoStage=0,demoGold=false,demoPhase='play',demoElapsed=0,dialogueBlip=0;
import {classic,engine} from './controls.js?v=release169';
document.documentElement.classList.add('release169');
import {setupInput,padReader,rumble} from './input24.js?v=169';
const poll=padReader(),padHeld=[0,0],padTap=[0,0];
setupInput(()=>screen==='match'&&!paused&&!handled&&!minigameFrame);
function pollMatch(){
 if(minigameFrame||document.hidden)return;
 const scene=screen==='match'?(handled?(stopRetryRoulette?'retry-roll':'result'):paused?'pause-panel':'play'):screen;
 poll(scene,mode==='local',(side,mask,pressed)=>{
  if(side&&mode!=='local')return;
  if(pressed&32){pause();return}
  if(paused)return;
  padHeld[side]=mask&15;
  padTap[side]=(padTap[side]&~((pressed&1?2:0)|(pressed&2?1:0)|(pressed&4?8:0)|(pressed&8?4:0)))|(pressed&15);
  if((pressed&16)&&!consumeRouletteAttack(side))padTap[side]|=16;
 },(confirm)=>{
  if(scene==='pause-panel')pause(false);
  else if(scene==='retry-roll')consumeRouletteAttack(0);
  else if(scene==='story'){if(confirm)nextLine();else $('story-skip').click()}
  else if(scene==='sponsor')advanceSponsor();
  else if(scene==='ending'){if(confirm)endingPlayer.next();else endingPlayer.credits()}
  else if(scene==='result'){if(performance.now()>resultReadyAt)$('result-select').click()}
  else if(scene==='selection'||scene==='demo')home();
  else if(scene==='title')$('open-settings').click();
 },()=>pause(true),(player,dir)=>{
  const cards=[...$('roster').children];
  const index=cards.findIndex(b=>b.dataset.character===chosen[player]);
  for(let i=1;i<=cards.length;i++){
   const b=cards[(index+dir*i+cards.length)%cards.length];
   if(b&&!b.disabled&&!b.classList.contains('locked')&&b.dataset.character!==chosen[1-player]){
    side=player;b.click();return
   }
  }
 });
}
const keys=new Set(),edges=new Set(),pointers=new Map(),trail=[];
let vibrationUntil=0,vibrationPriority=0;
function buzz(value=7){
 if(!haptics)return;
 const [pattern,priority]=typeof value==='string'?vibrationPatterns[value]:[value,0];
 const now=performance.now();
 if(now<vibrationUntil&&priority<=vibrationPriority)return;
 if(!rumble(pattern))return;
 vibrationPriority=priority;
 vibrationUntil=now+(Array.isArray(pattern)?pattern.reduce((sum,ms)=>sum+ms,0):pattern);
}
function clearInput(){padHeld.fill(0);padTap.fill(0);recentTouchDirection.fill(null);for(const reset of analogs.values())reset();keys.clear();edges.clear();pointers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
function clearMatchNotices(){
 clearTimeout(counterBannerTimer);
 $('counter-multiplier').hidden=true;
 for(const id of ['counter-multiplier','message','stage-label','live'])$(id).textContent='';
 $('hud').classList.remove('super','super-cutin');
}
function show(next){art.motion=null;art.surfaceAt=-Infinity;art.reboundAt=-Infinity;
 if(next==='title'||next==='story'||next==='demo')clearMatchNotices();
 if(next==='title'){
  story=null;storyDone=null;autoStory=false;combat.reset();resetRoulette();
  art.screenImpact=null;trail.length=0;powerTrailOwner=null;
 }
 matchDelay=0;frozenAt=null;if(next!=="cardbook")stopBookAudio();stopRetryRoulette=null;art.portraitGroundExtra=0;foregroundOverlay.hidden=true;screen=next;document.body.dataset.screen=next;for(const id of ['loading','sponsor','title','selection','game','ending'])$(id).hidden=id!==(next==='match'||next==='story'||next==='demo'?'game':next);$('story-dialog').hidden=next!=='story';$('story-skip').hidden=next!=='story';if(next==='story')$('story-skip').textContent=autoStory?'타이틀로 »':'건너뛰기 »';$('hud').hidden=next==='story';$('demo-banner').hidden=next!=='demo';$('result').hidden=true;$('pause-panel').hidden=true;if(paused){paused=false;sound.setPaused(false);updatePauseIcon(false)}clearInput();fit()}
let pauseNeedsPaint=true, frozenAt=null, matchDelay=0;
function matchClock(now){return screen==='match'?(frozenAt??now)-matchDelay:now}
function fit(){pauseNeedsPaint=true;if(screen==='ending')endingPlayer.resize();const portrait=innerHeight>innerWidth&&innerWidth<650,head=document.querySelector('header').getBoundingClientRect().height,main=document.querySelector('main'),style=getComputedStyle(main),width=main.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),dw=portrait?900:1280,dh=800;
 const heroH=Math.max(210,innerHeight-head-(portrait?62:52)),heroW=Math.min(width,1500);document.querySelector('.hero').style.width=heroW+'px';document.querySelector('.hero').style.height=heroH+'px';$('title-art').width=1280;$('title-art').height=Math.round(1280*heroH/heroW);
 if(['match','story','demo'].includes(screen)){const reserved=portrait&&touch&&screen==='match'?(mode==='local'?168:144):0,cw=innerWidth,ch=innerHeight-reserved;document.documentElement.style.setProperty('--touch-dock',reserved+'px');const shell=$('court-shell');shell.style.width=cw+'px';shell.style.height=ch+'px';const renderW=1280,renderH=Math.round(renderW*ch/cw);if($('court').width!==renderW||$('court').height!==renderH){$('court').width=renderW;$('court').height=renderH;trail.length=0}}

}
window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);document.addEventListener('fullscreenchange',()=>{fit();const button=$('fullscreen');const label=document.fullscreenElement?'전체 화면 해제':'전체 화면';button.setAttribute('aria-label',label);button.title=label});
function names(){return mode==='story'?[storyHero,opponentFor(storyHero,stages[stage].opponent)]:chosen}
function setNames(){const ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names();$('name1').textContent=characters[ids[0]].name;$('name2').textContent=characters[ids[1]].name;return ids}
let previousPose=null,currentPose=null;
function snapshot(){return [core.get(0,0),core.get(1,0),core.get(0,1),core.get(1,1),core.get(3,0),core.get(4,0),core.get(6,0),core.get(5,0),core.get(5,1)]}
function resetPose(){art.screenImpact=null;clearTimeout(counterBannerTimer);$('counter-multiplier').hidden=true;currentPose=snapshot();previousPose=currentPose.slice()}
const visualCore={interpolation:()=>Math.max(0,Math.min(1,acc/.04)),get(field,side=0){const idx=field===0?side*2:field===1?side*2+1:field===3?4:field===4?5:-1;if(idx<0||!currentPose)return core.get(field,side);const a=Math.max(0,Math.min(1,acc/.04));return previousPose[idx]+(currentPose[idx]-previousPose[idx])*a}};
let armedTitle=null;
function armTitle(button){armedTitle=button;for(const b of document.querySelectorAll('.title-actions button')){const active=b===button;b.classList.toggle('menu-lit',active);b.setAttribute('aria-pressed',String(active))}}
let sponsorAt=0,sponsorIndex=0;
function sponsors(index=0){sound.stopVoices();sponsorIndex=index;sponsorAt=performance.now();show('sponsor');$('sponsor').classList.toggle('powerduk-sponsor',index===1);$('sponsor-logo').src=index?'assets/brand/logo-horizontal.png':'assets/brand/powerotaking-transparent.png';$('sponsor-caption').textContent=index?'파워덕질':'경남서브컬처협회 파워오타킹';sound.track=0;sound.music.pause();sound.surf.pause()}
function advanceSponsor(){if(sponsorIndex===0)sponsors(1);else home()}
let titleVisit=0;
function home(){pendingPrizes=null;const visit=++titleVisit;deathRun=false;document.body.dataset.death='false';syncStoryRewards();armTitle(null);sound.stopVoices();show('title');$('title-deathmatch').hidden=!deathmatchUnlocked(saved);$('title-ending').hidden=!heroes.some(id=>endingUnlocked(saved,id)||webQuests().endings.includes(id)||epilogueUnlocked(id));titleAt=performance.now();if(endingPreview)showEndingGallery();const logo=$('title-logo-wrap');logo.classList.remove('hero-impact');void logo.offsetWidth;logo.classList.add('hero-impact');for(const delay of [510,690])setTimeout(()=>{if(visit===titleVisit&&screen==='title'&&!minigameFrame&&!document.hidden&&!document.querySelector('dialog[open]')){sound.tone(75,.22,.075);buzz(10)}},delay);sound.playTitle(masterTitleUnlocked(saved)&&rewardOptions.title);$('title-start').focus({preventScroll:true})}
function openSelection(){if(mode==='story')stage=deathRun?(webQuests().runs[storyHero]||0):storyResumeStage(saved,storyHero);sound.stopVoices();show('selection');side=0;updateSelection()}
function setMode(next){mode=next;if(mode==='story')stage=deathRun?(webQuests().runs[storyHero]||0):storyResumeStage(saved,storyHero);side=0;document.body.dataset.mode=mode;updateSelection();fit()}
const captionHome=document.createComment("roster-caption");
const caption=$('roster-caption').parentElement;caption.before(captionHome);
function updateSelection(){
 if(mode==='story')$('story-route').prepend(caption);else captionHome.after(caption);
 document.body.dataset.death=String(deathRun);if(mode!=='story')for(let i=0;i<2;i++)if(!available(saved,chosen[i]))chosen[i]=i?'ayo':'hamo';sound.playMusic(mode==='story'?stage:Number($('court-select').value));document.body.dataset.mode=mode;const death=deathRun;$('win-score').parentElement.hidden=death;rouletteSetting.parentElement.hidden=death;document.querySelectorAll('#modes button').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});$('story-route').hidden=mode!=='story';$('free-options').hidden=mode==='story';$('level-label').hidden=mode==='local';$('select-side').hidden=mode==='story';$('select-side').textContent=side?'← 1P 캐릭터 선택':mode==='cpu'?'상대 캐릭터 선택 →':'2P 캐릭터 선택 →';$('opponent-chip').textContent=mode==='local'?'2P':'컴퓨터';$('start').textContent=mode==='story'?(deathRun?'데스매치 시작 →':'이야기 시작 →'):mode==='local'?'둘이서 경기 시작 →':death?'데스매치 시작 →':'컴퓨터 대전 시작 →';$('roster-caption').textContent=mode==='story'?characters[storyHero].name+'와 진주를 한 바퀴!':side?'상대 캐릭터를 골라 주세요':'1P 캐릭터를 골라 주세요';$('selection-status').textContent=mode==='story'?'스테이지를 선택하세요':characters[chosen[side]].name+' 선택됨';$('mode-note').textContent=deathRun?'데스매치 · 진주 한 바퀴를 1~5 순서로 완주하면 엔딩이 열려요.':mode==='story'?'기본 엔딩은 난이도 3 이상 · 승리 점수 10점 이상으로 다섯 코트에서 승리하면 열려요.':mode==='local'?'PC는 키보드 하나로, 휴대폰은 가로 화면 양쪽 패드로 함께 즐겨요.':'원하는 캐릭터·코트·난이도를 골라 한 판!';
 const ids=names();ids.forEach((id,i)=>attachStageMedals($('portrait'+(i+1)),id,i));$('selected1').textContent=characters[ids[0]].name;$('selected2').textContent=characters[ids[1]].name;$('tag1').textContent=characters[ids[0]].tag;$('tag2').textContent=characters[ids[1]].tag;art.portrait($('portrait1'),ids[0]);art.portrait($('portrait2'),ids[1],0,0,-1);
 const roster=$('roster');roster.replaceChildren();Object.entries(characters).forEach(([id,data],i)=>{const b=document.createElement('button');b.className='character-card'+(id===ids[0]?' active':'')+(id===ids[1]?' opponent':'');b.dataset.character=id;b.setAttribute('aria-label',data.name+' 선택');b.setAttribute('aria-pressed',String(id===ids[side]));const locked=!available(saved,id,mode==='story');b.classList.toggle('locked',locked);b.setAttribute('aria-disabled',String(locked));if(locked)b.setAttribute('aria-label',data.name+' 잠김 · 스토리 '+heroes.indexOf(id)+'스테이지 클리어로 해금');const canvas=document.createElement('canvas');canvas.width=200;canvas.height=200;const label=document.createElement('b');label.textContent=(locked?'🔒 ':'')+data.name;b.append(canvas,label);if(ids.includes(id)){const tag=document.createElement('small');tag.textContent=id===ids[0]?'1P':mode==='local'?'2P':'컴퓨터';b.append(tag)}art.icon(canvas,id);b.onclick=()=>{sound.unlock();sound.tone(580,.045);buzz();cursor=i;if(locked){$('selection-status').textContent=data.name+' 해금 조건: 스토리 '+heroes.indexOf(id)+'스테이지 승리';sound.tone(220,.08);return}if(mode==='story'){storyHero=id;stage=deathRun?(webQuests().runs[id]||0):storyResumeStage(saved,id)}else chosen[side]=id;updateSelection();roster.children[i]?.focus({preventScroll:true})};roster.append(b)});
 const map=$('stage-map');map.replaceChildren();stages.forEach((s,i)=>{const b=document.createElement('button');b.className='stage-stop'+(stage===i?' active':'');b.disabled=!deathRun&&i>saved.routes[storyHero];const num=document.createElement('b');num.textContent=i<saved.routes[storyHero]?'✓':String(i+1);const text=document.createElement('span');text.textContent=characters[opponentFor(storyHero,s.opponent)].name;const small=document.createElement('small');small.textContent=s.court;text.append(small);b.append(num,text);b.onclick=()=>{stage=i;updateSelection();sound.tone(640,.06);buzz()};map.append(b)});
}
let warmSequence=0;
// Prime the same filtered draw path used by the shop, without replacing source images.
async function prepareShop(){
 if(!art.layers?.[3]||document.hidden)return;
 const w=1280,h=Math.round(w*innerHeight/innerWidth);
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');
 const renderer=Object.create(art);
 renderer.softParts=art.softParts??=new WeakMap();
 try{
  if(!ctx)return;
  renderer.backdrop(ctx,3,w,h,0);
  renderer.court(ctx,w,h);
  renderer.actor(ctx,'hamo',w*.24,h*.6,h*.32,0,{dim:true});
  renderer.actor(ctx,'powerduk',w*.76,h*.6,h*.32,0,{facing:-1});
  await new Promise(resolve=>setTimeout(resolve,0));
  renderer.foreground(ctx,3,w,h,0);
  if(h>w){
   // Isolate the tall match viewport from live input, sound and progression.
   const sample=art.movieCore();
   sample.demo(4);
   renderer.camera={x:0,y:0};
   renderer.match(ctx,sample,['hamo','powerduk'],3,.5,{w,h,effects:new CombatEffects()});
  }
  // Finish queued raster work before releasing the temporary canvas.
  ctx.getImageData(0,0,1,1);
 }finally{canvas.width=canvas.height=0}
}
// Decode only the upcoming opponents during dialogue.
function warmMatchArt(ids){
 sound.warmCalls(ids);sound.primeStrike();
 const token=++warmSequence;
 const pending=ids.map((id,i)=>art.images.get('assets/cutins/'+(i===1&&id==='powerduk'?'powerduk-left':id)+'.webp')).filter(Boolean);
 const next=async()=>{
  if(token!==warmSequence||screen!=='story'||!pending.length)return;
  const image=pending.shift();
  try{
   if(!combat.cutinCache?.has(image)){
    await image.decode();
    if(token===warmSequence&&screen==='story')combat.fadedCutin(image);
   }
  }catch{}
  if(pending.length)schedule()
 };
 const schedule=()=>window.requestIdleCallback?window.requestIdleCallback(next,{timeout:600}):setTimeout(next,60);
 schedule()
}
function intro(index,after,demo=false){const hero=demo?'hamo':storyHero;storyOpponent=opponentFor(hero,stages[index].opponent);story=hero==='hamo'?encounters[index]:[[''+hero,stages[index].court+'에 도착했네. '+['첫 공부터 내 방식으로 시작해 볼까?','물빛처럼 길게 이어 받을 준비가 됐어.','시장 골목의 응원을 코트까지 가져왔어.','네 번째 승부, 쉽게 끝낼 생각은 없어.','마지막 공까지, 진주 한 바퀴를 완성하자!'][index],'ready'],...versusEncounter(hero,storyOpponent),[storyOpponent,['좋아, 공북문 앞 첫 승부를 시작하자!','남강처럼 흔들림 없는 승부를 해 보자.','시장 친구들도 기다리니, 한 판 시작해 보소!','기록은 준비됐어. 이제 직접 보여 줘!','진주성의 마지막 승부, 끝까지 받아내겠네.'][index],'ready']];story=varyEncounter(deathRun&&!demo?deathmatchEncounter(hero,storyOpponent,index):story,hero,storyOpponent,(demo?'demo':'story')+index);storyIndex=0;storyDone=after;autoStory=demo;show('story');warmMatchArt([hero,storyOpponent]);sound.playMusic(index);setLine()}
function beginText(lines,opponent,after){story=lines;storyOpponent=opponent;storyIndex=0;storyDone=after;autoStory=false;show('story');warmMatchArt([chosen[0],opponent]);setLine()}
function setLine(){storyAt=performance.now();dialogueBlip=0;const line=story[storyIndex];$('speaker').textContent=characters[line[0]].name;$('speaker').style.background=characters[line[0]].color+'45';$('speaker').style.color=characters[line[0]].ink;$('dialogue').textContent='';$('dialogue-count').textContent=`${storyIndex+1} / ${story.length}`;$('dialogue-next').textContent=storyIndex===story.length-1?'준비 완료 ▸':'다음 ▸';$('live').textContent=characters[line[0]].name+': '+line[1]}
function nextLine(){if(screen!=='story'||!story)return;const line=story[storyIndex],count=Math.floor((performance.now()-storyAt)/24);if(count<line[1].length){storyAt=performance.now()-line[1].length*24;return}if(++storyIndex>=story.length){const fn=storyDone;story=null;fn?.()}else{setLine();sound.tone(story[storyIndex][0]==='hamo'?640:460,.035,.012)}}
let trophyStartedAt=0;
let rallyCount=0,bestRally=0,lastReceiver=-1,bestCounter=0;
function noteReceive(side){
 if(lastReceiver>=0&&lastReceiver!==side)bestRally=Math.max(bestRally,++rallyCount);
 lastReceiver=side;
}
function startMatch(retryReward=-1){
 rallyCount=bestRally=bestCounter=0;lastReceiver=-1;
 sound.stopVoices();sound.warmCalls(names());
 trophyStartedAt=performance.now()/1000;
 show('match');
 const selectedDifficulty=mode==='local'?3:Number($('level').value);
 matchDifficulty=retryReward===0?Math.max(1,selectedDifficulty-1):selectedDifficulty;
 matchTarget=Number($('win-score').value);
 core.init((deathRun?4:0)|(mode==='local'?1:0),Math.min(3,matchDifficulty),matchTarget);
 if(!classic&&mode!=='local')core.set_style(heroes.indexOf(names()[1]));
 resetRoulette();
 if(retryReward===1)core.step(16384,0);
 if(retryReward===4&&matchTarget>5)core.step(4194304,0);
 if(retryReward===2)core.step(32768,0);
 if(retryReward===3)addEffect(0,{name:'이동 가속 1.5배',color:'#9dff83',flag:64,until:1500*storySpeed(matchDifficulty)});
 if(retryReward>=0)roulette.notice={name:retryRewards[retryReward],color:'#fff3ad',until:50};
syncStoryRewards();handled=false;resetPose();acc=0;last=performance.now();lastPhase=0;combat.reset();wireStrike();lastHitter=0;voiceScore='';trail.length=0;powerTrailOwner=null;setNames();$('message').textContent='';$('stage-label').textContent=(mode==='story'?`${stage+1} / 5 · `:mode==='local'?'2인 대전 · ':deathRun?'데스매치 · ':'컴퓨터 대전 · ')+stages[stage].court;sound.playMusic(stage);$('court').focus({preventScroll:true});fit()}
function start(){sound.unlock();sound.tone(790,.1);if(mode==='story')intro(stage,startMatch);else{stage=Number($('court-select').value);const ids=names();const lines=deathRun?deathmatchEncounter(...ids,stage):varyEncounter(versusEncounter(...ids),...ids,mode+stage);beginText(lines,ids[1],startMatch)}}
let resultReadyAt=0;
function finish(){if(handled)return;handled=true;resultReadyAt=performance.now()+650;sound.stopVoices();clearInput();const won=core.get(10,0)===0;const score=deathRun?'':`${scoreLabel(0)} : ${scoreLabel(1)}`;const quest=won&&mode!=='local'?webProgress({track:deathRun?3:mode==='story'?0:1,level:matchDifficulty,stage,hero:mode==='story'?storyHero:null,superUsed:core.get(16,0)>0}):{};
if(won&&mode!=='local'&&screen!=='demo'){const draw=reward({track:deathRun?3:mode==='story'?0:1,level:matchDifficulty,stage,hero:storyHero,superUsed:core.get(16,0)>0,finish:mode==='story'&&stage===4&&(!deathRun||quest.ending)});
 const resultId=resultReadyAt;const extra=[];pendingPrizes=extra;
 cardLoad(draw.ids.filter(n=>n<84)).catch(err=>console.warn(err)).then(()=>{
  if(screen==='match'&&handled&&resultReadyAt===resultId){pendingPrizes=null;announce(art,draw,extra,()=>{resultReadyAt=performance.now()+400;if(extra.details)extra.details()},()=>rewardChime(sound.ctx,sound.effectsEnabled?sound.effectsLevel:0))}
 }).catch(err=>console.warn('카드 이미지 로딩 실패',err))}
const priorRewards=won&&!deathRun&&mode==="story"?storyRewardSnapshot(storyHero,stage):null;const previousBadge=priorRewards?.rank??0;if(won){saved.wins++;if(!deathRun&&mode==='story')recordStoryWin(saved,storyHero,stage,matchDifficulty,matchTarget);storeSave()}if(priorRewards)celebrateStoryRewards(priorRewards,storyHero,stage,quest.notice);else if(quest.notice)questPopup(quest.notice,names()[0]);showStageBadgeAward(stage,previousBadge,won&&mode==='story'?stageBadgeRank(storyHero,stage):0);$('result').classList.toggle('winner',won||mode==='local');$('result').hidden=false;$('result-kicker').textContent=won?'멋진 경기!':'한 번 더 도전!';$('result-title').textContent=mode==='local'?`${characters[names()[core.get(10,0)]].name} 승리!`:won?'승리! 멋진 승부였어요!':'다시 이어 받을 수 있어요!';$('result-score').hidden=deathRun;$('result-score').textContent=score;
 $('result-stats').hidden=classic;
 $('result-stats').textContent='최장 랠리 '+bestRally+'회  ·  최대 반격 '+bestCounter+'연쇄';
 if(!classic){
  try{
   const key='hamo.rally.'+[mode,deathRun,matchDifficulty,matchTarget,stage].join('.');
   const old=JSON.parse(localStorage.getItem(key)||'[0,0]');
   const high=[Math.max(bestRally,old[0]||0),Math.max(bestCounter,old[1]||0)];
   localStorage.setItem(key,JSON.stringify(high));
   $('result-stats').textContent+=' · 최고 '+high[0]+'회 / '+high[1]+'연쇄';
  }catch{}
 }
 const retryPool=matchDifficulty===1?[1,2,3]:[0,1,2,3];if(matchTarget>5)retryPool.push(4);let retryReward=-1;const showRetry=!won&&mode!=='local'&&!deathRun&&roulette?.enabled;$('result-copy').textContent=mode==='story'?(won?stage===4?((deathRun?quest.ending:matchDifficulty>=3&&matchTarget>=10&&endingUnlocked(saved,storyHero))?'진주 한 바퀴를 완주했어요!':deathRun?'첫 코트부터 순서대로 도전하면 엔딩을 볼 수 있어요.':'잘했어요! 난이도 3 이상, 10점 이상으로 '+endingStageCount(saved,storyHero)+'/5 코트를 이겼어요. 다음에는 엔딩을 노려 보세요!'):'다음 만남이 기다리고 있어요.':'놓친 공보다, 다음에 받을 공을 생각해요!'):'함께한 한 판, 고마워요!';$('result-next').textContent=mode==='story'&&won?(stage===4?((deathRun?quest.ending:matchDifficulty>=3&&matchTarget>=10&&endingUnlocked(saved,storyHero))?'함께한 이야기 →':'타이틀로 →'):'다음 만남으로 →'):'다시 한 판 →';if(showRetry){
 const label=$('result-copy'),button=$('result-next');
 button.disabled=true;
 const started=performance.now();let stopped=null,lastAudioSlot=-1;
 stopRetryRoulette=()=>{if(stopped===null)stopped=(performance.now()-started)/40;};
 function spinRetry(now){
  if(screen!=='match'||!handled||$('result').hidden){button.disabled=false;return}
  const age=(now-started)/40;
  if(stopped===null||age<stopped+reelBrakeTicks){
   const slot=Math.floor(reelOffset(age,stopped));
   if(slot!==lastAudioSlot){lastAudioSlot=slot;sound.rouletteTick();}
   label.textContent='재도전 룰렛 · '+retryRewards[retryPool[slot%retryPool.length]]+(stopped===null?(touch?' · 공격으로 정지':' · Space로 정지'):'');
   requestAnimationFrame(spinRetry);
  }else{
   retryReward=retryPool[Math.floor(reelOffset(stopped+reelBrakeTicks,stopped))%retryPool.length];
   label.textContent='재도전 룰렛 · '+retryRewards[retryReward];
   sound.rouletteConfirm();buzz('roll');stopRetryRoulette=null;button.disabled=false;
  }
 }
 requestAnimationFrame(spinRetry);
}
$('result-next').onclick=()=>{if(pendingPrizes||performance.now()<resultReadyAt||screen!=='match'||!handled)return;if(retryReward>=0){if(mode==='story')intro(stage,()=>startMatch(retryReward));else startMatch(retryReward);return}if(mode==='story'&&won){const done=()=>{if(stage===4){if((deathRun?quest.ending:matchDifficulty>=3&&matchTarget>=10&&endingUnlocked(saved,storyHero)))ending();else home()}else{stage++;intro(stage,startMatch)}};if(deathRun){done();return}beginText(varyEncounter(storyHero==='hamo'?victories[stage]:[[names()[1],characters[storyHero].name+'의 공은 끝까지 방심할 수 없었어. 함께한 승부를 기억할게.','happy'],[storyHero,['첫 번째 문을 넘었어. 이제 남강에서 기다릴 다음 친구를 만나자!','물빛에 오늘의 약속을 남겼어. 다음은 중앙시장으로!','장바구니보다 추억이 더 무거워졌네. 다음 코트에서도 잘 부탁해!','마지막 기록은 진주성에서 완성하자. 불빛을 따라 출발!','마지막 공까지 이어 받았어. 함께한 친구들에게 인사하러 가자!'][stage],'happy']],...names(),'post'+stage),names()[1],done)}else if(mode==='story')intro(stage,startMatch);else startMatch()};sound.tone(won?880:350,.26,.03);buzz('point')}
function ending(hero=storyHero){replayHero=hero;show('ending');endingPlayer.start(performance.now(),hero)}

let demoImpactShown=false,finishReplay=null;
art.replaySkill=(id,gold)=>{
 if(screen!=='cardbook'||finishReplay)return
 const old={core,demoStage,demoGold,master:combat.masterGold,base:combat.baseGold}
 const modal=document.createElement('dialog'),exit=document.createElement('button'),canvas=$('court'),anchor=document.createComment('court')
 modal.id='skill-movie';exit.textContent='카드로 돌아가기';exit.type='button'
 canvas.before(anchor);modal.append(canvas,exit);document.body.append(modal);modal.showModal()
 finishReplay=()=>{
  finishReplay=null;art.replaying=false;anchor.replaceWith(canvas);modal.close();modal.remove()
  sound.stopVoices();core=old.core;demoStage=old.demoStage;demoGold=old.demoGold
  combat.reset();combat.masterGold=old.master;combat.baseGold=old.base
  resetPose();trail.length=0;lastPhase=0;screen='cardbook';fit()
 }
 exit.onclick=finishReplay;modal.oncancel=e=>{e.preventDefault();finishReplay()}
 art.stopPaper?.();art.replaying=true;screen='demo';demoStage=Math.max(0,stages.findIndex(s=>s.opponent===id));demoGold=gold
 core=art.movieCore();core.demo(demoStage+1);if(id==='ayo')core.demo(1)
 combat.reset();wireStrike();combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(h=>[h,gold]))
 let steps=0
 while(!core.get(17,0)&&steps++<800)core.step(shotInput(0),shotInput(1))
 if(!core.get(17,0)){finishReplay();return}
 demoAt=last=performance.now();acc=0;lastPhase=0;demoImpactShown=false;handled=false;trail.length=0;powerTrailOwner=null;resetPose();fit()
};
function startDemo(){sound.primeStrike();sound.warmCalls(['hamo',stages[demoStage].opponent]);combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,({normal:false,gold:true}[new URLSearchParams(location.search).get('intro-demo')]??demoGold)]));demoImpactShown=false;sound.stopVoices();demoAt=performance.now();demoElapsed=0;demoPhase='play';core.demo(demoStage+1);resetPose();show('demo');handled=false;lastPhase=0;combat.reset();wireStrike();lastHitter=0;trail.length=0;powerTrailOwner=null;setNames();$('stage-label').textContent='데모 · '+stages[demoStage].court;$('message').textContent='';sound.playMusic(demoStage);acc=0;last=performance.now()}
function updatePauseIcon(paused){
 const button=$('pause');
 const label=paused?'계속하기':'일시정지';
 button.querySelector('path').setAttribute('d',paused?'M9 5v14l10-7z':'M9 5v14m6-14v14');
 button.setAttribute('aria-label',label);
 button.title=label;
}
function pause(value=!paused){if(screen!=='match'||handled)return;if(value===paused)return;
 if(value)frozenAt=performance.now();
 else if(frozenAt!==null){matchDelay+=performance.now()-frozenAt;frozenAt=null}
 paused=value;pauseNeedsPaint=true;sound.setPaused(value);if(value)sound.stopVoices();clearInput();$('pause-panel').hidden=!value;updatePauseIcon(value);last=performance.now();acc=0}
function bits(side){const m=side?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','Space'];let b=0;for(let i=0;i<4;i++)if(keys.has(m[i])||edges.has(m[i])||[...pointers.values()].some(p=>p.key===m[i]||p.directions?.includes(m[i])))b|=1<<i;if(edges.has(m[4])){
 b|=16;
 const recent=recentTouchDirection[side];
 if(recent&&performance.now()<recent.until){
  if(!(b&3))b|=recent.bits&3;
  if(!(b&12))b|=recent.bits&12;
 }
 recentTouchDirection[side]=null;
}const dive=pointers.get(side?'dive-pad2':'dive-pad1');if(dive&&performance.now()<dive.until&&core.get(6,0)===0&&core.get(2,side)===0&&!(b&20))b=(b&~15)|dive.direction|16;
 b|=padHeld[side]|padTap[side];padTap[side]=0;
 if(!classic){if((b&3)===3)b&=~3;if((b&12)===12)b&=~12}
 return b}
function normalizedWorldY(v){return art.worldY(v,$('court').width,$('court').height)/$('court').height}
const goldenBounceEvents=[2048,8192,16384,4096];
const goldenBounceSounds=goldenBounceEvents.reduce((mask,bit)=>mask|bit,1<<7);
let powerTrailOwner = null;
function tick(){if(!currentPose)resetPose();const rallyBefore=core.get(6,0),charges=[core.get(7,0),core.get(7,1)],states=[core.get(2,0),core.get(2,1)],contacts=[core.get(14,0),core.get(14,1)],beat=core.get(27,0),beforePhase=core.get(17,0),beforeTicks=core.get(18,0);previousPose=currentPose;const rouletteFlags=rouletteInput();
const shieldHits=deathRun&&screen==='match'?[core.get(45,0),core.get(45,1)]:null;
core.step(bits(0)|rouletteFlags[0]|shotInput(0),bits(1)|rouletteFlags[1]|shotInput(1));
art.trackImpact(core,matchClock(performance.now())/1000);
if(shieldHits)for(let side=0;side<2;side++){
 if(core.get(45,side)!==shieldHits[side]&&roulette.effects[side].has(16)){
  roulette.effects[side].delete(16);syncEffects(side);
  roulette.notice={name:'피해 차단!',color:'#a6f7ff',side,until:roulette.tick+50};
  buzz('roll');
 }
}if(screen==='match'&&charges.some((charge,side)=>charge<10&&core.get(7,side)===10)){sound.clip('se_gauge_full_chime',.7);buzz('charge')}currentPose=snapshot();if(currentPose[6]!==previousPose[6]||currentPose[7]!==previousPose[7]||currentPose[8]!==previousPose[8])previousPose=currentPose.slice();edges.clear();pointers.delete('super-pad1');pointers.delete('super-pad2');for(const [side,id] of ['dive-pad1','dive-pad2'].entries()){const queued=pointers.get(id);if(queued&&(core.get(2,side)===3||performance.now()>=queued.until))pointers.delete(id);}const now=matchClock(performance.now())/1000,ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names();for(let i=0;i<2;i++){const state=core.get(2,i),contact=core.get(14,i)>contacts[i];if(screen==='match'||screen==='demo'){if(contact){if(!classic){
 if(screen==='match')noteReceive(i);art.reboundAt=now;art.reboundKind=core.get(12,0)>0?3:core.get(46,i);
}const powered=core.get(12,0)>0;sound.receive(powered);buzz(powered?'power':'receive')}else if(state!==states[i]){if(state===1&&states[i]===0){sound.jump();buzz('jump')}else if(state===2||state===3){sound.action(state===3);if(state===3)buzz('dive')}}}if(contact){if(powerTrailOwner!==null&&powerTrailOwner!==i)trail.length=0;powerTrailOwner=core.get(17,0)===0&&core.get(12,0)>0?i:null;lastHitter=i;combat.contact(now,ids[i],core.get(3,0)/432,normalizedWorldY(core.get(4,0)),core.get(12,0)>0)}}if(core.get(6,0)!==0){if(powerTrailOwner!==null)trail.length=0;powerTrailOwner=null}const events=core.sounds();const goldenBounce=beforePhase===7&&combat.masterGold?.[ids[core.get(19,0)]];if(screen==='match'||screen==='demo')sound.hit(goldenBounce?events&~goldenBounceSounds:events);if(screen==='match'){const rally=core.get(6,0);
 if(rally===2||rally===4){rallyCount=0;lastReceiver=-1}
 if(events&16)buzz('floor');else if(rallyBefore===2&&rally===0)buzz('serve');}
const phase=core.get(17,0);if(phase!==lastPhase){lastPhase=phase;if(phase===1||phase===4||phase===5||phase===6)previousPose=currentPose.slice();if(phase===1){prepareShot();sound.primeStrike();}combat.change(phase,ids[core.get(19,0)],core,now,normalizedWorldY);if(phase===3||phase===4||phase===5){lastHitter=core.get(19,0);trail.length=0}if((screen==='match'||screen==='demo')&&phase){if(!document.hidden)sound.phase(phase,ids[core.get(19,0)],combat.masterGold?.[ids[core.get(19,0)]]);if(phase===5){if(!classic&&screen==='match'){noteReceive(core.get(19,0));bestCounter=Math.max(bestCounter,core.get(51,0))}sound.praise();if(core.get(51,0)>1){const banner=$('counter-multiplier');banner.textContent=classic?'점수 ×'+chainFactor()+'! 멋진 연속 반격!':core.get(51,0)+'연쇄! '+(deathRun?'피해':'점수')+' ×'+chainFactor();banner.hidden=false;clearTimeout(counterBannerTimer);counterBannerTimer=setTimeout(()=>banner.hidden=true,1900);}}if(phase===6)buzz('impact');else if(phase===5)buzz('counter');else if(phase===1)buzz('windup');else if(phase===3)buzz('launch')}}if(goldenBounce){
 const before=Math.floor((66-beforeTicks)*8/66),elapsed=phase===8?66:66-core.get(18,0),after=Math.floor(elapsed*8/66);
 if(after>before){
  const index=(after-1)%4,kind=['wall','ceiling','net','ground'][index];
  const [x,y]=art.goldenKnockback(core,after*66/8);
  combat.rebound(now,ids[core.get(19,0)],x/432,normalizedWorldY(kind==='ground'?274:y+20),kind);
  sound.hit(goldenBounceEvents[index]);
  buzz(kind==='ground'?'superFloor':kind);
 }
}else if(core.get(27,0)!==beat&&(phase===7||phase===8)){const target=core.get(20,0),elapsed=phase===8?66:66-core.get(18,0),ground=elapsed===16||elapsed===66;combat.rebound(now,ids[core.get(19,0)],core.get(0,target)/432,normalizedWorldY(ground?274:core.get(1,target)+20),ground?'ground':elapsed===36?'ceiling':elapsed===50?'net':'wall');if(screen==='match'||screen==='demo'){buzz(ground?'superFloor':elapsed===36?'ceiling':elapsed===50?'net':'wall');if(ground)sound.clip('se_big_explosion',.55)}}if(screen==='match'&&core.get(6,0)===3)finish()}

function drawStory(now){const canvas=$('court'),c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,index=autoStory?demoStage:stage;art.backdrop(c,index,w,h,now/1000);art.court(c,w,h);const line=story?.[storyIndex];if(!line)return;const dialogRect=$('story-dialog').getBoundingClientRect(),rect=canvas.getBoundingClientRect(),limit=(dialogRect.top-rect.top)/rect.height*h;const feet=Math.min(h*.75,limit-12),height=Math.min(h*.44,feet*.72),ids=autoStory?['hamo',storyOpponent]:mode==='story'?[storyHero,storyOpponent]:names();art.stageTrophies(c,stageTrophyRewards(index),w,h,undefined,-1,feet);
 for(let i=0;i<2;i++){const active=ids[i]===line[0];let frame=line[2]==='excited'||line[2]==='happy'?5:line[2]==='ready'?0:0;if(i===0&&line[0]!==ids[0])frame=0;if(i===1&&line[0]!==ids[1])frame=0;art.actor(c,ids[i],w*(i?.76:.24),feet,Math.min(height*(active?1.03:.97),(feet-12)/art.actorScale(ids[i]),w<h?w*.44/art.actorAspect(ids[i]):Infinity),frame,{facing:i?-1:1,alpha:1,dim:!active,bob:active?Math.sin(now/180)*2:0,tilt:active&&line[2]==='surprised'?.04:0})}
 art.foreground(c,index,w,h,now/1000);
 const count=Math.min(line[1].length,Math.floor((now-storyAt)/24));$('dialogue').textContent=line[1].replace(/([!?。！？]+|(?<![.])\.(?![.]))[ \t]+/g,'$1\n').slice(0,count);if(count-dialogueBlip>=4){sound.speech(line[0]);dialogueBlip=count}
}
installTitleMotion($('title-logo'));
let logoBlink=false;const blinkImage=new Image();blinkImage.src='assets/brand/title-logo-blink.png';
function drawTitle(now){const blink=(now-titleAt)%4700>4510&&!matchMedia('(prefers-reduced-motion:reduce)').matches;if(blink!==logoBlink){logoBlink=blink;$('title-logo').src=blink?'assets/brand/title-logo-blink.png':'assets/brand/title-logo-2.png'}const canvas=$('title-art'),c=canvas.getContext('2d');const masterTheme=masterTitleUnlocked(saved)&&rewardOptions.title;if($('title').dataset.masterTheme!==String(masterTheme))$('title').dataset.masterTheme=String(masterTheme);if(masterTheme){art.backdrop(c,4,canvas.width,canvas.height,now/1000);heroes.forEach((id,i)=>art.actor(c,id,canvas.width*(.03+.94*(i+.5)/6),canvas.height*.895,Math.min(canvas.width*.11,canvas.height*.30),0,{facing:i<3?1:-1}));return}const im=art.images.get(canvas.height>canvas.width*1.25?'assets/brand/title-background-mobile.webp':'assets/brand/title-background.png');if(canvas.width/canvas.height>2.1){const scale=canvas.width/im.width,top=im.height*.22,bottom=im.height*.24,th=top*scale,bh=bottom*scale,middle=Math.max(1,canvas.height-th-bh);c.drawImage(im,0,top,im.width,im.height-top-bottom,0,th,canvas.width,middle);c.drawImage(im,0,0,im.width,top,0,0,canvas.width,th);c.drawImage(im,0,im.height-bottom,im.width,bottom,0,canvas.height-bh,canvas.width,bh)}else{const scale=Math.max(canvas.width/im.width,canvas.height/im.height);c.drawImage(im,(canvas.width-im.width*scale)/2,(canvas.height-im.height*scale)/2,im.width*scale,im.height*scale)}}
function renderMatch(now){const c=$('court').getContext('2d'),w=$('court').width,h=$('court').height,ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names(),index=screen==='demo'?demoStage:stage;const trophies=stageTrophyRewards(index);const time=now/1000,phase=core.get(17,0),superHit=phase>=3&&(phase<=5||phase<=8&&combat.masterGold?.[ids[core.get(19,0)]]),power=powerTrailOwner!==null||core.get(12,0)>0||superHit;while(trail.length&&time-trail[0].time>1.35)trail.shift();if(power){const x=visualCore.get(3,0)/432,y=art.worldY(visualCore.get(4,0),w,h)/h,prev=trail.at(-1);if(!prev||time-prev.time>=.012)trail.push({x,y,time,super:superHit});if(trail.length>80)trail.shift()}art.portraitForegroundOverlay=touch&&innerHeight>innerWidth&&innerWidth<650&&screen==='match';art.portraitGroundExtra=art.portraitForegroundOverlay?Math.round(w*innerHeight/innerWidth)-h:0;art.hudBottom=finishReplay?0:$('hud').getBoundingClientRect().height/$('court').getBoundingClientRect().height*h;art.match(c,visualCore,ids,index,time,{w,h,particles:trail,effects:combat,lastHitter,trophy:trophies.length?{items:trophies,age:time-trophyStartedAt}:null,rouletteEffects:screen==='match'&&roulette?.enabled?roulette.active:[],iceBrokenAt:screen==='match'&&roulette?.enabled?roulette.iceBrokenAt:[],onScreenImpact:kind=>{if(handled||paused||document.hidden)return;if(screen==='demo')demoImpactShown=true;if(kind==='glass'){sound.clip('se_glass_shatter_heavy',1);buzz('glass');combat.shakeAt=time;combat.shakePower=42}else{sound.clip('se_big_explosion',.8);buzz('screen')}}});$('hud').classList.toggle('super-cutin',phase===2);if(foregroundOverlay.hidden===Boolean(art.portraitForegroundOverlay))foregroundOverlay.hidden=!art.portraitForegroundOverlay;if(art.portraitForegroundOverlay){const ow=1280,oh=Math.round(ow*innerHeight/innerWidth);if(foregroundOverlay.width!==ow||foregroundOverlay.height!==oh){foregroundOverlay.width=ow;foregroundOverlay.height=oh}const front=foregroundOverlay.getContext('2d');front.clearRect(0,0,ow,oh);front.save();front.beginPath();front.rect(0,h-2,ow,oh-h+2);front.clip();art.groundLayer(front,index,ow,h,art.camera);front.restore();art.foreground(front,index,ow,oh,time,{x:art.camera.x||0,y:art.camera.y||0},'bottom')}

 drawRoulette(c,w,h,ids);
 const death=screen==='match'&&deathRun;
 const points=$('points'),vs=$('death-vs');
 if(points.hidden!==death)points.hidden=death;
 if(vs.hidden===death)vs.hidden=!death;
 const scoreText=scoreLabel(0)+' : '+scoreLabel(1);
 if(points.textContent!==scoreText)points.textContent=scoreText;
 const scale=String(Math.min(1,7/scoreText.length));
 if(points.style.scale!==scale)points.style.scale=scale;
 for(let i=0;i<2;i++){
  const n=i+1,health=$('health'+n),bar=health.parentElement;
  if(bar.hidden===death)bar.hidden=!death;
  if(death){
   const hp=String(core.get(44,i)),label=$('hp'+n);
   if(label.textContent!==hp)label.textContent=hp;
   health.parentElement.classList.toggle('critical',!classic&&Number(hp)>0&&Number(hp)<=25);if(health.style.width!==hp+'%')health.style.width=hp+'%';
  }
  const charge=core.get(7,i),fill=$('fill'+n),label=$('charge'+n);
  const text=charge===10?'MAX · 10 / 10':charge+' / 10';
  if(label.textContent!==text)label.textContent=text;
  if(fill.style.width!==charge*10+'%')fill.style.width=charge*10+'%';
  fill.classList.toggle('gold-ready',Boolean(charge===10&&(roulette?.gold?.[i]||combat.baseGold?.[ids[i]])));
  fill.parentElement.classList.toggle('max',charge===10);
 }
 const state=core.get(6,0);if(!handled){const message=state===4?'준비됐나요?':state===2?'다음 서브 · '+characters[ids[core.get(42,0)]].name:state===1?'멋진 랠리!':!classic&&state===0&&!phase&&rallyCount>=5?(rallyCount>=20?'전설의 랠리! ':rallyCount>=10?'멋진 랠리! ':'랠리 ')+rallyCount+'회':'';const text=screen==='demo'?'':message;if($('message').textContent!==text)$('message').textContent=text}if(screen==='match'&&voiceScore!==$('points').textContent){voiceScore=$('points').textContent;$('live').textContent=$('name1').textContent+' '+scoreLabel(0)+'점, '+$('name2').textContent+' '+scoreLabel(1)+'점'}
}
function frame(now){pollMatch();const delta=Math.min(.18,(now-last)/1000);last=now;if(art.ready){if(screen==='sponsor'){if(now-sponsorAt>3200)advanceSponsor()}else if(screen==='title'){if(!minigameFrame&&!$("audio-settings").open)drawTitle(now);if(now-titleAt>20000)showNextDemo()}else if(screen==='story'){drawStory(now);if(autoStory&&now-storyAt>Math.max(2800,story[storyIndex][1].length*80)){nextLine()}}else if(screen==='match'||screen==='demo'){now=matchClock(now);if(!paused&&!handled||screen==='demo'){acc=now/1000<combat.hitStopUntil?0:acc+delta*(screen==='match'?storySpeed(matchDifficulty):1);let ticks=0;while(acc>=.04&&ticks++<6){if(art.screenImpact?.until>now/1000&&core.get(6,0)===2&&core.get(11,0)>=29){acc=0;break}tick();acc-=.04;if(handled||paused){acc=0;break}if(now/1000<combat.hitStopUntil){acc=0;break}}}if(!paused||screen==="demo"||pauseNeedsPaint){renderMatch(now);pauseNeedsPaint=false}if(finishReplay){if((demoImpactShown&&!art.screenImpact&&core.get(17,0)===0)||now-demoAt>30000)finishReplay()}else if(screen==='demo'&&now-demoAt>20000&&demoImpactShown&&!art.screenImpact&&core.get(17,0)===0){demoStage=(demoStage+1)%stages.length;if(demoStage===0){demoGold=!demoGold;demoMinigame=0;}sponsors()}}else if(screen==='ending'){endingPlayer.render(now)}else if(screen==='selection'){const bg=$('selection-backdrop'),ctx=bg.getContext('2d');if(bg.width!==innerWidth||bg.height!==innerHeight){bg.width=innerWidth;bg.height=innerHeight}art.backdrop(ctx,mode==='story'?stage:Number($('court-select').value),bg.width,bg.height,now/1000);const ids=names();art.portrait($('portrait1'),ids[0],now/1000);art.portrait($('portrait2'),ids[1],now/1000,0,-1)}}requestAnimationFrame(frame)}
let minigameFrame,demoMinigame=-1,minigameDemoTimer;
// Nested reward previews leave the title screen mounted.
document.addEventListener('close',event=>{
 if(screen==='title'&&event.target instanceof HTMLDialogElement)titleAt=performance.now();
},true);
function showNextDemo(){
 if(screen!=='title'||minigameFrame||document.hidden||document.querySelector('dialog[open]'))return;
 if(demoMinigame===5){demoMinigame=-1;openCards(true);return}
 if(demoMinigame<0){intro(demoStage,startDemo,true);return;}
 sound.stopVoices();sound.setPaused(true);
 const frame=document.createElement('iframe');
 frame.demoResources={images:art.images,frames:art.frames,layers:art.layers,dronePaths:art.dronePaths,parts:art.foregroundParts,createCore:art.movieCore};
 frame.title='미니게임 데모';frame.tabIndex=-1;
 frame.src='./minigames/?demo='+demoMinigame+'&v=release169';
 frame.allow='autoplay; fullscreen; gamepad';
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#f6f2df';
 minigameFrame=frame;
 frame.onload=()=>frame.contentWindow?.focus();
 (document.fullscreenElement||document.body).append(frame);
 // A stalled load returns to the title but never counts as a played demo.
 minigameDemoTimer=setTimeout(()=>{if(minigameFrame===frame){closeMini();sound.setPaused(false);home()}},90000);
}
function closeMini(){
 clearTimeout(minigameDemoTimer);minigameDemoTimer=null;
 const frame=minigameFrame;if(!frame)return;
 minigameFrame=null;frame.onload=null;frame.hidden=true;frame.style.display='none';
 window.focus();document.body.tabIndex=-1;document.body.focus({preventScroll:true});
 if(document.fullscreenElement){
  frame.demoResources=null;frame.onload=()=>frame.remove();frame.src='about:blank';
 }else frame.remove();
}
function finishMinigameDemo(){
 if(!minigameFrame)return;
 clearTimeout(minigameDemoTimer);
 closeMini();
 demoMinigame++;
 sound.setPaused(false);sponsors();
}
function openMinigames(){
 if(!document.fullscreenElement){location.assign('./minigames/?v=release169');return;}
 if(minigameFrame)return;
 sound.stopVoices();sound.setPaused(true);
 const frame=document.createElement('iframe');
 frame.title='미니게임';
 frame.src='./minigames/?v=release169';
 frame.allowFullscreen=true;
 frame.allow='autoplay; fullscreen; gamepad';
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#f6f2df';
 minigameFrame=frame;
 frame.onload=()=>frame.contentWindow.focus();
 document.fullscreenElement.append(frame);
}
window.addEventListener('message',event=>{
 if(!minigameFrame||event.origin!==location.origin||event.source!==minigameFrame.contentWindow)return;
 if(event.data==='minigames:demo-ready'&&minigameFrame.demoResources&&demoMinigame>=0){
  clearTimeout(minigameDemoTimer);minigameDemoTimer=null;return;
 }
 if(event.data==='minigames:demo-complete'&&minigameFrame.demoResources){finishMinigameDemo();return;}
 if(event.data!=='minigames:return')return;
 clearTimeout(minigameDemoTimer);
 closeMini();
 sound.setPaused(false);home();$('title-minigames').focus();
});
for(const [id,action] of Object.entries({'title-start':()=>{deathRun=false;mode='story';openSelection()},'title-cardbook':openCards,'title-minigames':openMinigames,'title-deathmatch':()=>{if(deathmatchUnlocked(saved)){deathRun=true;mode='story';openSelection()}},'title-ending':()=>showEndingGallery(),'title-achievements':()=>showChallenges(),'demo-start':showNextDemo}))$(id).onclick=()=>{sound.unlock();if(armedTitle===$(id)){sound.tone(790,.08);action()}else{armTitle($(id));$(id).focus({preventScroll:true});sound.tone(590,.05);buzz(5)}};
$('sponsor-skip').onclick=()=>{sound.unlock();advanceSponsor()};$('sponsor-logo').addEventListener('pointerdown',()=>sound.unlock());$('selection-home').onclick=home;$('home').onclick=e=>{e.preventDefault();if(core)home()};$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){sound.unlock();setMode(b.dataset.mode)}};$('select-side').onclick=()=>{side=1-side;updateSelection()};$('start').onclick=start;$('story-dialog').onclick=nextLine;$('story-skip').onclick=()=>{if(autoStory){home();return}const fn=storyDone;story=null;fn?.()};$('game-select').onclick=openSelection;$('result-select').onclick=openSelection;$('pause-select').onclick=openSelection;$('pause').onclick=()=>pause();$('resume').onclick=()=>pause(false);$('ending-home').onclick=()=>{stage=0;home()};
const volumeKey='hamo-ayo-web.sound-levels';
const [musicSlider,effectsSlider]=[$('music-volume'),$('effects-volume')];
try{
 const savedVolume=JSON.parse(localStorage.getItem(volumeKey)||'{}');
 if(Number.isFinite(savedVolume.music))musicSlider.value=savedVolume.music;
 if(Number.isFinite(savedVolume.effects))effectsSlider.value=savedVolume.effects;
}catch{}
function applyVolume(){
 const music=Number(musicSlider.value),effects=Number(effectsSlider.value);
 $('music-value').textContent=music+'%';$('effects-value').textContent=effects+'%';
 sound.setLevels(music/100,effects/100);
}
applyVolume();
for(const slider of [musicSlider,effectsSlider])slider.oninput=()=>{
 applyVolume();
 try{localStorage.setItem(volumeKey,JSON.stringify({music:Number(musicSlider.value),effects:Number(effectsSlider.value)}))}catch{}
};
const testEffects=[
 ...['나뭇잎','벚꽃잎','간식','동전','반딧불'].map((name,stage)=>['pickup-'+stage,name+' 획득',()=>sound.pickup(stage)]),
 ['roulette-tick','룰렛 회전',()=>sound.rouletteTick()],
 ['roulette-confirm','룰렛 결과 확정',()=>sound.rouletteConfirm()],
 ['receive','일반 서브 / 리시브',()=>sound.receive(false)],
 ['power','파워샷',()=>sound.receive(true)],
 ['floor','공이 바닥에 닿는 소리',()=>sound.ballImpact('floor')],
 ['jump','점프',()=>sound.jump(true)],
 ['attack','공격',()=>sound.action(false)],
 ['dive','다이빙',()=>sound.action(true,true)],
 ['gauge','게이지 충전 완료',()=>sound.clip('se_gauge_full_chime',.7)],
 ['counter','반격 성공',()=>sound.praise()],
 ['launch','초필살기 발사',()=>sound.clip('se_fire_shot_launch',.45)],
 ['impact','초필살기 충돌',()=>sound.clip('se_big_explosion',.55)],
 ...heroes.map(id=>[id,characters[id].skill+' · '+characters[id].name,()=>sound.clip(id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call',.75)])
];
for(const [value,label] of testEffects)$('sound-test-fx').add(new Option(label,value));
$('open-settings').onclick=()=>{
 if(screen==='match'&&!handled)pause(true);
 $('sound-test').hidden=true;
 $('audio-settings').showModal();
};
$('audio-settings-close').onclick=()=>$('audio-settings').close();
$('audio-settings').onclose=()=>{previewRequest++;$('audio-settings').classList.remove('listening');$('audio-settings').querySelector('h2').textContent='소리 설정';sound.stopPreview();sound.stopVoices();sound.setPaused(paused);titleAt=performance.now();};
$('show-sound-test').onclick=()=>{
 const tracks=$('sound-test-track');tracks.replaceChildren(new Option('타이틀','title-jinju.mp3'));
 for(const [i,location] of stages.entries()){

  const unlocked=saved.cleared>=i+1;
  const option=new Option(location.court+(unlocked?'':' · 클리어로 해금'),'stage-'+(i+1)+'.mp3');
  option.disabled=!unlocked;tracks.add(option);
 }
 const endingTracks=[
  ['기본 엔딩','ending-jinju.wav',heroes.some(id=>endingUnlocked(saved,id)||webQuests().endings.includes(id)||epilogueUnlocked(id))],
  ['다 같이 진주 한 바퀴','final-journey-arc.wav',finalEndingUnlocked(saved)]
 ];
 for(const [name,file,unlocked] of endingTracks){
  const option=new Option(name+(unlocked?'':' · 클리어로 해금'),file);
  option.disabled=!unlocked;
  tracks.add(option);
 }
 $('sound-test').hidden=false;sound.setPaused(true);$('audio-settings').classList.add('listening');$('audio-settings').querySelector('h2').textContent='사운드 테스트';$('sound-test-track').focus();
};
$('sound-test-play').onclick=()=>{previewRequest++;sound.stopVoices();sound.unlock();sound.previewTrack($('sound-test-track').value);};
let previewRequest=0;
$('sound-test-stop').onclick=()=>{previewRequest++;sound.stopPreview();sound.stopVoices();};
$('sound-test-fx-play').onclick=async()=>{const request=++previewRequest,selected=$('sound-test-fx').value;
 sound.stopVoices();await sound.unlock();
 if(request!==previewRequest||!$('audio-settings').open||document.hidden)return;
 testEffects.find(([id])=>id===selected)?.[2]();};
$('vibration-toggle').hidden=true;
async function fullscreen(){if(screen==="sponsor")sponsorAt=performance.now();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
const fullscreenButton=$('fullscreen');fullscreenButton.hidden=!document.fullscreenEnabled;fullscreenButton.onclick=fullscreen;
$('help').onclick=()=>{sound.unlock();if(screen==='match'&&!handled)pause(true);$('help-dialog').showModal()};$('help-close').onclick=()=>$('help-dialog').close();$('help-dialog').addEventListener('click',e=>{if(e.target===$('help-dialog'))$('help-dialog').close()});$('retry').onclick=()=>location.reload();
for(const b of document.querySelectorAll('.touch-pad [data-key]')){b.addEventListener('pointerdown',e=>{if(b.classList.contains('attack')&&consumeRouletteAttack(b.dataset.key==='Enter'?1:0)){e.preventDefault();return}if(screen!=='match'||paused||handled)return;e.preventDefault();sound.unlock();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{key:b.dataset.key,button:b});if(b.dataset.key==='Space'||b.dataset.key==='Enter')edges.add(b.dataset.key);b.classList.add('pressed');buzz(5)});const release=e=>{const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(p&&![...pointers.values()].some(other=>other.button===p.button))p.button.classList.remove('pressed')};for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,release)}
for(const [side,id] of ['pad1','pad2'].entries()){
 const pad=$(id),stick=document.createElement('div'),knob=document.createElement('span');
 stick.className='analog-stick';stick.setAttribute('aria-label','원형 스틱. 위로 밀어 점프하고 손을 뗀 뒤 다시 터치하면 초필살기');const hint=document.createElement('small');hint.className='analog-hint';hint.textContent='↑ 재터치 · ↔ 두 번 다이빙';stick.append(knob,hint);pad.append(stick);
 const letters=side?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','Space'];
 let pointer=null, draggedUp=false, retapUntil=0, horizontalTap=null, draggedHorizontal=0;
 const release=()=>{if(pointer!==null)pointers.delete(pointer);pointer=null;draggedUp=false;draggedHorizontal=0;knob.style.transform='';};
 analogs.set(id,()=>{release();retapUntil=0;horizontalTap=null;hint.hidden=mode!=='local';});
 const drag=event=>{
  if(pointer!==event.pointerId)return;
  const box=stick.getBoundingClientRect(),x=(event.clientX-box.left-box.width/2)/(box.width/2),y=(event.clientY-box.top-box.height/2)/(box.height/2);
  if(event.type==='pointermove'){
   if(y<-.55)draggedUp=true;
   if(Math.abs(x)>.28&&Math.abs(x)>Math.abs(y))draggedHorizontal=x<0?1:2;
  }
  const distance=Math.max(1,Math.hypot(x,y));
  knob.style.transform='translate('+x/distance*box.width*.31+'px,'+y/distance*box.height*.31+'px)';
  const directions=[];if(Math.abs(x)>.28)directions.push(letters[x<0?0:1]);if(y<-.55)directions.push(letters[2]);else if(y>.28)directions.push(letters[3]);
  if(directions.length){
   const bits=directions.reduce((mask,key)=>mask|(1<<letters.indexOf(key)),0);
   recentTouchDirection[side]={bits,until:performance.now()+450};
  }
  pointers.set(pointer,{directions,button:stick});
 };
 stick.onpointerdown=event=>{
  if(screen!=='match'||paused||handled||pointer!==null)return;
  event.preventDefault();sound.unlock();pointer=event.pointerId;stick.setPointerCapture(pointer);
  const trigger=mode==='local'&&performance.now()<retapUntil;
  retapUntil=0;
  if(trigger){
   pointers.delete('dive-'+id);
   pointers.set('super-'+id,{directions:[letters[2]],button:stick});
   edges.add(letters[4]);
   horizontalTap=null;
  }else{
   const box=stick.getBoundingClientRect();
   const x=(event.clientX-box.left-box.width/2)/(box.width/2);
   const y=(event.clientY-box.top-box.height/2)/(box.height/2);
   const direction=Math.abs(x)>.16&&Math.abs(x)>=Math.abs(y)*.65?(x<0?1:2):0;
   const now=performance.now();
   const retapDirection=direction||horizontalTap?.dragDirection;
   if(mode==='local'&&retapDirection&&horizontalTap?.direction===retapDirection&&now-horizontalTap.at<=450){
    pointers.set('dive-'+id,{direction:retapDirection,until:now+450});
    horizontalTap=null;
   }else horizontalTap=direction?{direction,at:now}:null;
   drag(event);
  }
 };
 stick.onpointermove=drag;
 stick.onpointerup=event=>{
  if(pointer!==event.pointerId)return;
  retapUntil=draggedUp?performance.now()+450:0;
  const recent=recentTouchDirection[side];
  const now=performance.now();
  if(recent&&now<recent.until){
   recent.until=now+450;
  }
  if(!draggedUp&&draggedHorizontal)
   horizontalTap={direction:draggedHorizontal,dragDirection:draggedHorizontal,at:now};
  release();
 };
 stick.onpointercancel=stick.onlostpointercapture=event=>{
  if(pointer!==event.pointerId)return;
  retapUntil=0;
  recentTouchDirection[side]=null;
  release();
 };
}
window.addEventListener('keydown',e=>{if(minigameFrame){
 if(['Enter','Escape','Space'].includes(e.code)){
  e.preventDefault();
  if(!e.repeat&&minigameFrame.demoResources){closeMini();sound.setPaused(false);home()}
 }
 return;
}
if(pendingPrizes||document.querySelector('#prize-show[open]')||screen==='cardbook'||finishReplay)return;if($('reward-popup').open||$('audio-settings').open||$('help-dialog').open||$('achievements-dialog').open||$('ending-gallery').open)return;if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(screen==='loading')return;if(screen!=='match'&&e.target.closest('#screen-controls,header')&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)e.target.closest('button,a')?.click();return}if(e.repeat&&['Space','Enter','Escape'].includes(e.code)){e.preventDefault();return}if(screen==='sponsor'){if(['Enter','Space','Escape'].includes(e.code)){e.preventDefault();sound.unlock();advanceSponsor()}return}if(screen==='title'){const choices=[...document.querySelectorAll('.title-actions button:not([hidden])')];if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){e.preventDefault();const index=choices.indexOf(document.activeElement),direction=['ArrowUp','KeyW'].includes(e.code)?-1:1;const selected=choices[(index+direction+choices.length)%choices.length];selected.focus({preventScroll:true});armTitle(selected);sound.tone(580,.035)}else if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat){sound.unlock();(choices.includes(document.activeElement)?document.activeElement:$('title-start')).click()}}return}if(screen==='ending'){if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)endingPlayer.next()}if(e.code==='Escape')endingPlayer.credits();return}if(screen==='story'){if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)nextLine()}if(e.code==='Escape'){e.preventDefault();$('story-skip').click()}return}if(screen==='demo'){if(['Enter','Space','Escape'].includes(e.code)){e.preventDefault();sound.unlock();home()}return}if(screen==='selection'){if(e.code==='Escape'){home();return}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){e.preventDefault();const cols=getComputedStyle($('roster')).gridTemplateColumns.split(' ').length;const delta=['ArrowLeft','KeyA'].includes(e.code)?-1:['ArrowRight','KeyD'].includes(e.code)?1:['ArrowUp','KeyW'].includes(e.code)?-cols:cols;cursor=(cursor+delta+6)%6;$('roster').children[cursor]?.focus({preventScroll:true})}else if(['Enter','Space'].includes(e.code)&&!e.target.closest('button:not(.character-card),a')){e.preventDefault();if(!e.repeat){if(e.target.closest('.character-card'))e.target.closest('.character-card').click();else start()}}return}if(screen==='match'){if((paused||handled)&&e.target.closest('button,a')&&['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)e.target.closest('button,a').click();return}if(!e.repeat&&['Space','Enter'].includes(e.code)&&consumeRouletteAttack(e.code==='Enter'?1:0)){e.preventDefault();return}if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return}if(['KeyA','KeyD','KeyW','KeyS','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code)){e.preventDefault();if(!paused&&!handled&&!e.repeat){keys.add(e.code);
 const opposite={KeyA:'KeyD',KeyD:'KeyA',KeyW:'KeyS',KeyS:'KeyW',ArrowLeft:'ArrowRight',ArrowRight:'ArrowLeft',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'}[e.code];
 if(opposite)edges.delete(opposite);
 edges.add(e.code)
sound.unlock()}}}});
window.addEventListener('keyup',e=>{keys.delete(e.code)});window.addEventListener('blur',()=>{clearInput();if(screen==='match'&&!handled)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden){previewRequest++;clearInput();sound.stopVoices();sound.testMusic.pause();if(screen==='match'&&!handled)pause(true)}if(['match','demo','title','story','selection','ending'].includes(screen)&&!minigameFrame){sound.syncMusic();sound.syncSurf()}last=performance.now();acc=0});
$('court-shell').addEventListener('pointerdown',e=>{if(screen==='demo'){sound.unlock();home()}});
for(const [i,s] of stages.entries()){const option=document.createElement('option');option.value=i;option.textContent=`${i+1} · ${s.court}`;$('court-select').append(option)}

function stageTrophyDisplay(index){
 const choice=rewardOptions.trophyDisplay;
 const highest=[7,6,5].find(collectionMedalUnlocked)??0;
 return rewardOptions.stageTrophies[index]??{
  regular:rewardOptions.trophy&&['highest','all','2','3','4'].includes(choice)?choice:'off',
  team:rewardOptions.trophy?(choice==='all'?highest:Number(choice)>=5?Number(choice):0):0
 };
}
function stageTrophyRewards(index){
 const {regular,team}=stageTrophyDisplay(index);
 const candidates=index===0?['hamo','ayo']:[stages[index].opponent];
 const trophies=candidates.flatMap(id=>{
  const highest=stageBadgeRank(id,index);
  if(highest<2||regular==='off')return [];
  if(regular==='all')return Array.from({length:highest-1},(_,i)=>({id,rank:highest-i}));
  const rank=regular==='highest'?highest:Number(regular);
  return rank>=2&&rank<=highest?[{id,rank}]:[];
 });
 if(team>=5&&collectionMedalUnlocked(team))trophies.unshift({id:null,rank:team});
 return trophies;
}
function stageBadgeRank(id,index){
 const bit=1<<index;
 return saved.masterRoutes[id]&bit?4:saved.hardRoutes[id]&bit?3:
  saved.deathmatchRoutes[id]&bit?2:saved.routes[id]>index?1:0;
}
const collectionTrophyName=rank=>collectionMedals[rank].replace(/ ?메달$/,' 트로피');
const collectionMedals={2:'동색 메달',3:'은색 메달',4:'황금 메달',5:'옥메달',6:'사파이어 메달',7:'다이아몬드 메달'};
function collectionMedalUnlocked(rank){
 return heroes.every(id=>stages.every((_,index)=>stageBadgeRank(id,index)>=rank-3));
}
function reflectPreview(image){
 if(image.dataset.reflecting)return;
 image.dataset.reflecting='1';
 const canvas=document.createElement('canvas');
 canvas.style.cssText='position:fixed;pointer-events:none;z-index:10';
 image.closest('dialog').append(canvas);
 const paint=()=>{
  if(!image.isConnected||!image.closest('dialog')?.open||!image.classList.contains('glint-active')){
   canvas.remove();delete image.dataset.reflecting;return;
  }
  const r=image.getBoundingClientRect();
  if(image.src.includes('troph')&&image.naturalWidth){
   const scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);
   const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   canvas.style.left=(r.left+(r.width-w)/2)+'px';canvas.style.top=(r.top+(r.height-h)/2)+'px';
   const c=canvas.getContext('2d'),t=performance.now()/1000;
   c.clearRect(0,0,w,h);c.save();c.drawImage(image,0,0,w,h);c.globalCompositeOperation='source-in';
   const x=((t%3)/2*2-0.45)*w,band=c.createLinearGradient(x-w*.16,0,x+w*.24,h*.12);
   for(const [a,color] of [[0,'#fff0'],[.5,'#ffffeacc'],[1,'#fff0']])band.addColorStop(a,color);
   c.fillStyle=band;c.fillRect(0,0,w,h);c.restore();
   for(let i=0;i<8;i++){
    const radius=Math.min(w,h)*.065*Math.max(0,Math.sin(t*4+i*2.4))**6;
    c.save();c.translate(w*(.21+i*.311% .58),h*(.18+i*.237% .65));c.rotate(t*.5);
    c.fillStyle='#fffde8';c.shadowBlur=radius*.6;c.shadowColor='#ffdf76';c.beginPath();
    for(let j=0;j<8;j++){const d=j%2?radius*.2:radius;c.lineTo(Math.cos(j*Math.PI/4)*d,Math.sin(j*Math.PI/4)*d)}
    c.fill();c.restore();
   }
   requestAnimationFrame(paint);return;
  }
  const size=Math.round(Math.min(r.width,r.height));
  if(size>0){
   if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size;
   canvas.style.left=(r.left+(r.width-size)/2)+'px';canvas.style.top=(r.top+(r.height-size)/2)+'px';
   const c=canvas.getContext('2d');c.clearRect(0,0,size,size);art.medalGlint(c,size/2,size/2,size);
  }
  requestAnimationFrame(paint)
 };
 requestAnimationFrame(paint)
}
function rewardZoomButton(image){
 const button=document.createElement('button');
 button.type='button';button.className='reward-zoom-button';
 button.setAttribute('aria-label',image.alt+' 확대');
 button.append(image);
 if(image.classList.contains('collection-medal-icon')&&Number(image.dataset.rank)>=4)button.classList.add('reward-medal-shine');
 button.onclick=()=>{
  const dialog=$('reward-zoom'),large=$('reward-zoom-image');
  $('reward-zoom-title').textContent=image.alt;
  large.src=image.src;large.classList.toggle('glint-active',image.dataset.rank===undefined||Number(image.dataset.rank)>=4);large.alt=image.alt;large.style.filter=image.style.filter;if(large.classList.contains('glint-active'))reflectPreview(large);
  dialog.showModal();
 };
 return button;
}
function collectionMedalImage(rank){
 const image=document.createElement('img');
 image.src=collectionMedalPath(rank);image.dataset.rank=rank;image.alt=collectionMedals[rank];image.className='collection-medal-icon';
 return image;
}
function rewardSelect(label,options,selected,onChange){
 const wrapper=document.createElement('label'),select=document.createElement('select');
 for(const [value,name,locked] of options){
  const option=new Option(name,value);option.disabled=Boolean(locked);select.add(option);
 }
 select.value=String(selected);
 select.onchange=()=>{onChange(select.value);syncStoryRewards();saveRewardOptions()};
 wrapper.append(label+' ',select);return wrapper;
}
function selectedMedal(id){
 const value=rewardOptions.outfits[id];
 const rank=value===true?(masterRewardsUnlocked(saved,id)?4:3):Number(value)||0;
 return rank>=2&&rank<=7&&wearableMedalUnlocked(id,rank)?rank:0;
}
function medalSelection(id){
 return rewardSelect('착용 메달',[[0,'착용 안 함'],...Object.entries(collectionMedals).map(([rank,name])=>{
  const locked=!wearableMedalUnlocked(id,Number(rank));
  return [rank,name+(locked?' · 미획득':''),locked];
 })],selectedMedal(id),value=>{rewardOptions.outfits[id]=Number(value)});
}
function collectionCondition(rank){
 return '6명 모두 전 스테이지를 난이도 '+(rank-2)+' 이상으로 클리어';
}
function wearableMedalUnlocked(id,rank){
 return rank>=5?collectionMedalUnlocked(rank):medalColumn(saved,id,stages)[6].rank>=rank;
}
function storyRewardSnapshot(id,index){
 const bit=1<<index;
 const host=minigameHosts.indexOf(id);
 return {
  own:medalColumn(saved,id,stages)[6].rank,rank:stageBadgeRank(id,index),hard:Boolean(saved.miniBasic&bit),endless:Boolean(saved.miniHard&bit),
  face:saved.routes[id]>=5,epilogue:epilogueUnlocked(id),ending:endingUnlocked(saved,id),
  ribbon:Boolean(saved.hardRoutes[id]),master:masterRewardsUnlocked(saved,id),
  title:masterTitleUnlocked(saved),deathmatch:deathmatchUnlocked(saved),final:finalEndingUnlocked(saved),
  collection:[5,6,7].filter(collectionMedalUnlocked),
  characterPick:host>=0&&minigameCharacterSelectUnlocked(saved,host),
  friends:heroes.filter(hero=>available(saved,hero,true))
 };
}
let pendingPrizes=null;
function questPopup(message,id){
 if(pendingPrizes){pendingPrizes.details=()=>questPopup(message,id);return}
 const item=document.createElement('li');item.textContent=message;$('reward-popup-list').replaceChildren(item);
 const canvas=document.createElement('canvas');canvas.width=180;canvas.height=160;art.portrait(canvas,id,0,5);
 $('reward-popup-art').replaceChildren(canvas);$('reward-popup').showModal()
}
function celebrateStoryRewards(before,id,index,goal){
 const after=storyRewardSnapshot(id,index),items=$('reward-popup-list');
 const rewards=goal?[goal]:[];
 if(after.own>before.own)rewards.push(characters[id].name+' 완주 '+collectionMedals[after.own]);
 if(after.rank>before.rank)rewards.push((index+1)+'스테이지 '+characters[opponentFor(id,stages[index].opponent)].name+' '+['','참가 배지','동색 메달과 트로피','은색 메달과 트로피','황금 메달과 트로피'][after.rank]);
 const names={
  hard:'해당 미니게임 · 어려움',endless:'해당 미니게임 · 엔들리스',
  face:characters[id].name+' 얼굴 공',epilogue:'후일담과 일러스트 PNG 저장',ending:'캐릭터 기본 엔딩',
  ribbon:'은빛 리본',master:'황금 리본과 황금 필살기',title:'특별 타이틀 테마',
  deathmatch:'데스매치',final:'최종 엔딩',characterPick:'담당 미니게임 · 캐릭터 선택'
 };
 for(const [key,label] of Object.entries(names)){
  if(after[key]&&!before[key]&&(key!=='ribbon'||!after.master))rewards.push(label);
 }
 const newMedals=after.collection.filter(rank=>!before.collection.includes(rank));
 for(const rank of newMedals)rewards.push(collectionMedals[rank]+'과 '+collectionTrophyName(rank));
 for(const friend of after.friends)if(!before.friends.includes(friend))rewards.push(characters[friend].name+' · 스토리에서 선택 가능');
 if(!rewards.length)return;
 items.replaceChildren(...rewards.map(label=>{
  const item=document.createElement('li');item.textContent=label;return item;
 }));
 const artwork=$('reward-popup-art');artwork.replaceChildren();
 const prize=(node,name)=>{const fig=document.createElement('figure'),label=document.createElement('figcaption');label.textContent=name;fig.append(node,label);artwork.append(fig)};
 const pic=(src,label,rank)=>{const im=new Image();im.src=src;im.alt=label;im.style.filter=trophyFinish[rank]||'none';prize(im,label)};
 if(after.rank>before.rank){
  const rival=opponentFor(id,stages[index].opponent);
  prize(stageMedal(index,after.rank,id),characters[rival].name+' '+(collectionMedals[after.rank]||'참가 배지'));
  if(after.rank>=2)pic('assets/brand/trophy-'+id+'.webp',characters[id].name+' 트로피',after.rank);
 }
 if(after.face&&!before.face)pic('assets/brand/orb-'+id+'.webp',characters[id].name+' 얼굴 공');
 for(const friend of after.friends)if(!before.friends.includes(friend)){const cv=document.createElement('canvas');cv.width=180;cv.height=180;art.portrait(cv,friend,0,5);prize(cv,characters[friend].name+' 합류!')}
 if(after.own>before.own)prize(stageMedal(5,after.own,id),characters[id].name+' 완주 '+collectionMedals[after.own]);
 for(const rank of newMedals){
  const trophy=document.createElement('img');trophy.src=collectionTrophyPath(rank);trophy.alt=collectionTrophyName(rank);trophy.className='collection-medal-icon';
  prize(collectionMedalImage(rank),collectionMedals[rank]);prize(trophy,collectionTrophyName(rank));
 }
 const dialog=$('reward-popup');
 if(pendingPrizes){
  for(const fig of artwork.children)pendingPrizes.push([fig.querySelector('.relief-medal img')||fig.firstElementChild,fig.lastElementChild.textContent]);
  artwork.replaceChildren();pendingPrizes.details=()=>{if(items.children.length)dialog.showModal()};return
 }
 dialog.showModal();
 dialog.addEventListener('close',()=>$('result-next').focus({preventScroll:true}),{once:true});
}
function stageMedal(index,rank,id=storyHero){
 const medal=document.createElement('span');medal.className='gold-stage-medal';
 medal.dataset.rank=String(rank);medal.textContent=String(index+1);medal.setAttribute('aria-hidden','true');
 if(rank>=1){
  const icon=document.createElement('img');icon.alt='';icon.src=rank===1?'assets/brand/stage-medal.webp':'assets/brand/medal-'+(index===5?id:opponentFor(id,stages[index].opponent))+'.webp';
  icon.style.filter=trophyFinish[rank]||'none';medal.classList.add("relief-medal");medal.replaceChildren(icon);
 }
 return medal;
}
function showRewardPreview(id,index,rank,rival=false){
 const dialog=$('medal-detail'),court=$('reward-preview-stage'),canvas=$('reward-preview-scene');
 const ctx=canvas.getContext('2d'),image=$('reward-preview-image');
 const modeButtons=[...dialog.querySelectorAll('[data-preview-kind]')];
 if(image.parentElement.tagName!=='BUTTON'){
  const slot=image.parentElement;
  slot.append(rewardZoomButton(image));
 }
 const rankButtons=[...dialog.querySelectorAll('[data-preview-rank]')];
 const labels={2:'동',3:'은',4:'금',5:'옥',6:'사파이어',7:'다이아몬드'};
 const previewArt=new Artwork();
 let previewFrame;
 dialog.addEventListener('close',()=>cancelAnimationFrame(previewFrame),{once:true});
 previewArt.images=art.images;
 previewArt.layers=art.layers;
 previewArt.dronePaths=art.dronePaths;
 let kind='medal';
 court.replaceChildren(...stages.map((stage,i)=>new Option((i+1)+' · '+stage.court,i)));
 court.value=index;
 function render(){
  const stage=Number(court.value),earned=stageBadgeRank(id,stage);
  const subject=rival&&kind==='medal'?opponentFor(id,stages[stage].opponent):id;
  const gem=rank>=5;
  $('reward-preview-condition').textContent=gem?collectionCondition(rank):!rival&&kind==='medal'?'전 스테이지 난이도 '+(rank+1)+' 이상 완주':'선택한 스테이지를 난이도 '+(rank+1)+' 이상으로 클리어';
  const w=canvas.width,h=canvas.height;
  $('medal-detail-title').textContent=characters[subject].name+' · 보상 미리보기';
  for(const button of modeButtons)button.setAttribute('aria-pressed',button.dataset.previewKind===kind);
  for(const button of rankButtons){
   const value=Number(button.dataset.previewRank);
   button.setAttribute('aria-pressed',value===rank);
   button.replaceChildren(labels[value],rewardStatus('',value>=5?collectionMedalUnlocked(value):!rival&&kind==='medal'?wearableMedalUnlocked(id,value):earned>=value));
  }
  cancelAnimationFrame(previewFrame);ctx.clearRect(0,0,w,h);
  if(kind==='medal'){
   art.actor(ctx,subject,w/2,h*.94,Math.min(h*.83/art.actorScale(subject),w*.78/art.actorAspect(subject)),0,
    {facing:subject==='powerduk'?-1:characters[subject].base||1,medalRank:rank});
  }else{
   previewArt.backdrop(ctx,stage,w,h);
   const baseY=previewArt.sceneFrame(w,h).floorTop+h*.12;
   const still=ctx.getImageData(0,0,w,h);
   let last=-100;
   function animate(t){
    if(!dialog.open||kind!=='trophy')return;
    if(t-last>=40){ctx.putImageData(still,0,0);previewArt.trophy(ctx,subject,w,h,undefined,-1,Infinity,rank,baseY);last=t}
    previewFrame=requestAnimationFrame(animate);
   }
   previewFrame=requestAnimationFrame(animate);
  }
  const label=labels[rank]+(kind==='medal'?'메달':' 트로피');
  image.src=gem?(kind==='medal'?collectionMedalPath(rank):collectionTrophyPath(rank)):'assets/brand/'+kind+'-'+subject+'.webp';
  image.dataset.rank=rank;image.classList.toggle('glint-active',rank>=4);if(rank>=4)reflectPreview(image);image.alt=characters[subject].name+' '+label;
  image.style.filter=trophyFinish[rank]??'none';
  image.parentElement.setAttribute('aria-label',image.alt+' 확대');
  canvas.setAttribute('aria-label',image.alt+' 적용 모습');
 }
 court.onchange=render;
 for(const button of modeButtons)button.onclick=()=>{kind=button.dataset.previewKind;render()};
 for(const button of rankButtons)button.onclick=()=>{rank=Number(button.dataset.previewRank);render()};
 render();
 dialog.showModal();
}
function attachStageMedals(canvas,id,side){
 const parent=canvas.parentElement;
 parent.querySelector('.route-medals')?.remove();
 if(side&&mode==='story')return;
 const row=document.createElement('span');
 row.className='route-medals';
 medalColumn(saved,id,stages).forEach(({id:owner,rank},slot)=>{
  if(!rank)return;
  const icon=slot?stageMedal(slot===6?5:slot-1,rank,id):collectionMedalImage(rank);
  icon.style.gridRow=slot+1;
  icon.removeAttribute('aria-hidden');
  icon.setAttribute('aria-label',(slot===6?'완주 ':slot?slot+'스테이지 ':'단체 ')+(owner?characters[owner].name+' ':'')+(collectionMedals[rank]||'배지'));
  if(rank>=2){
   const wrap=document.createElement('span');wrap.className=rank>=4?'medal-glint':'medal-glint matte';wrap.style.gridRow=slot+1;wrap.style.setProperty('--lag',(-slot*.14)+'s');wrap.append(icon);row.append(wrap)
  }else row.append(icon);
 });
 parent.append(row);
}
function showStageBadgeAward(index,previous,current){
 const award=$('result-stage-badge');
 award.replaceChildren();award.hidden=current<=previous;
 if(award.hidden)return;
 const label=document.createElement('strong');
 label.textContent=(index+1)+'스테이지 '+['','참가','동색','은색','황금'][current]+' 배지 획득!';
 award.append(stageMedal(index,current),label);
}
function rewardStatus(label,unlocked){
 const status=document.createElement('span');status.className='reward-status';
 status.dataset.unlocked=String(Boolean(unlocked));
 status.textContent=(unlocked?'✓ 획득 완료':'○ 미획득')+(label?' · '+label:'');
 return status;
}
function fullUnlockBook(){return document.documentElement.hasAttribute('data-all-practice')}
function showChallenges(){
 const list=$('challenge-list');
 list.replaceChildren();
 const summary=document.createElement('li');
 const title=document.createElement('h3');
 title.textContent='도전과제 · '+challenges.filter(challenge=>achieved(saved,challenge)).length+'/'+challenges.length+' 달성';
 summary.append(title);
 const tasks=document.createElement('ul');
 const book=webQuests();
 tracks.forEach(([label],i)=>{
  if(i===3&&!deathmatchUnlocked(saved))return;
  const row=document.createElement('div'),title=document.createElement('h4'),desc=document.createElement('p');
  row.className='reward-entry';title.textContent=label+' · 의뢰 '+book.steps[i].step+' / 5';desc.textContent=goalText(book,i);row.append(title,desc);tasks.append(row);
 });
 const next=challenges.find(goal=>!achieved(saved,goal));
 for(const challenge of challenges){
  if(challenge!==next&&!achieved(saved,challenge))continue;
  const item=document.createElement('li'),done=achieved(saved,challenge);
  item.className=done?'achieved':'';
  const title=document.createElement('h4');title.textContent=challenge.title;
  const desc=document.createElement('p');desc.textContent='조건 · '+challenge.detail;
  const reward=document.createElement('p');reward.textContent='보상 · '+challenge.reward;
  item.append(title,desc,reward,rewardStatus('',done));tasks.append(item);
 }
 summary.append(tasks);list.append(summary);
 const unlocks=document.createElement('li');
 const heading=document.createElement('h3');heading.textContent='미니게임 해금 기록';
 const detail=document.createElement('p');detail.textContent='기본은 처음부터 플레이할 수 있습니다. 스토리에서 해당 스테이지를 난이도 3 이상으로 클리어하면 어려움, 난이도 4 이상으로 클리어하면 엔들리스가 열립니다.';
 unlocks.append(heading,detail);
 const minigameNames=['연속 토스','논개 · 남강 레이스','중앙시장 다이빙','코인 표적','진주성 반격'];
 for(const [i,location] of stages.entries()){
  if(i>saved.cleared&&!fullUnlockBook())continue;
  const entry=document.createElement('div'),row=document.createElement('h4'),bit=1<<i;
  row.textContent=(i+1)+'스테이지 '+location.court+' · '+minigameNames[i];
  const modes=document.createElement('p');modes.append(rewardStatus('어려움',saved.miniBasic&bit));if(saved.miniBasic&bit)modes.append(rewardStatus('엔들리스',saved.miniHard&bit));
  const character=document.createElement('p'),pick=minigameCharacterSelectUnlocked(saved,i);
  const host=characters[minigameHosts[i]].name;
  character.append(rewardStatus('캐릭터 선택',pick));
  if(!pick)character.append(' '+host+'로 스토리 5스테이지 모두 난이도 4 이상 클리어');
  entry.className='reward-entry';entry.append(row,modes);if(pick||saved.miniHard&bit)entry.append(character);unlocks.append(entry);
 }
 list.append(unlocks);appendStoryRewards(list);
 const sections=[...list.children];
 const tabs=document.createElement('li');tabs.className='reward-tabs';
 const buttons=['도전과제','미니게임','캐릭터 보상','공통 설정'].map((name,index)=>{
  const button=document.createElement('button');button.type='button';button.textContent=name;
  button.onclick=()=>sections.forEach((section,i)=>{
   section.hidden=i!==index;
   buttons[i].setAttribute('aria-pressed',String(i===index));
  });
  return button;
 });
 tabs.append(...buttons);list.prepend(tabs);
 buttons[0].click();$('achievements-dialog').showModal();
}
function appendStoryRewards(list){
 const panel=document.createElement('li');
 const title=document.createElement('h3');title.textContent='스토리 도전 보상';panel.append(title);
 const detail=document.createElement('p');
 detail.textContent='난이도 3·4·5에서 이기면 상대의 동·은·금 메달을 얻습니다. 내 메달은 다섯 코트의 최고 기록 중 가장 낮은 등급으로 받습니다. 난이도 3 이상 완주는 후일담과 일러스트 저장, 난이도 5 완주는 우승 리본과 황금 필살기 연출을 엽니다.';
 panel.append(detail);
 const completed=heroes.filter(id=>masterRewardsUnlocked(saved,id)).length;
 const progress=document.createElement('p');progress.className='reward-overview';
 progress.textContent='난이도 5 완주 '+completed+' / '+heroes.length+'명 · 전원 완주 보상은 특별 타이틀 테마';
 panel.append(progress);
 for(const id of heroes){
  if(!available(saved,id,true))continue;
  const group=document.createElement('details'),row=document.createElement('p'),heading=document.createElement('summary');
  group.className='character-reward-group';
  const marks=stages.map((_,i)=>{
   const bit=1<<i;
   return saved.masterRoutes[id]&bit?'황금':saved.hardRoutes[id]&bit?'은색':
    saved.deathmatchRoutes[id]&bit?'동색':saved.routes[id]>i?'참가':'미획득';
  });
  const goldCount=marks.filter(mark=>mark==='황금').length;
  heading.textContent=characters[id].name+' · 황금 '+goldCount+' / 5';
  row.className='stage-medals';
  for(const [i,mark] of marks.entries()){
   if(i>saved.routes[id]&&mark==='미획득')continue;
   if(mark==='미획득'||mark==='참가'){
    if(mark==='참가')row.append(stageMedal(i,1,id));row.append(rewardStatus((i+1)+'스테이지'+(mark==='미획득'?'':' '+mark+' 배지'),mark!=='미획득'));
    continue;
   }
   const badge=document.createElement('button');
   badge.type='button';
   badge.className='gold-stage-badge';
   badge.append(stageMedal(i,stageBadgeRank(id,i),id),characters[opponentFor(id,stages[i].opponent)].name+' '+mark+' 메달');
   badge.onclick=()=>showRewardPreview(id,i,stageBadgeRank(id,i),true);
   row.append(badge);
  }
  const preview=document.createElement('button');
  preview.type='button';preview.textContent='메달·트로피 미리보기';
  preview.onclick=()=>showRewardPreview(id,0,2);
  group.append(heading,row,preview);
  const next=document.createElement('p');
  const nextGold=marks.findIndex(mark=>mark!=='황금');
  next.textContent=nextGold<0?'난이도 5 완주 · 우승 보상 획득':
   saved.routes[id]<5?'다음 목표 · 스토리 완주로 '+characters[id].name+' 얼굴 공 획득':
   '다음 목표 · '+(nextGold+1)+'스테이지 난이도 5 승리로 황금 메달 획득';
  group.append(next);
  if(Object.keys(collectionMedals).some(rank=>wearableMedalUnlocked(id,Number(rank)))){
   group.append(medalSelection(id));
   const position=document.createElement('button');
   position.type='button';position.textContent='메달 위치 조정';
   position.onclick=()=>editMedalPosition(id);group.append(position);
  }
  if(masterRewardsUnlocked(saved,id)){
   rewardToggle(group,'황금 필살기',rewardOptions.gold,id,()=>syncStoryRewards());
  }
  if(epilogueUnlocked(id)){
   const epilogue=document.createElement('button');
   epilogue.type='button';epilogue.append(rewardStatus('우승 후일담',true),' 보기');
   epilogue.onclick=()=>showMasterEpilogue(id,heroes.indexOf(id));
   group.append(epilogue);
  }else{
   const hint=document.createElement('p');
   hint.append(rewardStatus('후일담 · 일러스트 저장',false),' 스토리 전 스테이지 난이도 3 이상 클리어');
   group.append(hint);
  }
  panel.append(group);
 }
 list.append(panel);
 const shared=document.createElement('li'),sharedTitle=document.createElement('h3');
 sharedTitle.textContent='공통 연출 설정';shared.append(sharedTitle);
 const collectionTitle=document.createElement('h4');collectionTitle.textContent='전 캐릭터 완주 보상';
 shared.append(collectionTitle);
 const medals=document.createElement('div');medals.className='collection-medals';
 for(const rank of [5,6,7]){
  if(rank>5&&!collectionMedalUnlocked(rank-1))break;
  const item=document.createElement('div'),name=document.createElement('strong');
  name.textContent=collectionMedals[rank]+' · 트로피';
  const trophy=document.createElement('img');trophy.src=collectionTrophyPath(rank);trophy.alt=collectionTrophyName(rank);
  const pair=document.createElement('div');pair.className='collection-reward-pair';pair.append(rewardZoomButton(collectionMedalImage(rank)),rewardZoomButton(trophy));requestAnimationFrame(()=>{if(trophy.closest('dialog')?.open){trophy.classList.add('glint-active');reflectPreview(trophy)}});
  const count=heroes.filter(id=>stages.every((_,i)=>stageBadgeRank(id,i)>=rank-3)).length;
  const preview=document.createElement('button');preview.type='button';preview.textContent='미리보기';
  preview.onclick=()=>showRewardPreview('hamo',0,rank);
  item.append(pair,name,document.createTextNode(collectionCondition(rank)),document.createTextNode('완주 '+count+' / '+heroes.length+'명'),rewardStatus('',count===heroes.length),preview);
  medals.append(item);
 }
 shared.append(medals);
 const help=document.createElement('p');help.textContent='캐릭터 보상에서 착용 메달을 고르세요. 트로피는 코트 진입과 경기 중에 전시되며, 전시 중에는 꽃가루가 떨어집니다.';shared.append(help);
 const display=document.createElement('fieldset'),legend=document.createElement('legend');
 legend.textContent='스테이지별 트로피 전시';
 display.append(legend);
 const settings=document.createElement('div');settings.className='stage-trophy-settings';
 let courtIndex=0;
 function renderTrophySettings(){
  const current=stageTrophyDisplay(courtIndex);
  const set=(key,value)=>{rewardOptions.stageTrophies[courtIndex]={...stageTrophyDisplay(courtIndex),[key]:value}};
  settings.replaceChildren(
   rewardSelect('중앙 단체 트로피',[[0,'전시 안 함'],...[5,6,7].map(rank=>[rank,collectionTrophyName(rank),!collectionMedalUnlocked(rank)])],
    current.team,value=>set('team',Number(value))),
   rewardSelect('일반 트로피',[['off','전시 안 함'],['highest','캐릭터별 최고 등급'],['2','동색'],['3','은색'],['4','황금'],['all','해당 코트에서 획득한 모든 등급']],
    current.regular,value=>set('regular',value))
  );
 }
 display.append(rewardSelect('전시 코트',stages.map((stage,index)=>[index,(index+1)+' · '+stage.court]),courtIndex,
  value=>{courtIndex=Number(value);renderTrophySettings()}),settings);
 renderTrophySettings();
 shared.append(display);
 if(masterTitleUnlocked(saved))rewardToggle(shared,'여섯 친구의 타이틀 테마',rewardOptions,'title',()=>{
  if(screen==='title')sound.playTitle(rewardOptions.title);
 });
 else{
  const p=document.createElement('p');p.append(rewardStatus('타이틀 테마',false),' 여섯 캐릭터 모두 난이도 5 완주');shared.append(p);
 }
 const ballLabel=document.createElement('label');ballLabel.textContent='배구공 디자인 ';
 const ballSelect=document.createElement('select');
 for(const id of ['default',...heroes]){
  const option=document.createElement('option');option.value=id;
  option.disabled=id!=='default'&&saved.routes[id]<5;
  option.textContent=id==='default'?'기본 배구공':characters[id].name+' 얼굴 공'+(option.disabled?' · 스토리 완주로 해금':'');
  ballSelect.append(option);
 }
 ballSelect.value=unlockedBall();
 ballSelect.onchange=()=>{rewardOptions.ball=ballSelect.value;syncStoryRewards();saveRewardOptions();};
 ballLabel.className='reward-overview';
 ballLabel.append(ballSelect);panel.insertBefore(ballLabel,panel.querySelector('.character-reward-group'));
 list.append(shared);
}
const rewardOptions={outfits:{},gold:{},medalPositions:{},title:false,trophy:false,trophyDisplay:'highest',stageTrophies:{},ball:'default'};
try{
 const raw=JSON.parse(localStorage.getItem('hamo-ayo.reward-options')||'{}');
 Object.assign(rewardOptions.outfits,raw.outfits);Object.assign(rewardOptions.gold,raw.gold);rewardOptions.title=raw.title===true;rewardOptions.trophy=raw.trophy===true;
 if(['highest','all','2','3','4','5','6','7'].includes(raw.trophyDisplay))rewardOptions.trophyDisplay=raw.trophyDisplay;
 for(const [key,display] of Object.entries(raw.stageTrophies??{})){
  if(!/^[0-4]$/.test(key)||!display)continue;
  const {regular,team}=display;
  if(['off','highest','all','2','3','4'].includes(regular)&&[0,5,6,7].includes(team))rewardOptions.stageTrophies[key]={regular,team};
 }
 if(heroes.includes(raw.ball))rewardOptions.ball=raw.ball;
 if(raw.medalPositions&&typeof raw.medalPositions==='object')rewardOptions.medalPositions=raw.medalPositions;
}catch{}
function saveRewardOptions(){
 try{localStorage.setItem('hamo-ayo.reward-options',JSON.stringify(rewardOptions));}catch{}
}
function rewardToggle(panel,label,settings,key,apply){
 const button=document.createElement('button');
 const refresh=()=>{button.replaceChildren(rewardStatus(label,true),settings[key]?' 적용 중':' 적용하기');button.setAttribute('aria-pressed',Boolean(settings[key]));};
 button.type='button';button.onclick=()=>{
  settings[key]=!settings[key];refresh();apply();
  saveRewardOptions();
 };
 refresh();panel.append(button);
}
function syncStoryRewards(){
 art.medalPositions=rewardOptions.medalPositions;
 const ball=unlockedBall();
 art.ballCharacter=ball==='default'?null:ball;
 art.masterOutfits=Object.fromEntries(heroes.map(id=>[id,selectedMedal(id)]));
 combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,rewardOptions.gold[id]&&masterRewardsUnlocked(saved,id)]));
}
function unlockedBall(){
 return saved.routes[rewardOptions.ball]>=5?rewardOptions.ball:'default';
}
function editMedalPosition(id){
 const dialog=$('medal-position'),canvas=$('medal-position-art'),ctx=canvas.getContext('2d');
 const key=id==='powerduk'?'left':'0';
 $('medal-position-title').textContent=characters[id].name+' · 메달 위치 조정';
 function layout(){
  const data=art.frames[id],meta=id==='powerduk'?data.left:data;
  const frame=meta.frames[0];
  const scale=Math.min((canvas.width-24)/frame.w,(canvas.height-24)/frame.h);
  const width=frame.w*scale,height=frame.h*scale;
  return {key,frame,meta,width,height,x:(canvas.width-width)/2,y:(canvas.height-height)/2};
 }
 function render(){
  const {key,frame,meta,width,height,x,y}=layout();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(art.images.get('assets/characters/'+meta.file),frame.x,frame.y,frame.w,frame.h,x,y,width,height);
  const settings=rewardOptions.medalPositions[id]??defaultMedalPositions[id],position=settings?.[key];
  {
   const referenceHeight=id==='hamo'?255/.61:id==='ayo'?275/.61:frame.h;
   const size=Math.max(7,height*referenceHeight/frame.h*(id==='powerduk'?.105:.12));
   const rank=selectedMedal(id);
   const medal=art.images.get(rank>=5?collectionMedalPath(rank):'assets/brand/medal-'+id+'.webp');
   ctx.filter=trophyFinish[rank]??'none';
   const [ax,ay]=settings?.offset?art.medalAnchor(id,key):position?.center??position??art.medalAnchor(id,key);
   const [dx,dy]=settings?.offset??[0,0];
   const cx=x+(ax+dx)*width,cy=y+(ay+dy)*height+(position?.center&&!settings?.offset||id==='powerduk'?0:size*.70);
   ctx.drawImage(medal,cx-size/2,cy-size/2,size,size);
   ctx.filter='none';
  }
 }
 canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect(),{key,width,height,x,y}=layout();
  const px=((event.clientX-box.left)*canvas.width/box.width-x)/width;
  const py=((event.clientY-box.top)*canvas.height/box.height-y)/height;
  if(px<0||px>1||py<0||py>1)return;
  const [ax,ay]=art.medalAnchor(id,key);
  const ratio=id==='powerduk'?0:id==='hamo'?.12*.70*255/(.61*art.frames[id].frames[0].h):
   id==='ayo'?.12*.70*275/(.61*art.frames[id].frames[0].h):.12*.70;
  rewardOptions.medalPositions[id]={offset:[px-ax,py-ay-ratio]};
  syncStoryRewards();saveRewardOptions();render();
 };
 $('medal-position-reset').onclick=()=>{
  delete rewardOptions.medalPositions[id];
  syncStoryRewards();saveRewardOptions();render();
 };
 render();dialog.showModal();
}
function epilogueUnlocked(id){
 return saved.deathmatchRoutes[id]===31;
}
function showEndingGallery(){
 const list=$('ending-choices');list.replaceChildren();
 const choices=[...heroes,'final'];
 for(const id of choices){
  const final=id==='final',open=final?finalEndingUnlocked(saved):endingPreview||endingUnlocked(saved,id)||webQuests().endings.includes(id);
  const b=document.createElement('button');
  b.textContent=(final?'다 같이 진주 한 바퀴':characters[id].name)+(open?' · 엔딩 보기':final?' · 기본 엔딩 6개로 해금':' · 조건 달성 '+endingStageCount(saved,id)+'/5');
  b.disabled=!open;
  b.onclick=()=>{$('ending-gallery').close();sound.unlock();ending(id)};
  list.append(b);
 }
 for(const [index,id] of heroes.entries()){
  if(!epilogueUnlocked(id))continue;
  const b=document.createElement('button');
  b.textContent=characters[id].name+' · 우승 후일담';
  b.onclick=()=>{sound.unlock();showMasterEpilogue(id,index);};
  list.append(b);
 }
 $('ending-gallery').showModal()
}
const masterEpilogues=[
 ['오늘은 성문 앞에서 공 대신 기념사진을 찍자!','좋아. 이번엔 셔터 소리에 점프하지 마!'],
 ['공북문 앞에 처음 섰을 때보다 메달이 묵직하네.','한 바퀴 다 돌고 왔으니 그만큼 묵직하지!'],
 ['강바람이 시원하네요. 오늘은 공 없이 한 바퀴 걸을까요?','좋아요. 이번엔 누가 먼저 도착하는지 세지 말아요.'],
 ['시장 친구들이 축하 간식을 챙겨 줬어.','간식은 나눠 먹고, 빈 바구니에는 배구공을 담자!'],
 ['최고 기록 저장 완료! 이름 뒤에 진주 한 바퀴도 새겨야지.','그럼 오락기 한 칸은 우리 모두의 기록으로 남겨요.'],
 ['진주성의 불빛을 보니 마지막 랠리가 생각나는군.','오늘 제일 오래 떠 있는 건 공이 아니라 저 불꽃이에요!']
];
function showMasterEpilogue(id,index){
 const dialog=$('master-epilogue'),partner=id==='hamo'?'ayo':'hamo';
 const court=Math.max(0,index-1);
 const canvas=$('master-epilogue-art'),ctx=canvas.getContext('2d');
 art.backdrop(ctx,court,canvas.width,canvas.height,0);
 for(const [side,actor] of [id,partner].entries())art.actor(ctx,actor,canvas.width*(side?.72:.28),315,185,0,{facing:side?-1:1});
 $('master-epilogue-title').textContent=characters[id].name+' · 우승 후일담';
 $('master-epilogue-save').onclick=()=>canvas.toBlob(blob=>{
  if(!blob)return;
  const url=URL.createObjectURL(blob),download=document.createElement('a');
  download.href=url;download.download=characters[id].name+'_우승_후일담.png';
  download.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },'image/png');
 const lines=$('master-epilogue-lines');lines.replaceChildren();
 for(const [side,line] of masterEpilogues[index].entries()){
  const p=document.createElement('p');
  p.textContent=characters[side?partner:id].name+' · '+line;lines.append(p);
 }
 dialog.showModal();
}
$('achievements-close').onclick=()=>$('achievements-dialog').close();$('ending-gallery-close').onclick=()=>$('ending-gallery').close();$('achievements-reset').onclick=()=>{if(!confirm('도전과제와 캐릭터 해금, 주인공별 스토리 진행 및 엔딩 기록을 모두 초기화할까요? 이 작업은 되돌릴 수 없습니다.'))return;webQuests(true);localStorage.removeItem('hamo-ayo.chain.v1');saved=normalizeSave();storyHero='hamo';chosen=['hamo','ayo'];stage=0;storeSave(true);$('achievements-dialog').close();showChallenges();$('title-ending').hidden=true;$('title-deathmatch').hidden=true};
$('court-select').onchange=()=>{stage=Number($('court-select').value);updateSelection()};
async function animateLoading() {
 const canvas=$('loading-runners'), ctx=canvas.getContext('2d'), runners=new Artwork();
 const response=await fetch('assets/characters/frames.json?v=20261207-web-r29');
 if(!response.ok)return;
 const frames=await response.json(), ids=['hamo','ayo'];
 await Promise.all(ids.map(async id=>{
  const meta=frames[id], file='assets/characters/'+meta.run.file;
  const img=new Image();
  img.src=file+'?v=20261207-web-r29';
  await img.decode();
  runners.frames[id]=meta;
  runners.images.set(file,img);
 }));
 const start=performance.now(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(now){
  if($('loading').hidden||!$('retry').hidden)return;
  const t=(now-start)/1000, x=reduced?415:155+(t*108)%490;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ids.forEach((id,i)=>runners.actor(ctx,id,x-i*130,219,243,0,{run:reduced?0:Math.floor(t*9)+i*2}));
  if(!reduced)requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
animateLoading().catch(()=>{});
try{const result=await Promise.all([fetch('public/'+engine).then(r=>{if(!r.ok)throw Error('경기 코어를 불러오지 못했어요');return r.arrayBuffer()}).then(b=>WebAssembly.instantiate(b)),art.load(v=>$('loading-progress').value=Math.round(5+v*90)),Promise.all([document.fonts.load('20px Jua'),document.fonts.load('22px Gamja')])]);core=result[0].instance.exports;art.movieCore=()=>new WebAssembly.Instance(result[0].module).exports;$('loading-progress').value=96;await Promise.all([new Promise(r=>setTimeout(r,250)),prepareShop().catch(e=>console.warn('Shop warmup skipped',e))]);$('loading-progress').value=100;document.body.dataset.mode=mode;if(finalPreview)ending('final');else if(endingPreview)home();else sponsors();requestAnimationFrame(frame);
 const promo=new URLSearchParams(location.search).get('intro-demo');
 if(window.parent!==window&&(promo==='normal'||promo==='gold')){
  sound.musicEnabled=false;
  combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,promo==='gold']));
  demoStage=0;startDemo();
  document.body.classList.add('intro-demo');
 }
}catch(error){$('loading-text').textContent='준비 중 문제가 생겼어요. 실행하기.cmd로 실행한 뒤 다시 시도해 주세요.';$('retry').hidden=false;console.error(error)}
