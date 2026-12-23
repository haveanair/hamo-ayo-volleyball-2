import {t,message,getDocumentLocale,localeFont} from './i18n.js';
import {destructionCopy,absorptionRewardCopy} from './card-copy.js';
const fxCopy=(doc,requested)=>{
 const locale=requested??getDocumentLocale(doc);
 return {locale,ui:s=>t(s,locale,{strict:true}),fmt:(s,p)=>message(s,p,locale,{strict:true})};
};
// A cosmetic, input-locked spectacle. The caller commits a sacrifice only when it finishes.
export function playCardShatter({panel,id,name,paint,crack,shatter,done,current,role=null,reward=null,result,
 schedule=requestAnimationFrame,now=()=>performance.now(),doc=document,locale:requestedLocale,
 reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}){
 const {locale,ui,fmt}=fxCopy(doc,requestedLocale);name=ui(name);
 const overlay=doc.createElement('div');overlay.className='sacrificeFX';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
 const title=doc.createElement('h2'),caption=doc.createElement('p');title.textContent=fmt('카드 희생 · {name}',{name});caption.textContent=ui('카드에 금이 가고 있어요…');
 const stage=doc.createElement('canvas'),face=doc.createElement('canvas');stage.width=760;stage.height=540;face.width=300;face.height=432;stage.setAttribute('aria-label',fmt('{name} 카드가 깨져 사라지는 연출',{name}));
 const source=face.getContext('2d'),c=stage.getContext('2d');
 try{paint(source,face.width,face.height)}catch{source.fillStyle='#324259';source.fillRect(0,0,300,432);source.strokeStyle='#f9dd93';source.lineWidth=10;source.strokeRect(8,8,284,416);source.fillStyle='#ffe6ae';source.font='bold 26px sans-serif';source.textAlign='center';source.fillText('#'+id,150,170);source.font='22px sans-serif';source.fillText(name,150,230,270)}
 overlay.append(title,stage,caption);panel.append(overlay);
 let seed=id*431+971;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ox=230,oy=54,w=300,h=432,pieces=[],junctions=[];
 for(let row=0;row<=4;row++){junctions[row]=[];for(let col=0;col<=3;col++)junctions[row][col]=[col*w/3+(col>0&&col<3?(rand()-.5)*42:0),row*h/4+(row>0&&row<4?(rand()-.5)*42:0)]}
 const add=points=>{const x=points.reduce((n,p)=>n+p[0],0)/3,y=points.reduce((n,p)=>n+p[1],0)/3;pieces.push({points,x,y,vx:(x-w/2)*1.45+(rand()-.5)*115,vy:(y-h/2)*.8-95-rand()*95,rot:(rand()-.5)*4.5})};
 for(let row=0;row<4;row++)for(let col=0;col<3;col++){const a=junctions[row][col],b=junctions[row][col+1],d=junctions[row+1][col],e=junctions[row+1][col+1];if(rand()<.5){add([a,b,d]);add([b,e,d])}else{add([a,b,e]);add([a,e,d])}}
 const sparks=Array.from({length:28},()=>({angle:rand()*Math.PI*2,speed:80+rand()*260,size:1+rand()*5}));
 const path=points=>{c.beginPath();for(let j=0;j<points.length;j++)j?c.lineTo(...points[j]):c.moveTo(...points[j]);c.closePath()};
 const start=now(),breakAt=reduced?160:260,shardEnd=reduced?450:1050,roleAt=breakAt+(reduced?35:80),total=role?(reduced?720:1650):shardEnd;let broken=false,finished=false,shown=false;
 const finish=success=>{if(finished)return;finished=true;overlay.remove();done(success)};
 crack?.();
 function frame(t){
  if(!current()||!overlay.isConnected){finish(false);return}
  const elapsed=Math.max(0,t-start);c.clearRect(0,0,760,540);
  if(elapsed<breakAt){
   const pulse=elapsed/breakAt,shake=reduced?0:Math.sin(elapsed*.15)*pulse*6;c.save();c.translate(ox+shake,oy);c.drawImage(face,0,0);
   c.lineWidth=1.5+pulse*2;c.strokeStyle='rgba(255,242,181,'+(pulse*.85)+')';
   for(const p of pieces){path(p.points);c.stroke()}c.restore();
  }else{
   if(!broken){broken=true;caption.textContent=ui('카드가 파괴되었습니다');shatter?.()}
   const a=Math.min(1,(elapsed-breakAt)/(shardEnd-breakAt));
   const hue=role==='base'?'#8be3ff':role==='mult'?'#edb7ff':role==='coin'||role==='chance'?'#ffe078':role==='seal'?'#ffd389':'#ffdc9a';
   for(const p of pieces){
    c.save();c.globalAlpha=Math.max(0,1-Math.pow(a,1.3));
    c.translate(ox+p.x+(reduced?0:p.vx*a),oy+p.y+(reduced?0:p.vy*a+245*a*a));
    c.rotate(reduced?0:p.rot*a);const scale=1-a*.24;c.scale(scale,scale);c.translate(-p.x,-p.y);path(p.points);c.clip();c.drawImage(face,0,0);c.strokeStyle=hue;c.lineWidth=2;c.stroke();c.restore()
   }
   if(!reduced)for(const p of sparks){c.save();c.globalAlpha=(1-a)*.85;c.fillStyle=hue;c.translate(380+Math.cos(p.angle)*p.speed*a,270+Math.sin(p.angle)*p.speed*a+115*a*a);c.rotate(p.angle);c.fillRect(-p.size,-p.size*.35,p.size*2,p.size*.7);c.restore()}
   c.save();c.globalAlpha=Math.max(0,1-a*7)*.65;
   if(c.globalAlpha>0){const g=c.createRadialGradient?.(380,270,10,380,270,250);if(g){g.addColorStop(0,'#fff9da');g.addColorStop(.42,'#fff1b3');g.addColorStop(1,'rgba(255,241,179,0)');c.fillStyle=g;c.fillRect(120,10,520,520)}}
   c.restore();
  }
  if(role&&elapsed>=roleAt){
   if(!shown){shown=true;caption.textContent=reward?.label?(locale==='ko'?reward.label:destructionCopy(id,locale).label):ui('희생 효과 발동');result?.()}
   const phase=clamp01((elapsed-roleAt)/(total-roleAt));drawRoleEmblem(c,role,phase,reward,reduced,fmt,locale)
  }
  if(elapsed>=total){finish(true);return}
  schedule(frame)
 }
 schedule(frame);
}

// Absorption and Nongae's life gift are independent visual routes. The caller
// commits the gameplay transaction exactly once after the spectacle completes.
const smooth=t=>t*t*(3-2*t);
const clamp01=t=>Math.max(0,Math.min(1,t));
function spectacle({panel,title,caption,aria,doc}){
 const overlay=doc.createElement('div');overlay.className='sacrificeFX';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
 const head=doc.createElement('h2'),label=doc.createElement('p'),stage=doc.createElement('canvas');
 head.textContent=title;label.textContent=caption;stage.width=760;stage.height=540;stage.setAttribute('aria-label',aria);overlay.append(head,stage,label);panel.append(overlay);
 return {overlay,label,c:stage.getContext('2d')};
}
function cardFace(doc,id,name,paint){
 const face=doc.createElement('canvas');face.width=288;face.height=414;const c=face.getContext('2d');
 try{paint(c,face.width,face.height)}catch{c.fillStyle='#33405c';c.fillRect(0,0,288,414);c.strokeStyle='#ffdf9a';c.lineWidth=7;c.strokeRect(5,5,278,404);c.fillStyle='#fff3cd';c.textAlign='center';c.font='bold 28px sans-serif';c.fillText('#'+id,144,175);c.font='22px sans-serif';c.fillText(name,144,220,270)}
 return face
}
function centredCard(c,face,x,y,w,h,scale=1,glow=0,glowColor="#57faff"){
 c.save();c.translate(x+w/2,y+h/2);c.scale(scale,scale);if(glow){c.shadowColor=glowColor;c.shadowBlur=glow}c.drawImage(face,-w/2,-h/2,w,h);c.restore()
}
function rewardText(c,text,x,y,alpha,power=1,color='#8dfff4',locale='ko'){
 c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(power,power);c.textAlign='center';c.textBaseline='middle';c.font=locale==='ko'?'bold 38px Jua,sans-serif':'bold 38px '+localeFont(locale);c.lineWidth=8;c.strokeStyle='#142742';c.shadowColor=color;c.shadowBlur=18;c.strokeText(text,0,0,700);c.fillStyle=color;c.fillText(text,0,0,700);c.restore()
}
function timedFX({overlay,c,current,schedule,now,done,duration,render}){
 const start=now();let finished=false;
 function finish(ok){if(finished)return;finished=true;overlay.remove();done(ok)}
 function frame(t){if(!current()||!overlay.isConnected){finish(false);return}
  const elapsed=Math.max(0,t-start);c.clearRect(0,0,760,540);render(elapsed);if(elapsed>=duration){finish(true);return}schedule(frame)}
 schedule(frame)
}
export function playCardAbsorb({panel,id,name,absorber,absorberName,direction,reward,paint,paintAbsorber,cue,done,current,schedule=requestAnimationFrame,now=()=>performance.now(),doc=document,locale:requestedLocale,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}){
 const {locale,ui,fmt}=fxCopy(doc,requestedLocale);name=ui(name);
 const {overlay,label,c}=spectacle({panel,title:fmt('픽셀 흡수 · {name}',{name:ui(absorberName)}),caption:name+' → '+ui(absorberName),aria:ui('희생 카드가 픽셀로 분해되어 파워덕질 카드로 흡수되는 연출'),doc});overlay.className+=' absorbFX';
 const victim=cardFace(doc,id,name,paint),target=cardFace(doc,absorber,ui(absorberName),paintAbsorber);
 const w=248,h=356,oy=84,vx=direction==='left'?64:448,tx=direction==='left'?448:64,centreX=tx+w/2,centreY=oy+h/2;
 const cols=16,rows=24,tiles=[];let seed=id*991+absorber*17;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const toward=direction==='left'?(cols-1-col):col;tiles.push({col,row,delay:toward/(cols-1)*.35+random()*.22,bend:(random()-.5)*155,phase:random()*6.283})}
 const begin=reduced?120:260,finish=reduced?390:1120,duration=reduced?720:1700;let flowing=false,arrived=false;
 const bonus=fmt(reward.kind==='mult'?'배수 +{amount}':'기본점수 +{amount}',{amount:reward.amount});
 cue?.('start');
 timedFX({overlay,c,current,schedule,now,done,duration,render(elapsed){
  if(elapsed>=begin&&!flowing){flowing=true;label.textContent=ui('카드 데이터를 픽셀로 변환 중…');cue?.('flow')}
  if(elapsed>=finish&&!arrived){arrived=true;label.textContent=absorptionRewardCopy(reward,locale).label;cue?.('finish')}
  const a=clamp01((elapsed-begin)/(finish-begin)),b=clamp01((elapsed-finish)/(duration-finish)),impact=arrived?(1-b):0;
  let glow=flowing?12+22*a:5;glow+=impact*28;
  // Receiving card retains its original face throughout, including at impact.
  centredCard(c,target,tx,oy,w,h,1+(reduced?0:impact*.075),glow);
  if(!flowing){centredCard(c,victim,vx,oy,w,h,1,Math.max(0,elapsed/begin*16));return}
  if(!arrived){
   const cellW=w/cols,cellH=h/rows,sw=victim.width/cols,sh=victim.height/rows;
   if(reduced){c.save();c.globalAlpha=1-a;centredCard(c,victim,vx,oy,w,h);c.restore()}
   else for(const tile of tiles){
    const f=clamp01((a-tile.delay)/(1-tile.delay)),ease=smooth(f),fromX=vx+(tile.col+.5)*cellW,fromY=oy+(tile.row+.5)*cellH;
    const wave=Math.sin(Math.PI*f),x=fromX+(centreX-fromX)*ease,y=fromY+(centreY-fromY)*ease+tile.bend*wave;
    if(f>=1)continue;const z=1-.72*ease,ww=cellW*z,hh=cellH*z;
    c.save();c.globalAlpha=1-Math.pow(f,5);if(f>.23){c.shadowColor='#60e8ff';c.shadowBlur=8}
    c.drawImage(victim,tile.col*sw,tile.row*sh,sw,sh,x-ww/2,y-hh/2,ww,hh);
    if(f>.1){c.globalAlpha=(1-f)*.48;c.fillStyle=tile.col%3===0?'#ffda64':'#70faff';c.fillRect(x-ww/2,y-hh/2,ww,hh)}c.restore()
   }
   c.save();c.globalAlpha=.3+.4*Math.sin(a*Math.PI);c.strokeStyle='#7ffff3';c.lineWidth=3;c.beginPath();c.arc(centreX,centreY,32+75*a,0,Math.PI*2);c.stroke();c.restore();
  }else{
   c.save();c.globalAlpha=.8*impact;c.strokeStyle='#9cfff4';c.shadowColor='#52f6ff';c.shadowBlur=18;c.lineWidth=4;c.beginPath();c.arc(centreX,centreY,45+170*b,0,Math.PI*2);c.stroke();c.restore();
   rewardText(c,bonus,centreX,Math.max(35,oy-8-(reduced?0:22*b)),1,1+(reduced?0:.12*impact),'#8dfff4',locale)
  }
 }})
}

function heart(c,x,y,size,alpha,fill='#fff0ba'){
 c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(size,size);c.shadowColor='#ffbb7f';c.shadowBlur=17;c.fillStyle=fill;c.beginPath();c.moveTo(0,.75);c.bezierCurveTo(-.98,.04,-.9,-.66,-.38,-.72);c.bezierCurveTo(-.11,-.75,0,-.53,0,-.38);c.bezierCurveTo(0,-.53,.11,-.75,.38,-.72);c.bezierCurveTo(.9,-.66,.98,.04,0,.75);c.fill();c.restore()
}
export function playCardLifeGift({panel,id,name,revive,rewardText:bonus,paint,cue,done,current,schedule=requestAnimationFrame,now=()=>performance.now(),doc=document,locale:requestedLocale,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}){
 const {locale,ui,fmt}=fxCopy(doc,requestedLocale);name=ui(name);
 const {overlay,label,c}=spectacle({panel,title:ui(revive?'논개의 빛 · 부활':'논개의 빛 · 하트 선물'),caption:fmt('{name} 카드가 따뜻한 빛으로 변합니다',{name}),aria:ui('논개 카드가 빛의 에너지로 바뀌어 하트에 스며드는 연출'),doc});overlay.className+=' lifeFX';
 const face=cardFace(doc,id,name,paint),w=250,h=360,x=255,y=70,heartX=380,heartY=408;
 const start=reduced?100:280,lifeAt=start+(reduced?35:100),finish=reduced?360:1180,duration=reduced?710:1780;let flowing=false,arrived=false,lifeShown=false;
 let seed=id*317+49;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const motes=Array.from({length:92},(_,i)=>({x:x+random()*w,y:y+random()*h,delay:random()*.38,curve:(random()-.5)*170,size:1.8+random()*4,color:i%3===0?'#fff7cf':i%3===1?'#ffc9a2':'#ffed9a'}));
 // Nongae's intact illustration separates along luminous fracture lines.
 // Each irregular card fragment gradually loses its texture and becomes a
 // golden mote rather than falling away like the ordinary glass shards.
 const fragments=[],mesh=[];for(let row=0;row<=5;row++){mesh[row]=[];for(let col=0;col<=4;col++)mesh[row][col]=[col*w/4+(col>0&&col<4?(random()-.5)*25:0),row*h/5+(row>0&&row<5?(random()-.5)*28:0)]}
 const add=poly=>{const cx=poly.reduce((n,p)=>n+p[0],0)/3,cy=poly.reduce((n,p)=>n+p[1],0)/3;fragments.push({poly,cx,cy,delay:random()*.20,curve:(random()-.5)*150,rotate:(random()-.5)*2})};
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){const a=mesh[row][col],b=mesh[row][col+1],d=mesh[row+1][col],e=mesh[row+1][col+1];if(random()<.5){add([a,b,d]);add([b,e,d])}else{add([a,b,e]);add([a,e,d])}}

 cue?.('start');
 timedFX({overlay,c,current,schedule,now,done,duration,render(elapsed){
  if(elapsed>=start&&!flowing){flowing=true;label.textContent=ui('논개의 마음이 생명의 빛으로…');cue?.('flow')}
  if(elapsed>=lifeAt&&!lifeShown){lifeShown=true;label.textContent=ui(bonus);cue?.('finish')}
  if(elapsed>=finish&&!arrived)arrived=true;
  const a=clamp01((elapsed-start)/(finish-start)),b=clamp01((elapsed-finish)/(duration-finish));
  if(!flowing){centredCard(c,face,x,y,w,h,1,8+elapsed/start*22,"#ffdea0");return}
  if(!arrived){
   if(reduced){c.save();c.globalAlpha=(1-a)*(1-a);c.shadowColor='#ffe5a6';c.shadowBlur=30;c.drawImage(face,x,y,w,h);c.restore()}
   else for(const piece of fragments){
    const f=clamp01((a-piece.delay)/(1-piece.delay));if(f>=1)continue;
    const e=smooth(f),wave=Math.sin(Math.PI*f),ox=x+piece.cx,oy=y+piece.cy;
    const burst=Math.sin(Math.min(1,f/.25)*Math.PI)*.28,px=ox+(heartX-ox)*e+(piece.cx-w/2)*burst+piece.curve*wave,py=oy+(heartY-oy)*e+(piece.cy-h/2)*burst-60*wave;
    const glow=clamp01((f-.08)/.55),size=Math.max(.12,1-f*.83);
    if(f<.78){c.save();c.translate(px,py);c.rotate(piece.rotate*f);c.scale(size,size);c.translate(-piece.cx,-piece.cy);c.beginPath();piece.poly.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.globalAlpha=1-glow*.92;c.drawImage(face,0,0,w,h);c.globalAlpha=glow*.9;c.fillStyle='#ffe198';c.fill();c.globalAlpha=Math.min(1,f*6);c.lineWidth=2.8;c.strokeStyle='#fff4c7';c.shadowColor='#ffdf99';c.shadowBlur=10;c.stroke();c.restore()}
    c.save();c.globalAlpha=glow*(1-f*.65);c.fillStyle='#fff2be';c.shadowColor='#ffbf76';c.shadowBlur=16;c.beginPath();c.arc(px,py,2+glow*5,0,Math.PI*2);c.fill();c.restore();
   }
   if(!reduced)for(const m of motes){const f=clamp01((a-m.delay)/(1-m.delay)),e=smooth(f),arc=Math.sin(Math.PI*f),px=m.x+(heartX-m.x)*e+m.curve*arc,py=m.y+(heartY-m.y)*e-70*arc;if(f>=1)continue;c.save();c.globalAlpha=(1-f*.6)*a;c.fillStyle=m.color;c.shadowColor=m.color;c.shadowBlur=12;c.beginPath();c.arc(px,py,m.size*(.6+f),0,Math.PI*2);c.fill();c.restore()}
   const pulse=lifeShown&&!reduced?Math.max(0,Math.sin((elapsed-lifeAt)/90))*.15:0;
   heart(c,heartX,heartY,(29+22*a)*(1+pulse),.35+.65*a);
   if(lifeShown)rewardText(c,ui(bonus),380,495,Math.min(1,.25+(elapsed-lifeAt)/170),1+pulse,"#fff0b0",locale);
  }else{
   const beat=reduced?1:1+.15*Math.max(0,Math.sin(b*Math.PI*5))*(1-b);
   c.save();c.globalAlpha=.7*(1-b);c.strokeStyle='#ffd798';c.lineWidth=4;c.beginPath();c.arc(heartX,heartY,45+120*b,0,Math.PI*2);c.stroke();c.restore();
   heart(c,heartX,heartY,64*beat,1);rewardText(c,ui(bonus),380,495,1,1,'#fff0b0',locale)
  }
 }})
}

function drawRoleEmblem(c,role,t,reward,reduced,fmt,locale){
 const color=role==='base'?'#8ce8ff':role==='mult'?'#f5b5ff':role==='seal'?'#ffdb96':'#ffe174';
 const alpha=Math.min(1,.22+t*5),pulse=reduced?0:Math.sin(Math.min(1,t*3)*Math.PI)*(1-t);
 c.save();c.globalAlpha=alpha;c.translate(380,228);c.scale(1+pulse*.10,1+pulse*.10);c.strokeStyle=color;c.fillStyle=color;c.shadowColor=color;c.shadowBlur=20;c.lineWidth=6;c.lineCap='round';c.lineJoin='round';
 if(role==='base'){
  // Three soft water ripples; strength rises from the centre like a water drop.
  for(let i=0;i<3;i++){c.globalAlpha=alpha*(1-i*.19);c.beginPath();c.ellipse(0,40+i*14,46+i*23+20*t,13+i*7,0,0,Math.PI*2);c.stroke()}
  c.globalAlpha=alpha;c.beginPath();c.moveTo(0,-78);c.bezierCurveTo(-20,-42,-46,-8,-46,10);c.bezierCurveTo(-46,59,46,59,46,10);c.bezierCurveTo(46,-8,20,-42,0,-78);c.fill();
 }else if(role==='mult'){
  // Sparkling arithmetic star, visibly different from a fixed-score reward.
  for(let n=0;n<5;n++){const a=n*2*Math.PI/5-.6,x=Math.cos(a)*88,y=Math.sin(a)*76;c.beginPath();c.moveTo(x,y-16);c.lineTo(x+5,y-5);c.lineTo(x+16,y);c.lineTo(x+5,y+5);c.lineTo(x,y+16);c.lineTo(x-5,y+5);c.lineTo(x-16,y);c.lineTo(x-5,y-5);c.closePath();c.fill()}
  c.font='bold 108px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('×',0,-4)
 }else if(role==='coin'){
  for(let i=0;i<5;i++){const x=(i-2)*43,y=Math.sin(i*1.1)*19-10-18*pulse;c.save();c.translate(x,y);c.fillStyle='#e89c31';c.strokeStyle='#ffed8c';c.lineWidth=4;c.beginPath();c.ellipse(0,7,34,44,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#ffdc63';c.beginPath();c.ellipse(0,0,30,39,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#9c5c1c';c.font='bold 32px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('C',0,0);c.restore()}
 }else if(role==='chance'){
  c.fillStyle='#ffe2a1';c.strokeStyle='#ffb95e';c.beginPath();c.moveTo(-100,-48);c.lineTo(100,-48);c.lineTo(100,-15);c.arc(100,0,15,-Math.PI/2,Math.PI/2,true);c.lineTo(100,48);c.lineTo(-100,48);c.lineTo(-100,15);c.arc(-100,0,15,Math.PI/2,-Math.PI/2,true);c.closePath();c.fill();c.stroke();c.fillStyle='#914e27';c.font='bold 50px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+'+(reward?.amount||1),0,0)
 }else if(role==='seal'){
  c.fillStyle='#7c542c';c.strokeStyle='#ffe2a1';c.beginPath();c.moveTo(-77,-69);c.lineTo(0,-94);c.lineTo(77,-69);c.lineTo(77,7);c.quadraticCurveTo(65,64,0,97);c.quadraticCurveTo(-65,64,-77,7);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffdb96';c.font='bold 50px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('封',0,-9);
  c.font='bold 23px Jua,sans-serif';c.fillText((reward?.amount||0)+'%',0,37)
 }
 c.restore();
 const bonus=fmt({base:'기본점수 +{amount}',mult:'배수 +{amount}',coin:'코인 +{amount}',chance:'득점 기회 +{amount}',seal:'보스 감점 {amount}% 봉인'}[role],{amount:reward.amount});
 rewardText(c,bonus,380,405,alpha,1+pulse*.08,color,locale)
}

// Repeatable shop upgrade: no destruction, just a brief upgrade pulse and
// the exact new level. The real card stays visible throughout.
export function playCardUpgrade({panel,id,name,grade,level,paint,cue,done,current,schedule=requestAnimationFrame,now=()=>performance.now(),doc=document,locale:requestedLocale,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}){
 const {locale,ui,fmt}=fxCopy(doc,requestedLocale);name=ui(name);
 const {overlay,label,c}=spectacle({panel,title:fmt('카드 강화 · {name}',{name}),caption:fmt('강화 +{old} → +{new}',{old:level-1,new:level}),aria:fmt('{name} 카드 강화 단계가 상승하는 연출',{name}),doc});overlay.className+=' upgradeFX';
 const face=cardFace(doc,id,name,paint),color=upgradeColor(level)||'#ffe3a1',w=220,h=316,x=270,y=75;
 if(level>1)paintUpgradeFrame(face.getContext('2d'),face.width,face.height,level-1);
 const hit=reduced?100:270,duration=reduced?450:1050;let applied=false;cue?.('charge');
 timedFX({overlay,c,current,schedule,now,done,duration,render(elapsed){
  if(elapsed>=hit&&!applied){applied=true;if(level>1)try{paint(face.getContext('2d'),face.width,face.height)}catch{}paintUpgradeFrame(face.getContext('2d'),face.width,face.height,level);label.textContent=fmt('강화 +{level} · 발동할 때마다 기본점수 +{amount}',{level,amount:50*level});cue?.('success')}
  const a=clamp01(elapsed/hit),b=clamp01((elapsed-hit)/(duration-hit)),pulse=applied?(1-b):0;
  centredCard(c,face,x,y,w,h,1+(reduced?0:.05*pulse),applied?32+35*pulse:6+22*a,color);
  if(!reduced){const motion=applied?b:a,alpha=applied?Math.max(.05,1-b):a*.8;
   for(let i=0;i<18;i++){const angle=i*Math.PI*2/18+(applied?.8*b:-a*.7),radius=applied?95+220*b:290-150*a,px=380+Math.cos(angle)*radius,py=233+Math.sin(angle)*radius*.72,size=2.5+(i%4)*1.5;c.save();c.globalAlpha=alpha;c.fillStyle=color;c.shadowColor=color;c.shadowBlur=12;c.translate(px,py);c.rotate(angle);c.fillRect(-size,-size,size*2,size*2);c.restore()}
   c.save();c.globalAlpha=(applied?.8*(1-b):.5*a);c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=16;c.lineWidth=4;c.beginPath();c.arc(380,233,applied?90+225*b:260-150*a,0,Math.PI*2);c.stroke();c.restore();
  }
  if(applied){const fade=Math.min(1,.3+b*6);rewardText(c,fmt('강화 +{level}',{level}),380,45,fade,1+(reduced?0:.15*pulse),color,locale);rewardText(c,ui('기본점수 +50'),380,445,fade,1+(reduced?0:.12*pulse),color,locale)}
 }})
}

export function upgradeColor(level){return level>=4?'#ffe178':level===3?'#d59aff':level===2?'#78b4ff':level===1?'#66f0d1':null}
// Paint a permanent, rounded border and discreet level badge inside the actual
// run-card artwork, not on its entire button. No border for an unupgraded card.
export function paintUpgradeFrame(c,w,h,level){
 const hue=upgradeColor(level);if(!hue)return;const inset=w*.023,border=Math.max(2,w*.03),r=w*.06;
 const rounded=(x,y,ww,hh,rr)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,ww,hh,rr);else c.rect(x,y,ww,hh)};
 c.save();c.strokeStyle=hue;c.shadowColor=hue;c.shadowBlur=w*.047;c.lineWidth=border;rounded(inset,inset,w-2*inset,h-2*inset,r);c.stroke();
 c.shadowBlur=0;c.globalAlpha=.8;c.lineWidth=Math.max(1,w*.006);rounded(inset+border*.85,inset+border*.85,w-2*(inset+border*.85),h-2*(inset+border*.85),r*.75);c.stroke();
 c.globalAlpha=1;const badgeW=w*.23,badgeH=h*.055,bx=w*.055,by=h-badgeH-h*.041;c.fillStyle='#10223e';c.lineWidth=Math.max(1,w*.009);rounded(bx,by,badgeW,badgeH,badgeH*.42);c.fill();c.stroke();c.fillStyle=hue;c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.max(10,w*.088)+'px Jua,sans-serif';c.fillText('+'+level,bx+badgeW/2,by+badgeH/2,badgeW*.86);c.restore()
}
