import {CombatEffects} from '../effects.js';
import {vibrationPatterns} from '../vibration-patterns.js';
import {Artwork} from '../art.js?v=fireworks-behind-fortress';
const games=[
 ['하모와 아요 · 연속 토스','하모와 아요가 번갈아 공을 받아요. 공이 내려올 때 토스 버튼을 누르세요. 좌우로 움직여 공을 받습니다. 1인용에서는 하모를 조작하고 아요는 자동으로 받아요. 놓치면 기회 하나를 잃습니다.'],
 ['남강 장애물 조깅','자동으로 달립니다. 장애물 앞에서 점프해 골인하세요. 떨어지는 공은 달리기에 영향을 주지 않습니다. 2인용은 Space와 Enter로 각각 점프합니다.'],
 ['오소 · 중앙시장 다이빙','낮게 오는 공 쪽으로 이동하다가, 방향과 공격을 함께 눌러 다이빙 리시브를 하세요.'],
 ['파워덕질 · 코인 표적','공중에서 공격하면 공이 날아가고, 공격 순간의 방향에 따라 궤적이 달라집니다. 공을 건너편 표적에 떨어뜨리세요.'],
 ['김시민 · 진주성 반격','1·2레벨은 제자리 반격, 3·4레벨은 노란 위치로 이동 후 반격, 5레벨부터는 공 궤적을 보고 이동합니다. 공이 다가올 때 점프한 뒤 초록색 ‘지금 공격!’ 안내를 확인하세요. 키보드는 ↑ 또는 W로 점프, Space로 공격합니다.']
];
const byId=id=>document.getElementById(id);
const canvas=byId('court'),c=canvas.getContext('2d'),status=byId('status');
const menu=byId('menu'),help=byId('help');
const rankingsKey='hamo-ayo.minigames.volleyball.top10.v3';
let unlocks={miniBasic:0,miniHard:0};
try{unlocks=JSON.parse(localStorage.getItem('hamo-ayo-web.v1')||'{}')||unlocks;}catch{}
const difficulty=byId('difficulty');
const hasMode=(stage,level)=>{
 if(level==='basic')return true;
 return Boolean((unlocks[level==='endless'?'miniHard':'miniBasic']|0)&(1<<stage));
};
const rankKey=()=>{
 const game=mode===2?'market-dive':mode===3?'arcade-trajectory':mode;
 return difficulty.value==='basic'?game:game+'-'+difficulty.value;
};
difficulty.onchange=()=>{g=null;showSetup(true);held.clear();showRanks();};
const ownKey='hamo-ayo.minigames.player.v1';
let player='나',rankings={};
try{player=localStorage.getItem(ownKey)||player;rankings=JSON.parse(localStorage.getItem(rankingsKey)||'{}')||{};}catch{}
const playerInput=byId('player');playerInput.value=player;
playerInput.onchange=()=>{
 player=playerInput.value.trim()||'나';playerInput.value=player;
 try{localStorage.setItem(ownKey,player)}catch{}
 showRanks();
};
function showRanks(latest=null){
 const list=byId('top-ten');
 const entries=rankings[rankKey()]||[];
 list.replaceChildren();
 for(const entry of entries.slice(0,10)){
  const li=document.createElement('li');
  li.textContent=entry.player+' · '+entry.score.toLocaleString()+'점';
  if(entry.player===player)li.classList.add('own');
  if(entry===latest)li.classList.add('latest');
  list.append(li);
 }
 const best=entries.find(entry=>entry.player===player);
 byId('best').textContent=best?'내 최고 '+best.score.toLocaleString()+'점':'내 최고 기록 없음';
 byId('empty-ranks').hidden=entries.length>0;
}
function recordScore(){
 const entry={player:g.player,score:g.score};
 const entries=rankings[rankKey()]||[];
 entries.push(entry);
 entries.sort((a,b)=>b.score-a.score);
 // Keep each player's best even if it falls below the visible ten.
 const published=entries.slice(0,10);
 for(const item of entries)if(!published.some(other=>other.player===item.player))published.push(item);
 rankings[rankKey()]=published;
 try{localStorage.setItem(rankingsKey,JSON.stringify(rankings))}catch{}
 showRanks(entry);
}
const W=720,H=370;

const defenderLanes=[135,219,270,174,248,156,118,232];
const art=new Artwork();
const combat=new CombatEffects();

const successVibration=['serve','net','dive','power','counter'];
let counterAudio=null,launchAudio=null,shotCore;
function vibrate(event){navigator.vibrate?.(vibrationPatterns[event][0]);}
function playMatchSound(sound){
 if(!sound)return;
 sound.currentTime=0;
 void sound.play().catch(()=>{});
}
const FLOOR=art.worldY(274,W,H);
const actors=['hamo','nongae','oso','powerduk','kimsimin'];
const artBase=new URL('../',import.meta.url);
const startButton=byId('start');
startButton.disabled=true;
async function loadArt(){
 status.textContent='본편 코트와 캐릭터를 불러오는 중…';
 counterAudio=new Audio(new URL('assets/audio/se_counter_clash.wav',artBase).href);
 launchAudio=new Audio(new URL('assets/audio/se_fire_shot_launch.wav',artBase).href);
 counterAudio.volume=.58;launchAudio.volume=.46;
 const read=async file=>{
  const response=await fetch(new URL(file,artBase));
  if(!response.ok)throw Error(file);
  return response.json();
 };
 const [frames,depth,dronePaths]=await Promise.all([
  read('assets/characters/frames.json'),
  read('assets/parallax/layers.json'),
  read('assets/characters/drone-paths.json')
 ]);
 art.frames=frames;
 art.layers=depth.enabled?depth.stages:[];
 art.dronePaths=dronePaths;
 const files=new Set([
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
 const game=await fetch(new URL('public/game.wasm?v=toss-rally-score',artBase));
 if(!game.ok)throw Error('공격 연습 코어');
 shotCore=(await WebAssembly.instantiate(await game.arrayBuffer())).instance.exports;
 art.ready=true;select(mode);
}
const touchControls=byId('touch-controls');
const tossPlayers=byId('toss-players');
const runnerPicks=[byId('runner-1'),byId('runner-2')];
for(const picker of runnerPicks)for(const [id,name] of Object.entries({hamo:'하모',ayo:'아요',nongae:'논개',oso:'오소',kimsimin:'김시민'}))picker.add(new Option(name,id));
runnerPicks[1].value='ayo';
const held=new Set();
let mode=0,g=null,audio=null;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

function tone(hz){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  audio??=new Audio();if(audio.state!=='running')void audio.resume().catch(()=>{});
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.07,t);
  v.gain.exponentialRampToValueAtTime(.001,t+.11);
  o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.11);
 }catch{}
}
const overlayText=[];
function text(...args){overlayText.push(args);}
function flushText(){for(const args of overlayText.splice(0))paintText(...args);}
function paintText(message,x,y,size=23,color='#fff4db'){
 c.font=size+'px Jua, sans-serif';c.textAlign='center';c.strokeStyle='#163047';c.lineWidth=Math.max(2,size*.12);c.strokeText(message,x,y);c.fillStyle=color;c.fillText(message,x,y);
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
const setup=byId('setup');
const courtFrame=canvas.parentElement;
function showSetup(visible){
 setup.hidden=!visible;
 courtFrame.hidden=visible;
 document.body.classList.toggle('playing',!visible);
}
const fullscreen=byId('fullscreen');
fullscreen.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else document.body.classList.toggle('expanded-view');
 }catch{document.body.classList.toggle('expanded-view');}
};
function syncFullscreen(){
 const active=Boolean(document.fullscreenElement)||document.body.classList.contains('expanded-view');
 const label=active?'전체 화면 해제':'전체 화면';
 fullscreen.setAttribute('aria-label',label);fullscreen.title=label;
 fullscreen.setAttribute('aria-pressed',String(active));
}
document.addEventListener('fullscreenchange',syncFullscreen);
new MutationObserver(syncFullscreen).observe(document.body,{attributes:true,attributeFilter:['class']});
syncFullscreen();
function select(index){
 mode=index;g=null;showSetup(true);held.clear();help.textContent=games[index][1];
 difficulty.value='basic';
 for(const option of difficulty.options)option.disabled=!hasMode(index,option.value);
 startButton.disabled=!art.ready;
 status.textContent='';
 menu.value=String(index);
 tossPlayers.hidden=index>1;
 runnerPicks[0].hidden=index!==1;runnerPicks[1].hidden=index!==1||tossPlayers.value!=='two';
 document.body.dataset.runner=String(index===1);
 for(const button of touchControls.querySelectorAll('button')){const action=index===1?'점프':index===0?'토스':'공격';button.textContent=(button.dataset.action==='attack2'?'2P ':'')+action;button.setAttribute('aria-label',button.textContent);}
 document.body.dataset.tossPair=String(index<=1&&tossPlayers.value==='two');
 showRanks();
 syncArcade();
}
games.forEach(([name],i)=>{
 const option=document.createElement('option');option.textContent=name;option.value=String(i);menu.append(option);
});
menu.onchange=()=>select(Number(menu.value));
tossPlayers.onchange=()=>{g=null;showSetup(true);held.clear();runnerPicks[1].hidden=mode!==1||tossPlayers.value!=='two';document.body.dataset.tossPair=String(tossPlayers.value==='two');};
byId('show-help').onclick=()=>byId('help-dialog').showModal();
byId('show-ranks').onclick=()=>{showRanks();byId('rank-dialog').showModal();};
const counterIds=['kimsimin','ayo'];
const obstacles=[540,990,1460,1820,2350,2720,3180,3610,4040];
const finishLine=4480;
function launch(){
 if(!art.ready||!hasMode(mode,difficulty.value))return;
 const now=performance.now()/1000;
 g={tossPair:mode<=1&&tossPlayers.value==='two',hard:difficulty.value!=='basic',
  endless:difficulty.value==='endless',limit:difficulty.value==='basic'?5:12,
  player,score:0,combo:0,lives:3,round:0,last:now,kickoff:now+3,note:''};
 showSetup(false);held.clear();status.textContent='';
 nextRound(g.kickoff);
}
function nextRound(now){
 const round=g.round++;
 const counterPhase=round<2?0:round<4?1:2;
 const lane=defenderLanes[round%defenderLanes.length];
 Object.assign(g,{at:now,resolved:false,resolvedAt:null,counterPhase:-1,shotAccumulator:0,pressed:[false,false],tossBuffer:[0,0],
  trail:[],lastHitter:0,shotStarted:false,endedAt:null,
  packet:{lane,counterPhase,targetX:[520,610,575][round%3]}});
 combat.reset();art.screenImpact=null;
 if(mode===1){
  g.runners=runnerPicks.slice(0,g.tossPair?2:1).map(picker=>({id:picker.value,distance:0,height:0,velocity:0,alive:true}));
  g.decorativeBall=null;g.nextDrop=now+2+Math.random()*2;return;
 }
 if(mode===4)shotCore.counter_practice(73);
 else shotCore.practice(mode===2?132:73,g.hard?2:0,mode);
}
function resolve(success,now,quality=100){
 if(g.resolved)return;
 g.resolved=true;g.resolvedAt=now;g.next=now+.64;
 if(success){
  g.combo++;g.score+=quality+Math.min(g.combo-1,10)*10;
  g.note='성공 · '+g.combo+'연속';tone(930);vibrate(successVibration[mode]);
 }else{loseAttempt('놓쳤어요');}
}
function loseAttempt(message){
 g.lives--;g.combo=0;
 g.note=message+' · 남은 기회 '+g.lives+'회';
 tone(180);
 if(g.lives===0)finishGame('남은 기회 소진');
}
function finishGame(message){
 if(g.done)return;
 g.endedAt=g.last;g.done=true;
 g.note=message;showSetup(true);status.textContent=message+' · 이번 점수 '+g.score;recordScore();
}
function practiceMask(side){
 const prefix=side?'2':'';
 const allowMove=mode!==4||g.packet.counterPhase>0;
 return (allowMove&&held.has('left'+prefix)?1:0)|(allowMove&&held.has('right'+prefix)?2:0)|
  (held.has('jump'+prefix)?4:0)|(held.has('down'+prefix)?8:0);
}
function updateRunners(now,dt){
 if(now>=g.nextDrop){
  g.decorativeBall={x:120+Math.random()*480,at:now};g.nextDrop=now+2+Math.random()*3;
 }
 const speed=g.hard?305:238;
 for(const runner of g.runners){
  if(!runner.alive||runner.distance>=finishLine)continue;
  const previous=runner.distance;runner.distance+=speed*dt;
  runner.height=Math.max(0,runner.height+runner.velocity*dt);
  runner.velocity=runner.height>0?runner.velocity-1000*dt:0;
  if(runner.velocity===0&&runner.height===0)runner.jumping=false;
  if(obstacles.some((x,i)=>previous<x&&runner.distance>=x&&runner.height<(i%2?40:32))){
   runner.alive=false;vibrate('impact');
  }
 }
 const winners=g.runners.map((r,i)=>r.distance>=finishLine?i+1:0).filter(Boolean);
 if(winners.length){g.score=Math.round(60000/Math.max(1,now-g.kickoff));vibrate('serve');finishGame(winners.length>1?'동시 골인!':winners[0]+'P 골인!');}
 else if(g.runners.every(r=>!r.alive)){
  g.lives=0;finishGame('장애물에 걸렸어요');
 }
}
function update(now){
 if(g.done||now<g.kickoff)return;
 const dt=clamp(now-Math.max(g.last,g.kickoff),0,.18);g.last=now;
 if(mode===1){updateRunners(now,dt);return;}
 if(g.resolved){
  if(now<g.next){
   if(mode===4&&!g.done){
    g.shotAccumulator+=dt;
    while(g.shotAccumulator>=.04){
     shotCore.step(practiceMask(0),0);g.shotAccumulator-=.04;
     const phase=shotCore.get(17,0);
     if(phase===4)g.trail.push({x:shotCore.get(3,0)/432,y:art.worldY(shotCore.get(4,0),W,H)/H,super:true,time:now});
    }
    g.trail=g.trail.filter(sample=>now-sample.time<1.35);
   }
   return;
  }
  if(!g.endless&&g.round>=g.limit)finishGame('훈련 완료');else nextRound(now);
  return;
 }
 // Use the match engine's fixed 40 ms tick and its unmodified input masks.
 g.shotAccumulator+=dt;
 while(g.shotAccumulator>=.04){
  const before=[shotCore.get(14,0),shotCore.get(14,1)];
  const previousState=shotCore.get(2,0);
  const a=practiceMask(0)|(mode===0?(g.tossBuffer[0]>0?64:0):(g.pressed[0]?16:0));
  let b=practiceMask(1)|(mode===0?(g.tossBuffer[1]>0?32:0):(g.pressed[1]?16:0));
  if(mode===0&&!g.tossPair){
   const x=shotCore.get(0,1),ball=shotCore.get(3,0),landing=shotCore.get(47,0);
   b=(landing<x-6?1:landing>x+6?2:0)|(ball>216?32:0);
  }
  shotCore.step(a,b);
  g.pressed.fill(false);g.shotAccumulator-=.04;
  for(let side=0;side<2;side++)g.tossBuffer[side]=Math.max(0,g.tossBuffer[side]-1);
  const phase=shotCore.get(17,0);
  if(phase!==g.counterPhase){
   g.counterPhase=phase;
   if(mode===4)combat.change(phase,counterIds[shotCore.get(19,0)],shotCore,now,y=>art.worldY(y,W,H)/H);
   if(phase===4){playMatchSound(launchAudio);vibrate('launch');}
  }
  if(previousState!==shotCore.get(2,0)&&shotCore.get(2,0)===1)tone(460);
  for(let side=0;side<2;side++){
   if(shotCore.get(14,side)===before[side])continue;
   g.lastHitter=side;
   const contact=shotCore.get(46,side);
   if(mode===3&&side===0&&contact===3){g.shotStarted=true;vibrate('power');}
   if(mode===2&&side===0&&contact===2){resolve(true,now,120);break;}
   if(mode===0&&contact===1)g.tossBuffer[side]=0;
   if(mode===0&&contact===1&&(side===0||g.tossPair)){
    g.combo++;
    const points=100+Math.min(g.combo-1,10)*10;
    g.score+=points;
    g.round=1+Math.floor(g.score/400);g.note='토스 성공! +'+points+'점 · '+g.combo+'연속';tone(930);vibrate('serve');
    if(!g.endless&&g.round>g.limit){g.round=g.limit;finishGame('훈련 완료');break;}
   }
  }
  if(shotCore.get(12,0)>0){
   g.trail.push({x:shotCore.get(3,0)/432,y:art.worldY(shotCore.get(4,0),W,H)/H,super:phase>0,time:now});
  }
  g.trail=g.trail.filter(sample=>now-sample.time<1.35);
  if(mode===4&&shotCore.get(22,0)>0){resolve(true,now,160);g.next=now+1.1;g.note='반격 성공!';playMatchSound(counterAudio);break;}
  if(mode===4&&shotCore.get(21,0)>0){resolve(false,now);break;}
  if(!g.resolved&&shotCore.get(6,0)!==0){
   const landing=shotCore.get(3,0)/432*W;
   const error=Math.abs(landing-g.packet.targetX);
   if(mode===0){loseAttempt('랠리 종료');if(!g.done){nextRound(now);g.round=1+Math.floor(g.score/400);}}
   else resolve(mode===3&&g.shotStarted&&landing>W/2&&error<68,now,Math.max(100,180-Math.floor(error)));
   break;
  }
  if(g.resolved||g.done)break;
 }
}
function drawRunners(now){
 art.backdrop(c,1,W,H,now);
 const height=g.tossPair?90:112;
 for(const [i,runner] of g.runners.entries()){
  const lane=FLOOR-14-i*85;
  const offset=runner.distance-132;
  c.save();c.strokeStyle='#fff3cd';c.setLineDash([12,10]);c.beginPath();c.moveTo(0,lane+3);c.lineTo(W,lane+3);c.stroke();c.restore();
  for(const [j,obstacle] of obstacles.entries()){
   const x=obstacle-offset;if(x< -40||x>W+40)continue;
   const tall=j%2?40:32;
   rect(x-15,lane-tall,30,tall,'#984a36');rect(x-16,lane-tall,32,8,'#ffd078');
  }
  const goal=finishLine-offset;
  if(goal<W)for(let row=0;row<8;row++)for(let col=0;col<2;col++)rect(goal+col*7,lane-56+row*7,7,7,(row+col)%2?'#fff6dc':'#2d4147');
  art.actor(c,runner.id,132,lane-runner.height,height,!runner.alive?4:runner.height?2:Math.floor(now*12)%2,{facing:1});
  text((i+1)+'P · '+Math.min(100,Math.floor(runner.distance/finishLine*100))+'%',132,lane-height-8,17);
 }
 if(g.decorativeBall){
  const t=now-g.decorativeBall.at;
  if(t<1.4)art.ball(c,g.decorativeBall.x+t*50,-25+t*t*245,art.ballRadius(W,H),t*3);
 }
 art.foreground(c,1,W,H,now);
}
function draw(now){
 if(setup.hidden===false)return;
 rect(0,0,W,H,'#102337');
 if(art.ready){art.backdrop(c,mode,W,H,now);art.court(c,W,H);}

 if(!g)return;
 update(now);
 const p=g.packet;
 const sceneTime=g.endedAt??(mode===4?now:g.resolvedAt??now);
 if(mode===1)drawRunners(sceneTime);
 else{
  art.match(c,shotCore,mode===4?counterIds:[actors[mode],mode===0?'ayo':'hamo'],mode,sceneTime,
   {w:W,h:H,particles:g.trail,effects:combat,lastHitter:g.lastHitter});
  if(mode===3){
   c.save();c.translate(-art.camera.x,-art.camera.y);c.fillStyle='#cc607188';c.strokeStyle='#ffe477';c.lineWidth=3;
   c.beginPath();c.ellipse(p.targetX,art.worldY(252,W,H),65,10,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
   text('공중에서 공격 · 방향으로 궤적 조절',360,77,19);
  }
  if(mode===4&&!g.done&&!g.resolved){
   const probe=shotCore.counter_probe(practiceMask(0));
   if(p.counterPhase===1){
    c.save();c.translate(-art.camera.x,-art.camera.y);c.strokeStyle='#fbd769';c.fillStyle='#ffd25a4d';c.lineWidth=3;
    c.beginPath();c.ellipse(p.lane,FLOOR+2,36,8,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
   }
   rect(204,119,312,16,'#172a42');
   rect(489,119,27,16,'#538b5c');
   if(probe>=0)rect(204+312*(1-Math.min(probe,11)/11)-2,115,4,24,probe===0?'#9effba':'#fff3cf');
   const jumpReady=probe<0&&shotCore.counter_probe(practiceMask(0)|4)>=0;
   text(['제자리 반격','표시 위치로 이동','유도탄을 보며 이동'][p.counterPhase],360,110,17);
   text(probe===0?'지금 공격!':probe>0?'공격까지 '+probe+'프레임':jumpReady?'지금 점프!':g.counterPhase<4?'공 발사 준비':'공 접근 중',W/2,168,21,probe===0?'#9effba':'#ffc962');
  }
 }
 if(now<g.kickoff+.42){
  const label=now<g.kickoff?String(Math.ceil(g.kickoff-now)):'GO';
  if(label!==g.countLabel){g.countLabel=label;tone(label==='GO'?900:530);}
  text(label,W/2,H*.49,74,'#ffdb79');
 }
 for(let i=0;mode!==1&&i<3;i++){
  c.save();c.translate(26+i*20,87);
  c.beginPath();c.moveTo(0,9);
  c.bezierCurveTo(-19,-3,-5,-12,0,-4);
  c.bezierCurveTo(5,-12,19,-3,0,9);
  c.fillStyle=i<g.lives?'#ff637b':'#364658';c.fill();
  c.strokeStyle='#fff5de';c.lineWidth=1.5;c.stroke();c.restore();
 }
 if(mode!==1)text('남은 기회 '+g.lives+'회',119,91,15,'#fff5de');
 if(mode!==1)text(g.endless?'Lv. '+g.round:g.round+' / '+g.limit,65,69,17);text(g.score+'점',658,69,20);
 text(g.note,360,353,20);
 flushText();

}
function down(action){
 if(!g||g.done)return;
 const now=performance.now()/1000;
 if(now<g.kickoff)return;
 held.add(action);
 const side=action==='attack2'||action==='jump2'?1:0;
 if(mode===1){
  const runner=g.runners[side];
  if(runner?.alive&&!runner.jumping&&(action.startsWith('attack')||action.startsWith('jump'))){
   runner.jumping=true;runner.velocity=430;runner.height=1;tone(460);
  }
 }else if(action==='attack'||action==='attack2'&&g.tossPair){
  if(mode===0)g.tossBuffer[side]=3;
  else g.pressed[side]=true;
 }
}
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'down',KeyS:'down',Space:'attack',Enter:'attack2'};
function controlFor(code){
 if(mode===0&&g?.tossPair)return {ArrowLeft:'left2',ArrowRight:'right2',ArrowUp:'jump2',ArrowDown:'down2'}[code]||controls[code];
 return controls[code];
}
function createStick(side){
const stick=document.createElement('div');stick.className='practice-stick';stick.dataset.side=String(side);stick.setAttribute('aria-label','이동 및 점프');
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
 const next=[x<-.28,x>.28,y<-.55,y>.42];
 for(const [index,action] of stickDirections.entries()){
  if(next[index]){if(!held.has(action))down(action);}
  else held.delete(action);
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
for(const [action,label] of [['attack','공격'],['attack2','2P 공격']]){
 const b=document.createElement('button');b.textContent=label;b.dataset.action=action;b.setAttribute('aria-label',label);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(action);};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(action);
 touchControls.append(b);
}
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.code==='Escape'&&g&&!g.done){e.preventDefault();select(mode);return;}
 if(e.target.closest('input,button,select,a')||!controls[e.code])return;
 if(!g||g.done){
  if(!e.repeat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();launch();}
  return;
 }
 e.preventDefault();if(!e.repeat)down(controlFor(e.code));
});
window.addEventListener('keyup',e=>held.delete(controlFor(e.code)));
window.addEventListener('blur',()=>held.clear());
byId('leave-practice').onclick=()=>select(mode);
byId('start').onclick=()=>{launch();byId('start').blur();};
const optionMenus=[menu,difficulty,tossPlayers,...runnerPicks];
const stepButtons=new Map();
for(const selectBox of optionMenus){
 const row=document.createElement('div');row.className='arcade-row';
 const previous=document.createElement('button'),next=document.createElement('button');
 previous.type=next.type='button';previous.textContent='‹';next.textContent='›';
 const label=selectBox.getAttribute('aria-label');
 previous.setAttribute('aria-label',label+' 이전');next.setAttribute('aria-label',label+' 다음');
 const value=document.createElement('span');value.className='arcade-value';value.setAttribute('aria-live','polite');
 function step(direction){
  const options=[...selectBox.options].filter(option=>!option.disabled);
  const index=options.findIndex(option=>option.selected);
  if(options.length<2)return;
  selectBox.value=options[(index+direction+options.length)%options.length].value;
  selectBox.dispatchEvent(new Event('change'));syncArcade();
 }
 previous.onclick=()=>step(-1);next.onclick=()=>step(1);
 row.append(previous,value,next);
 row.addEventListener('keydown',event=>{
  if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
   event.preventDefault();step(event.code==='ArrowLeft'?-1:1);
  }
 });
 selectBox.before(row);selectBox.classList.add('menu-state');
 stepButtons.set(selectBox,{row,previous,next,value,label});
}
function syncArcade(){
 for(const [selectBox,{row,previous,next,value,label}] of stepButtons){
  row.hidden=selectBox.hidden;
  value.textContent=(selectBox===menu?'':label+' · ')+(selectBox.selectedOptions[0]?.textContent??'');
  previous.disabled=next.disabled=[...selectBox.options].filter(option=>!option.disabled).length<2;
 }
}
setup.addEventListener('keydown',event=>{
 if(!['ArrowUp','ArrowDown'].includes(event.code))return;
 const items=[...setup.querySelectorAll('button:not(:disabled),a')].filter(item=>item.getClientRects().length);
 if(!items.length)return;
 event.preventDefault();
 const current=items.indexOf(document.activeElement),delta=event.code==='ArrowUp'?-1:1;
 items[(current+delta+items.length)%items.length].focus();
});
const setupObserver=new MutationObserver(syncArcade);
for(const item of optionMenus)setupObserver.observe(item,{attributes:true,attributeFilter:['hidden'],subtree:true});
select(0);
loadArt().catch(error=>{status.textContent='본편 그래픽을 불러오지 못했습니다. '+error.message;});
requestAnimationFrame(function frame(now){draw(now/1000);requestAnimationFrame(frame);});
