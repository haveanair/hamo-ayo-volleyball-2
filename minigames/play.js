const games=[
 ['아요 · 공북문 장단 서브','공을 띄운 뒤 장단에 맞춰 공격. 정점에 가까울수록 좋은 서브입니다.'],
 ['논개 · 남강 블로킹','좌우로 이동해 공의 길을 읽고, 타이밍에 맞춰 점프해 막으세요.'],
 ['오소 · 중앙시장 코스 공략','불이 켜진 표적을 향해 공중에서 방향 공격. 낮은 표적은 스파이크로 노리세요.'],
 ['파워덕질 · 코인 다이빙','공을 놓치기 전에 방향과 공격을 눌러 몸을 던지세요. 코인은 리시브로 획득합니다.'],
 ['김시민 · 진주성 반격','예고 방향을 읽고 자리로 이동한 뒤 점프 공격으로 초필살기를 받아치세요.']
];
const byId=id=>document.getElementById(id);
const canvas=byId('court'),c=canvas.getContext('2d'),status=byId('status');
const menu=byId('menu'),help=byId('help');
const rankingsKey='hamo-ayo.minigames.volleyball.top10.v1';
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
 const entries=rankings[mode]||[];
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
 const entries=rankings[mode]||[];
 entries.push(entry);
 entries.sort((a,b)=>b.score-a.score);
 // Keep each player's best even if it falls below the visible ten.
 const published=entries.slice(0,10);
 for(const item of entries)if(!published.some(other=>other.player===item.player))published.push(item);
 rankings[mode]=published;
 try{localStorage.setItem(rankingsKey,JSON.stringify(rankings))}catch{}
 showRanks(entry);
}
const W=720,H=370,FLOOR=314;
const colors=['#df9c55','#53b7bf','#e481a0','#ad9cf4','#ef7663'];
const buttons=byId('actions');
const held=new Set();
let mode=0,g=null,audio=null;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const beatPattern=[.76,.91,.76,1.12,.76,.91,.76,1.12];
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
function text(message,x,y,size=23,color='#fff4db'){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(message,x,y);
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function disk(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function ball(x,y,r=12){
 c.save();c.translate(x,y);c.rotate(Math.PI*.18);disk(0,0,r,'#fff7d5');
 c.lineWidth=2;c.strokeStyle='#407ea9';
 for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.58,-r*.13,r*.94,r*.22);c.stroke();}
 c.restore();
}
function playPosition(x,y){
 disk(x,y-20,16,colors[mode]);rect(x-16,y-15,32,15,colors[mode]);
}
function select(index){
 mode=index;g=null;held.clear();help.textContent=games[index][1];status.textContent='';
 for(const [i,b] of [...menu.children].entries())b.setAttribute('aria-pressed',String(i===index));
 showRanks();
}
games.forEach(([name],i)=>{
 const button=document.createElement('button');button.textContent=name;
 button.onclick=()=>select(i);menu.append(button);
});
function launch(){
 g={player,score:0,combo:0,round:0,last:performance.now()/1000,
  x:mode===1?355:180,y:FLOOR,vy:0,dive:0,done:false,note:'',at:0};
 held.clear();status.textContent='';tone(440);nextRound(g.last);
}
function nextRound(now){
 const round=g.round++;
 const lane=[180,295,410,250,365,205,425,320][round%8];
 g.at=now;g.cue=false;g.resolved=false;g.impact=null;g.hit=null;
 g.packet={
  lane,
  duration:Math.max(.68,1.44-round*.035),
  side:round%2?1:-1,
  low:round%3===2,
  beat:beatPattern[round%beatPattern.length],
  targetX:round%3===0?520:round%3===1?635:575
 };
 if(mode===0||mode===2){g.x=180;g.y=FLOOR;g.vy=0;}
}
function resolve(success,now,quality=100){
 if(g.resolved)return;
 g.resolved=true;g.next=now+.64;
 if(success){
  g.combo++;g.score+=quality+Math.min(g.combo-1,10)*10;
  g.note='성공 · '+g.combo+'연속';tone(930);
 }else{g.combo=0;g.note='놓쳤어요';tone(180);}
}
function jump(){if(g.y>=FLOOR-1&&g.dive<=0){g.vy=-360;tone(460);}}
function activeBall(now){
 const p=g.packet,t=now-g.at;
 if(g.hit){
  const f=clamp((now-g.hit.at)/.55,0,1);
  return [lerp(g.hit.x,g.hit.toX,f),lerp(g.hit.y,g.hit.toY,f)-Math.sin(Math.PI*f)*40];
 }
 if(mode===0){const q=clamp(t/p.beat,0,1.65);return [180,282-105*(1-(q-1)**2)];}
 if(mode===2){const q=clamp(t/1.25,0,1);return [180,274-112*Math.sin(Math.PI*q)];}
 if(mode===4&&t<.52)return [690,116];
 const elapsed=mode===4?t-.52:t;
 const q=clamp(elapsed/p.duration,0,1.2);
 if(mode===1)return [lerp(690,p.lane,q),92+q*q*169];
 if(mode===3)return [lerp(690,p.lane,q),155+q*q*141];
 return [lerp(690,p.lane,q),92+q*q*123];
}
function attack(now){
 if(!g||g.done||g.resolved)return;
 const p=g.packet,t=now-g.at,[bx,by]=activeBall(now);
 const direction=(held.has('right')?1:0)-(held.has('left')?1:0);
 if(mode===0){
  const error=Math.abs(t-p.beat);
  if(error<.16){
   g.hit={x:bx,y:by,toX:640,toY:278,at:now};resolve(true,now,error<.075?150:90);
  }else resolve(false,now);
 }else if(mode===2){
  const near=Math.abs(by-(g.y-26))<53;
  if(g.y<FLOOR-12&&near&&Math.abs(bx-g.x)<58&&(p.low?held.has('jump'):direction===p.side)){
   g.hit={x:bx,y:by,toX:p.targetX,toY:p.low?285:154,at:now};resolve(true,now,125);
  }else resolve(false,now);
 }else if(mode===3){
  if(direction&&g.y>=FLOOR-1){g.dive=.28;g.diveDirection=direction;}
 }else if(mode===4){
  if(t>.55&&g.y<FLOOR-12&&Math.abs(g.x-bx)<58&&Math.abs(g.y-25-by)<66){
   g.hit={x:bx,y:by,toX:695,toY:82,at:now};resolve(true,now,150);
  }else resolve(false,now);
 }
}
function update(now){
 if(g.done)return;
 const dt=clamp(now-g.last,0,.04);g.last=now;
 const p=g.packet,t=now-g.at;
 const dir=(held.has('right')?1:0)-(held.has('left')?1:0);
 if(g.dive>0){
  g.x=clamp(g.x+g.diveDirection*390*dt,25,500);g.dive=Math.max(0,g.dive-dt);
 }else if(mode===1||mode===3||mode===4)g.x=clamp(g.x+dir*245*dt,25,500);
 if(held.has('jump')&&mode!==0&&mode!==3&&g.y>=FLOOR-1&&!g.jumpHeld)jump();
 g.jumpHeld=held.has('jump');
 g.y=Math.min(FLOOR,g.y+g.vy*dt);g.vy=g.y<FLOOR?g.vy+880*dt:0;
 if(g.resolved){
  if(now>=g.next){
   if(g.round===12){g.done=true;status.textContent='훈련 완료 · 이번 점수 '+g.score;recordScore();}
   else nextRound(now);
  }
  return;
 }
 const [bx,by]=activeBall(now);
 if(mode===0&&t>=p.beat&&!g.cue){g.cue=true;tone(680);}
 if(mode===1&&g.y<FLOOR-14&&Math.abs(g.x-bx)<28&&Math.abs(g.y-32-by)<32){
  g.hit={x:bx,y:by,toX:670,toY:286,at:now};resolve(true,now,120);
 }
 if(mode===3&&g.dive>0&&Math.abs(g.x-bx)<38&&Math.abs(FLOOR-15-by)<35){
  g.hit={x:bx,y:by,toX:610,toY:210,at:now};resolve(true,now,120);
 }
 const deadline=mode===0?p.beat+.16:mode===2?1.2:p.duration+(mode===4?.60:.12);
 if(t>deadline)resolve(false,now);
}
function draw(now){
 rect(0,0,W,H,'#102337');
 text(games[mode][0],W/2,38,26,colors[mode]);
 if(!g){text('시작을 눌러 도전하세요',W/2,190);return}
 update(now);
 rect(28,FLOOR,W-56,3,'#e8cf93');rect(505,188,3,126,'#d8ebed');
 for(let y=190;y<310;y+=10)rect(503,y,7,1,'#7aabaf');
 const p=g.packet,t=now-g.at;
 if(mode===2){
  disk(p.targetX,p.low?285:154,30,'#7a3346');
  disk(p.targetX,p.low?285:154,19,'#cc6071');
  text(p.low?'↓ 궤적 · 위+공격':p.side<0?'←+공격':'→+공격',360,77,19);
 }
 if(mode===4&&t<.52)text('예고 지점',p.lane,132,22,'#ffc962');
 if(mode===0&&g.cue&&!g.resolved)text('지금!',180,113,26,'#ffe073');
 if(g.dive>0){c.save();c.translate(g.x,FLOOR-5);c.rotate(-g.diveDirection*.4);rect(-25,-18,50,16,colors[mode]);c.restore();}
 else playPosition(g.x,g.y);
 const [x,y]=activeBall(now);ball(x,y,mode===4?15:12);
 text(g.round+' / 12',65,69,17);text(g.score+'점',658,69,20);
 text(g.done?'기록 저장 완료':g.note,360,353,20);
}
function down(action){
 if(!g||g.done)return;
 const now=performance.now()/1000;
 held.add(action);
 if(action==='attack')attack(now);
 if(action==='jump'&&mode!==0&&mode!==3&&!g.jumpHeld){jump();g.jumpHeld=true;}
}
const controls={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'attack'};
for(const [action,label] of [['left','◀'],['jump','점프'],['right','▶'],['attack','공격']]){
 const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',label);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(action);};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(action);
 buttons.append(b);
}
window.addEventListener('keydown',e=>{
 if(e.target.closest('input,button')||!controls[e.code])return;
 e.preventDefault();if(!e.repeat)down(controls[e.code]);
});
window.addEventListener('keyup',e=>held.delete(controls[e.code]));
window.addEventListener('blur',()=>held.clear());
byId('start').onclick=()=>{launch();byId('start').blur();};
select(0);
requestAnimationFrame(function frame(now){draw(now/1000);requestAnimationFrame(frame);});
