import {t,getDocumentLocale,localeFont} from './i18n.js';
import {fittedCardText,paintLocalizedSampleCaptions} from './card-typography.js';
import {face} from './foil-preview.js?v=133';
import {characters,stages} from './story.js';
const cast=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
export const grades=['일반','레어','슈퍼레어','울트라레어','풍경','초필살기'];
export const bounds=[0,24,48,72,84,104,128];
const lines=[
 "공북문까지 내 목소리 들리나?",
 "첫 점은 내가 찜했다냥!",
 "바람이 잦아들면 보낼게요.",
 "공 하나 받으러 어서 오소!",
 "동전 한 닢에 서브 한 판!",
 "성문을 열어라. 시합이다!",
 "물수제비처럼 통통!",
 "내 발자국 좀 봐. 꽃잎 같지?",
 "치맛자락에 봄바람이 들었네.",
 "강바람 타니 발굽도 가볍소!",
 "점프 버튼을 누른 게 누군가!",
 "갑옷이 무겁냐고? 잘 보거라!",
 "앗, 수박인 줄 알았네!",
 "내 수염이 먼저 알아챘지!",
 "광주리에 닿기 전에 살렸어요.",
 "떨어질 뻔한 공, 덤으로 드리소!",
 "동전보다 빠른 반사 신경!",
 "장터 길목은 내가 맡겠다!",
 "한 판 더 하길 잘했지?",
 "졌다고? 점수판 다시 봐!",
 "이번엔 제가 한 수 앞섰네요.",
 "구경꾼이 늘어나니 힘이 나소!",
 "신기록까지 딱 한 점!",
 "빈틈 하나가 전세를 바꾼다!",
 "불꽃 구경은 받고 나서!",
 "꼬리 끝도 수비 범위라냥!",
 "유등 하나 흔들리지 않게.",
 "이쪽 문은 영업 끝났소!",
 "방어막 충전 완료!",
 "내 뒤로는 한 공도 못 간다!",
 "이겼다! 아요야, 발바닥 짝!",
 "하모야, 오늘은 네가 간식 사!",
 "저기 성벽 위에서도 손을 흔드네요.",
 "승리 기념으로 한 판 더 하소!",
 "축하 팡파르, 최대 음량으로!",
 "오늘의 공은 모두의 것이다!",
 "김시민호랑 경주해 볼까?",
 "물에 비친 나도 꽤 빠른데?",
 "나루터까지 먼저 가 있을게요.",
 "숨차도 꽃구경은 해야겠소.",
 "강변 코스 최고 기록 갱신!",
 "강을 따라 보폭을 넓혀라!",
 "시장 골목에 바람길이 있어!",
 "어묵 냄새 따라온 거 아니야!",
 "펄럭이는 차양이 길을 알려주네요.",
 "비키소, 장바구니 날아가겠소!",
 "냉각 팬보다 시원한 바람!",
 "깃발을 보아라. 바람이 바뀌었다!",
 "천장에 머리 닿겠다!",
 "발밑에 오락기가 다 보인다냥!",
 "전구 사이로 길이 보여요.",
 "내가 날 줄은 나도 몰랐소!",
 "잠깐, 내 전원선은?!",
 "높이 뜰수록 멀리 보이는 법!",
 "한 번만 더! 이 밤이 아까워!",
 "불꽃보다 내 공이 먼저야!",
 "빛이 꺼져도 공은 보여요.",
 "몇 번을 쳤는지 세어 보셨소?",
 "연속 입력 기록 돌파!",
 "북소리에 맞춰 되받아쳐라!",
 "아요야, 이번엔 진심이야!",
 "이 한 점에 내 간식 다 건다!",
 "잔물결이 멎는 지금이에요.",
 "마지막 한 점은 덤이 없소!",
 "남은 기회 하나. 승부다!",
 "한 점을 지켜야 성을 지킨다!",
 "다 같이 찍자! 내 옆에 붙어!",
 "가운데는 내 자리라냥!",
 "강물에도 꽃이 활짝 피었어요.",
 "오늘은 온 장터가 우리 편이소!",
 "오늘 밤은 모두 무료 플레이!",
 "진주성의 밤을 함께 즐기세!",
 "달빛이 내 진주에 쏙!",
 "단풍잎보다 먼저 닿을 거야!",
 "꽃잎 한 장까지 받아낼게요.",
 "과일은 살살, 공은 힘껏!",
 "잭팟! 동전 비가 쏟아진다!",
 "성 위에 새긴 승리의 불꽃!",
 "오늘은 달도 같이 걷네.",
 "저 별은 내 발톱에 걸렸어!",
 "내 소원도 남강에 띄워요.",
 "야시장 한 바퀴, 한 입씩 하소!",
 "별 하나마다 숨겨진 게임 하나!",
 "첫 햇살과 함께 나아가자!",
 "동이 틀 무렵",
 "성문이 활짝 열리고",
 "먼저 온 하모가",
 "첫 공을 띄웠다.",
 "벚꽃 한 잎이",
 "강물에 내려앉자",
 "분홍빛 물결이",
 "나루터까지 번졌다.",
 "시장이 깨어나고",
 "고소한 냄새에",
 "발길을 멈춘 아요는",
 "결국 한 줄 더 샀다.",
 "불 꺼진 오락실에",
 "동전 하나가 구르자",
 "화면마다 별이 켜지고",
 "두 번째 판이 시작됐다.",
 "성벽에 빛이 번지고",
 "밤하늘을 수놓은 점들이",
 "두 친구의 얼굴이 되자",
 "남강도 따라 웃었다.",
 "발끝의 작은 파도",
 "진주에 모인 물빛",
 "하모가 팔을 뻗자",
 "강물이 하늘로 솟았다!",
 "꼬리 끝의 불씨",
 "수염을 스친 열기",
 "아요가 힘껏 뛰자",
 "불꽃이 코트를 갈랐다!",
 "옥빛 고요 속에",
 "살며시 감은 두 눈",
 "논개가 눈을 뜨자",
 "한 줄기 빛이 꽂혔다!",
 "장터를 울린 발굽",
 "힘껏 뻗은 두 팔",
 "오소의 우렁찬 한마디",
 "이 공도 받아 보소!",
 "반짝이는 동전 한 닢",
 "빨갛게 달아오른 버튼",
 "마지막 레버를 당기자",
 "황금빛 소나기가 쏟아졌다!",
 "성문을 울리는 북소리",
 "굳게 다문 입술",
 "장군의 호령과 함께",
 "철벽이 앞으로 밀려왔다!"
];
const titles=['첫 서브','힘찬 발돋움','번개 리시브','역전의 순간','완벽한 수비','승리의 환호','남강의 질주','바람을 가르다','공중전','결승 랠리','마지막 1점','축제의 주인공','달빛의 약속','진주의 별'];
export function card(n){
 const tier=bounds.findIndex(x=>x>n)-1,k=n-bounds[tier],set=Math.floor((n-84)/4);
 const id=cast[n<84?n%6:Math.max(0,set-5)],pose=Math.floor(n/6),actor=characters[id];
 return {line:lines[n],tier,id,pose,set,part:k%4,stage:pose<10?pose%5:[0,0,1,2,3,4][n%6],name:tier===3?actor.name+' / '+['남강의 달빛 진주','가을빛 서브','벚꽃 리시브','과일 가게의 랠리','코인 잭팟','진주성의 불꽃','달밤의 산책','별을 잡아라','소원의 유등','야시장의 간식','픽셀 은하수','새벽의 출정'][n-72]:n<84?actor.name+' · '+titles[pose]:(set<5?stages[set].court:actor.skill),num:grades[tier]+'  '+String(k+1).padStart(2,'0')+' / '+(bounds[tier+1]-bounds[tier])};
}
// Display-only copy. card(n) remains the invariant original data API.
export function cardCopy(n,locale='ko'){
 const original=card(n);if(locale==='ko')return original;
 const ui=s=>t(s,locale,{strict:true});
 if(n<84)return {...original,name:ui(original.name),num:ui(original.num),line:ui(original.line)};
 const split=original.num.indexOf('  ');
 return {...original,name:ui(original.name),line:ui(original.line),num:ui(original.num.slice(0,split))+original.num.slice(split)};
}
export const tracks=[
 ['진주 한 바퀴',['첫 코트 승리','서로 다른 코트 3곳 승리','다섯 코트 승리','난이도 4 이상으로 3승','난이도 5로 5승']],
 ['컴퓨터 대전',['첫 승리','서로 다른 코트 3곳 승리','초필살기를 쓰고 승리','난이도 4 이상으로 3승','난이도 5로 5승']],
 ['미니게임',['한 종목 클리어','세 종목 클리어','다섯 종목 클리어','어려움으로 3회 클리어','엔들리스 5단계 돌파']],
 ['데스매치',['첫 승리','서로 다른 코트 3곳 승리','진주 한 바퀴 완주','난이도 4 이상으로 3승','난이도 5로 5승']]
];
export function album(raw={},all=false){
 const cards=all?Array.from({length:128},(_,i)=>i):[...new Set((raw?.cards||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<128))];
 return {first:raw?.first||{},cards,quests:tracks.map((_,i)=>all?{step:5}:{step:0,value:0,mask:0,...raw?.quests?.[i]}),endings:all?cast.slice():raw?.endings||[],runs:raw?.runs||{}};
}
export function currentGoal(book,i,locale='ko'){
 const q=book.quests[i],target=[1,3,i===0||i===2?5:1,3,i===2?1:5][q.step];
 return target?t(tracks[i][1][q.step],locale,{strict:true})+'   '+q.value+' / '+target:t('모든 의뢰 완료',locale,{strict:true});
}
export function complete(book,{hero,track,stage,level,runFull,superUsed=false,finish=false,endless=false},rng=Math.random){
 const ids=[],q=book.quests[track],step=q.step;
 function pick(a,b){
  const pool=[];for(let i=a;i<b;i++)if(!book.cards.includes(i))pool.push(i);
  if(pool.length){const n=pool[Math.floor(rng()*pool.length)];ids.push(n);book.cards.push(n);return true}
 }
 // Separate full runs by character and mode. Replaying only the final court is not a run.
 const key='ur'+level+':'+track+':'+hero;
 let full=runFull===true;
 if(runFull===undefined&&(track===0||track===3)&&hero){
  for(const other of [1,2,3,4,5])if(other!==level)book.runs['ur'+other+':'+track+':'+hero]=0;
  
  if(stage===0)book.runs[key]=1;
  else if(book.runs[key]===stage)book.runs[key]=stage+1;
  if(book.runs[key]===5){full=true;book.runs[key]=0}
 }
 const tier=level>=4?(full?3:2):Math.max(0,Math.min(2,level-2));
 if(full&&level>=4&&finish&&['hamo','ayo'].includes(hero)&&!book.first[hero]){
  const pool=[72,78].map(n=>n+cast.indexOf(hero)).filter(n=>!book.cards.includes(n));
  if(pool.length){const n=pool[Math.floor(rng()*pool.length)];ids.push(n);book.cards.push(n)}
  book.first[hero]=true
 }
 if(!ids.length){
  const character=()=>pick(bounds[tier],bounds[tier+1]);
  if(full&&level===1)pick(84,128);
  else if(full&&level===2)pick(24,48);
  else if(full&&level===3)pick(48,72);
  else if(level<=2)pick(0,24);
  else if(!full&&rng()<44/128){if(!pick(84,128))character()}
  else if(!character())pick(84,128);
 }
 let goal='';
 if(step<5){
  const distinct=step===1||step===2&&(track===0||track===2);
  const ok=step===0||distinct||step===2&&(track===1?superUsed:finish)||step===3&&level>=4||step===4&&(track===2?endless:level===5);
  if(ok){
   if(distinct){q.mask|=1<<stage;q.value=q.mask.toString(2).split('1').length-1}else q.value++;
   if(q.value>=[1,3,distinct?5:1,3,track===2?1:5][step]){
    goal=tracks[track][1][step];q.step++;q.mask=q.value=0;

   }
  }
 }
 return {ids,goal};
}
export function route(book,id,stage){
 if(stage===0||book.runs[id]===stage)book.runs[id]=stage+1;
 if(book.runs[id]!==5)return false;
 book.runs[id]=0;if(!book.endings.includes(id))book.endings.push(id);return true;
}
export function sets(book){return Array.from({length:11},(_,i)=>84+i*4).filter(n=>[0,1,2,3].every(j=>book.cards.includes(n+j)))}
export function pageSlots(i){const start=i<7?12*i:84+(i-7)*8;return Array.from({length:Math.min(i<7?12:8,128-start)},(_,j)=>start+j)}
let prismTile;
function prism(c,t){
 if(!prismTile){
 const tile=document.createElement('canvas');tile.width=tile.height=96;let p=tile.getContext('2d');prismTile=tile;
 }
 const p=prismTile.getContext('2d'),g=p.createConicGradient(t*1.85,48,48);
 for(let i=0;i<=120;i++){let a=i*Math.PI/60;g.addColorStop(i/120,'hsla('+(i*3+t*30)%360+',100%,67%,'+(.11+.84*Math.pow(.5+.5*Math.cos(a*2),3))+')')}
 p.clearRect(0,0,96,96);p.fillStyle=g;p.fillRect(0,0,96,96)
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<22;j++)for(let i=0;i<15;i++){
 const x=i*20,y=j*20;
 c.globalAlpha=(.48+.48*Math.cos(.38*i+.23*j-t*1.1))*(Math.hypot((x-140)/97,(y-167)/95)<1?.12:.92);
 c.drawImage(prismTile,x,y,20,20)}
 c.restore()
}
// Keep the live court separate from gameplay camera and HUD state.
const liveViews=new WeakMap()
const stillCourts=new WeakMap()
function liveCourt(c,art,set,time,part){
 let still=stillCourts.get(art);if(!still){still=[];stillCourts.set(art,still)}
 let v=part<0?liveViews.get(c):still[set]
 if(!v||v.set!==set){
  const canvas=document.createElement('canvas');canvas.width=816;canvas.height=459
  v={set,canvas,g:canvas.getContext('2d'),scene:Object.create(art),start:time,frame:-1}
  v.scene.portraitGroundExtra=0;if(part<0)liveViews.set(c,v);else still[set]=v
 }
 const t=part<0?time-v.start:0,frame=Math.floor(t*24)
 if(frame!==v.frame){
  v.frame=frame
  const g=v.g
  g.clearRect(0,0,816,459)
  v.scene.backdrop(g,set,816,459,t+(set===4?11:3))
  if(set<3){
   const pink=set===1
   for(let i=0;i<(pink?22:11);i++){
    const a=t*(.7+i%4*.12)+i*2.4,y=(i*89+t*(21+i%5*4))%415-14
    const x=(i*149+t*18+Math.sin(a)*31+816)%852-18
    g.save();g.translate(x,y);g.rotate(a+Math.sin(a));g.scale(1,.32+.68*Math.abs(Math.cos(a)))
    g.fillStyle=pink?'#ffaccae6':set===0?'#a0c94fd9':'#ffdc76dc'
    g.beginPath();g.ellipse(0,0,pink?6:5,pink?3.7:2.3,0,0,Math.PI*2);g.fill()
    g.fillStyle='#fff9';g.fillRect(-4,-.6,6,1.1);g.restore()
   }
  }
  v.scene.foreground(g,set,816,388,t+3)
 }
 const sx=part<0?0:(part%2)*408,sy=part<0?0:Math.floor(part/2)*194
 c.drawImage(v.canvas,sx,sy,part<0?816:408,part<0?388:194,12,36,408,194)
}
export function paintCard(c,art,n,x,y,width,height,time=0,back=false,whole=false){
 const locale=getDocumentLocale(),ui=s=>t(s,locale,{strict:true});
 const display=cardCopy(n,locale),{tier,id,pose,set,part,stage,name,num}=display,hero=locale==='ko'?characters[id]:{...characters[id],name:ui(characters[id].name),skill:ui(characters[id].skill)},wide=n>=84;
 const w=wide?432:300,h=wide?270:432;
 const z=Math.min(width/w,height/h),color=tier===5?hero.color:['#995732','#186887','#493394','#602058','#185b59','#8c344d'][tier];
 c.save();c.translate(x+(width-w*z)/2,y+(height-h*z)/2);c.scale(z,z);
 const rect=(x,y,w,h,col,r=0)=>{c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=col;c.fill()};
 const label=(s,x,y,size,col,align='center',maxWidth)=>{if(locale!=='ko'&&maxWidth)return fittedCardText(c,s,x,y,size,maxWidth,col,locale,align);c.font=size+'px '+localeFont(locale);c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)};
 const img=(key,x,y,w,h,fit=false,part=-1)=>{
  const im=art.images.get(key);if(!im)return;
  const sw=im.width/(part<0?1:2),sh=im.height/(part<0?1:2),k=(fit?Math.min:Math.max)(w/sw,h/sh);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.drawImage(im,part<0?0:sw*(part%2),part<0?0:sh*Math.floor(part/2),sw,sh,x+(w-sw*k)/2,y+(h-sh*k)/2,sw*k,sh*k);c.restore();
 };
 const grad=c.createLinearGradient(0,0,w,h);
 [color,'#ffebae',color,'#fff7dc',color].forEach((v,i)=>grad.addColorStop(i/4,v));
 rect(0,0,w,h,grad,16);rect(5,5,w-10,h-10,back?'#142e56':color,13);
 if(!back&&tier===5){
 const enamel=c.createLinearGradient(0,0,w,h);
 [hero.ink,hero.color,hero.ink,hero.color,hero.ink].forEach((v,i)=>enamel.addColorStop(i/4,v));
 rect(5,5,w-10,h-10,enamel,13);
 rect(12,8,w-24,26,'#08132769',8);rect(12,h-34,w-24,26,'#08132769',8)
 }
 if(back){
  c.save();c.beginPath();c.roundRect(9,9,w-18,h-18,12);c.clip();
  for(let i=-10;i<20;i++){c.beginPath();c.ellipse(w*.5,h*.52,102+i*4,80+i*3,i*.19,0,Math.PI*2);c.strokeStyle='#8ddced42';c.lineWidth=1.8;c.stroke()}
  img(locale!=='ko'&&art.images.has('assets/brand/title-logo-en.png')?'assets/brand/title-logo-en.png':'assets/brand/card-logo.png',w*.12,h*.29,w*.76,h*.42,true);
  label('J I N J U    /    V O L L E Y',w/2,h*.16,15,'#ffe2a4');label(ui('하모 VS 아요   /   배구배틀 2'),w/2,h*.85,15,'#fef3c6');c.restore();
 }else if(wide){
  const key=set<5?'cards/court-'+(set+1)+'.webp':'assets/cutins/'+id+'.webp';
  rect(12,36,w-24,h-76,'#243964');
  if(set<5&&art.layers?.[set])liveCourt(c,art,set,time,whole?-1:part)
  else img(key,12,36,w-24,h-76,false,whole?-1:part);
  label(name,18,21,19,'#fff8da','left',264);label(whole?ui('완성'):(part+1)+' / 4',w-18,21,16,'#fff','right');
  label(whole?name+'  ·  '+ui('완성'):num+'   '+ui(['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래'][part]),15,h-21,12,'#fff4d5','left',w*.48);
  label(whole?ui(['성문을 여는 첫 서브','꽃비가 내리는 나루터','한 줄 더 주세요!','동전 한 닢의 모험','남강에 피어난 불꽃','진주에서 태어난 파도','코트를 가르는 불씨','고요를 깨는 옥빛','온 장터를 울린 외침','잭팟의 순간','흔들리지 않는 성벽'][set]):display.line,w-15,h-21,16,'#fff4d5','right',w*.46);
 }else{
  if(tier===3&&art.images.has('ur-'+n)){rect(0,0,w,h,grad,16);c.save();c.beginPath();c.roundRect(5,5,w-10,h-10,12);c.clip();img('ur-'+n,5,5,290,422);prism(c,time);rect(5,372,290,55,'#091a42b0');c.save();c.font=locale==='ko'?(hero.name.length>=4?'20px Jua':'30px Jua'):(hero.name.length>=4?'20px ':'30px ')+localeFont(locale);if(locale!=='ko'){const size=hero.name.length>=4?20:30;const fit=Math.min(size,size*264/Math.max(1,c.measureText(hero.name).width));c.font=fit+'px '+localeFont(locale)}c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#311850';c.strokeText(hero.name,18,49);c.lineWidth=2;c.strokeStyle='#e99322';c.strokeText(hero.name,18,49);let gold=c.createLinearGradient(0,17,0,54);['#ffca49','#fffad9','#fff','#ffa927','#ffe787'].forEach((v,i)=>gold.addColorStop(i/4,v));c.fillStyle=gold;c.fillText(hero.name,18,49);c.restore();label(name.split('/').pop().trim(),150,391,22,'#fff5bc','center',260);label(display.line,150,413,14,'white','center',258);rect(91,347,118,20,'#091a42c0',8);label(num,150,357,12,'white');c.restore()}else if(art.images.has('sample-'+n)){img('sample-'+n,0,0,300,432);paintLocalizedSampleCaptions(c,display,hero,ui(titles[pose]),locale,art.images.get('sample-'+n))}else face(c,art,display,hero,ui(titles[pose]),time,prism,locale);
 }
 if(!back&&!art.noMark&&(wide||tier>0)){
  c.save();c.beginPath();c.roundRect(5,5,w-10,h-10,13);c.clip();
  if(tier===5){
 c.save();c.beginPath();c.rect(12,36,w-24,h-76);c.clip();c.globalCompositeOperation='screen';
 for(let row=0;row<5;row++)for(let col=0;col<8;col++){
 const phase=time*2+row*.73+col*.56;
 c.save();c.translate(34+col*56+(row%2)*28,55+row*48);c.rotate(.4*row+.12*col);
 c.globalAlpha=.055+.44*Math.max(0,Math.cos(phase))**4;
 const foil=c.createLinearGradient(-20,-15,20,15);
 for(let k=0;k<5;k++)foil.addColorStop(k/4,'hsl('+((phase*63+k*62)%360)+',100%,72%)');
 c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.fillStyle=foil;c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.clip();
 for(let k=0;k<3;k++){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(11,-4,12,-16);
 c.moveTo(4,6);c.quadraticCurveTo(16,2,18,-10);c.moveTo(9,11);c.quadraticCurveTo(18,8,21,0);c.stroke();c.rotate(2*Math.PI/3)}
 c.restore()
 }c.restore()
 }else if(wide){
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){
 const X=i*51+(j%2)*25,Y=j*55,phase=time*1.8+i*.64+j*.45;
 c.fillStyle='hsla('+((i*32+j*48+time*78)%360)+',95%,63%,'+(.035+.27*Math.max(0,Math.cos(phase))**4)+')';
 c.beginPath();c.moveTo(X,Y-29);c.lineTo(X+26,Y);c.lineTo(X,Y+29);c.lineTo(X-26,Y);c.fill()
 }c.restore()}
 const p=tier<3?w*(.39+.48*Math.sin(time*1.64+n)):((time*.31+n*.17)%1*1.8-.4)*w;
 // Keep the previous diagonal band until its tail clears the lower-right corner.
 for(const x of tier===3&&p<100+w+h*h*.001-1.8*w?[p,p+1.8*w]:[p]){
 const g=c.createLinearGradient(x-100,0,x+80,h*.18);
  const colors=tier===3?['#fff0','#f980ca70','#ffc35970','#ffffffaa','#73daff70','#ab9cff77','#fff0']:['#fff0','#d0faff22','#ffffff99','#ecffff39','#fff0'];
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));rect(0,0,w,h,g);
 }
  if(tier>=2)for(let i=0;i<34;i++){
   const r=13*Math.max(0,Math.sin(time*3+i*4))**4;
   c.save();c.translate(18+i*131%(w-36),23+i*i*31%(h-46));c.rotate(.45);c.fillStyle='#fffadc';c.beginPath();
   for(let j=0;j<8;j++){const d=j%2?r*.18:r;c.lineTo(Math.cos(j*Math.PI/4)*d,Math.sin(j*Math.PI/4)*d)}c.fill();c.restore();
  }c.restore();
 }
 if(!back&&(wide||tier===3)){
 c.save();c.lineWidth=1.5;c.strokeStyle='#733d17';c.lineJoin='round';
 for(let i=0;i<(wide?4:5);i++){
 let x=(wide?291:(id==="powerduk"||id==="kimsimin"?128:117))+16*i,y=wide?20:32;
 c.beginPath();for(let j=0;j<10;j++){let a=j*Math.PI/5-Math.PI/2,r=j%2?3.7:8;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath();
 const fill=c.createLinearGradient(x,y-8,x,y+8);['#fffaed','#ffea62','#ff9f18'].forEach((v,k)=>fill.addColorStop(k/2,v));c.fillStyle=fill;c.stroke();c.fill()
 }c.restore()}
 if(!back&&!wide&&tier&&!art.noMark)crest(c,tier,time);
 c.restore();
}
function crest(c,k,t){
 const ur=k===3, sr=k===2, edge=ur?'#101d53':sr?'#081950':'#6b2109'
 c.save();c.translate(ur?199:sr?216:236,ur?14:12);c.scale(ur?1:sr?.8:.72,ur?1:.75)
 const foil=(colors,y=0,h=44)=>{let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function prismInk(offset){
 const d=10*Math.sin(t*1.8)-offset,g=c.createLinearGradient(-15+d,0,66+d,52)
 const colors=['#ed8aff','#99afff','#6ffaff','#faffff','#75ffbb','#ffef73','#ff9b88','#ff8bea','#fff','#9c94ff','#4eebff','#a1ffd8','#fff5a8']
 colors.forEach((v,i)=>g.addColorStop(i/12,v));return g
 }
 const shift=9*Math.sin(t*2.7);const metal=ur?prismInk(0):foil(sr?['#b7eaff','#429aff','#f1ffff','#4099ff','#1440cb','#101587','#4266fb','#83faff']:['#fff9c6','#ffd547','#ffffda','#ffe071','#ffa60d','#ab5b04','#ffca36','#fff7a5'],shift,44)
 const path=s=>new Path2D(s)
 function jewel(p,f){c.lineJoin='round';for(let [w,v] of [[6,edge],[4,ur?'#fff7ff':sr?'#baf5ff':'#fff2bd'],[2,edge]]){c.lineWidth=w;c.strokeStyle=v;c.stroke(p)}c.fillStyle=f;c.fill(p,'evenodd')}
 c.transform(1,-.06,-.18,1,6,6)
 jewel(path(ur?'M-6 12L12 20L16 4L34 16L43 -3L53 16L76 6L68 21L87 16L65 41L40 51L10 40Z':'M-8 19L17 3L49 18L23 48L-8 37L2 29Z'),foil(ur?['#7cffff','#7041b9','#341869']:sr?['#78efff','#1344bd','#070f51']:['#ffd380','#d84a0b','#80250b']))
 if(ur)jewel(path('M0 5H15V27Q15 36 24 30L25 5H37L36 30Q35 46 13 43Q1 42 1 30Z'),metal)
 if(sr){c.textAlign='left';c.textBaseline='alphabetic';c.font='italic 1000 46px Arial';c.strokeStyle=edge;c.lineWidth=5;c.strokeText('S',-4,40);c.fillStyle=metal;c.fillText('S',-4,40)}
 c.translate(ur?39:sr?30:5,0)
 jewel(path('M-4 5H23Q43 5 37 21Q36 26 27 28L42 44L24 42L14 29H12V42H0L1 11ZM13 13V21H21Q29 16 22 13Z'),ur?prismInk(39):metal)
 c.fillStyle='#fff';c.shadowBlur=7;c.shadowColor='#fff';let r=6+4*Math.sin(t*4);c.beginPath();for(let i=0;i<8;i++)c.lineTo(33+Math.cos(i*.785)*(i%2?1.5:r),8+Math.sin(i*.785)*(i%2?1.5:r*1.4));c.fill();c.restore()
}

