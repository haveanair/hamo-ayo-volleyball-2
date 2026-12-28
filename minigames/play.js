import {MenuPercussion} from '../menu-percussion.js?v=18';
import {counterCueEvents,COUNTER_CUE_FILES} from './counter-cues.js?v=14';
import {typeOwnerSpeech,finishOwnerSpeech,cancelOwnerSpeech} from '../owner-speech.js?v=20261228-academy12';
import {newShotCoach,observeShot,recordShotInput,shotFailure,shotCoachLine,shotCoachKeys,shotLiveCue} from '../academy-shot-coach.js?v=20261228-academy10';
import {prefeedLayout,placeReadyPlayer,moveReadyPlayer,autoTossReceiver,beginTossTransition,advanceTossTransition} from './toss-flow.js?v=20261228-academy8';
import {syncFullscreenGlyph,guideLines,guideCopy,holdStart,releaseGuide} from '../academy-guide.js?v=20261228-academy8';
import {hideMiniResultExit} from '../match-flow.js?v=20261223-r93';
import {questNoticeCopy} from '../quest-copy.js';
import {localizeStatic,releaseLocale,t,message,localeFont} from '../i18n.js';
import {applyEntryLocale} from '../locale-entry.js';
import {academyCopy,readAcademy,advanceAcademy,academyPassEvidence,academyNeedsTutorial,MINI_MODES} from '../academy-flow.js?v=20261228-academy15';
import {academyHost,returnToAcademy,academyFullscreenDocument} from '../academy-music.js?v=20261228-academy14';
const uiLocale=applyEntryLocale(document);
const academyReq=new URLSearchParams(location.search).get('academy')==='1';
let academyStep=readAcademy()?.step??-1;
const academyMode=academyReq&&academyStep>=0&&academyStep<MINI_MODES.length;
const academyC=academyCopy(uiLocale);
const menuPercussion=academyHost()?.menuPercussion||new MenuPercussion();
if(academyReq&&(!academyMode||!academyHost()))location.replace('../academy.html');
const academyBack=()=>returnToAcademy('../academy.html');
const coachVoice=(ch,i)=>{const host=academyHost();if(host?.ownerVoice)host.ownerVoice(ch,i);else pickupSound.shopVoice(ch,i)};
if(academyMode)for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>academyHost()?.resumeMusic(),{passive:true});
const spectator=window.parent!==window&&/^[0-5]$/.test(new URLSearchParams(location.search).get('demo')??'');
if(!academyReq&&!spectator&&academyNeedsTutorial({all:document.documentElement.hasAttribute('data-all-practice')}))location.replace('../academy.html');
if(academyMode)document.body.classList.add('academy-practice');

const ui=source=>t(source,uiLocale,{strict:true});
const fmt=(source,params)=>message(source,params,uiLocale,{strict:true});

import {card} from '../album.js?v=run180';
import {reward,announce} from '../album-ui.js?v=20261228-academy13';
async function miniLoot(event){
 const session=g,draw=reward(event);
 if(!draw.ids.length&&!draw.goal&&!draw.error)return;
 const artCopy={images:new Map(art.images)};
 await Promise.allSettled(draw.ids.map(async n=>{
 const key=n<84?n<72?'sample-'+n:'ur-'+n:n<104?'cards/court-'+(1+Math.floor((n-84)/4))+'.webp':'assets/cutins/'+['hamo','ayo','nongae','oso','powerduk','kimsimin'][Math.floor((n-104)/4)]+'.webp';
 const img=new Image();img.src=new URL(n<84?'cards/'+n+(n<24?'.png':'.webp'):key,artBase);await img.decode();artCopy.images.set(key,img)
 }));
 if(session===g&&g?.done&&!result.hidden)announce(artCopy,draw,[],()=>{},n=>{if(Number.isInteger(n))pickupSound.cardDraw(card(n).tier,draw.error?'reveal':'acquire')})
}
import {webProgress} from '../quests.js?v=run180';
import {chainSeeds,chainMultipliers,compareRecords,settleChain,counterHud} from './counter-score.js?v=chain139';
import {CombatEffects} from '../effects.js?v=cards176';
import {vibrationPatterns} from '../vibration-patterns.js';
import {Artwork,courtSurfaces,drawVolleyballCoin,volleyballCoin} from '../art.js?v=bounce179';
import {masterRewardsUnlocked} from '../progression.js?v=run180';
import {Sound,miniTone,miniRaceImpact} from '../audio.js?v=20261228-academy8';
import {normalizeSave,minigameHosts,minigameCharacterSelectUnlocked} from '../progression.js?v=run180';

const games=[
 ['하모와 아요 · 연속 토스','좌우로 움직여 공 아래에 서세요. 몸에 닿으면 자동으로 토스하고 득점합니다. 1인용에서는 하모를 조작하고 아요는 자동으로 받아요. 각 스테이지에서 토스 5회 성공이 목표이며, 다섯 번째는 파워 잔상볼입니다. 놓치면 기회 하나를 잃습니다.'],
 ['논개 · 남강 레이스','5인 레이스입니다. 좌우로 앞뒤 이동을 하고 네트를 점프로 넘으세요. 점프 중에 다시 누르면 2단 점프. 내려오는 공을 3번 쳐내면 룰렛이 돌고 공격 버튼으로 멈춥니다. 1P는 A/D 이동·W 점프·Space 공격, 2P는 방향키 이동/점프·Enter 공격. 물 한 개는 스태미너를 10% 회복합니다. 다섯 구간을 이어 달리고 마지막에 골인합니다.'],
 ['오소 · 중앙시장 다이빙','낮게 오는 공을 방향과 공격으로 받아내세요. 단계마다 세 번 받아내면 다음 단계로 넘어가고, 기본은 다섯 단계까지 진행됩니다.'],
 ['파워덕질 · 코인 표적','점프한 뒤 안내된 방향 커맨드로 공을 쳐내면 성공입니다. 공이 지나가며 모은 동전은 보너스 점수가 됩니다.'],
 ['김시민 · 진주성 반격','다섯 상대에게 도전하세요. 상대가 바뀌어도 콤보는 이어져요. 상대마다 세 번 반격하면 다음 상대가 등장합니다. 1·2레벨은 이동 없이 점프 후 반격, 3·4레벨은 노란 위치로 이동 후 반격, 5레벨부터는 공 궤적을 보고 이동합니다. 공이 다가올 때 점프한 뒤 초록색 ‘지금 공격!’ 안내를 확인하세요. 키보드는 W로 점프, Space로 공격합니다.']
];
const byId=id=>document.getElementById(id);
const canvas=byId('court'),c=canvas.getContext('2d'),status=byId('status');
const help=byId('help');
const selection={chain:false,difficulty:'basic',players:'one',runners:['nongae','hamo']};
const rankingsKey='hamo-ayo.minigames.volleyball.top10.v3';
let unlocks=normalizeSave();
try{unlocks=normalizeSave(JSON.parse(localStorage.getItem('hamo-ayo-web.v1')||'{}')||{});}catch{}
const fullPractice=document.documentElement.hasAttribute('data-all-practice');
const canPick=index=>fullPractice||minigameCharacterSelectUnlocked(unlocks,index);
const hasMode=(stage,level)=>{
 if(fullPractice||level==='basic')return true;
 return Boolean((unlocks[level==='endless'?'miniHard':'miniBasic']|0)&(1<<stage));
};
let chainOpen=false;
try{chainOpen=localStorage.getItem('hamo-ayo.chain.v1')==='1'}catch{}
chainOpen ||= fullPractice;
const chainMode=()=>mode===4&&selection.chain;
const rankKey=()=>{
 if(chainMode()&&selection.players==='two')return 'chain-coop-'+selection.difficulty;
 if(chainMode())return 'chain-points-'+selection.players+'-'+selection.difficulty;
 const game=mode===2?'market-dive':mode===3?'arcade-trajectory':mode;
 return selection.difficulty==='basic'?game:game+'-'+selection.difficulty;
};
const ownKey='hamo-ayo.minigames.player.v1';
let player='나',rankings={};
try{player=localStorage.getItem(ownKey)||player;rankings=JSON.parse(localStorage.getItem(rankingsKey)||'{}')||{};}catch{}
const playerInput=byId('player');playerInput.value=player;
const rankEntry=byId('rank-entry');
let pendingEntry=null;
const arcadeNames=['하모','아요','논개','오소','김시민','진주별','남강바람','시장친구','성벽지기','강변산책'];
const arcadeScores=[1900,1600,1350,1100,900,750,600,450,300,150];
function comparePractice(a,b){
 if(chainMode()&&selection.players==='two'){
  const diff=(b.bestChain||0)-(a.bestChain||0);
  if(diff)return diff;
 }
 return compareRecords(a,b)
}
function rankBoard(entries){
 const targets=arcadeNames.map((name,index)=>({player:name,score:chainMode()?chainSeeds[index]:arcadeScores[index],bestChain:chainMode()?chainMultipliers[index]:0,preset:true}));
 return [...entries,...targets].sort((a,b)=>comparePractice(a,b)||Number(Boolean(a.preset))-Number(Boolean(b.preset))).slice(0,10);
}
function showRanks(latest=null){
 const list=byId('top-ten');
 list.classList.toggle('chain',mode===4);
 const entries=rankings[rankKey()]||[];
 const board=rankBoard(entries);
 list.replaceChildren();
 for(const [index,entry] of board.entries()){
  const li=document.createElement('li');
  for(const value of [String(index+1).padStart(2,'0'),entry.preset?ui(entry.player):entry.player,chainMode()?fmt('{score}점 · {chain}연쇄',{score:entry.score.toLocaleString(),chain:entry.bestChain||0}):mode===4&&entry.bestCombo?fmt('{score}점 · {combo}콤보',{score:entry.score.toLocaleString(),combo:entry.bestCombo}):entry.score.toLocaleString()]){
   const column=document.createElement('span');column.textContent=value;li.append(column);
  }
  if(entry.finishedAt){
   const time=document.createElement('time');
   time.dateTime=entry.finishedAt;
   time.textContent=new Date(entry.finishedAt).toLocaleString(uiLocale==='ko'?'ko-KR':uiLocale,{dateStyle:'short',timeStyle:'short'});
   li.children[1].append(time);
  }
  if(!entry.preset&&entry.player===player)li.classList.add('own');
  if(entry===latest)li.classList.add('latest');
  list.append(li);
 }
 const best=entries.find(entry=>entry.player===player);
 byId('best').textContent=best?fmt('내 최고 {score}점',{score:best.score.toLocaleString()}):ui('내 최고 기록 없음');
}
function recordScore(entry,key){
 const entries=[...(rankings[key]||[]),entry];
 entries.sort(comparePractice);
 // Keep each player's best even if it falls below the visible ten.
 const published=entries.slice(0,10);
 for(const item of entries)if(!published.some(other=>other.player===item.player))published.push(item);
 rankings[key]=published;
 try{localStorage.setItem(rankingsKey,JSON.stringify(rankings));localStorage.setItem(ownKey,player)}catch{}
 showRanks(entry);
 return [...byId('top-ten').children].findIndex(item=>item.classList.contains('latest'))+1;
}
byId('rank-entry-form').onsubmit=event=>{
 event.preventDefault();
 const name=playerInput.value.trim().normalize('NFC').slice(0,5);
 if(!pendingEntry||!name)return;
 const {key,entry}=pendingEntry;
 player=entry.player=name;
 const rank=recordScore(entry,key);
 byId('result-rank').textContent=fmt('TOP 10 · {rank}위',{rank})+'   '+g.recordText;
 rankEntry.close();
};
byId('skip-rank-entry').onclick=()=>rankEntry.close();
rankEntry.addEventListener('close',()=>{pendingEntry=null;byId('retry').focus({preventScroll:true});});
const W=720;
let H=370;
let renderScale=1;

const defenderLanes=[135,219,270,174,248,156,118,232];
const art=new Artwork();
const combat=new CombatEffects(uiLocale);

const successVibration=['serve','net','dive','power','counter'];
let launchAudio=null,impactAudio=null,shotCore,shotGuideCore;
const pickupSound=new Sound();if(academyMode){pickupSound.academyMusicExternal=true;pickupSound.musicEnabled=false;}
function vibrate(event){rumble(vibrationPatterns[event][0]);}

let effectsLevel=1, musicLevel=1;
try{
 const v=JSON.parse(localStorage.getItem('hamo-ayo-web.sound-levels')||'{}');
 if(Number.isFinite(v.effects))effectsLevel=Math.min(1,Math.max(0,v.effects/100));
 if(Number.isFinite(v.music))musicLevel=Math.min(1,Math.max(0,v.music/100));
}catch{}
function stopPracticeAudio(){
 for(const track of [launchAudio,impactAudio])track?.pause();
 pickupSound.stopVoices();academyHost()?.practiceSound?.stopVoices();
}

function counterSoundEngine(){return academyHost()?.practiceSound||pickupSound}
function warmCounterAudio(){
 const host=academyHost();if(host?.practiceSound){host.resumeMusic();host.warmPracticeAudio();return}
 const snd=pickupSound;if(snd.ctx?.state!=='running')void snd.unlock();
 if(snd.ctx)for(const file of COUNTER_CUE_FILES)void snd.loadClip(file);
}
function dispatchCounterAudio(){
 if(mode!==4||!g)return;
 const cue=counterCueEvents(g.counterCueState||{phase:-1,serial:0},{phase:shotCore.get(17,0),serial:shotCore.get(22,0),owner:shotCore.get(19,0)},[g.fighters[0],g.counterOpponent[0]]);
 g.counterCueState=cue.state;
 if(!effectsLevel||pausedAt!==null||document.hidden)return;
 const snd=counterSoundEngine();
 for(const event of cue.events)void snd.clip(event.file,event.volume);
}

function playMatchSound(sound){
 if(!sound||!effectsLevel||pausedAt!==null)return;
 if(mode===4&&sound===impactAudio){void counterSoundEngine().clip('se_big_explosion',.48);return}
 sound.currentTime=0;
 void sound.play().catch(()=>{});
}
let FLOOR=art.worldY(274,W,H);
const actors=minigameHosts;
const artBase=new URL('../',import.meta.url);
const startButton=byId('start');
startButton.disabled=true;
async function loadArt(){
 status.textContent=ui('본편 코트와 캐릭터를 불러오는 중…');
 launchAudio=new Audio(new URL('assets/audio/se_fire_shot_launch.wav',artBase).href);
 impactAudio=new Audio(new URL('assets/audio/se_big_explosion.wav',artBase).href);
 impactAudio.volume=.6*effectsLevel;pickupSound.effectsLevel=effectsLevel;
 launchAudio.volume=.46*effectsLevel;
 const shared=practiceDemo&&window.frameElement?.demoResources;
 if(shared){
  art.images=new Map(shared.images);art.frames=shared.frames;art.layers=shared.layers;
  art.dronePaths=shared.dronePaths;art.foregroundParts=new Map(shared.parts);
  shotCore=shared.createCore();shotGuideCore=shared.createCore();
  if(Number(demoIndex)===1){
   for(const name of ['opaque-ridge-base','foothill-pale','first-distant-clouds']){
    const f='assets/parallax/stage-2-race-'+name+'.webp';
    if(!art.images.has(f)){const image=new Image();image.src=new URL(f,artBase).href;await image.decode();art.images.set(f,image)}
   }
  }
  art.ready=true;startButton.disabled=false;status.textContent='';return;
 }
 const read=async file=>{
  const response=await fetch(new URL(file,artBase));
  if(!response.ok)throw Error(file);
  return response.json();
 };
 const [frames,depth,dronePaths]=await Promise.all([
  read('assets/characters/frames.json'),
  read('assets/parallax/layers.json?v=fix155'),
  read('assets/characters/drone-paths.json')
 ]);
 art.frames=frames;
 art.layers=depth.enabled?depth.stages:[];art.foregroundParts=new Map(depth.foregroundParts);
 art.dronePaths=dronePaths;
 const files=new Set([
  ...courtSurfaces.slice(1),volleyballCoin,
  'assets/parallax/stage-2-race-opaque-ridge-base.webp',
  'assets/parallax/stage-2-race-foothill-pale.webp',
  'assets/parallax/stage-2-race-first-distant-clouds.webp',
  ...Array.from({length:5},(_,i)=>'assets/courts/stage-'+(i+1)+'.webp'),
  ...art.layers.flatMap(layer=>Object.values(layer).filter(value=>typeof value==='string'&&value.startsWith('assets/')))
 ]);
 for(const id of new Set([...actors,'ayo'])){
  const meta=art.frames[id];
  for(const frames of [meta,meta.run,meta.left,meta.right,meta.blink,meta.left?.blink,meta.right?.blink]){
   if(frames?.file)files.add('assets/characters/'+frames.file);
  }
 }
 await Promise.all([...files].map(async file=>{
  const image=new Image();image.src=new URL(file,artBase).href;
  await image.decode();art.images.set(file,image);
 }));
 const game=await fetch(new URL('public/'+engine,artBase));
 if(!game.ok)throw Error('공격 연습 코어');
 const compiledEngine=await WebAssembly.compile(await game.arrayBuffer());
 [shotCore,shotGuideCore]=await Promise.all([compiledEngine,compiledEngine].map(async module=>
  (await WebAssembly.instantiate(module)).exports));
 art.ready=true;startButton.disabled=false;status.textContent='';
}
const touchControls=byId('touch-controls');
const held=new Set(),tapDirections=new Set();
let recentStickDirection=null;
let mode=0,g=null,audio=null;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

function tone(hz){
 if(!effectsLevel||pausedAt!==null)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio??=new Audio();if(audio.state!=='running')void audio.resume().catch(()=>{});miniTone(audio,hz,effectsLevel)}catch{}
}
const overlayText=[];
const hudObstacles=[];
function text(...args){if(typeof args[0]==='string')args[0]=ui(args[0]);overlayText.push(args);}
function reserveHud(x,y,width,height){
 hudObstacles.push({left:x,right:x+width,top:y,bottom:y+height});
}
function flushText(announcement){
 const labels=overlayText.splice(0);
 const occupied=hudObstacles.splice(0);
 if(announcement){
  for(const args of announcement)paintText(...args);
  return;
 }
 const court=canvas.getBoundingClientRect();
 for(const control of document.querySelectorAll('#fullscreen,#leave-practice,#pause-practice,#touch-controls button,.practice-stick')){
  const bounds=control.getBoundingClientRect();
  if(!bounds.width||!bounds.height)continue;
  const sx=W/court.width,sy=H/court.height;
  occupied.push({left:(bounds.left-court.left)*sx-4,right:(bounds.right-court.left)*sx+4,
   top:(bounds.top-court.top)*sy-4,bottom:(bounds.bottom-court.top)*sy+4});
 }
 for(const [message,x,y,size=23,color] of labels.sort((a,b)=>a[2]-b[2])){
  if(!message)continue;
  c.font=size+'px '+localeFont(uiLocale);
  const metrics=c.measureText(message);
  const halfWidth=metrics.width/2+4;
  const center=clamp(x,halfWidth,W-halfWidth);
  const ascent=Math.max(size*.78,metrics.actualBoundingBoxAscent)+3;
  const descent=Math.max(size*.18,metrics.actualBoundingBoxDescent)+3;
  const column=occupied.filter(box=>center+halfWidth>box.left&&center-halfWidth<box.right);
  const desired=clamp(y,ascent,H-descent);
  const candidates=[desired,...column.flatMap(box=>[box.bottom+ascent+2,box.top-descent-2])];
  const baseline=candidates.sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired)).find(candidate=>
   candidate>=ascent&&candidate+descent<=H&&
   column.every(box=>candidate-ascent>=box.bottom||candidate+descent<=box.top));
  if(baseline===undefined)continue;
  occupied.push({left:center-halfWidth,right:center+halfWidth,top:baseline-ascent,bottom:baseline+descent});
  paintText(message,center,baseline,size,color);
 }
}
function paintText(message,x,y,size=23,color='#fff4db'){
 c.font=size+'px '+localeFont(uiLocale);c.textAlign='center';c.strokeStyle='#163047';c.lineWidth=Math.max(2,size*.12);c.strokeText(message,x,y);c.fillStyle=color;c.fillText(message,x,y);
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
const setup=byId('setup');
const result=byId('result');
const pauseButton=byId('pause-practice');
const pauseDialog=byId('practice-paused');
let pausedAt=null, pausedDuration=0;
function practiceTime(now=performance.now()){
 return ((pausedAt??now)-pausedDuration)/1000;
}
pauseButton.onclick=()=>{
 if(practiceDemo||!g||g.done||!setup.hidden||pausedAt!==null)return;
 pausedAt=performance.now();held.clear();actionKeys.clear();
 g.pressed.fill(false);g.tossBuffer.fill(0);g.queuedDive=g.shotMask=recentStickDirection=null;g.jumpQueuedUntil=g.shotQueuedUntil=0;tapDirections.clear();
 stopPracticeAudio();stageMusic.pause();pauseDialog.showModal();
};
pauseDialog.onclose=()=>{
 if(pausedAt===null)return;
 pausedDuration+=performance.now()-pausedAt;pausedAt=null;
 if(g&&!g.done&&setup.hidden)playStageMusic();
};
byId('practice-resume').onclick=()=>pauseDialog.close();
const actionKeys=new Set();
let resultInputAfter=0;
let resultKeyDown=null;
function resultInputReady(){
 return performance.now()>=resultInputAfter&&!actionKeys.size;
}
const stageMusic=new Audio();
stageMusic.loop=true;
stageMusic.volume=.135*musicLevel;
function playStageMusic(){
 if(academyMode)return;
 if(document.hidden||pausedAt!==null||!musicLevel)return;
 const file=new URL('assets/audio/stage-'+(mode+1)+'.mp3',artBase).href;
 if(stageMusic.src!==file)stageMusic.src=file;
 if(stageMusic.paused)void stageMusic.play().catch(()=>{});
}
const courtFrame=canvas.parentElement;
const preview=document.createElement('canvas');
preview.setAttribute('aria-hidden','true');
preview.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
setup.before(preview);
function refreshPreview(){
 if(!art.ready||setup.hidden||practiceDemo||!innerWidth||!innerHeight)return;
 const scale=Math.min(devicePixelRatio||1,1440/Math.max(innerWidth,innerHeight));
 preview.width=Math.round(innerWidth*scale);preview.height=Math.round(innerHeight*scale);
 const ctx=preview.getContext('2d');
 art.backdrop(ctx,mode,preview.width,preview.height,0);
 art.court(ctx,preview.width,preview.height);
}
window.addEventListener('resize',refreshPreview);
function showSetup(visible){
 preview.hidden=!visible;
 result.hidden=true;
 document.body.classList.remove('show-result');
 setup.hidden=!visible;
 if(visible)refreshPreview();
 courtFrame.hidden=visible;
 document.body.classList.toggle('playing',!visible);
}
const fullscreen=byId('fullscreen');
const embedded=window.parent!==window;
const demoIndex=new URLSearchParams(location.search).get('demo');
const practiceDemo=embedded&&/^[0-5]$/.test(demoIndex??'');
const chainDemo=practiceDemo&&demoIndex==='5';
let demoExitSent=false;
function exitPracticeDemo(){
 if(!practiceDemo||demoExitSent)return;
 demoExitSent=true;
 window.parent.postMessage('minigames:return',location.origin);
}
if(practiceDemo){
 document.body.classList.add('practice-demo');
 // Spectator mode: intercept before the normal game handlers. A tap anywhere
 // or the same confirm/back keys as the volleyball demo exits to the title.
 for(const type of ['pointerdown','click'])window.addEventListener(type,event=>{
  event.preventDefault();event.stopImmediatePropagation();exitPracticeDemo()
 },true);
 for(const type of ['keydown','keyup'])window.addEventListener(type,event=>{
  event.preventDefault();event.stopImmediatePropagation();
  if(type==='keydown'&&!event.repeat&&['Escape','Enter','Space'].includes(event.code))exitPracticeDemo()
 },true);
}

const fullOwner=academyMode?academyFullscreenDocument():embedded?window.parent.document:document;
function inheritedFullscreen(){return fullOwner!==document&&Boolean(fullOwner.fullscreenElement)}
if(embedded){
 setup.querySelector('.back-link').addEventListener('click',event=>{
  event.preventDefault();
  window.parent.postMessage('minigames:return',location.origin);
 });
 fullOwner.addEventListener('fullscreenchange',syncFullscreen);
 window.addEventListener('pagehide',()=>fullOwner.removeEventListener('fullscreenchange',syncFullscreen),{once:true});
}
fullscreen.onclick=async()=>{if(practiceDemo)return;
 try{
  if(inheritedFullscreen())await fullOwner.exitFullscreen();
  else if(document.fullscreenElement)await document.exitFullscreen();
  else if(embedded&&fullOwner.documentElement.requestFullscreen)await fullOwner.documentElement.requestFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else document.body.classList.toggle('expanded-view');
 }catch{document.body.classList.toggle('expanded-view');}
};
function syncFullscreen(){
 const active=inheritedFullscreen()||Boolean(document.fullscreenElement)||document.body.classList.contains('expanded-view');
 const label=ui(active?'전체 화면 해제':'전체 화면');
 syncFullscreenGlyph(fullscreen,active,label);
}
document.addEventListener('fullscreenchange',syncFullscreen);
new MutationObserver(syncFullscreen).observe(document.body,{attributes:true,attributeFilter:['class']});
syncFullscreen();
function select(index){
 stopPracticeAudio();
 selection.chain=false;selection.players='one';mode=index;document.body.style.setProperty('--stage-art','url(../assets/courts/stage-'+(index+1)+'.webp)');g=null;showSetup(true);held.clear();help.textContent=(index===4&&chainOpen?ui('종목에서 연쇄전도 선택할 수 있어요.')+' ':'')+ui(games[index][1]);
 byId('game-list').hidden=true;
 byId('game-options').hidden=false;
 byId('setup-title').textContent=ui(games[index][0]);
 selection.runners=[actors[index],index===1?'hamo':'ayo'];
 const unlock=byId('character-unlock');
 unlock.hidden=canPick(index);
 unlock.textContent=fmt('{character}로 스토리 5스테이지를 모두 난이도 4 이상으로 클리어하면 캐릭터 선택이 열립니다.',{character:ui(characterNames[actors[index]])});
 selection.difficulty='basic';
 startButton.disabled=!art.ready;
 if(art.ready)status.textContent='';
 document.body.dataset.runner=String(index===1);
 document.body.dataset.autoToss=String(index===0);
 document.body.dataset.tossPair=String((index<=1||index===4)&&selection.players==='two');
 showRanks();
 syncArcade();
 (startButton.disabled?byId('difficulty'):startButton).focus({preventScroll:true});
 playStageMusic();
}
byId('show-help').onclick=()=>byId('help-dialog').showModal();
byId('show-ranks').onclick=()=>{showRanks();byId('rank-dialog').showModal();};
const counterOpponents=[['ayo','아요'],['nongae','논개'],['oso','오소'],['powerduk','파워덕질'],['hamo','하모']];
const obstacles=[390,810,1150,1490,1920,2260,2600,3020,3400,3820,4160]
 .map((x,i)=>({x,height:[27,48,36,63,30,53,70,34,58,43,65][i]}));
const courseCount=5;
const raceCourses=Array.from({length:courseCount},(_,index)=>{
 const pace=index*24;
 const finish=Math.round(2600*(222+pace)/222);
 const count=6+index;
 return {finish,pace,obstacles:Array.from({length:count},(_,i)=>{
  const net=obstacles[i%obstacles.length];
  return {x:Math.round((i+1)*finish/(count+1)),height:56+Math.round(net.height*(.18+index*.055))};
 })};
});
const shotLessons=[
 {direction:4, name:'상단 스파이크', cue:'위로 공격', x:100, feed:124, vx:-2},
 {direction:8, name:'하단 스파이크', cue:'아래로 공격', x:175, feed:164, vx:1},
 {direction:2, name:'앞 공격', cue:'앞으로 공격', x:148, feed:167, vx:-1},
 {direction:1, name:'뒤 공격', cue:'뒤로 공격', x:175, feed:164, vx:1}
];
const tossesPerStage=5;
function practiceTempo(mode,round,hard,endless){
 if(endless)return 1+.5*Math.log2(1+(round-1)/5);
 const basicTempo=mode===3?1+Math.min(round-1,4)*.20:1;
 return basicTempo*(hard?1.5:1);
}
const tossLevels=[
 {name:'제자리 토스', x:73, feed:91, vx:-1, height:86},
 {name:'앞으로 이동', x:73, feed:164, vx:0, height:70},
 {name:'뒤로 이동', x:135, feed:51, vx:0, height:70},
 {name:'움직이는 공', x:92, feed:170, vx:-6, height:74},
 {name:'빠른 낙하', x:115, feed:58, vx:6, height:117}
];
const diveLessons=[
 {name:'기본 타이밍', starts:[130,130,115]},
 {name:'한 걸음 먼저 이동', starts:[95,150,135]},
 {name:'앞뒤 전환', starts:[65,171,149]},
 {name:'긴 거리 리시브', starts:[172,65,157]},
 {name:'빠른 공 · 긴 거리', starts:[174,67,170]}
];
const rankBonus=[1500,950,600,300,150];
const raceEffects=[
 {name:'높은 점프',key:'jump',color:'#65dcff'},
 {name:'이동 가속',key:'speed',color:'#ffe46a'},
 {name:'실드 · 충돌 1회 보호',key:'shield',color:'#d8a1ff'},
 {name:'하트 회복',key:'heal',color:'#ff91a6'}
];
let raceGround=313;
const runnerDepth=[16,8,0,-8,-16];
function launch(userStart=false){
 if(!art.ready||!hasMode(mode,selection.difficulty))return;
 if(userStart&&!practiceDemo)menuPercussion.play('gong');
 stopPracticeAudio();cancelOwnerSpeech(byId('result-message'));if(effectsLevel){if(!practiceDemo)pickupSound.unlock();if(mode===4)warmCounterAudio();}
 try{
  const options=JSON.parse(localStorage.getItem('hamo-ayo.reward-options')||'{}');
  art.masterOutfits=Object.fromEntries(actors.concat('ayo').map(id=>[id,
   options.outfits?.[id]&&unlocks.hardRoutes[id]?(masterRewardsUnlocked(unlocks,id)?'gold':'silver'):null]));
 }catch{}
 const now=practiceTime();
 const lives=academyMode?5:mode>=3?5:3;
 g={academyLesson:academyMode?academyStep:null,academyAttempt:academyMode?readAcademy()?.attempt:null,academyAdvanced:false,chainGame:chainMode(),tossPair:(mode<=1||mode===4)&&selection.players==='two',hard:selection.difficulty!=='basic',
  fighters:practiceDemo?[actors[mode],'ayo']:selection.runners.slice(),
  endless:!academyMode&&selection.difficulty==='endless',limit:academyMode?1:courseCount,
  score:0,combo:0,bestCombo:0,totalCoins:0,maxLives:lives,lives,round:0,diveSaves:0,tossSaves:0,drillClears:0,pairRallies:0,chainWins:0,counterSaves:0,last:now,kickoff:now+3,note:''};
 showSetup(false);held.clear();recentStickDirection=null;status.textContent='';playStageMusic();
 nextRound(g.kickoff);
 if(academyMode){holdStart(g);showAcademyCourtCoach(mode===3?shotCoachLine(uiLocale,'start',g.packet.lesson.direction):academyC.tip[academyStep],'start');}
}
function nextRound(now){art.motion=null;art.surfaceAt=-Infinity;art.reboundAt=-Infinity;
 tapDirections.clear();
 const previousRound=g.round;
 const round=mode===0?Math.floor(g.tossSaves/tossesPerStage):mode===2?Math.floor(g.diveSaves/3):mode===4?g.chainGame?g.chainWins:Math.floor(g.counterSaves/3):mode===3?Math.floor(g.drillClears/shotLessons.length):g.round;
 g.round=round+1;g.academyMoveAccumulator=0;g.tossTransition=null;
 g.milestoneHeart=g.endless&&[0,2,3].includes(mode)&&previousRound>0&&
  previousRound%5===0&&g.round===previousRound+1&&g.lives<g.maxLives;
 if(g.milestoneHeart)g.lives++;
 const counterPhase=academyMode&&mode===4?Math.min(g.counterSaves,2):round<2?0:round<4?1:2;
 const lane=defenderLanes[round%defenderLanes.length];
 const lesson=shotLessons[g.drillClears%shotLessons.length];
 if(academyMode&&mode===3){g.shotCoach=newShotCoach();g.shotCoachReason=null;g.academyShotLastCoach=null;}
 Object.assign(g,{at:now,serveAt:now,resolved:false,resolvedAt:null,counterPhase:-1,shotAccumulator:0,pressed:[false,false],diveRebound:false,tossBuffer:[0,0],
  attemptedDive:0,lastStrike:null,queuedDive:null,academyCounterUntil:0,
  trail:[],lastHitter:0,coins:[],coinsTaken:0,shotStarted:false,shotDirection:null,shotMask:null,shotQueuedUntil:0,jumpQueuedUntil:0,queuedShotMask:0,endedAt:null,
  stageIntroUntil:previousRound!==g.round?now+1.8:now,
  packet:{lane,counterPhase,lesson,diveVariant:g.diveSaves%3}});
 combat.reset();art.screenImpact=null;
 if(mode===1){
  const humans=g.fighters.slice(0,g.tossPair?2:1);
  const previous=g.runners;
  const rivals=['nongae','oso','ayo','hamo','kimsimin']
   .filter(id=>!humans.includes(id)).slice(0,rankBonus.length-humans.length);
  g.course=raceCourses[Math.min(round,courseCount-1)];
  g.courseStart=0;g.nextWater=now+3;g.water=null;
  g.runners=[...humans,...rivals].map((id,i)=>({id,i,human:i<humans.length,distance:0,height:0,velocity:0,
   hearts:3,stamina:100,hitUntil:0,jumps:0,balls:previous?.[i]?.balls??0,totalBalls:previous?.[i]?.totalBalls??0,points:0,rank:0,net:0,nextDrop:now+1.4+i*.37}));
  g.cameraDistance=-116;g.finishers=0;return;
 }
 if(mode===0){
  const toss=tossLevels[Math.min(academyMode?g.tossSaves:round,tossLevels.length-1)];
  const ayoX=shotCore.get(0,1);
  shotCore.practice(academyMode&&previousRound?shotCore.get(0,0):toss.x,toss.height,0,toss.feed,toss.vx);
  if(academyMode){g.readyLayout=prefeedLayout(shotCore,shotGuideCore);if(previousRound)placeReadyPlayer(shotCore,g.readyLayout,1,ayoX);}
  g.serveAt=Math.max(now+.85,g.stageIntroUntil);
  if(academyMode){g.academyToss=toss;shotGuideCore.practice(toss.x,toss.height,0,toss.feed,toss.vx);shotGuideCore.step(0,0);g.academyTossTarget=shotGuideCore.get(47,0);g.serveAt=Math.max(g.serveAt,now+2.5);}
  g.note='';
 }else if(mode===4){
  g.chain=0;g.counterCueState={phase:-1,serial:0};g.demoChainTick=0;g.demoChainComplete=false;g.board??=['0','0'];g.cpuSkip=-1;
  g.counterOpponent=g.chainGame&&g.tossPair?[g.fighters[1],'2P']:counterOpponents[(academyMode?g.counterSaves:round)%counterOpponents.length];
  if(!g.tossPair&&g.counterOpponent[0]===g.fighters[0])g.counterOpponent=['kimsimin','김시민 장군'];
  g.counterEntranceAt=previousRound!==g.round?now+.42:null;
  g.serveAt=Math.max(g.stageIntroUntil,g.counterEntranceAt===null?now+.28:g.counterEntranceAt+1.1);
  g.counterDefeat=false;
  g.counterReturn=false;
  if(g.chainGame){
   shotCore.practice(40,0,5,g.tossPair?g.pairRallies%2:0,0);
   g.note=fmt('{player} · 점프 중 위 + 공격',{player:shotCore.get(3,0)<216?'1P':'2P'});
  }else shotCore.practice(73,0,5,1,0);
 }
 else if(mode===3){
  shotCore.practice(lesson.x,0,3,lesson.feed,lesson.vx);
  const plan=planShotCoins(lesson);
  g.coins=plan.coins;g.demoShot=plan;g.demoShotTick=0;
 }
 else if(mode===2){
  const variant=g.diveSaves%3;
  const drill=diveLessons[Math.min(round,diveLessons.length-1)];
  shotCore.practice(drill.starts[variant],Math.min(round+(g.hard?2:0),6),2,variant,0);
 }

 if(mode===2){
  const newLevel=g.diveSaves%3===0;
  g.serveAt=Math.max(now+(newLevel?1.2:.65),g.stageIntroUntil);
  g.note=newLevel?fmt('레벨 {level} · 다이빙 준비',{level:g.round}):g.diveSaves%3===2?'마지막 공 · 빠른 잔상공':'다음 공 · 뒤 코트 높은 공';
 }
 if(mode===3)g.serveAt=Math.max(now+.85,g.stageIntroUntil);
}
function resolve(success,now,quality=100){
 if(g.resolved)return;
 g.resolved=true;g.resolvedAt=now;g.next=now+.64;
 if(success){
  if(mode===3)g.drillClears++;
  g.combo++;g.bestCombo=Math.max(g.bestCombo,g.combo);g.score+=quality+Math.min(g.combo-1,10)*10;
  g.note=fmt('성공 · {combo}연속',{combo:g.combo});tone(930);vibrate(successVibration[mode]);
 }else{
  let tip='놓쳤어요';
  if(mode===2)tip=!g.attemptedDive?'이동 방향과 공격을 함께!':
    shotCore.get(2,0)===4?'다이빙을 조금 늦게!':'낙하지점 쪽으로 더 이동!';
  if(mode===3){tip=!g.shotStarted?'점프 후 공중에서 공격!':g.packet.lesson.cue;
   if(academyMode&&g.shotCoach){const target=g.packet.lesson.direction;g.shotCoachReason=shotFailure(g.shotCoach,target,g.shotStarted,g.shotDirection);g.academyShotLastCoach=shotCoachLine(uiLocale,g.shotCoachReason,target,g.shotStarted?g.shotDirection:g.shotCoach.lastInput?.direction);}
  }
  if(mode===4&&!g.chainGame)tip=g.lastStrike!==null?'공이 더 가까워질 때 공격!':'점프 후 초록 구간에 공격!';
  loseAttempt(tip);
 }
}
function loseAttempt(message){
 g.lives--;g.combo=0;if(academyMode&&mode===0)g.tossSaves=0;
 g.lastTip=ui(message);g.note=ui(message);
 tone(180);
 if(g.lives===0)finishGame('남은 기회 소진','over');else if(academyMode&&mode!==0)showAcademyCourtCoach(g.academyShotLastCoach||g.lastTip,'retry');
}
function finishGame(message,outcome='clear'){
 if(practiceDemo){if(!g.demoChainComplete)nextRound(practiceTime());return;}
 if(g.done)return;
 stopPracticeAudio();g.endedAt=g.last;g.done=true;
 g.note=ui(message);
 if(academyMode){
  hideAcademyCourtCoach();
  g.academyEvidence={step:g.academyLesson,attempt:g.academyAttempt,mode,finished:outcome==='clear',count:[g.tossSaves,g.diveSaves,g.drillClears,g.counterSaves][g.academyLesson]};
  g.academyPassed=academyPassEvidence(g.academyLesson,g.academyEvidence);g.note='';byId('result-game').textContent=academyC.coach;
  byId('result-title').textContent=g.academyPassed?academyC.pass:academyC.fail;
  const speech=guideLines(g.academyPassed?academyC.bridge[academyStep]:g.academyShotLastCoach?g.academyShotLastCoach+'\n'+shotCoachKeys(uiLocale,g.packet.lesson.direction,academyShotKeys(g.packet.lesson.direction)):academyC.tip[academyStep]);
  byId('result-score').textContent=String(g.score);byId('result-rank').textContent='';
  byId('result-ranks').hidden=true;byId('result-menu').hidden=false;byId('result-menu').textContent=g.academyPassed?academyC.next:academyC.exit;
  byId('retry').hidden=g.academyPassed;byId('retry').textContent=academyC.retry;
  resultKeyDown=null;resultInputAfter=performance.now()+900;result.hidden=false;
  document.body.classList.remove('playing');document.body.classList.add('show-result');held.clear();typeOwnerSpeech(byId('result-message'),speech,coachVoice,{force:true,active:()=>!result.hidden});(g.academyPassed?byId('result-menu'):byId('retry')).focus({preventScroll:true});return;
 }
 const key=rankKey();
 if(mode===4&&!g.chainGame&&outcome==='clear'&&!chainOpen){
  chainOpen=true;try{localStorage.setItem('hamo-ayo.chain.v1','1')}catch{}
  message='초필살기 연쇄전 해금! 준비 메뉴에서 선택하세요.';syncArcade();
 }
 const entry={score:g.score,bestCombo:g.bestCombo||0,bestChain:g.bestChain||0,finishedAt:new Date().toISOString()};
 const rank=g.chainGame&&g.tossPair&&!g.bestChain?0:rankBoard([...(rankings[key]||[]),entry]).indexOf(entry)+1;
 byId('result-game').textContent=ui(chainMode()?'진주성 · 초필살기 연쇄전':games[mode][0]);
 const quest=webProgress({track:2,stage:mode,level:g.endless?5:g.hard?4:2,clear:outcome==='clear'||g.chainGame&&g.bestChain>=5,endless:g.endless&&(g.round>5||g.chainGame&&g.bestChain>=5)});
 result.dataset.outcome=outcome;
 byId('result-menu').hidden=hideMiniResultExit(outcome);
 byId('result-title').textContent=ui({over:'게임 오버',clear:'축하합니다! 클리어!',finish:'경기 종료'}[outcome]);
 if(outcome==='clear'||g.chainGame&&g.bestChain>=5||g.endless&&g.round>5)void miniLoot({track:2,stage:mode,level:g.endless?5:g.hard?4:2,endless:g.endless&&g.round>5});
 byId('result-message').textContent=g.chainGame&&g.tossPair?fmt('2인 협동 · 합계 {score}점',{score:g.score}):g.chainGame?'1P  '+g.board.join(' : ')+'  '+(g.tossPair?'2P':ui('컴퓨터')):ui(message);
 if(quest.notice)byId('result-message').textContent+=' · '+questNoticeCopy(quest.notice,uiLocale);
 byId('result-score').textContent=g.chainGame?fmt('{score}점 · 최고 {chain}연쇄',{score:g.score.toLocaleString(),chain:g.bestChain||0}):mode!==1?fmt('{score}점 · 최대 {combo}콤보',{score:g.score.toLocaleString(),combo:g.bestCombo||0}):fmt('{score}점',{score:g.score.toLocaleString()});
 const recordKey='hamo.best.'+key+'.'+selection.players;
 let previous=null;
 try{
  const raw=localStorage.getItem(recordKey);
  if(raw!==null&&Number.isFinite(Number(raw)))previous=Number(raw);
  if(previous===null||g.score>previous)localStorage.setItem(recordKey,String(g.score));
 }catch{}
 const record=previous===null?ui('첫 기록'):g.score>previous?fmt('개인 최고! +{score}점',{score:g.score-previous}):fmt('개인 최고 {score}점',{score:previous});
 g.recordText=record+(mode===3?' · '+fmt('동전 {count}개',{count:g.totalCoins}):'');
 byId('result-rank').textContent=(rank?fmt('TOP 10 · {rank}위',{rank})+'   ':'')+g.recordText;
 if(outcome==='over'&&!g.chainGame&&g.lastTip)byId('result-message').textContent=g.lastTip+(quest.notice?' · '+questNoticeCopy(quest.notice,uiLocale):'');
 resultKeyDown=null;
 resultInputAfter=performance.now()+900;
 result.hidden=false;
 document.body.classList.remove('playing');
 document.body.classList.add('show-result');
 held.clear();byId('retry').focus({preventScroll:true});
 if(rank){
  pendingEntry={key,entry};
  playerInput.value='';
  rankEntry.showModal();
  playerInput.focus();
 }

}
function practiceMask(side){
 if(practiceDemo)return 0;
 const prefix=side?'2':'';
 const allowMove=mode!==4||g.chainGame||g.packet.counterPhase>0;
 const mask=(allowMove&&(held.has('left'+prefix)||tapDirections.has('left'+prefix))?1:0)|(allowMove&&(held.has('right'+prefix)||tapDirections.has('right'+prefix))?2:0)|
  ((held.has('jump'+prefix)||tapDirections.has('jump'+prefix))?4:0)|((held.has('down'+prefix)||tapDirections.has('down'+prefix))?8:0);
 return (mask&3)===3?mask&~3:mask;
}
function raceJump(runner,now){
 if(!runner||!runner.hearts||runner.rank)return;
 if(runner.jumps>=2)return;
 const power=runner.effect?.key==='jump'&&runner.effect.until>now?1.27:1;
 runner.velocity=(runner.jumps===0?485:350)*power;runner.jumps++;
 if(runner.human){tone(460);vibrate('jump');}
}
function rouletteIndex(roulette,now){
 const spinning=Math.min(now,roulette.stop??now)-roulette.at;
 const elapsed=roulette.stop===null?0:clamp(now-roulette.stop,0,1.2);
 return Math.floor(spinning*13+13*(elapsed-elapsed*elapsed/2.4))%raceEffects.length;
}
function updateRaceBonus(runner,now){
 if(!runner.human)return;
 if(runner.roulette?.stop!=null&&now-runner.roulette.stop>=1.2){
  const effect=raceEffects[rouletteIndex(runner.roulette,now)];
  runner.roulette=null;
  if(effect.key==='heal')runner.hearts=Math.min(3,runner.hearts+1);
  runner.effect={...effect,until:now+(effect.key==='heal'?2:6)};
  tone(880);vibrate('roll');
 }
 if(now>=runner.nextDrop&&!runner.ball&&!runner.roulette){
  runner.ball={x:runner.distance+150+Math.random()*165,height:45+Math.random()*58,at:now};
  runner.nextDrop=now+1.4+Math.random()*1.8;
 }
 if(!runner.ball)return;
 const ball=runner.ball,age=now-ball.at;
 const height=118+(ball.height-118)*age*.9-age*age*27;
 ball.y=height;
 if(height<0||runner.distance>ball.x+65){runner.ball=null;return;}
 if(runner.height>10&&Math.abs(runner.distance-ball.x)<34&&Math.abs(height-runner.height-22)<29){
  runner.ball=null;runner.points+=100;runner.balls++;runner.totalBalls++;
  runner.hitBall={x:ball.x,y:height,at:now};tone(740);vibrate('receive');
  if(runner.balls===3){runner.balls=0;runner.roulette={at:now,stop:null};}
 }
}
function raceImpactSound(){
 if(!effectsLevel||pausedAt!==null)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio??=new Audio();if(audio.state!=='running')void audio.resume().catch(()=>{});miniRaceImpact(audio,effectsLevel)}catch{}
}
function raceAttack(r,now){
 if(!r||!r.hearts||r.rank||r.attackUntil>now)return;
 if(r.roulette?.stop===null){r.roulette.stop=now;return;}
 r.attackUntil=now+.34;
 const rival=g.runners.filter(other=>other!==r&&other.hearts&&!other.rank&&other.hitUntil<=now&&
  Math.abs(other.distance-r.distance)<64&&Math.abs(other.height-r.height)<70)
  .sort((a,b)=>Math.abs(a.distance-r.distance)-Math.abs(b.distance-r.distance))[0];
 if(!rival){tone(270);return;}
 rival.hitUntil=now+.48;
 if(rival.jumps)rival.velocity=-430;
 g.raceImpact={x:rival.distance,y:runnerDepth[rival.i]-rival.height-46,at:now};
 raceImpactSound();vibrate('power');
}
function updateRunners(now,dt){
 if(g.runOut){
  for(const r of g.runners){
   r.distance+=dt*(320+r.i*9);r.height=Math.max(0,r.height-dt*260);r.jumps=0;
  }
  if(g.runners.every(r=>!r.human||!r.hearts||r.distance-g.cameraDistance>W+65)){g.exitDelay=(g.exitDelay||0)+dt;if(g.exitDelay>=2)finishGame(g.runOut,'clear');}
  return;
 }
 const moveTime=dt*practiceTempo(1,g.round,g.hard,g.endless);
 const {finish,obstacles,pace}=g.course;
 const finishLine=g.courseStart+finish;
 const finalCourse=!g.endless&&g.round>=g.limit;
 if(now>=g.nextWater&&!g.water){
  const leader=Math.max(...g.runners.map(r=>r.distance));
  g.water={x:leader+240,at:now};g.nextWater=now+3.5+Math.random()*2;
 }
 if(g.water&&now-g.water.at>3.4)g.water=null;
 const leadDistance=Math.max(0,...g.runners.filter(r=>r.hearts&&!r.rank).map(r=>r.distance));
 const finishers=[];
 for(const r of g.runners){
  if(!r.hearts||r.rank)continue;
  const net=obstacles[r.net],previous=r.distance;
  const netX=net?g.courseStart+net.x:Infinity;
  if(r.human){
   r.stamina=Math.max(0,r.stamina-dt*3);
   if(g.water&&now-g.water.at>.65&&Math.abs(r.distance-g.water.x)<26&&r.height<45){
    r.stamina=Math.min(100,r.stamina+10);g.water=null;tone(860);vibrate('receive');
   }
  }
  const effect=r.effect?.until>now?r.effect.key:'';
  const direction=r.human?(held.has(r.i?'right2':'right')?1:0)-(held.has(r.i?'left2':'left')?1:0):0;

  const speedScale=(222+pace)/222;
  const base=r.human?222+pace:(203+r.i*4+Math.sin(now*1.4+r.i)*13)*speedScale;
  let speed=(direction<0?-95:base+direction*88*speedScale)*(effect==='speed'?1.35:1);
  if(!r.human){
   const gap=leadDistance-r.distance;
   const catchUp=clamp((gap-140)/460,0,1);
   speed*=1+catchUp*.30;
  }
  if(r.hitUntil>now)speed*=.32;
  if(r.human&&r.stamina<28&&speed>0)speed*=.75+r.stamina/112;
  if(!r.human&&net&&netX-r.distance<speed*(.30+r.i*.021)&&r.jumps===0)raceJump(r,now);
  r.distance=Math.max(0,r.distance+speed*moveTime);

  if(r.jumps){
   r.height=Math.max(0,r.height+r.velocity*moveTime);r.velocity-=1180*moveTime;
   if(r.height===0&&r.velocity<0)r.jumps=r.velocity=0;
  }
  if(net&&previous<netX&&r.distance>=netX){
   r.net++;
   if(r.height<net.height){
    if(effect==='shield'){
     r.effect=null;vibrate('receive');continue;
    }
    if(r.human){
     r.hearts--;tone(180);vibrate('impact');
     g.lastTip=(g.tossPair?(r.i+1)+'P · ':'')+ui(!r.jumps?'네트 앞에서 점프!':r.velocity<0?'조금 늦게 점프!':'한 번 더 눌러 2단 점프!');
     g.note=g.lastTip;g.tipUntil=now+1.15;
    }
    r.hitUntil=now+.85;
   }
  }
  updateRaceBonus(r,now);
  if(finalCourse&&r.distance>=finishLine)finishers.push({r,fraction:(finishLine-previous)/Math.max(1,r.distance-previous)});
 }
 for(const {r} of finishers.sort((a,b)=>a.fraction-b.fraction)){
  r.rank=++g.finishers;r.points+=rankBonus[r.rank-1];
  if(r.human){tone(930);vibrate('serve');}
 }
 const humans=practiceDemo?g.runners:g.runners.filter(r=>r.human);
 const visible=humans.filter(r=>r.hearts&&!r.rank);
 const focus=visible.length?(Math.min(...visible.map(r=>r.distance))+Math.max(...visible.map(r=>r.distance)))/2:g.cameraDistance+140;
 g.cameraDistance+=(Math.max(-116,focus-140)-g.cameraDistance)*Math.min(1,dt*3.8);
 if(humans.every(r=>!r.hearts||r.rank)){
  const order=humans.filter(r=>r.rank).sort((a,b)=>a.rank-b.rank);
  g.score=Math.max(...humans.map(r=>r.points));
  const details=humans.map(r=>(r.i+1)+'P '+(r.rank?fmt('{rank}위 · 순위 보너스 +{score}점',{rank:r.rank,score:rankBonus[r.rank-1]}):ui('탈락'))).join(' / ');
  if(!order.length)finishGame(details,'over');
  else {
   g.runOut=fmt('{round}코스 완주 · {details}',{round:g.round,details});
   for(const r of g.runners){r.distance=Math.max(g.cameraDistance-80,r.distance);r.ball=r.hitBall=null;}
  }
  return;
 }
 const leader=Math.max(...g.runners.map(r=>r.distance));
 if(!finalCourse&&leader>=finishLine){
  g.courseStart=finishLine;g.round++;
  g.milestoneHeart=false;
  if(g.endless&&(g.round-1)%5===0){
   for(const r of g.runners)if(r.human&&r.hearts>0&&r.hearts<3){r.hearts++;g.milestoneHeart=true}
  }
  g.course=raceCourses[Math.min(g.round-1,courseCount-1)];
  for(const r of g.runners)r.net=0;
  g.raceStageUntil=now+1.5;
 }
}
function planShotCoins(lesson){
 // Find a valid shot on a separate copy of the match engine before play begins.
 for(let delay=0;delay<30;delay++){
  shotGuideCore.practice(lesson.x,0,3,lesson.feed,lesson.vx);
  for(let i=0;i<delay;i++)shotGuideCore.step(0,0);
  shotGuideCore.step(4,0);
  for(let tick=0;tick<18&&shotGuideCore.get(2,0)===1;tick++){
   shotGuideCore.shot_target_probe(lesson.direction,216,216,127);
   const coins=sampleShotCoins(shotGuideCore);
   if(coins.length)return {coins,jumpAt:delay,attackAt:delay+tick+1};
   shotGuideCore.step(0,0);
  }
 }
 return {coins:[],jumpAt:0,attackAt:1};
}
function sampleShotCoins(engine){
  const samples=[];
  for(let i=0;;i++){
   const point=engine.shot_path_sample(i);
   if(point<0)break;
   samples.push({x:point%512,y:Math.floor(point/512)});
  }
  const coins=[];
  for(const fraction of [.12,.32,.52,.72,.92]){
   const coin=samples[Math.floor((samples.length-1)*fraction)];
   const previous=coins.at(-1);
   if(coin&&(!previous||Math.hypot(previous.x-coin.x,previous.y-coin.y)>=22))coins.push(coin);
  }
  return coins;
}

function attackDirection(mask){
 return (mask&4)?4:(mask&8)?8:mask&3;
}
function alignShotCoins(mask){
 const {direction}=g.packet.lesson;
 if(attackDirection(mask)!==direction)return;
 // Use the live ball and player state when predicting the commanded shot.
 // The engine retains the simulated flight samples even on a short landing.
 shotCore.shot_target_probe(mask,216,216,127);
 const coins=sampleShotCoins(shotCore);
 if(coins.length)g.coins=coins;
}

function update(now){
 if(g.done)return;
 if(mode===0&&g.tossTransition){
  const dt=clamp(now-g.last,0,.18);g.last=now;g.shotAccumulator+=dt;
  while(g.shotAccumulator>=.04){
   if(shotCore.get(6,0)===0){const before=[shotCore.get(14,0),shotCore.get(14,1)];shotCore.step((practiceMask(0)&3)|64,g.tossPair?(practiceMask(1)&3)|32:autoTossReceiver(shotCore));
    for(let side=0;side<2;side++)if(shotCore.get(14,side)>before[side]){g.lastHitter=side;art.reboundAt=now;art.reboundKind=shotCore.get(46,side);tone(790);vibrate('serve');}
   }
   g.shotAccumulator-=.04;tapDirections.clear();
   if(advanceTossTransition(g.tossTransition,shotCore)){
    g.tossTransition=null;if(!g.endless&&(academyMode?g.tossSaves>=tossesPerStage:g.round>=g.limit))finishGame(academyMode?'훈련 완료':'토스 랠리 5단계 완료');else nextRound(now);return;
   }
  }
  return;
 }
 if(g.academyCoachPending==='retry')return;
 // Only the unserved ball is held during coaching/countdown; player movement is live.
 if(academyMode&&mode===0&&now<g.serveAt){
  const dt=clamp(now-g.last,0,.18);g.last=now;
  g.academyMoveAccumulator+=dt;
  while(g.academyMoveAccumulator>=.04){
   const direction=practiceMask(0)&3;
   moveReadyPlayer(shotCore,g.readyLayout,0,direction);
   tapDirections.clear();g.academyMoveAccumulator-=.04;
  }
  return;
 }
 if(g.academyCoachPending||now<g.kickoff)return;
 const dt=clamp(now-Math.max(g.last,g.kickoff),0,.18);g.last=now;
 if(now<g.stageIntroUntil)return;
 if(mode===1){
  if(practiceDemo)for(const runner of g.runners)runner.human=false;
  updateRunners(now,dt);return;
 }
 if(now<g.serveAt)return;
 if(g.resolved){
  if(mode===4&&g.counterReturn&&!g.counterDefeat){
   g.returnX+=dt*950;
   g.trail.push({x:g.returnX/W,y:art.worldY(g.returnY,W,H)/H,super:true,time:now});
   g.trail=g.trail.filter(sample=>now-sample.time<.28);
   if(g.returnX<W+art.ballRadius(W,H)+35)return;
   if(academyMode&&g.counterSaves>=3)finishGame('훈련 완료');else nextRound(now);return;
  }
  if(now<g.next||mode===4&&g.counterReturn&&(shotCore.get(6,0)===0||art.screenImpact)){
   if((mode===4&&g.counterReturn||mode===2&&g.diveRebound)&&!g.done){
    g.shotAccumulator+=dt;
    while(g.shotAccumulator>=.04&&shotCore.get(6,0)===0){
     const beforeImpact=shotCore.get(27,0);
     shotCore.step(practiceMask(0),0);g.shotAccumulator-=.04;

     const phase=shotCore.get(17,0);
     if(mode===4)dispatchCounterAudio();
     if(mode===4&&phase!==g.counterPhase){
      g.counterPhase=phase;
      combat.change(phase,shotCore.get(19,0)?g.counterOpponent[0]:g.fighters[0],shotCore,now,y=>art.worldY(y,W,H)/H);
      if(g.counterDefeat&&phase===6){
       const recovered=g.lives<g.maxLives;
       if(recovered)g.lives++;
       g.note=fmt('{opponent} 격파!',{opponent:ui(g.counterOpponent[1])})+(recovered?' · '+ui('체력 +1'):'');
       playMatchSound(impactAudio);vibrate('impact');
      }
     }
     if(mode===4&&g.counterDefeat&&shotCore.get(27,0)!==beforeImpact&&(phase===7||phase===8)){
      const elapsed=phase===8?66:66-shotCore.get(18,0);
      const ground=elapsed===16||elapsed===66;
      combat.rebound(now,'kimsimin',shotCore.get(0,1)/432,art.worldY(ground?274:shotCore.get(1,1)+20,W,H)/H,
       ground?'ground':elapsed===36?'ceiling':elapsed===50?'net':'wall');
      if(ground){playMatchSound(impactAudio);vibrate('superFloor');}
     }
     if(phase===4||shotCore.get(12,0)>0)g.trail.push({x:shotCore.get(3,0)/432,y:art.worldY(shotCore.get(4,0),W,H)/H,super:true,time:now});
    }
    g.trail=g.trail.filter(sample=>now-sample.time<1.35);
    if(mode===2&&shotCore.get(6,0)!==0)g.next=Math.min(g.next,now+.36);
   }
   return;
  }

  if(!g.endless&&(academyMode?(mode===2?g.diveSaves>=3:mode===3?g.drillClears>=4:mode===4?g.counterSaves>=3:false):mode===2?g.diveSaves>=g.limit*3:mode===4?(g.chainGame?!g.tossPair&&g.chainWins>=g.limit:g.counterSaves>=g.limit*3):g.drillClears>=g.limit*shotLessons.length))finishGame('훈련 완료');else nextRound(now);
  return;
 }
 const tickInterval=.04;
 const tempo=practiceTempo(mode,g.round,g.hard,g.endless)*(academyMode&&mode===0?(g.tossSaves<3?.8:.95):academyMode&&mode===2?(g.diveSaves<2?.8:.9):academyMode&&mode===3?.85:1);
 g.shotAccumulator+=dt*tempo;
 while(g.shotAccumulator>=tickInterval){
  if(mode===3&&g.shotQueuedUntil){
   if(now>g.shotQueuedUntil||shotCore.get(2,0)>1)g.shotQueuedUntil=0;
   else if(shotCore.get(2,0)===1&&shotCore.receive_probe(g.queuedShotMask,3)===0){
    g.shotMask=g.queuedShotMask;g.pressed[0]=true;g.shotQueuedUntil=0;
   }
  }
  const before=[shotCore.get(14,0),shotCore.get(14,1)];
  const previousState=shotCore.get(2,0);
  if(academyMode&&mode===3&&g.shotCoach){observeShot(g.shotCoach,previousState,previousState===1?shotCore.receive_probe(g.packet.lesson.direction,3):-1);}
  const jumpEdge=mode===3&&g.jumpQueuedUntil>now?4:0;
  let a=(mode===3&&g.shotMask!==null?g.shotMask:practiceMask(0))|jumpEdge|(mode===0?(64):(g.pressed[0]?16:0));
  if(practiceDemo){
   const x=shotCore.get(0,0),landing=shotCore.get(47,0);
   const move=landing<x-10?1:landing>x+10?2:0;
   if(mode===0)a=move|64;
   if(mode===2)a=[1,2].find(direction=>shotCore.receive_probe(direction,2)===0)??move;
   if(mode===2&&shotCore.receive_probe(a,2)===0)a|=16;
   if(mode===3){
    const tick=g.demoShotTick++,direction=g.packet.lesson.direction;
    a=tick===g.demoShot.jumpAt?4:tick<g.demoShot.attackAt?0:
     direction|(tick===g.demoShot.attackAt?16:0);
   }
   if(mode===4){
    const strike=shotCore.counter_probe(0),jump=shotCore.counter_probe(4);
    a=strike===0?16:jump>=0?4:move;
   }
  }
  if(mode===2&&g.queuedDive){
   const {direction,expires}=g.queuedDive;
   if(now>expires||previousState!==0)g.queuedDive=null;
   else if(shotCore.receive_probe(direction,2)===0){
    a=direction|16;
    g.queuedDive=null;
   }
  }
  if(academyMode&&mode===4&&g.academyCounterUntil){
   if(now>g.academyCounterUntil)g.academyCounterUntil=0;
   else if(shotCore.counter_probe(a&~16)===0){a|=16;g.academyCounterUntil=0;}
  }
  let b=practiceMask(1)|(mode===0?(32):(g.pressed[1]?16:0));
  if(mode===0&&!g.tossPair){
   const x=shotCore.get(0,1),ball=shotCore.get(3,0),landing=shotCore.get(47,0);
   b=academyMode?autoTossReceiver(shotCore):(landing<x-6?1:landing>x+6?2:0)|(ball>216?32:0);
  }
  if(mode===3&&!g.shotStarted&&(a&16))alignShotCoins(a);
  if(mode===0&&!academyMode){
   const count=g.tossSaves%tossesPerStage;
   if(g.tossPair?count===tossesPerStage-2:count===tossesPerStage-1&&shotCore.get(3,0)>=216)a|=128;
  }
  if(g.chainGame){
   if(chainDemo){
    // Real WASM rally: two scripted opening taps, then probe the valid counter frame on each side.
    const tick=g.demoChainTick++,phase=shotCore.get(17,0);a=b=0;
    if(!phase){if(tick===0)a=4;if(tick===1)a=20}
    else if(shotCore.get(22,0)<10){const mask=shotCore.counter_probe(0)===0?16:shotCore.counter_probe(4)>=0?4:0;if(shotCore.get(20,0))b=mask;else a=mask}
   }else if(!g.tossPair){
    const phase=shotCore.get(17,0),dx=Math.max(375,shotCore.get(47,0))-shotCore.get(0,1);
    b=0;
    if(phase&&shotCore.get(20,0)===1){
     if(shotCore.counter_probe(0)===0){
      if(g.chain>=2&&g.cpuSkip!==g.chain&&Math.random()<(g.hard?.12:.25))g.cpuSkip=g.chain;
      if(g.cpuSkip!==g.chain)b=16;
     }
     else if(shotCore.counter_probe(4)>=0)b=4;
    }else if(!phase){
     b=dx>6?2:dx< -6?1:0;
     if(shotCore.get(3,0)>216&&shotCore.get(4,0)>90)b|=shotCore.get(2,1)===1?20:4;
    }
   }
   if(shotCore.get(0,0)>=57)a&=~2;
   if(shotCore.get(0,1)<=375)b&=~1;
   a|=8192;b|=8192;
  }
  if(mode===4&&!g.chainGame){
   b=!shotCore.get(17,0)&&shotCore.get(4,0)>90?(shotCore.get(2,1)===1?20:4):0;
   if(!shotCore.get(17,0))a&=3;
  }
  if(mode===2&&(a&16))g.attemptedDive=a&3;
  if(mode===4&&(a&16)&&shotCore.get(17,0)===4)g.lastStrike=now;
  shotCore.step(a,b);art.trackImpact(shotCore,now);tapDirections.clear();
  if(academyMode&&mode===3&&g.shotCoach){g.shotCoach.tick++;const state=shotCore.get(2,0);observeShot(g.shotCoach,state,state===1?shotCore.receive_probe(g.packet.lesson.direction,3):-1);}
  if(jumpEdge&&shotCore.get(2,0)!==0)g.jumpQueuedUntil=0;
  g.pressed.fill(false);g.shotAccumulator-=tickInterval;
  if(mode===3&&shotCore.get(2,0)!==2&&shotCore.get(14,0)===before[0])g.shotMask=null;
  for(let side=0;side<2;side++)g.tossBuffer[side]=Math.max(0,g.tossBuffer[side]-1);
  const phase=shotCore.get(17,0);
  if(mode===4)dispatchCounterAudio();
  if(phase!==g.counterPhase){
   g.counterPhase=phase;
   if(mode===4)combat.change(phase,shotCore.get(19,0)?g.counterOpponent[0]:g.fighters[0],shotCore,now,y=>art.worldY(y,W,H)/H);
   if(phase===4){if(mode!==4)playMatchSound(launchAudio);vibrate('launch');}
  }
  if(previousState!==shotCore.get(2,0)&&shotCore.get(2,0)===1)tone(460);
  for(let side=0;side<2;side++){
   if(shotCore.get(14,side)===before[side])continue;
   g.lastHitter=side;
   if(!classic){art.reboundAt=now;art.reboundKind=shotCore.get(12,0)>0?3:shotCore.get(46,side)}
   const contact=shotCore.get(46,side);
   if(mode===3&&side===0&&contact===3){g.note='파워슛 발동!';g.shotStarted=true;g.shotDirection=shotCore.get(50,0);vibrate('power');}
   if(mode===2&&side===0&&contact===2){
    g.diveSaves++;g.diveRebound=true;
    resolve(true,now,120);g.next=now+2.5;
    g.note=academyMode?academyC.pass:fmt('다이빙 성공! · {count}/3',{count:(g.diveSaves-1)%3+1});
    break;
   }
   if(mode===0&&contact===1)g.tossBuffer[side]=0;
   if(mode===0&&contact===1&&(side===0||g.tossPair)){
    g.combo++;g.bestCombo=Math.max(g.bestCombo,g.combo);
    const points=100+Math.min(g.combo-1,10)*10;
    g.score+=points;
    g.tossSaves++;
    g.note=fmt('토스 성공! +{points}점 · {combo}연속',{points,combo:g.combo});tone(930);vibrate('serve');
    if(academyMode||g.tossSaves%tossesPerStage===0){g.tossTransition=beginTossTransition(shotCore,side);return;}
   }
  }
  if(mode===3&&g.shotStarted){
   const x=shotCore.get(3,0),y=shotCore.get(4,0);
   const fromX=shotCore.get(33,0),fromY=shotCore.get(34,0);
   const dx=x-fromX,dy=y-fromY,lengthSquared=dx*dx+dy*dy;
   for(const coin of g.coins){
    const along=lengthSquared?clamp(((coin.x-fromX)*dx+(coin.y-fromY)*dy)/lengthSquared,0,1):0;
    if(!coin.taken&&Math.hypot(fromX+dx*along-coin.x,fromY+dy*along-coin.y)<=17){
     coin.taken=true;g.coinsTaken++;g.totalCoins++;pickupSound.pickup(3);
    }
   }
  }
  if(shotCore.get(12,0)>0||mode===3&&g.shotStarted&&shotCore.get(6,0)===0){
   g.trail.push({x:shotCore.get(3,0)/432,y:art.worldY(shotCore.get(4,0),W,H)/H,super:phase>0,time:now});
  }
  g.trail=g.trail.filter(sample=>now-sample.time<1.35);
  if(g.chainGame){
   const serial=shotCore.get(22,0);
   if(serial>g.chain){
    g.chain=serial;g.counterSaves++;g.bestChain=Math.max(serial,g.bestChain||0);
    g.note=fmt('{player} 반격 성공!   {chain}연쇄',{player:!g.tossPair&&shotCore.get(19,0)?ui('컴퓨터'):(shotCore.get(19,0)+1)+'P',chain:serial});
    vibrate('counter');
   }
   if(shotCore.get(21,0)>0||shotCore.get(6,0)===1){
    const winner=shotCore.get(21,0)?1-shotCore.get(20,0):(shotCore.get(5,0)?0:1);
    const earned=settleChain(g,winner,ui,fmt);
    if(chainDemo&&g.chain>=10){g.demoChainComplete=true;g.demoChainDoneAt=now+8.5;g.note=fmt('10연쇄! {score}점',{score:earned});g.resolved=true;g.counterReturn=true;g.counterDefeat=true;g.next=Infinity;break}
    if(g.tossPair){
     g.pairRallies++;resolve(false,now);
    }else if(winner===0){
     // Chain scores are already settled. Do not add training points or spend a heart.
     g.chainWins++;g.resolved=true;g.resolvedAt=now;tone(930);vibrate('counter');
    }else resolve(false,now);
    if(!g.done)g.note=(!g.tossPair&&winner===0?fmt('{opponent} 격파!',{opponent:ui(g.counterOpponent[1])})+' · ':'')+earned+' · '+fmt('{chain}연쇄',{chain:g.chain});
    g.next=now+1.5;break;
   }
   continue;
  }
  if(mode===4&&shotCore.get(22,0)>0){
   g.counterSaves++;g.counterReturn=true;
   g.counterDefeat=g.counterSaves%3===0;
   if(!g.counterDefeat){
    g.returnX=shotCore.get(3,0)/432*W;
    g.returnY=shotCore.get(4,0);
   }
   resolve(true,now,160);g.bestCombo=Math.max(g.bestCombo||0,g.combo);
   g.next=now+(g.counterDefeat?9.2:.9);
   g.note=fmt(g.combo>=5?'완벽해요! {combo}콤보':g.combo>=3?'멋진 반격! {combo}콤보':'반격 성공! {combo}콤보',{combo:g.combo});
   break;
  }
  if(mode===4&&shotCore.get(21,0)>0){
   resolve(false,now);
   if(!g.done&&previousState===0)g.note='공이 닿기 전에 점프!';
   break;
  }
  if(!g.resolved&&shotCore.get(6,0)!==0){
   if(mode===0){
    loseAttempt(Math.abs(shotCore.get(3,0)-shotCore.get(0,shotCore.get(3,0)<216?0:1))>32?'먼저 공 아래로 이동!':'낙하 지점에 먼저 서세요!');
    if(!g.done){const note=g.note;nextRound(academyMode?now+3:now);g.note=note;if(academyMode){g.kickoff=now+3;holdStart(g);showAcademyCourtCoach(g.lastTip,'start');}}
   }
   else {
    const lesson=g.packet.lesson;
    const directionMatches=g.shotDirection===lesson.direction;
    const success=mode===3&&g.shotStarted&&directionMatches;
    const coinBonus=g.coinsTaken*30;
    resolve(success,now,100+coinBonus);
    if(mode===3&&!g.done)g.note=!g.shotStarted?'점프한 뒤 공중에서 공격하세요':
     !directionMatches?fmt('{lesson} · 방향 입력을 확인하세요',{lesson:ui(lesson.name)}):
     ui('커맨드 성공!')+(coinBonus?' · '+fmt('동전 보너스 +{score}점',{score:coinBonus}):'');
   }
   break;
  }
  if(g.resolved||g.done)break;
 }
}
// Repeat each layer in world space so scrolling never exposes the canvas edge.
const raceStrips=new Map();
function raceStrip(key,image,sx,sy,sw,sh,width,height,feather=false,blur=0){
 if(raceStrips.has(key))return raceStrips.get(key);
 const bitmap=document.createElement('canvas');
 width=Math.ceil(width);height=Math.ceil(height);
 bitmap.width=Math.ceil(width*renderScale);
 bitmap.height=Math.ceil(height*renderScale);
 const ctx=bitmap.getContext('2d');
 ctx.imageSmoothingQuality='high';
 if(blur)ctx.filter=`blur(${blur*renderScale}px)`;
 ctx.drawImage(image,sx,sy,sw,sh,0,0,bitmap.width,bitmap.height);
 if(feather){
  const fade=bitmap.width*.075;
  ctx.globalCompositeOperation='destination-in';
  const gradient=ctx.createLinearGradient(0,0,bitmap.width,0);
  gradient.addColorStop(0,'transparent');
  gradient.addColorStop(fade/bitmap.width,'#fff');
  gradient.addColorStop(1-fade/bitmap.width,'#fff');
  gradient.addColorStop(1,'transparent');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,bitmap.width,bitmap.height);
 }
 const tile={bitmap,width,height};
 raceStrips.set(key,tile);
 return tile;
}
function drawRaceStrip(tile,distance,rate,y,spacing=tile.width){
 const shift=((distance*rate)%spacing+spacing)%spacing;
 for(let x=-shift-spacing;x<W;x+=spacing)c.drawImage(tile.bitmap,x,y,tile.width,tile.height);
}
function drawRaceBackdrop(now,distance){
 const layers=art.layers[1];
 if(!layers){art.backdrop(c,1,W,H,now);return;}
 const frame=art.sceneFrame(W,H);
 const far=art.images.get('assets/parallax/stage-2-race-opaque-ridge-base.webp'),middle=art.images.get(layers.middle);
 const water=art.images.get(layers.water),court=art.surface(1);
 const middleH=frame.dh*.5834/layers.middleBaseline;
 const middleW=middleH*middle.width/middle.height;
 const scale=middleH/middle.height;
 const strip=(key,im,y,h,width,height,feather=false)=>raceStrip(key,im,0,y,im.width,h,width,height,feather);
 const sky=c.createLinearGradient(0,frame.y,0,frame.y+frame.dh*.42);
 sky.addColorStop(0,'#1685ed');
 sky.addColorStop(.64,'#65baf3');
 sky.addColorStop(1,'#a6daf0');
 c.fillStyle=sky;
 c.fillRect(0,0,W,H);
 const skyClouds=art.images.get('assets/parallax/stage-2-race-first-distant-clouds.webp');
 drawRaceStrip(strip('sky-clouds',skyClouds,0,skyClouds.height,frame.dw,frame.dh*skyClouds.height/far.height),0,0,frame.y-frame.dh*.026);
 const clouds=art.images.get(layers.clouds);
 const cloudParallax=.02;
 if(clouds)drawRaceStrip(strip('clouds',clouds,0,clouds.height,frame.dw,frame.dh,true),distance,cloudParallax,frame.y-frame.dh*.065);
 drawRaceStrip(strip('mountains',far,0,far.height,frame.dw,frame.dh),distance,.05,frame.y);
 const grove=art.images.get('assets/parallax/stage-2-race-foothill-pale.webp');
 drawRaceStrip(strip('grove',grove,0,grove.height,frame.dw,frame.dh),distance,.09,frame.y);
 drawRaceStrip(strip('water',water,water.height*460/941,water.height*140/941,middleW,185*scale),distance,.24,frame.y+365*scale);
 const bankTop=Math.round(middle.height*.625);
 const bankY=frame.y+bankTop*scale;
 const banks=strip('banks',middle,0,bankTop,middleW,bankTop*scale);
 drawRaceStrip(banks,distance,.13,frame.y);

 const nearBank=strip('near-bank',middle,bankTop,middle.height-bankTop,middleW,(middle.height-bankTop)*scale,true);
 drawRaceStrip(nearBank,distance,1,bankY,Math.floor(nearBank.width*.86));
 drawRaceStrip(strip('court',court,0,court.height,frame.dw,H-frame.floorTop+2),distance,1,frame.floorTop);
 const boat=art.images.get(layers.boat);
 if(boat){
  const roam=(((distance*.24-now*10)%(W+340))+(W+340))%(W+340);
  c.drawImage(boat,(W-frame.dw)/2-roam+170,frame.y+Math.sin(now*1.45),frame.dw,frame.dh*.91);
 }
}
function drawRaceForeground(){
 const layers=art.layers[1];
 if(!layers)return;
 const canopyFile=layers.canopy||layers.foreground;
 const canopy=art.images.get(canopyFile);
 if(canopy){
  for(const side of [0,1]){
   const ownPart=art.foregroundPart(canopyFile,side,false);
   const mirrored=side===1&&!ownPart;
   const part=ownPart||(mirrored?art.foregroundPart(canopyFile,0,false):null);
   if(!part)continue;
   const height=Math.min(H*.48,W*.62);
   const tile=raceStrip('canopy'+side,canopy,part.x,part.y,part.w,part.h,height*part.w/part.h,height,false,Math.max(2,H*.005));
   const overhang=tile.width*.17;
   const anchor=side?W-tile.width+overhang:-overhang;
   c.save();
   if(mirrored){c.translate(anchor+tile.width,0);c.scale(-1,1);}
   c.drawImage(tile.bitmap,mirrored?0:anchor,-height*.10,tile.width,tile.height);
   c.restore();
  }
 }
 const file=layers.foregroundBottom;
 if(!file)return;
 const source=art.images.get(file);
 for(const side of [0,1]){
  const region=art.foregroundPart(file,side,true);
  if(!region)continue;
  const height=Math.min(H*.31,W*.45),width=height*region.w/region.h;
  const tile=raceStrip('flowers'+side,source,region.x,region.y,region.w,region.h,width,height,false,Math.max(2,H*.005));
  c.save();
  c.drawImage(tile.bitmap,side?W-tile.width+6:-6,H-height,tile.width,tile.height);
  c.restore();
 }
}
function drawRunners(now){
 const camera=g.cameraDistance;
 const ballRadius=art.ballRadius(W,H);
 const {finish,obstacles}=g.course;
 const finishLine=g.courseStart+finish;
 drawRaceBackdrop(now,camera);
 const ranking=[...g.runners].sort((a,b)=>(a.rank||Infinity)-(b.rank||Infinity)||b.distance-a.distance);
 c.save();c.lineWidth=2;c.lineCap='butt';c.strokeStyle='#fff3cdb0';c.setLineDash([24,16]);c.lineDashOffset=camera%40;
 for(const edge of [raceGround-27,raceGround+24]){
  c.beginPath();c.moveTo(0,edge);c.lineTo(W,edge);c.stroke();
 }
 c.restore();
 const {frontBottom,frontTop}=art.netGeometry(W,H);
 for(const net of obstacles){
  const x=g.courseStart+net.x-camera;if(x< -100||x>W+100)continue;
  c.save();c.translate(x,raceGround+22);
  c.scale(1,net.height/(frontBottom.y-frontTop.y));c.translate(-frontBottom.x,-frontBottom.y);
  art.net(c,W,H);c.restore();
 }
 const goal=finishLine-camera;
 if(!g.endless&&g.round===g.limit&&goal> -20&&goal<W)for(let j=0;j<16;j++)
  rect(goal+j%2*7,raceGround-30+Math.floor(j/2)*7,7,7,(j%2+Math.floor(j/2))%2?'#fff6dc':'#2d4147');
 for(const r of [...g.runners].reverse()){
  const lane=raceGround+runnerDepth[r.i],x=r.distance-camera;
  if(x>-55&&x<W+55){
   art.actor(c,r.id,x,lane-r.height,r.human?110:99,!r.hearts||r.hitUntil>now?4:r.attackUntil>now?3:r.jumps?2:0,
    {facing:1,run:r.hearts&&(!r.rank||g.runOut)&&!r.jumps&&!(r.attackUntil>now)&&!(r.hitUntil>now)?Math.floor(now*15):-1,alpha:r.hearts?1:.45});
   if(r.human)text((r.i+1)+'P',x,lane-r.height-94,16);
  }
  if(r.ball&&r.ball.y!==undefined)art.ball(c,r.ball.x-camera,lane-r.ball.y,ballRadius,now*4);
  if(r.hitBall&&now-r.hitBall.at<.44){
   const age=now-r.hitBall.at;art.ball(c,r.hitBall.x-camera+age*160,lane-r.hitBall.y-age*150+age*age*260,ballRadius,now*8);
  }
  if(r.human&&!practiceDemo&&now>=g.stageIntroUntil&&now>=(g.raceStageUntil??0)){
   const hudX=r.i?560:145;
   text(fmt('{player} · {rank}위 · {score}점',{player:(r.i+1)+'P',rank:ranking.indexOf(r)+1,score:r.points}),hudX,30,23,'#ffdf86');
   text(fmt('{hearts}   공 {count}/3 · 누적 {total}',{hearts:'♥'.repeat(r.hearts)+'♡'.repeat(3-r.hearts),count:r.balls,total:r.totalBalls}),hudX,53,19,'#ffadb9');
   rect(hudX-61,62,122,7,'#163047');
   reserveHud(hudX-61,61,122,9);
   rect(hudX-61,62,122*r.stamina/100,7,r.stamina<28?'#ff8b6b':'#72e1f1');
   text(fmt('스태미너 {stamina}%',{stamina:Math.ceil(r.stamina)}),hudX,82,13,'#b9f3ff');
   const effect=r.roulette?raceEffects[rouletteIndex(r.roulette,now)]:r.effect?.until>now?r.effect:null;
   if(r.roulette){
    reserveHud(hudX-54,87,108,9);
    const active=rouletteIndex(r.roulette,now);
    for(const [index,item] of raceEffects.entries()){
     c.save();c.globalAlpha=index===active?1:.42;
     rect(hudX-54+index*28,88,24,7,item.color);c.restore();
    }
   }
   if(effect){
    const label=r.roulette?fmt(r.roulette.stop===null?'공격으로 정지 · {effect}':'룰렛 · {effect}',{effect:ui(effect.name)}):
     fmt('{effect} · {seconds}초',{effect:ui(effect.name),seconds:Math.ceil(effect.until-now)});
    text(label,hudX,109,17,effect.color);
   }
  }
 }
 drawRaceForeground();
 if(g.water){
  const x=g.water.x-camera,y=raceGround-Math.max(14,150-(now-g.water.at)*165);
  c.save();c.translate(x,y);c.fillStyle='#77dafa';c.strokeStyle='#e6ffff';c.lineWidth=2;
  c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(17,5,8,14,0,14);c.bezierCurveTo(-8,14,-17,5,0,-14);c.fill();c.stroke();c.restore();
 }
 if(g.raceImpact&&now-g.raceImpact.at<.26){
  const {x,y}=g.raceImpact;const age=now-g.raceImpact.at;
  c.save();c.translate(x-camera,raceGround+y);c.globalAlpha=1-age/.26;c.strokeStyle='#fff0a5';c.lineWidth=4;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,inner=8+age*37,outer=22+age*65;
   c.beginPath();c.moveTo(Math.cos(angle)*inner,Math.sin(angle)*inner);c.lineTo(Math.cos(angle)*outer,Math.sin(angle)*outer);c.stroke();
  }
  c.restore();
 }
}

function fitCourt(){
 const {width,height}=canvas.getBoundingClientRect();
 if(!width||!height)return false;
 const nextHeight=W*height/width;
 const density=Math.min(window.devicePixelRatio||1,(practiceDemo?1280:2560)/Math.max(width,height));
 const pixelWidth=Math.max(1,Math.round(width*density));
 const pixelHeight=Math.max(1,Math.round(height*density));
 if(H!==nextHeight||canvas.width!==pixelWidth||canvas.height!==pixelHeight){
  const resized=H!==nextHeight;
  if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
  if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
  H=nextHeight;
  renderScale=pixelWidth/W;
  c.setTransform(renderScale,0,0,pixelHeight/H,0,0);
  c.imageSmoothingQuality='high';
  FLOOR=art.worldY(274,W,H);
  raceGround=H*313/370;
  raceStrips.clear();
  if(resized&&g)g.trail.length=0;
 }
 return true;
}

function draw(now){
 if(academyMode&&g&&g.academyCoachPending){const hint=document.querySelector('#academy-mini-coach .academy-control-hint');if(hint){const next=mode===3?shotCoachKeys(uiLocale,g.packet.lesson.direction,academyShotKeys(g.packet.lesson.direction)):academyInputGuide(mode);if(hint.textContent!==next)hint.textContent=next;}}

 if(pausedAt!==null||document.hidden)return;
 if(academyMode&&g?.done&&!result.hidden){
  // Result/coach overlay holds the match state, not the living scenery.
  // Keep the actual court, fireworks and drone show moving without stepping
  // the WASM core or replaying the completed special-attack impact.
  if(fitCourt()){
   const still={get:(field,side)=>[12,17,29].includes(field)?0:shotCore.get(field,side)};
   const ids=mode===4?[g.fighters[0],g.counterOpponent[0]]:mode===0?g.fighters:[g.fighters[0]];
   art.match(c,still,ids,mode,now,{w:W,h:H});
  }
  return;
 }
 if(!setup.hidden||!result.hidden||!g||!fitCourt())return;
 update(now);
 const p=g.packet;
 const sceneTime=g.endedAt??(mode===4||mode===2&&g.diveRebound?now:g.resolvedAt??now);
 if(mode===1)drawRunners(now);
 else{
  const entrance=mode===4&&g.counterEntranceAt!==null?
   clamp((now-g.counterEntranceAt)/1.1,0,1):1;
  const visualCore=mode===4&&now<g.serveAt?{get:(field,side)=>field===3?-999:field===4?-999:shotCore.get(field,side)}:mode===4&&g.counterReturn&&!g.counterDefeat?{
   get(field,side){
    if(field===3)return g.returnX/W*432;
    if(field===17)return 0;
    return shotCore.get(field,side);
   }
  }:shotCore;
  art.match(c,visualCore,mode===4?[g.fighters[0],g.counterOpponent[0]]:(mode===0?g.fighters:[g.fighters[0]]),mode,sceneTime,
   {w:W,h:H,particles:g.trail,effects:combat,lastHitter:g.lastHitter,opponentOffset:W*.52*(1-entrance)**2,
    onScreenImpact:mode===4&&g.counterDefeat?()=>{playMatchSound(impactAudio);vibrate('screen');}:null});
  if(mode===0&&(academyMode&&!g.done||now>=g.kickoff)){
   const ballX=shotCore.get(3,0),side=ballX>=216?1:0;
   const active=!side||g.tossPair;
   const landing=academyMode&&now<g.serveAt?g.academyTossTarget:shotCore.get(47,0);
   const markerX=landing/432*W-art.camera.x;
   const height=shotCore.get(1,side)-shotCore.get(4,0);
   const fallSpeed=shotCore.get(48,0);
   const approaching=fallSpeed>0&&Math.abs(ballX-shotCore.get(0,side))<=32&&
    height>=0&&height<=shotCore.get(49,0);
   const early=!g.hard&&fallSpeed>0&&height>shotCore.get(49,0)&&height-3*fallSpeed-3<=shotCore.get(49,0)&&Math.abs(ballX-shotCore.get(0,side))<=32;
   if(active&&!g.tossTransition&&(academyMode||now>=g.serveAt)&&(landing>=216)===Boolean(side)){
    c.beginPath();c.ellipse(markerX,FLOOR-25-art.camera.y,18,5,0,0,Math.PI*2);
    c.strokeStyle='#ffe67a';c.lineWidth=2;c.stroke();
   }
   if(now>=g.stageIntroUntil)text(now<g.serveAt?'다음 공 준비':active?(side+1)+'P · '+(approaching||early?ui('자동 토스!'):shotCore.get(14,0)===0?fmt('첫 공 · {lesson}',{lesson:ui(tossLevels[Math.min(academyMode?g.tossSaves:g.round-1,tossLevels.length-1)].name)}):ui('낙하 지점으로 이동')):'아요가 받을 차례',W/2,105,21,(approaching||early)&&active?'#a5ffc0':'#ffdf86');
  }
  if(mode===2&&!g.resolved&&now>=g.kickoff){
   const ready=now>=g.serveAt;
   const left=ready?shotCore.receive_probe(1,2):-1,right=ready?shotCore.receive_probe(2,2):-1;
   const cue=left===0||right===0?fmt('지금 {direction} 방향 + 공격',{direction:left===0?'←':'→'}):
    left>=0||right>=0?'공이 접근 중 · 다이빙 준비':'바닥 가까이 오는 공을 보세요';
   text(now<g.serveAt?'방향을 누르며 공격하면 다이빙':cue,W/2,114,20,left===0||right===0?'#a5ffc0':'#ffdf86');
  }
  if(mode===3){
   if(!g.shotStarted&&!g.resolved&&shotCore.get(2,0)===1)alignShotCoins(p.lesson.direction);
   for(const coin of g.coins){
    if(coin.taken)continue;
    const x=coin.x/432*W-art.camera.x,y=art.worldY(coin.y,W,H)-art.camera.y;
    drawVolleyballCoin(c,art.images.get(volleyballCoin),x,y,26,now*8);
   }
   text(fmt('패턴 {index} / {total} · 동전 보너스 +{score}점',{index:g.drillClears%shotLessons.length+1,total:shotLessons.length,score:g.coinsTaken*30}),W/2,154,17,'#ffdf86');
   if(!g.resolved){
    const airborne=shotCore.get(2,0)===1;
    const lesson=g.packet.lesson;
   const heldMask=practiceMask(0)||(recentStickDirection?.until>=practiceTime()?recentStickDirection.mask:0);
    const matches=attackDirection(lesson.direction===8&&(heldMask&8)?heldMask&~4:heldMask)===lesson.direction;
    const attackWindow=airborne&&!g.shotStarted?shotCore.receive_probe(lesson.direction,3):-1;
    const timeIsRight=attackWindow===0;
    const targetReady=timeIsRight&&matches;
    text(lesson.name,W/2,90,20,'#ffdf86');
    if(!g.shotStarted){
     if(academyMode){const line=shotLiveCue(uiLocale,now>=g.serveAt,airborne,attackWindow,academyShotKeys(lesson.direction));overlayText.push([line,W/2,122,21,timeIsRight?'#a5ffc0':'#fff5de']);}
     else text(fmt('점프 · {cue}',{cue:ui(lesson.cue)}),W/2,122,26,targetReady?'#a5ffc0':'#fff5de');
    }
   }
  }
  if(mode===4&&!g.done&&!g.resolved&&(!g.chainGame||shotCore.get(17,0)>0&&(g.tossPair||!shotCore.get(20,0)))){
   const probe=shotCore.counter_probe(practiceMask(g.tossPair?shotCore.get(20,0):0));
   if(!g.chainGame&&p.counterPhase===1){
    c.save();c.translate(-art.camera.x,-art.camera.y);c.strokeStyle='#fbd769';c.fillStyle='#ffd25a4d';c.lineWidth=3;
    c.beginPath();c.ellipse(p.lane,FLOOR+2,36,8,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
   }
   const gaugeWidth=224,gaugeLeft=(W-gaugeWidth)/2,gaugeTop=120;
   const successWidth=gaugeWidth/11;
   reserveHud(gaugeLeft-3,gaugeTop-4,gaugeWidth+6,19);
   rect(gaugeLeft,gaugeTop,gaugeWidth,11,'#172a42');
   rect(gaugeLeft+gaugeWidth-successWidth,gaugeTop,successWidth,11,'#538b5c');
   if(probe>=0)rect(gaugeLeft+gaugeWidth*(1-Math.min(probe,11)/11)-2,gaugeTop-3,4,17,probe===0?'#9effba':'#fff3cf');
   const jumpReady=probe<0&&shotCore.counter_probe(practiceMask(g.tossPair?shotCore.get(20,0):0)|4)>=0;
   text(probe===0?'지금 공격!':probe>0?fmt('공격까지 {frames}프레임',{frames:probe}):jumpReady?'지금 점프!':g.counterPhase<4?'공 발사 준비':'공 접근 중',W/2,168,21,probe===0?'#9effba':'#ffc962');
  }
 }
 let announcement;
 if(now<g.kickoff+.42&&(!academyMode||now>=g.kickoff-3)){
  const label=now<g.kickoff?String(Math.ceil(g.kickoff-now)):'GO';
  if(label!==g.countLabel){g.countLabel=label;tone(label==='GO'?900:530);}
  announcement=[[label,W/2,H*.49,74,'#ffdb79']];
 }
 const dual=g.chainGame&&g.tossPair;
 for(let i=0;mode!==1&&i<g.maxLives;i++){
  c.save();c.translate(dual?W/2+(i-2)*22:26+i*20,dual?89:87);
  c.beginPath();c.moveTo(0,9);
  c.bezierCurveTo(-19,-3,-5,-12,0,-4);
  c.bezierCurveTo(5,-12,19,-3,0,9);
  c.fillStyle=i<g.lives?'#ff637b':'#364658';c.fill();
  c.strokeStyle='#fff5de';c.lineWidth=1.5;c.stroke();c.restore();
 }
 if(dual)reserveHud(W/2-55,78,110,22);else if(mode!==1)reserveHud(16,76,g.maxLives*20,22);
 if(mode!==1&&!dual)text(fmt('남은 기회 {count}회',{count:g.lives}),119+(g.maxLives-3)*20,91,15,'#fff5de');
 if(mode===4){
  counterHud(g,text,W,ui,fmt);
 }
 if(mode===2){
  text(['네트 앞 낮은 공','뒤 코트 높은 공','빠른 잔상공'][g.packet.diveVariant],W/2,54,16,'#ffdf86');
  const saves=g.diveRebound?(g.diveSaves-1)%3+1:g.diveSaves%3;
  reserveHud(W/2-27,59,54,12);
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(W/2+(i-1)*20,65,5,0,Math.PI*2);
   c.fillStyle=i<saves?'#6cebb0':'#243c44';c.fill();
   c.strokeStyle='#fff2cf';c.lineWidth=1.5;c.stroke();
  }
  text(fmt('리시브 {count} / 3',{count:saves}),W/2,85,16);
 }
 if(mode===0){
  const count=academyMode?Math.min(g.tossSaves,tossesPerStage):g.tossTransition?tossesPerStage:g.tossSaves%tossesPerStage;
  text(fmt('토스 {count} / {total}',{count,total:tossesPerStage}),W/2,77,18);
  if(!academyMode&&count===tossesPerStage-1)text('마지막 공 · 파워 잔상볼',W/2,128,19,'#ffb56e');
 }
 if(mode!==1&&!g.chainGame)text(fmt('{score}점',{score:g.score}),658,69,20);
 const stage=g.chainGame?(g.tossPair?ui('2인 협동'):fmt(g.endless?'{opponent} · {round}전':'{opponent} · {round} / 5',{opponent:ui(g.counterOpponent[1]),round:g.round})):fmt('스테이지 {round}',{round:g.round})+(g.endless?'':' / '+g.limit);
 const stageName=mode===0?tossLevels[Math.min(academyMode?g.tossSaves:g.round-1,tossLevels.length-1)].name:
  mode===1?games[1][0]:mode===2?diveLessons[Math.min(g.round-1,4)].name:
  mode===3?g.packet.lesson.name:g.chainGame?'초필살기 연쇄전':['이동 없이 점프 반격','표시 위치로 이동','공 궤적 읽기'][g.packet.counterPhase];
 if(!g.chainGame)text(academyMode?academyC.lesson[academyStep]+(mode===4?' · '+g.counterSaves+'/3':''):mode===3?stage:stage+' · '+ui(stageName),W/2,32,21,'#ffdf86');
 if(!academyMode&&!announcement&&(now<g.stageIntroUntil||mode===1&&now<(g.raceStageUntil??0))){
  const top=H*.48-55;
  rect(118,top,W-236,110,'#173846ed');
  announcement=[[stage,W/2,top+40,34,'#ffdf86'],
   [ui(g.milestoneHeart?'하트 1칸 회복':mode===1&&now<(g.raceStageUntil??0)?'페이스 상승':stageName),W/2,top+78,25]];
 }
 text(mode===1&&g.tipUntil&&now>g.tipUntil?'':g.note,W/2,H-17,20);
 if(practiceDemo){text(fmt('미니게임 데모 · {game}',{game:ui(chainDemo?'진주성 · 초필살기 연쇄전':games[mode][0])}),W/2,H-68,20,'#ffdf86');text('화면 터치 / Enter로 타이틀 복귀',W/2,H-44,16,'#ffdf86')}
 flushText(announcement);

}
function down(action){
 if(practiceDemo||pausedAt!==null)return;
 if(mode===4&&counterSoundEngine().ctx?.state!=='running')warmCounterAudio();
 if(!g||g.done)return;
 const now=practiceTime();
 if(now<g.kickoff&&!(academyMode&&mode===0)){if(/^(left|right)2?$/.test(action))held.add(action);return}
 const opposite={left:'right',right:'left',jump:'down',down:'jump',left2:'right2',right2:'left2',jump2:'down2',down2:'jump2'}[action];
 if(opposite)tapDirections.delete(opposite);
 held.add(action);
 if(mode!==1&&(now>=g.serveAt||academyMode&&mode===0)&&!g.resolved)tapDirections.add(action);
 if(mode===3&&action==='jump'&&shotCore.get(2,0)===0)g.jumpQueuedUntil=Math.max(now,g.serveAt)+.32;
 const side=action==='attack2'||action==='jump2'?1:0;
 if(mode===1){
  if(action.startsWith('attack'))raceAttack(g.runners[side],now);
  else if(action.startsWith('jump'))raceJump(g.runners[side],now);
 }else if(action==='attack'||action==='attack2'&&g.tossPair){
  if(mode===0)return;
  else{
   if(academyMode&&mode===4&&!g.resolved&&now>=g.serveAt){
    const probe=shotCore.counter_probe(practiceMask(0));
    if(probe>0&&probe<=4){g.academyCounterUntil=now+.22;return}
   }
   if(mode===2&&!g.hard&&!g.resolved&&now>=g.serveAt&&shotCore.get(2,0)===0){
    const direction=practiceMask(0)&3;
    if(direction===1||direction===2){
     const wait=shotCore.receive_probe(direction,2);
     if(wait>0&&wait<=(academyMode?8:3)){
      g.queuedDive={direction,expires:now+(academyMode?.38:.16)};
      return;
     }
    }
    g.queuedDive=null;
   }
   if(mode===3){
    const heldMask=practiceMask(0)||(recentStickDirection?.until>=now?recentStickDirection.mask:0);
    recentStickDirection=null;
    const downAttack=g.packet.lesson.direction===8&&(heldMask&8)!==0;
    const mask=downAttack?heldMask&~4:heldMask;
    const state=shotCore.get(2,0);
    if(academyMode&&g.shotCoach&&!g.resolved&&now>=g.serveAt&&!g.academyCoachPending){const target=g.packet.lesson.direction;const probe=state===1?shotCore.receive_probe(target,3):-1;observeShot(g.shotCoach,state,probe);recordShotInput(g.shotCoach,state,attackDirection(mask),probe);}
    const buffer=g.hard?0:((downAttack?[.48,.36,.24,.16,.12]:[.32,.20,.12])[g.round-1]??0);
    if(state!==1){
     if(buffer&&state===0&&((heldMask&4)||g.jumpQueuedUntil>now)){
      g.queuedShotMask=mask;g.shotQueuedUntil=Math.max(now,g.serveAt)+buffer;
      g.note='점프와 공격 입력 받음';
     }else g.note='먼저 점프한 뒤 공중에서 공격하세요';
     return;
    }
    if(buffer&&shotCore.receive_probe(mask,3)!==0){
     g.queuedShotMask=mask;g.shotQueuedUntil=now+buffer;
     g.note='공격 입력 받음 · 공이 가까워지면 발동';
     return;
    }
    g.shotQueuedUntil=0;g.shotMask=mask;
   }
   g.pressed[side]=true;
  }
 }
}
const controls={KeyA:'left',KeyD:'right',KeyW:'jump',KeyS:'down',Space:'attack'};
function controlFor(code){
 if((mode<=1||mode===4)&&g?.tossPair)return {ArrowLeft:'left2',ArrowRight:'right2',ArrowUp:'jump2',ArrowDown:'down2',Enter:'attack2'}[code]||controls[code];
 if(academyMode)return {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'down',Enter:'attack'}[code]||controls[code];
 return controls[code];
}
function createStick(side){
const stick=document.createElement('div');stick.className='practice-stick';stick.dataset.side=String(side);stick.setAttribute('aria-label',ui('이동 및 점프'));
const knob=document.createElement('span');stick.append(knob);touchControls.append(stick);
let stickPointer=null;
const stickDirections=['left','right','jump','down'].map(action=>side?action+'2':action);
function updateStick(event){
 if(event.pointerId!==stickPointer)return;
 const box=stick.getBoundingClientRect();
 const x=(event.clientX-box.left-box.width/2)/(box.width/2);
 const y=(event.clientY-box.top-box.height/2)/(box.height/2);
 const length=Math.max(1,Math.hypot(x,y));
 knob.style.transform='translate('+x/length*box.width*.28+'px,'+y/length*box.height*.28+'px)';
 const next=[x<-.28,x>.28,mode!==1&&y<-.55,y>.28];
 for(const [index,action] of stickDirections.entries()){
  if(next[index]){if(!held.has(action))down(action);}
  else held.delete(action);
 }
 if(side===0&&mode===3&&g&&next.some(Boolean)){
  recentStickDirection={mask:practiceMask(0),until:practiceTime()+.45};
 }
}
stick.onpointerdown=event=>{if(stickPointer!==null)return;event.preventDefault();stickPointer=event.pointerId;stick.setPointerCapture(event.pointerId);updateStick(event);};
stick.onpointermove=updateStick;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=event=>{
 if(event.pointerId!==stickPointer)return;
 stickPointer=null;knob.style.transform='';for(const action of stickDirections)held.delete(action);
};
}
createStick(0);createStick(1);
for(const [action,label] of [['jump','점프'],['attack','공격'],['jump2','2P 점프'],['attack2','2P 공격']]){
 const b=document.createElement('button');b.textContent=ui(label);b.dataset.action=action;b.setAttribute('aria-label',ui(label));
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(action);};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(action);
 touchControls.append(b);
}
window.addEventListener('keydown',e=>{
 if(practiceDemo)return;
 if(document.querySelector('dialog[open]'))return;
 if(e.code==='KeyF'&&!e.target.matches('input,textarea,select')){e.preventDefault();if(!e.repeat)fullscreen.click();return;}
 if(!result.hidden){
  if(e.code==='Space'||e.code==='Enter'||e.code==='Escape'){
   e.preventDefault();
   if(!e.repeat&&resultInputReady())resultKeyDown={code:e.code,target:e.target};
  }
  return;
 }
 if(e.code==='Escape'&&g&&!g.done){e.preventDefault();if(!e.repeat)pauseButton.click();return;}
 if(!controlFor(e.code))return;
 if(!g||g.done){
  if(e.target.closest('input,button,a'))return;
  if(!byId('game-options').hidden&&!e.repeat&&e.code==='Space'){e.preventDefault();launch(true);}
  return;
 }
 e.preventDefault();
 if(e.code==='Space'||e.code==='Enter')actionKeys.add(e.code);
 if(!e.repeat)down(controlFor(e.code));
});
window.addEventListener('keyup',e=>{
 if(practiceDemo)return;
 held.delete(controlFor(e.code));
 actionKeys.delete(e.code);
 if(result.hidden||document.querySelector('dialog[open]')||!['Space','Enter','Escape'].includes(e.code))return;
 e.preventDefault();
 const command=resultKeyDown;
 resultKeyDown=null;
 if(command?.code!==e.code||!resultInputReady())return;
 if(e.code==='Escape'){if(academyMode)academyBack();else if(!byId('result-menu').hidden)select(mode);}
 else if(command.target instanceof HTMLButtonElement&&(result.contains(command.target)||command.target===fullscreen||command.target===byId('leave-practice')))command.target.click();
});
result.addEventListener('click',e=>{
 if(!resultInputReady()){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);
function loseFocus(){
 held.clear();tapDirections.clear();actionKeys.clear();resultKeyDown=null;
 if(!practiceDemo&&g&&!g.done&&setup.hidden&&pausedAt===null)pauseButton.click();
}
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){loseFocus();stageMusic.pause();stopPracticeAudio()}
 else if(pausedAt===null)playStageMusic();
});
byId('leave-practice').onclick=()=>{if(result.hidden||resultInputReady()){if(academyMode)academyBack();else select(mode)}};
byId('retry').onclick=()=>{if(academyMode&&finishOwnerSpeech(byId('result-message')))return;launch();byId('retry').blur();};
byId('result-menu').onclick=()=>{
 if(!academyMode){select(mode);return}
 if(!g?.done||result.hidden||g.academyAdvanced)return;
 if(!g.academyPassed){academyBack();return}
 if(finishOwnerSpeech(byId('result-message')))return;
 const completed=g;completed.academyAdvanced=true;byId('result-menu').disabled=true;resultKeyDown=null;
 const next=advanceAcademy(completed.academyLesson,completed.academyEvidence);if(!next){academyBack();return}
 academyStep=next.step;
 if(academyStep<MINI_MODES.length){byId('result-menu').disabled=false;academySelect();}
 else {const host=academyHost();if(host?.nextLesson)host.nextLesson();else location.href='../?academy=match&v=15';}

};
byId('result-ranks').onclick=()=>byId('rank-dialog').showModal();
// A direct visit may require a tap or key press before the browser allows audio.
function resumeMenuMusic(){
 if(!setup.hidden)playStageMusic();
}
window.addEventListener('pointerdown',resumeMenuMusic);
window.addEventListener('keydown',resumeMenuMusic);
window.addEventListener('pagehide',()=>{stageMusic.pause();stopPracticeAudio()});
window.addEventListener('pageshow',resumeMenuMusic);

byId('start').onclick=()=>{launch(true);byId('start').blur();};
const characterNames={hamo:'하모',ayo:'아요',nongae:'논개',oso:'오소',powerduk:'파워덕질',kimsimin:'김시민 장군'};
const characters=Object.entries(characterNames);
const difficultyChoices=[['basic','기본'],['hard','어려움'],['endless','엔들리스']];
const menuRows=[
 bindArcadeRow('difficulty','난이도',()=>difficultyChoices.filter(([level])=>hasMode(mode,level)),
  ()=>selection.difficulty,level=>{selection.difficulty=level;g=null;status.textContent='';showRanks();}),
 bindArcadeRow('counter-game','종목',()=>chainOpen?[[false,'반격 훈련'],[true,'초필살기 연쇄전']]:[[false,'반격 훈련 · 클리어 시 연쇄전 해금']],()=>selection.chain,chain=>{
  selection.chain=chain;selection.players='one';document.body.dataset.tossPair='false';g=null;
  byId('setup-title').textContent=ui(chain?'진주성 · 초필살기 연쇄전':games[4][0]);
  help.textContent=ui(chain?'기력 MAX! 점프 중 위 + 공격으로 발사, 점프 후 공격으로 반격하세요. 연쇄 점수는 1·2·4·8점으로 커져요. 1인용은 상대가 놓치면 격파! 기본·어려움은 5명, 엔들리스는 무한 순환입니다. 내가 놓칠 때만 하트가 줄어요. 2인 협동은 하트 5개를 함께 써요. 누구든 놓치면 하나씩 줄고 한 랠리에서 이어간 최고 연쇄로 순위를 정해요.':games[4][1]);showRanks();
 },()=>mode===4),
 bindArcadeRow('toss-players','플레이 인원',()=>[['one','1인용'],['two','2인용']],
  ()=>selection.players,players=>{selection.players=players;showRanks();g=null;status.textContent='';document.body.dataset.tossPair=String(players==='two');},()=>(mode<=1||chainMode())),
 ...selection.runners.map((_,side)=>bindArcadeRow('runner-'+(side+1),fmt('{player} 캐릭터',{player:(side+1)+'P'}),
  ()=>characters.filter(([id])=>(mode!==1||id!=='powerduk')&&(mode>1&&mode!==4||id!==selection.runners[1-side])),()=>selection.runners[side],id=>{selection.runners[side]=id;},
  ()=>canPick(mode)&&(!side||(mode<=1||mode===4)&&selection.players==='two')))
];
function bindArcadeRow(id,label,choices,current,change,visible=()=>true){
 const row=byId(id);
 row.tabIndex=0;
 row.setAttribute('role','group');
 const previous=document.createElement('button'),next=document.createElement('button');
 previous.type=next.type='button';previous.tabIndex=next.tabIndex=-1;previous.textContent='‹';next.textContent='›';
 previous.setAttribute('aria-label',fmt('{label} 이전',{label:ui(label)}));next.setAttribute('aria-label',fmt('{label} 다음',{label:ui(label)}));
 const value=document.createElement('span');value.className='arcade-value';value.setAttribute('aria-live','polite');
 function step(direction){
  const entries=choices();
  if(entries.length<2)return;
  const index=entries.findIndex(([id])=>id===current());
  change(entries[(index+direction+entries.length)%entries.length][0]);syncArcade();
 }
 previous.onclick=()=>step(-1);next.onclick=()=>step(1);
 row.append(previous,value,next);
 row.addEventListener('keydown',event=>{
  if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
   event.preventDefault();step(event.code==='ArrowLeft'?-1:1);
  }
 });
 return ()=>{
  const entries=choices();
  row.hidden=!visible();
  value.textContent=ui(label)+' · '+ui(entries.find(([id])=>id===current())?.[1]??'');
  row.setAttribute('aria-label',ui(label)+': '+ui(entries.find(([id])=>id===current())?.[1]??''));
  previous.hidden=next.hidden=entries.length<2;
  previous.disabled=next.disabled=entries.length<2;
 };
}
function syncArcade(){for(const refresh of menuRows)refresh();}
window.addEventListener('keydown',event=>{
 const dialog=document.querySelector('dialog[open]');
 const panel=dialog??(!result.hidden?result:!setup.hidden?setup:null);
 if(!panel||event.defaultPrevented||event.target.matches('input,textarea,select')||event.altKey||event.ctrlKey||event.metaKey)return;
 const {code}=event;
 const vertical=code==='ArrowUp'||code==='ArrowDown';
 const horizontal=code==='ArrowLeft'||code==='ArrowRight';
 const current=document.activeElement;
 if(vertical||horizontal&&panel!==setup){
  const items=[...panel.querySelectorAll('.arcade-row[tabindex],button:not(:disabled),a[href],input:not(:disabled)')]
   .filter(item=>item.getClientRects().length&&(panel!==setup||!item.closest('.arcade-row')||item.matches('.arcade-row')));
  if(!items.length)return;
  event.preventDefault();
  const index=items.indexOf(current.closest('.arcade-row')??current);
  const direction=code==='ArrowUp'||code==='ArrowLeft'?-1:1;
  items[index<0?(direction>0?0:items.length-1):(index+direction+items.length)%items.length].focus();
 }else if(code==='Escape'&&panel===setup){
  event.preventDefault();
  if(!event.repeat)(byId('game-options').hidden?setup.querySelector('.back-link'):byId('back-to-games')).click();
 }else if(code==='Space'&&current.matches('a[href]')&&panel.contains(current)){
  event.preventDefault();
  if(!event.repeat)current.click();
 }
});
const gameList=byId('game-list');
const gameButtons=games.map(([name],index)=>{
 const button=document.createElement('button');
 button.type='button';
 button.textContent=ui(name);
 button.onclick=()=>select(index);
 gameList.insertBefore(button,gameList.querySelector('.back-link'));
 return button;
});
function hideAcademyCourtCoach(){document.body.classList.remove('academy-speaking');const coach=byId('academy-mini-coach');if(coach){cancelOwnerSpeech(coach.querySelector('p'));coach.hidden=true;}if(g)g.academyCoachPending=null;}
function continueAcademyCourt(){if(!g||g.done)return;academyHost()?.resumeMusic();if(mode===4)warmCounterAudio();if(finishOwnerSpeech(byId('academy-mini-coach')?.querySelector('p')))return;if(!releaseGuide(g,practiceTime()))return;hideAcademyCourtCoach();document.activeElement?.blur();}
function showAcademyCourtCoach(line,kind){
 let coach=byId('academy-mini-coach');if(!coach){coach=document.createElement('aside');coach.id='academy-mini-coach';coach.innerHTML='<i aria-hidden="true"></i><div><b></b><p></p></div>';courtFrame.after(coach);}
 coach.querySelector('b').textContent=academyC.coach;let guide=coach.querySelector('.academy-control-hint');if(!guide){guide=document.createElement('small');guide.className='academy-control-hint';coach.querySelector('div').append(guide);}guide.textContent=mode===3?shotCoachKeys(uiLocale,g.packet.lesson.direction,academyShotKeys(g.packet.lesson.direction)):academyInputGuide(mode);
 let btn=coach.querySelector('.academy-guide-next');if(!btn){btn=document.createElement('button');btn.className='academy-guide-next';btn.type='button';coach.querySelector('div').append(btn);btn.onclick=continueAcademyCourt;}btn.textContent=guideCopy(uiLocale)[0]+' · Space';btn.title=guideCopy(uiLocale)[0]+' (Space / Enter)';btn.setAttribute('aria-keyshortcuts','Space Enter');
 coach.hidden=false;document.body.classList.add('academy-speaking');
 if(g)g.academyCoachPending=kind;
 typeOwnerSpeech(coach.querySelector('p'),guideLines(line),coachVoice,{force:true,active:()=>!coach.hidden&&pausedAt===null});
}
function academySelect(){
 select(MINI_MODES[academyStep]);selection.runners[0]='hamo';launch();
}
function showGames(){
 if(academyMode){gameList.hidden=true;byId('game-options').hidden=true;byId('setup-title').textContent=academyC.title;if(art.ready)academySelect();return}
 byId('game-options').hidden=true;gameList.hidden=false;byId('setup-title').textContent=ui('미니게임');gameButtons[mode].focus({preventScroll:true});
}
byId('back-to-games').onclick=()=>academyMode?academyBack():showGames();
showGames();
loadArt().then(()=>{
 if(!practiceDemo){if(academyMode)academySelect();else refreshPreview();return;}
 select(chainDemo?4:Number(demoIndex));if(chainDemo)selection.chain=true;launch();

}).catch(error=>{status.textContent=fmt('본편 그래픽을 불러오지 못했습니다. {error}',{error:error.message});});
let visibleDemoTime=0, lastDemoFrame=null;
document.addEventListener('visibilitychange',()=>{lastDemoFrame=null});
import {classic,engine} from '../controls.js?v=20261223-r16';
import {setupInput,padReader,rumble,academyInputGuide,academyShotKeys} from '../input24.js?v=20261228-academy10';
const poll=padReader();
// Physical Space/Enter continues coach speech before remapping or gameplay.
window.addEventListener('keydown',e=>{if(academyMode&&g?.academyCoachPending&&pausedAt===null&&!document.querySelector('dialog[open]')&&['Space','Enter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)continueAcademyCourt();}},true);
setupInput(()=>!practiceDemo&&g&&!g.done&&setup.hidden&&pausedAt===null);
let lastPracticePad=[0,0];
requestAnimationFrame(function frame(now){
 const playing=g&&!g.done&&setup.hidden&&pausedAt===null;
 const scene=playing?'play':!result.hidden?'result':'setup';
 if(!playing)lastPracticePad.fill(0);
 if(practiceDemo&&!document.hidden){poll('demo',false,()=>{},exitPracticeDemo,()=>{});if(demoExitSent)return}
 if(!practiceDemo&&!document.hidden)poll(scene,g?.tossPair,(side,mask,pressed,released)=>{
  if(practiceTime()<g.kickoff){lastPracticePad[side]=mask&3}
  else {pressed|=lastPracticePad[side]&mask&3;lastPracticePad[side]=0}
  if(side&&!g.tossPair)return;
  if(academyMode&&g?.academyCoachPending&&(pressed&16)){continueAcademyCourt();return;}
  if(pressed&32){if(pausedAt===null)pauseButton.click();else if(pauseDialog.open)pauseDialog.close();return}
  if(pausedAt!==null)return;
  ['left','right','jump','down','attack'].forEach((key,i)=>{
   const a=key+(side?'2':'');
   if(released&(1<<i))held.delete(a);
   if(pressed&(1<<i))down(a);
  })
 },()=>{if(!result.hidden){if(resultInputReady()&&!byId('result-menu').hidden)byId('result-menu').click()}else if(!byId('game-options').hidden)byId('back-to-games').click();else document.querySelector('.back-link').click()},loseFocus);
 draw(practiceTime(now));
 if(practiceDemo&&g&&!document.hidden&&canvas.width&&canvas.clientWidth&&!courtFrame.hidden){
  if(lastDemoFrame===null)window.parent.postMessage('minigames:demo-ready',location.origin);
  else visibleDemoTime+=Math.min(250,now-lastDemoFrame);
  lastDemoFrame=now;
  if(chainDemo?g.demoChainComplete&&shotCore.get(17,0)===0&&practiceTime(now)>=g.demoChainDoneAt:visibleDemoTime>=20000){window.parent.postMessage('minigames:demo-complete',location.origin);return}
 }
 requestAnimationFrame(frame);
});
