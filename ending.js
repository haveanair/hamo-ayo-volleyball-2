import {ownerBlip,OWNER_CHAR_MS} from './owner-speech.js?v=20261228-academy12';
import {t,localizeStatic,normalizeLocale} from './i18n.js';
import {mainLogoPath} from './brand-logo.js';
import {characters,stages} from './story.js?v=20261207-web-r15';
import {endings,finalJourney,rollSections} from './ending-stories.js?v=20261209-staff-roll';
let lines=[
 ['kimsimin','끝까지 잘해 주었네. 오늘 진주성을 밝힌 것은 등불뿐만이 아니었어. 자네들이 서로에게 보낸 응원도 빛나고 있었지.'],
 ['nongae','놓칠 뻔한 공을 다시 이어 받던 순간들이 기억나요. 이겼다는 기쁨만큼, 함께 버텼다는 마음도 오래 남겠지요.'],
 ['oso','공북문에서 남강으로, 시장 골목을 지나 여기까지 왔소. 어느 길에서나 친구를 만날 수 있으니 참 좋은 한 바퀴였소!'],
 ['powerduk','오늘의 기록 저장 완료! 점수는 언젠가 바뀌어도, 우리가 같이 웃었던 장면은 지워지지 않을 거야.'],
 ['ayo','다음번엔 내가 먼저 앞서갈 거야! …그래도 돌아가는 길은 같이 가자. 아직 이야기할 멋진 공이 잔뜩 남았거든.'],
 ['hamo','처음엔 이기는 방법을 찾으러 출발했는데, 돌아보니 다시 만나고 싶은 친구들이 늘어났네. 모두 함께해 줘서 고마워!'],
 ['hamo','우리의 진주 한 바퀴는 여기서 잠깐 쉬어 가요. 다음에 공을 들고 찾아오면, 또 즐겁게 받아 주세요. 하모~!']
];
// Seed position and velocity independently to avoid diagonal bands.
function confettiRandom(seed){
 let value=Math.imul(seed^(seed>>>16),0x45d9f3b);
 value=Math.imul(value^(value>>>16),0x45d9f3b);
 return ((value^(value>>>16))>>>0)/4294967296;
}
const confettiColors=['#ffe18b','#ffafcc','#83dbed','#c6e5aa'];
const COLUMNS=11;
const ROWS=5;
const confetti=Array.from({length:COLUMNS*ROWS},(_,i)=>{
 const seed=8*i+1;
 return {
  x:(i%COLUMNS+.13+.74*confettiRandom(seed))/COLUMNS,
  y:(Math.floor(i/COLUMNS)+confettiRandom(seed+1))/ROWS,
  phase:confettiRandom(seed+2)*Math.PI*2,
  sway:7+confettiRandom(seed+3)*11,
  spin:.55+confettiRandom(seed+4)*.9,
  size:.8+confettiRandom(seed+5)*.4,
  color:confettiColors[Math.floor(confettiRandom(seed+7)*confettiColors.length)]
 };
});
function drawConfetti(ctx,w,h,elapsed){
 const scale=Math.min(1.25,Math.max(.65,Math.min(w,h)/720));
 const travel=h+36;
 for(const flake of confetti){
  const x=flake.x*w+Math.sin(elapsed*.86+flake.phase)*flake.sway*scale;
  // A shared descent preserves spacing; individual flutter never accumulates
  // into a dense group after the particles have been falling for a while.
  const flutter=Math.sin(elapsed*1.05+flake.phase)*8*scale;
  const fall=flake.y*travel+elapsed*48*scale+flutter;
  const y=((fall%travel)+travel)%travel-18;
  const size=scale*flake.size;
  ctx.save();ctx.translate(x,y);ctx.rotate(flake.phase+elapsed*flake.spin);
  ctx.fillStyle=flake.color;ctx.fillRect(-3*size,-5*size,6*size,10*size);
  ctx.restore();
 }
}
export class VictoryEnding{
 constructor(root,art,sound,onHome,onComplete,locale='ko'){Object.assign(this,{root,art,sound,onHome,onComplete,index:0,lineAt:0,started:0,locale:normalizeLocale(locale)});this.tr=value=>t(value,this.locale,{strict:true});root.innerHTML=`<canvas id="ending-canvas" aria-label="진주에서 다시 모인 여섯 친구"></canvas><div class="ending-heading"><small>다섯 스테이지를 모두 클리어했어요</small><h1>진주 한 바퀴, 완주!</h1></div><div class="ending-dialogue"><b id="ending-speaker"></b><p id="ending-line" aria-live="polite"></p><button id="ending-next">다음 ▸</button></div><div class="ending-credits" hidden><h2>함께여서 더 빛나는 진주</h2><p>공북문 · 남강 · 중앙시장 · 파워덕질 · 진주성 미디어아트</p><p>끝까지 함께해 주신 당신께<br><strong>고맙습니다!</strong></p><div><img src="assets/brand/powerotaking-transparent.png" alt="파워오타킹 경남서브컬처협회"><img src="assets/brand/logo-horizontal.png" alt="파워덕질"></div><p class="ending-credit-year">2026 파워덕질</p></div><button id="ending-home" hidden>타이틀로 돌아가기 →</button><button id="ending-skip">제작진 보기 »</button>`;root.insertAdjacentHTML('beforeend','<button type="button" id="ending-sound" hidden>음악 켜기</button>');this.soundButton=root.querySelector('#ending-sound');this.soundButton.onclick=()=>this.resumeSound();root.insertAdjacentHTML('beforeend','<div class="ending-roll" hidden><div class="ending-roll-track"></div></div><div class="ending-roll-controls" hidden><span id="ending-roll-speed"></span><button type="button" id="ending-roll-skip">건너뛰기</button></div>');
  if(this.locale!=='ko')localizeStatic(root,this.locale,{strict:true});
  this.roll=root.querySelector('.ending-roll');this.rollTrack=root.querySelector('.ending-roll-track');
  this.rollControls=root.querySelector('.ending-roll-controls');
  this.rollSpeedLabel=root.querySelector('#ending-roll-speed');
  this.roll.onpointerdown=e=>{
   if(!this.rolling||e.button!==0)return;
   this.roll.setPointerCapture(e.pointerId);
   this.setRollSpeed(2);
  };
  this.roll.onpointerup=this.roll.onpointercancel=this.roll.onlostpointercapture=()=>this.setRollSpeed(1);
  window.addEventListener('blur',()=>this.setRollSpeed(1));
  root.querySelector('#ending-roll-skip').onclick=()=>this.finishRoll();
  this.canvas=root.querySelector('canvas');this.canvasSize=new ResizeObserver(()=>this.resize());this.canvasSize.observe(this.canvas);root.querySelector('.ending-dialogue').onclick=()=>this.next();root.querySelector('#ending-skip').onclick=()=>this.credits();root.querySelector('#ending-home').onclick=onHome;this.resize()}
 resize(){
  const {width,height}=this.canvas.getBoundingClientRect();
  if(width<=0||height<=0)return;
  const renderHeight=Math.max(1,Math.round(1280*height/width));
  if(this.canvas.width!==1280||this.canvas.height!==renderHeight){
   this.canvas.width=1280;
   this.canvas.height=renderHeight;
  }
 }
 start(now,hero='hamo'){this.journey=hero==='final';const epilogue=this.journey?finalJourney:endings[hero]||endings.hamo;lines=epilogue.lines;this.root.querySelector('.ending-heading h1').textContent=this.tr(epilogue.title);this.root.querySelector('.ending-heading').hidden=false;this.started=now;this.index=0;this.roll.hidden=true;this.rollControls.hidden=true;this.rolling=false;this.rollPlayed=false;this.lineAt=now;this.root.querySelector('.ending-dialogue').hidden=false;this.root.querySelector('.ending-credits').hidden=true;this.root.querySelector('#ending-home').hidden=true;this.root.querySelector('#ending-skip').hidden=false;if(!this.journey)this.sound.playEnding();this.soundButton.hidden=!this.sound.musicEnabled||!this.sound.music.paused||this.sound.music.ended;this.sound.praise();this.resize();this.updateLine()}
 updateLine(){const line=lines[this.index];this.lastSpeechChar=line[0]==='powerduk'?-2:0;this.lineText=this.tr(line[1]);this.displayLine=this.lineText.replace(this.locale==='ko'||this.locale==='en'?/([!?。！？]+|(?<![.])\.(?![.]))[ \t]+/g:/([。！？]+)[ \t]*/g,'$1\n');if(this.locale!=='ko')this.lineText=this.displayLine;if(this.journey)this.sound.playMusic(line[2]);this.root.dataset.endingLocation=String(line[2]??4);this.root.dataset.endingSpeaker=line[0];this.root.querySelector('.ending-heading small').textContent=this.tr(this.journey?stages[line[2]].court:'다섯 스테이지를 모두 클리어했어요');this.root.querySelector('#ending-speaker').textContent=this.tr(characters[line[0]].name);this.root.querySelector('#ending-line').textContent='';this.root.querySelector('#ending-next').textContent=this.tr(this.index===lines.length-1?'함께한 사람들 ▸':'다음 ▸')}
 resumeSound(){this.sound.unlock();}
 next(){this.resumeSound();if(this.rolling)return;if(this.index>=lines.length)return;const now=performance.now(),line=lines[this.index];if(now-this.lineAt<this.lineText.length*32){this.lineAt=now-this.lineText.length*32;this.lastSpeechChar=this.lineText.length;return}if(++this.index>=lines.length){if(!this.journey)this.onComplete?.();this.credits();}else{this.lineAt=now;this.updateLine();this.sound.tone(620,.06,.025)}}
 credits(){this.resumeSound();if(this.rolling)return;if(this.journey&&!this.rollPlayed){this.startRoll();return}this.showFinalScene()}
 showFinalScene(){this.index=lines.length;this.root.querySelector('.ending-dialogue').hidden=true;this.root.querySelector('.ending-credits').hidden=false;this.root.querySelector('#ending-home').hidden=false;this.root.querySelector('#ending-skip').hidden=true}
 startRoll(){
  this.rollPlayed=true;
  this.sound.playEnding(true);
  this.index=lines.length;
  this.root.querySelector('.ending-dialogue').hidden=true;
  this.root.querySelector('#ending-skip').hidden=true;
  this.root.querySelector('.ending-heading').hidden=true;
  this.rollTrack.replaceChildren();
  const make=(tag,value)=>{const el=document.createElement(tag);el.textContent=this.tr(value);return el;};
  const picture=(source,label)=>{
   const figure=make('figure',''),img=document.createElement('img');
   img.src=source;img.alt=this.tr(label);figure.append(img,make('figcaption',label));return figure;
  };
  for(const section of rollSections){
   const block=make('section','');block.append(make('h2',section.title));
   if(section.kind==='cast'){
    const group=make('div','');group.className='ending-roll-cast';
    for(const [id,character] of Object.entries(characters)){
     const item=make('figure',''),portrait=document.createElement('canvas');
     portrait.width=180;portrait.height=180;this.art.icon(portrait,id);
     item.append(portrait,make('figcaption',character.name));group.append(item);
    }
    block.append(group);
   }
   if(section.kind==='places'){
    const group=make('div','');group.className='ending-roll-places';
    const renderer=Object.create(this.art);
    for(const [i,stage] of stages.entries()){
     const figure=make('figure',''),canvas=document.createElement('canvas');
     canvas.width=960;canvas.height=540;canvas.style.cssText='display:block;width:min(95%,650px);height:auto;margin:auto';
     const ctx=canvas.getContext('2d');
     renderer.backdrop(ctx,i,960,540,3.5);
     renderer.court(ctx,960,540);
     renderer.foreground(ctx,i,960,540,3.5);
     figure.append(canvas,make('figcaption',stage.court));group.append(figure);
    }
    block.append(group);
   }
   for(const text of section.lines||[])block.append(make('p',text));
   if(section.kind==='credits'){
    const logos=make('div','');logos.className='ending-roll-places';
    logos.append(picture('assets/brand/logo-horizontal.png','파워덕질'),picture('assets/brand/powerotaking-transparent.png','파워오타킹'));block.append(logos);
   }
   if(section.kind==='development')block.append(picture(mainLogoPath(this.locale),'하모VS아요 배구배틀 2'));
   if(section.kind==='cutins')for(const [id,character] of Object.entries(characters)){
    block.append(picture('assets/cutins/'+id+'.webp',this.tr(character.name)+' · '+this.tr(character.skill)));
   }
   this.rollTrack.append(block);
  }
  this.rolling=true;
  this.rollAt=performance.now();this.rollOffset=0;this.rollSpeed=1;
  this.rollSpeedLabel.textContent=this.tr('화면을 누르는 동안 2배속');
  this.rollTrack.style.transform='translateY(0)';
  this.roll.hidden=false;this.rollControls.hidden=false;
 }
 rollDistance(now){return this.rollOffset+(now-this.rollAt)*.045*this.rollSpeed;}
 setRollSpeed(speed){
  if(!this.rolling||this.rollSpeed===speed)return;
  const now=performance.now();
  this.rollOffset=this.rollDistance(now);this.rollAt=now;this.rollSpeed=speed;
  this.rollSpeedLabel.textContent=this.tr(speed===2?'2배속':'화면을 누르는 동안 2배속');
 }
 finishRoll(){
  this.rolling=false;this.roll.hidden=true;this.rollControls.hidden=true;
  this.root.querySelector('.ending-heading').hidden=false;
  this.root.dataset.endingLocation='4';
  this.root.querySelector('.ending-heading small').textContent=this.tr(stages[4].court);
  this.showFinalScene();
 }
 render(now){if(this.rolling){const distance=this.rollDistance(now);this.rollTrack.style.transform='translateY('+(-distance)+'px)';if(distance>this.rollTrack.offsetHeight)this.finishRoll();}this.soundButton.hidden=!this.sound.musicEnabled||!this.sound.music.paused||this.sound.music.ended;const c=this.canvas.getContext('2d'),w=this.canvas.width,h=this.canvas.height,time=now/1000,portrait=h>w;const stage=lines[this.index]?.[2]??4;this.art.backdrop(c,stage,w,h,time);c.fillStyle='#14224725';c.fillRect(0,0,w,h);const active=lines[this.index]?.[0],positions=portrait?[['oso',.28,.43],['kimsimin',.72,.43],['nongae',.28,.59],['powerduk',.72,.59],['hamo',.28,.75],['ayo',.72,.75]]:[['oso',.10,.73],['nongae',.255,.73],['hamo',.41,.73],['ayo',.575,.73],['powerduk',.745,.73],['kimsimin',.90,.73]];for(const [id,x,y]of positions){const base=Math.min(h*(portrait?.15:.31),w*(portrait?.24:.14)),height=Math.min(base,w*(portrait?.27:.15)/this.art.actorAspect(id)),cheer=this.index>=lines.length||id===active;this.art.actor(c,id,w*x,h*y,height,cheer?5:0,{facing:x>.5?-1:1,bob:cheer?Math.sin(time*4+x*9)*3:0,dim:false})}if(this.index<lines.length){const line=lines[this.index],count=Math.min(this.lineText.length,Math.floor((now-this.lineAt)/OWNER_CHAR_MS));if(line[0]==='powerduk'){if(count>0)this.lastSpeechChar=ownerBlip((ch,i)=>this.sound.shopVoice(ch,i),this.displayLine[count-1],count,this.lastSpeechChar)}else if(count-this.lastSpeechChar>=4){this.sound.speech(line[0]);this.lastSpeechChar=count}this.root.querySelector('#ending-line').textContent=this.displayLine.slice(0,count)}if(this.journey||this.index>=lines.length)drawConfetti(c,w,h,Math.max(0,(now-this.started)/1000));this.art.foreground(c,stage,w,h,time);}
}
