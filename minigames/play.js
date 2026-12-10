const games=[
 ['아요 · 공북문 장단','북소리나 표시가 들어오는 박자에 Space 또는 화면을 누르세요.'],
 ['논개 · 남강 징검돌','맞은편까지 이어지도록 바둑판 위 징검돌을 눌러 배치하세요. 돌을 놓을 수 있는 횟수가 제한됩니다.'],
 ['오소 · 중앙시장 주문','잠깐 표시되는 장보기 순서를 외워서 상품을 같은 순서로 누르세요.'],
 ['파워덕질 · 코인 러시','방향키로 움직이거나 화면을 드래그해 코인을 모으세요. 붉은 장애물에 닿으면 시간이 줄어듭니다.'],
 ['김시민 · 진주성 수비','위쪽에서 내려오는 대상을 보고, 바닥에 닿기 전에 해당 수비 칸을 누르세요. 1~3 키도 쓸 수 있습니다.']
];
const byId=id=>document.getElementById(id);
const canvas=byId('court'),c=canvas.getContext('2d'),status=byId('status');
const menu=byId('menu'),help=byId('help');
const rankingsKey='hamo-ayo.minigames.top10.v1';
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
const colors=['#d29451','#53b6be','#dd7795','#a693f3','#eb725e'];
let mode=0,g=null,audio,held=new Set(),target=null;
const W=720,H=370;
const rhythm=[.8,1.48,2.16,2.84,3.86,4.20,4.88,5.56,6.24,7.26,7.60,8.28,8.96,9.30,9.98,10.66,11.34,12.02,12.36,13.04];
const orderNames=['김밥','떡볶이','과일','어묵'];
function text(message,x,y,size=25,color='#fff4db'){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(message,x,y);
}
function tone(hz){audio??=new AudioContext();const at=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.frequency.value=hz;v.gain.setValueAtTime(.08,at);v.gain.exponentialRampToValueAtTime(.001,at+.12);o.connect(v);v.connect(audio.destination);o.start();o.stop(at+.12);}
function select(index){
 mode=index;g=null;target=null;status.textContent='';
 help.textContent=games[index][1];showRanks();
 for(const [i,b] of [...menu.children].entries())b.setAttribute('aria-pressed',String(i===index));
}
games.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);menu.append(b);});
function launch(){
 const now=performance.now()/1000;
 g={start:now,last:now,player,score:0,combo:0,done:false,note:'',beat:-1,marked:new Set(),stones:new Set(),
 rocks:[8,9,14,20,21,27,29,33],round:1,sequence:[],entered:0,
 x:360,y:296,coin:{x:160,y:170},remaining:26,objects:[],next:1};
 if(mode===2)makeOrder(now);
 try{tone(440)}catch{}
 status.textContent='';target=null;
}
function makeOrder(now){g.sequence=Array.from({length:g.round+2},()=>Math.floor(Math.random()*4));g.reveal=now+2.1+g.round*.15;g.entered=0;}
function end(message){g.done=true;status.textContent=message+' · 이번 점수 '+g.score;recordScore();}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function draw(now){
 rect(0,0,W,H,'#102337');
 text(games[mode][0],W/2,39,27,colors[mode]);
 if(!g){text('시작을 눌러 도전하세요',W/2,190);return}
 const dt=Math.min(.04,now-g.last),elapsed=now-g.start;g.last=now;
 switch(mode){
  case 0:{
   const beat=rhythm.findLastIndex(at=>at<=elapsed);
   if(!g.done&&beat>=0&&beat!==g.beat){g.beat=beat;tone(beat%4===0?620:410)}
   const phase=beat<0?1:(elapsed-rhythm[beat])/.55;
   circle(360,194,75,'#813f42');circle(360,194,52+Math.max(0,1-phase*5)*18,phase<.22?'#ffc969':'#b46943');
   text(g.note||'장단에 맞춰 치기',360,318);
   if(!g.done&&elapsed>rhythm.at(-1)+.7)end('장단 종료');
   break;
  }
  case 1:
   for(let index=0;index<42;index++){
    const col=index%7,row=Math.floor(index/7),x=173+col*54,y=57+row*43;
    rect(x,y,49,39,g.rocks.includes(index)?'#173849':g.stones.has(index)?'#e6ba85':'#2a778e');
    if(g.rocks.includes(index))text('×',x+24,y+28,22,'#789fab');
   }
   text('출발  →  맞은편까지 연결   /   남은 돌 '+(11-g.stones.size),360,349,20);
   break;
  case 2:
   text(g.done?'주문 완료':now<g.reveal?g.sequence.map(i=>orderNames[i]).join('  →  '):'주문 순서를 입력하세요',360,133,24);
   for(let i=0;i<4;i++){rect(78+i*147,194,128,66,colors[i]);text(orderNames[i],142+i*147,235,23,'#18273c');}
   text('주문 '+g.round+' / 5',360,320,22);
   break;
  case 3:{
   if(!g.done){
    const dx=target?target.x-g.x:(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0),dy=target?target.y-g.y:(held.has('ArrowDown')?1:0)-(held.has('ArrowUp')?1:0);
    const norm=Math.hypot(dx,dy)||1,step=Math.min(target?norm:Infinity,260*dt);
    g.x=Math.max(18,Math.min(702,g.x+dx/norm*step));g.y=Math.max(69,Math.min(350,g.y+dy/norm*step));
    g.remaining-=dt;
    if(Math.hypot(g.x-g.coin.x,g.y-g.coin.y)<25){g.combo++;g.score+=100+Math.min(g.combo,12)*10;tone(880);g.coin={x:40+Math.random()*640,y:85+Math.random()*250};}
   }
   for(let i=0;i<3;i++){
    const x=360+Math.sin(elapsed*(1.15+i*.32)+i*2)*275,y=115+i*83;
    circle(x,y,19,'#e66269');
    if(!g.done&&Math.hypot(g.x-x,g.y-y)<32&&now>(g.invulnerable||0)){g.remaining-=3;g.combo=0;g.invulnerable=now+1;tone(160);}
   }
   circle(g.coin.x,g.coin.y,13,'#ffd149');circle(g.x,g.y,15,'#80ead7');
   text(Math.max(0,Math.ceil(g.remaining))+'초',665,62,19);
   if(!g.done&&g.remaining<=0)end('코인 러시 종료');
   break;
  }
  case 4:
   if(!g.done&&elapsed>=g.next&&elapsed<24){g.objects.push({lane:Math.floor(Math.random()*3),at:elapsed});g.next+=Math.max(.44,1.12-elapsed*.022);}
   for(let lane=0;lane<3;lane++){rect(112+lane*170,68,156,260,'#254359');text(String(lane+1),190+lane*170,320);}
   for(const item of g.objects){const y=79+(elapsed-item.at)*150;if(y<305)circle(190+item.lane*170,y,14,'#ffa65a');}
   if(!g.done&&elapsed>=26)end('수비 종료');
   break;
 }
 text(String(g.score),655,40,21);
}
function action(x,y,key){
 if(!g||g.done)return;
 const now=performance.now()/1000;
 if(mode===0){
  const elapsed=now-g.start;
  let beat=0;
  for(let i=1;i<rhythm.length;i++)if(Math.abs(elapsed-rhythm[i])<Math.abs(elapsed-rhythm[beat]))beat=i;
  const error=Math.abs(elapsed-rhythm[beat]);
  if(error>.18){g.combo=0;g.note='박자를 기다려요';return}
  if(!g.marked.has(beat)){
   if(beat>0&&!g.marked.has(beat-1))g.combo=0;
   g.marked.add(beat);g.combo++;
   g.score+=(error<.075?100:55)+Math.min(g.combo,10)*5;
   g.note=(error<.075?'정확해!':'좋아요!')+' · '+g.combo+'연속';tone(920);
  }
 }else if(mode===1&&!key){
  const col=Math.floor((x-173)/54),row=Math.floor((y-57)/43);if(col<0||col>=7||row<0||row>=6)return;
  const i=row*7+col;
  if(g.rocks.includes(i)||g.stones.has(i))return;
  if(col!==0&&![i-1,i+1,i-7,i+7].some(n=>g.stones.has(n)&&Math.abs(n%7-col)+Math.abs(Math.floor(n/7)-row)===1))return;
  g.stones.add(i);tone(520);
  if(col===6){g.score=Math.max(1,1200-g.stones.size*70-Math.floor((now-g.start)*8));end('남강 건너기 성공');}else if(g.stones.size>=11)end('징검돌이 부족해요');
 }else if(mode===2&&now>=g.reveal){
  const choice=key?Number(key)-1:Math.floor((x-78)/147);
  if(choice<0||choice>=4||(!key&&(y<194||y>260)))return;
  if(choice!==g.sequence[g.entered]){end('주문 순서가 달라요');return}
  tone(680);g.entered++;
  if(g.entered===g.sequence.length){g.score+=g.round*100;if(g.round===5)end('모든 주문 완료');else{g.round++;makeOrder(now);}}
 }else if(mode===4){
  const lane=key?Number(key)-1:Math.floor((x-112)/170);if(lane<0||lane>=3)return;
  const i=g.objects.findIndex(item=>item.lane===lane&&now-g.start-item.at>=.83&&now-g.start-item.at<1.5);
  if(i>=0){g.objects.splice(i,1);g.combo++;g.score+=100+Math.min(g.combo,10)*10;tone(760)}else{g.combo=0;tone(170);}
 }
}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
canvas.onpointerdown=e=>{const p=point(e);if(mode===3){target=p;canvas.setPointerCapture(e.pointerId)}else action(p.x,p.y);};
canvas.onpointermove=e=>{if(target)target=point(e);};
canvas.onpointerup=canvas.onpointercancel=()=>{target=null;};
window.addEventListener('keydown',e=>{if(e.code.startsWith('Arrow')&&mode===3){e.preventDefault();held.add(e.code);}else if(!e.repeat&&((e.code==='Space'&&mode===0)||(/^[1-4]$/.test(e.key)&&(mode===2||mode===4)))){e.preventDefault();action(0,0,e.key);}});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{held.clear();target=null});
byId('start').onclick=launch;select(0);
requestAnimationFrame(function frame(now){draw(now/1000);requestAnimationFrame(frame);});
