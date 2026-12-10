import {CombatEffects,superStyles} from '../effects.js';
import {vibrationPatterns} from '../vibration-patterns.js';
import {Artwork} from '../art.js?v=fireworks-behind-fortress';
const games=[
 ['아요 · 하모와 연속 토스','하모와 아요가 번갈아 공을 받아요. 공이 머리 위에 내려왔을 때 공격하세요. 1인용에서는 아요만 조작하고 하모는 자동으로 받아요. 한 번 놓치면 랠리가 끝납니다.'],
 ['논개 · 남강 블로킹','좌우로 이동해 공의 길을 읽고, 타이밍에 맞춰 점프해 막으세요.'],
 ['오소 · 중앙시장 다이빙','낮게 오는 공 쪽으로 이동하다가, 방향과 공격을 함께 눌러 다이빙 리시브를 하세요.'],
 ['파워덕질 · 코인 표적','공중에서 공격하면 공이 날아가고, 공격 순간의 방향에 따라 궤적이 달라집니다. 공을 건너편 표적에 떨어뜨리세요.'],
 ['김시민 · 진주성 반격','바닥에 뜨는 수비 위치로 이동한 뒤, 공이 가까워지면 점프하고 공중에서 공격하세요. 키보드는 ↑ 또는 W로 점프, Space로 공격합니다.']
];
const byId=id=>document.getElementById(id);
const canvas=byId('court'),c=canvas.getContext('2d'),status=byId('status');
const menu=byId('menu'),help=byId('help');
const rankingsKey='hamo-ayo.minigames.volleyball.top10.v2';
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
difficulty.onchange=()=>{g=null;document.body.classList.remove('playing');held.clear();showRanks();};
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
const LEFT_START=W*.17,RIGHT_START=W-LEFT_START;
const defenderLanes=[135,219,270,174,248,156,118,232];
const art=new Artwork();
const combat=new CombatEffects();
const practiceCore={get:key=>key===19?0:5};
const successVibration=['serve','net','dive','power','counter'];
let counterAudio=null,launchAudio=null,shotCore;
function vibrate(event){navigator.vibrate?.(vibrationPatterns[event][0]);}
function playMatchSound(sound){
 if(!sound)return;
 sound.currentTime=0;
 void sound.play().catch(()=>{});
}
const FLOOR=art.worldY(274,W,H);
const actors=['ayo','nongae','oso','powerduk','kimsimin'];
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
 for(const id of [...actors,'hamo']){
  const meta=art.frames[id];
  for(const frames of [meta,meta.run,meta.left,meta.right,meta.blink,meta.left?.blink,meta.right?.blink]){
   if(frames?.file)files.add('assets/characters/'+frames.file);
  }
 }
 await Promise.all([...files].map(async file=>{
  const image=new Image();image.src=new URL(file,artBase).href;
  await image.decode();art.images.set(file,image);
 }));
 const game=await fetch(new URL('public/game.wasm?v=practice-shot',artBase));
 if(!game.ok)throw Error('공격 연습 코어');
 shotCore=(await WebAssembly.instantiate(await game.arrayBuffer())).instance.exports;
 art.ready=true;select(mode);
}
const colors=['#df9c55','#53b7bf','#e481a0','#ad9cf4','#ef7663'];
const touchControls=byId('touch-controls');
const tossPlayers=byId('toss-players');
const held=new Set();
let mode=0,g=null,audio=null;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const tossDuration=count=>Math.max(.45,1.05-count*.026);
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
function disk(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function playPosition(x,y){
 const frame=mode===3&&shotCore?.get(2,0)===2?3:g?.dive>0?4:g?.hit&&g.last-g.hit.at<.23?3:y<FLOOR-4?2:0;
 art.actor(c,actors[mode],x,y,114,frame,{facing:1});
}
function select(index){
 mode=index;g=null;document.body.classList.remove('playing');held.clear();help.textContent=games[index][1];
 difficulty.value='basic';
 for(const option of difficulty.options)option.disabled=!hasMode(index,option.value);
 startButton.disabled=!art.ready;
 status.textContent='';
 menu.value=String(index);
 tossPlayers.hidden=index!==0;
 document.body.dataset.tossPair=String(index===0&&tossPlayers.value==='two');
 showRanks();
}
games.forEach(([name],i)=>{
 const option=document.createElement('option');option.textContent=name;option.value=String(i);menu.append(option);
});
menu.onchange=()=>select(Number(menu.value));
tossPlayers.onchange=()=>{g=null;document.body.classList.remove('playing');held.clear();document.body.dataset.tossPair=String(tossPlayers.value==='two');};
byId('show-help').onclick=()=>byId('help-dialog').showModal();
byId('show-ranks').onclick=()=>{showRanks();byId('rank-dialog').showModal();};
function launch(){
 if(!art.ready||!hasMode(mode,difficulty.value))return;
 g={tossPair:mode===0&&tossPlayers.value==='two',legs:0,hard:difficulty.value!=='basic',endless:difficulty.value==='endless',limit:difficulty.value==='basic'?5:12,player,score:0,combo:0,lives:3,round:0,last:performance.now()/1000,
  x:LEFT_START,y:FLOOR,vy:0,dive:0,done:false,note:'',at:0};
 document.body.classList.add('playing');held.clear();combat.reset();status.textContent='';g.kickoff=g.last+3;g.countLabel='';nextRound(g.kickoff);
}
function nextRound(now){
 const round=g.round++;
 if(mode===0)g.round=1;
 const lane=defenderLanes[round%defenderLanes.length];
 g.at=now;g.cue=false;g.resolved=false;g.impact=null;g.hit=null;
 g.packet={
  lane,
  duration:Math.max(.58,(1.44-round*.035)*(g.hard?.8:1)),
  side:round%2?1:-1,
  low:round%3===2,
  beat:tossDuration(mode===0?g.round-1:round)*(g.hard?.8:1),
  targetX:round%3===0?520:round%3===1?635:575
 };
 if(mode===0||mode===3){g.x=LEFT_START;g.y=FLOOR;g.vy=0;}
 if(mode===3){shotCore.practice(Math.round(LEFT_START/W*432),g.hard?2:0);g.shotStarted=false;g.shotInput=null;g.shotAccumulator=0;}
}
function resolve(success,now,quality=100){
 if(g.resolved)return;
 g.resolved=true;g.next=now+.64;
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
 g.frozenBall=activeBall(g.last);g.done=true;
 g.note=message;document.body.classList.remove('playing');status.textContent=message+' · 이번 점수 '+g.score;recordScore();
}
function advanceToss(now,scored,error=0){
 const previous=g.legs%2?RIGHT_START:LEFT_START;
 if(scored){
  g.combo++;g.score+=(error<.075?150:100)+Math.min(g.combo-1,10)*10;
  const nextLevel=1+Math.floor(g.score/400);
  if(nextLevel>g.round){g.round=nextLevel;g.note='레벨 '+g.round+' · 속도 상승';}
  else g.note='연속 토스 '+g.combo+'회';
 }
 g.lastTossAt=now;g.lastTossX=previous;tone(930);if(scored)vibrate('serve');
 if(!g.endless&&g.round>g.limit){g.round=g.limit;finishGame('훈련 완료 · 연속 토스 '+g.combo+'회');return;}
 g.legs++;g.at=now;g.cue=false;
 g.packet.beat=tossDuration((g.round-1)*4)*(g.hard?.84:1);
}
function finishToss(){
 loseAttempt('랠리 종료'); if(!g.done){g.legs=0;g.cue=false;g.at=g.last+.65;}
}
function jump(){if(g.y>=FLOOR-1&&g.dive<=0){g.vy=-360;tone(460);}}
function activeBall(now){
 const p=g.packet,t=now-g.at;
 if(g.hit){
  const f=clamp((now-g.hit.at)/.55,0,1);
  return [lerp(g.hit.x,g.hit.toX,f),lerp(g.hit.y,g.hit.toY,f)-Math.sin(Math.PI*f)*40];
 }
 if(mode===0){
  const receiver=g.legs%2?RIGHT_START:LEFT_START,sender=W-receiver;
  const q=clamp(t/p.beat,0,1.2);
  return [lerp(sender,receiver,q),239-116*4*q*(1-q)];
 }
 if(mode===3)return [shotCore.get(3,0)/432*W,art.worldY(shotCore.get(4,0),W,H)];
 if(mode===4&&t<.52)return [690,116];
 const elapsed=mode===4?t-.52:t;
 const q=clamp(elapsed/p.duration,0,1.2);
 if(mode===1)return [lerp(690,p.lane,q),92+q*q*169];
 if(mode===2)return [lerp(690,p.lane,q),155+q*q*(FLOOR-170)];
 return [lerp(690,p.lane,q),103+q*q*145];
}
function counterTiming(now){
 const elapsed=now-g.at;
 const contact=.52+g.packet.duration*.9;
 const window=g.hard?.095:.155;
 const perfect=window*.38;
 return {elapsed,contact,window,perfect,error:elapsed-contact};
}
function attack(now,side=0){
 if(!g||g.done||g.resolved)return;
 const p=g.packet,t=now-g.at,[bx,by]=activeBall(now);
 const direction=(held.has('right')?1:0)-(held.has('left')?1:0);
 if(mode===0){
  if(side!==g.legs%2||(!g.tossPair&&side===1))return;
  const error=Math.abs(t-p.beat);
  if(error<.19)advanceToss(now,true,error);
  else if(t>p.beat)finishToss();
  else g.note='공이 내려올 때 공격하세요';
 }else if(mode===3){
  g.shotInput=16|(held.has('left')?1:0)|(held.has('right')?2:0)|(held.has('jump')?4:0)|(held.has('down')?8:0);
 }else if(mode===2){
  if(direction&&g.y>=FLOOR-1){g.dive=.28;g.diveDirection=direction;}
 }else if(mode===4){
  const timing=counterTiming(now);
  if(Math.abs(timing.error)<=timing.window&&g.y<FLOOR-12&&Math.abs(g.x-bx)<66&&Math.abs(g.y-25-by)<87){
   const perfect=Math.abs(timing.error)<=timing.perfect;
   g.hit={x:bx,y:by,toX:695,toY:82,at:now};resolve(true,now,perfect?180:115);
   g.note=perfect?'완벽한 타이밍!':'반격 성공!';
   combat.change(5,'kimsimin',practiceCore,now);playMatchSound(counterAudio);
  }else{
   g.note=g.y>=FLOOR-12?'점프한 뒤 공격하세요':Math.abs(g.x-bx)>=66?'공 쪽으로 더 이동하세요':timing.error<0?'너무 빨라요':'너무 늦었어요';
  }
 }
}
function update(now){
 if(g.done||now<g.kickoff)return;
 const dt=clamp(now-Math.max(g.last,g.kickoff),0,.04);g.last=now;
 if(mode===3){
  if(g.resolved){if(now>=g.next){if(!g.endless&&g.round>=g.limit)finishGame('훈련 완료');else nextRound(now);}return;}
  if(now-g.at<.65)return;
  g.shotAccumulator+=dt;
  while(g.shotAccumulator>=.04){
   const controls=(held.has('left')?1:0)|(held.has('right')?2:0)|(held.has('jump')?4:0)|(held.has('down')?8:0);
   const contacts=shotCore.get(14,0);
   shotCore.step(g.shotInput??controls,0);
   g.shotInput=null;g.shotAccumulator-=.04;
   g.x=shotCore.get(0,0)/432*W;g.y=art.worldY(shotCore.get(1,0)+30,W,H);
   if(shotCore.get(14,0)>contacts&&shotCore.get(12,0)>0){g.shotStarted=true;tone(640);vibrate('power');}
   if(shotCore.get(6,0)!==0){
    const landing=shotCore.get(3,0)/432*W;
    const error=Math.abs(landing-g.packet.targetX);
    resolve(g.shotStarted&&landing>W/2&&error<68,now,Math.max(100,180-Math.floor(error)));
    if(!g.shotStarted)g.note='공중에서 공을 공격하세요';
    else if(landing<=W/2||error>=68)g.note='표적보다 '+(landing<g.packet.targetX?'짧았어요':'길었어요');
    break;
   }
  }
  return;
 }
 const p=g.packet,t=now-g.at;
 const dir=(held.has('right')?1:0)-(held.has('left')?1:0);
 if(g.dive>0){
  g.x=clamp(g.x+g.diveDirection*390*dt,58,W*.5-74);g.dive=Math.max(0,g.dive-dt);
 }else if(mode===1||mode===2||mode===4)g.x=clamp(g.x+dir*245*dt,58,W*.5-74);
 if(held.has('jump')&&mode!==0&&mode!==2&&g.y>=FLOOR-1&&!g.jumpHeld)jump();
 g.jumpHeld=held.has('jump');
 g.y=Math.min(FLOOR,g.y+g.vy*dt);g.vy=g.y<FLOOR?g.vy+880*dt:0;
 if(g.resolved){
  if(now>=g.next){
   if(!g.endless&&g.round>=g.limit)finishGame('훈련 완료');
   else nextRound(now);
  }
  return;
 }
 const [bx,by]=activeBall(now);
 if(mode===4&&t>=.52&&!g.cue){g.cue=true;playMatchSound(launchAudio);vibrate('launch');}
 if(mode===0&&t>=p.beat-.001&&!g.cue){
  if(!g.tossPair&&g.legs%2){advanceToss(now,false);return;}
  g.cue=true;tone(680);
 }
 if(mode===1&&g.y<FLOOR-14&&Math.abs(g.x-bx)<28&&Math.abs(g.y-32-by)<32){
  g.hit={x:bx,y:by,toX:670,toY:286,at:now};resolve(true,now,120);
 }
 if(mode===2&&g.dive>0&&Math.abs(g.x-bx)<38&&Math.abs(FLOOR-15-by)<35){
  g.hit={x:bx,y:by,toX:610,toY:210,at:now};resolve(true,now,120);
 }
 const deadline=mode===4?counterTiming(now).contact+counterTiming(now).window:mode===0?p.beat+.16:mode===3?2.35:p.duration+.12;
 if(t>deadline){if(mode===0)finishToss();else resolve(false,now);}
}
function draw(now){
 rect(0,0,W,H,'#102337');
 if(art.ready){art.backdrop(c,mode,W,H,now);art.court(c,W,H);}
 text(games[mode][0],W/2,38,26,colors[mode]);
 if(!g){if(art.ready){art.actor(c,actors[mode],LEFT_START,FLOOR,116,0,{facing:1});if(mode===0)art.actor(c,'hamo',RIGHT_START,FLOOR,120,0,{facing:-1});art.net(c,W,H);art.foreground(c,mode,W,H,now);text('시작을 눌러 도전하세요',W/2,116);}flushText();return}
 update(now);
 const p=g.packet,t=now-g.at;
 if(mode===3){
  const y=art.worldY(252,W,H);
  c.save();c.fillStyle='#cc607188';c.strokeStyle='#ffe477';c.lineWidth=3;
  c.beginPath();c.ellipse(p.targetX,y,65,10,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
  text('공중에서 공격 · 방향으로 궤적 조절',360,77,19);
 }
 if(mode===4&&!g.done&&!g.resolved&&t>=0){
  c.save();c.strokeStyle='#fbd769';c.fillStyle='#ffd25a4d';c.lineWidth=3;
  c.beginPath();c.ellipse(p.lane,FLOOR+2,39,9,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
  const timing=counterTiming(now);
  const start=timing.contact-.47,end=timing.contact+.26;
  const barX=204,barW=312,barY=119;
  const gaugeX=value=>barX+barW*clamp((value-start)/(end-start),0,1);
  const zone=(half,color)=>{
   const x=gaugeX(timing.contact-half);
   rect(x,barY,gaugeX(timing.contact+half)-x,16,color);
  };
  rect(barX,barY,barW,16,'#172a42');
  zone(timing.window,'#69ce83');
  zone(timing.perfect,'#ffd76c');
  rect(gaugeX(timing.elapsed)-2,barY-4,4,24,'#fff8e3');
  text('반격 타이밍',360,110,15);
  text('빠름',barX,155,14);text('정확',gaugeX(timing.contact),155,14,'#ffdc77');text('늦음',barX+barW,155,14);
  const arriving=timing.error>=-.36;
  const [incomingX,incomingY]=activeBall(now);
  const ready=Math.abs(timing.error)<=timing.window&&g.y<FLOOR-12&&Math.abs(g.x-incomingX)<66&&Math.abs(g.y-25-incomingY)<87;
  const cue=ready?'지금 공격!':Math.abs(g.x-p.lane)>36?'노란 표시로 이동':arriving?'점프!':'공이 올 때까지 기다리세요';
  text(cue,W/2,181,23,ready?'#9effba':'#ffc962');
 }
 if(mode===0){
  const posing=x=>g.lastTossX===x&&now-g.lastTossAt<.23?3:0;
  art.actor(c,'ayo',LEFT_START,FLOOR,116,posing(LEFT_START),{facing:1});
  art.actor(c,'hamo',RIGHT_START,FLOOR,120,posing(RIGHT_START),{facing:-1});
  if(!g.done&&g.cue)text('지금!',g.legs%2?RIGHT_START:LEFT_START,174,25,'#ffe073');
 }else playPosition(g.x,g.y);
 const [x,y]=g.frozenBall||activeBall(Math.max(now,g.kickoff));
 art.net(c,W,H);
 if(mode===4&&!g.frozenBall&&t>=.52){
  const radius=art.ballRadius(W,H);
  const shotId=g.hit?'kimsimin':'ayo';
  const tint=superStyles[shotId].main;
  for(let i=6;i>=1;i--){
   const [tx,ty]=activeBall(Math.max(g.at,now-i*.025));
   c.save();c.globalAlpha=.5*(1-i/7);
   art.ball(c,tx,ty,radius*(1-i*.065),now*.8-i*.12,true,tint);c.restore();
  }
  const [prevX,prevY]=activeBall(now-.03);
  combat.projectile(c,x,y,radius,now,shotId,x-prevX,y-prevY);
  combat.aura(c,x,y,radius,now,shotId,true);
 }
 art.ball(c,x,y,art.ballRadius(W,H),now*.8,mode===4,mode===4?superStyles[g.hit?'kimsimin':'ayo'].main:undefined);
 art.foreground(c,mode,W,H,now);
 if(now<g.kickoff+.42){
  const label=now<g.kickoff?String(Math.ceil(g.kickoff-now)):'GO';
  if(label!==g.countLabel){g.countLabel=label;tone(label==='GO'?900:530);}
  text(label,W/2,H*.49,74,'#ffdb79');
 }
 for(let i=0;i<3;i++){
  c.save();c.translate(26+i*20,87);
  c.beginPath();c.moveTo(0,9);
  c.bezierCurveTo(-19,-3,-5,-12,0,-4);
  c.bezierCurveTo(5,-12,19,-3,0,9);
  c.fillStyle=i<g.lives?'#ff637b':'#364658';c.fill();
  c.strokeStyle='#fff5de';c.lineWidth=1.5;c.stroke();c.restore();
 }
 text('남은 기회 '+g.lives+'회',119,91,15,'#fff5de');
 text(g.endless?'Lv. '+g.round:g.round+' / '+g.limit,65,69,17);text(g.score+'점',658,69,20);
 text(g.done?'기록 저장 완료':g.note,360,353,20);
 flushText();
 if(mode===4)combat.screen(c,W,H,now,practiceCore,art.images);
}
function down(action){
 if(!g||g.done)return;
 const now=performance.now()/1000;
 if(now<g.kickoff)return;
 held.add(action);
 if(action==='attack')attack(now,0);
 if(action==='attack2'&&mode===0&&g.tossPair)attack(now,1);
 if(action==='jump'&&mode!==0&&mode!==2&&mode!==3&&!g.jumpHeld){jump();g.jumpHeld=true;}
}
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'down',KeyS:'down',Space:'attack',Enter:'attack2'};
const stick=document.createElement('div');stick.className='practice-stick';stick.setAttribute('aria-label','이동 및 점프');
const knob=document.createElement('span');stick.append(knob);touchControls.append(stick);
let stickPointer=null;
const stickDirections=['left','right','jump','down'];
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
 e.preventDefault();if(!e.repeat)down(controls[e.code]);
});
window.addEventListener('keyup',e=>held.delete(controls[e.code]));
window.addEventListener('blur',()=>held.clear());
byId('leave-practice').onclick=()=>select(mode);
byId('start').onclick=()=>{launch();byId('start').blur();};
select(0);
loadArt().catch(error=>{status.textContent='본편 그래픽을 불러오지 못했습니다. '+error.message;});
requestAnimationFrame(function frame(now){draw(now/1000);requestAnimationFrame(frame);});
