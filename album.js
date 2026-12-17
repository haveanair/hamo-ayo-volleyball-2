import {face} from './foil-preview.js';
import {characters,stages} from './story.js';
const cast=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
export const grades=['일반','레어','슈퍼레어','울트라레어','풍경','초필살기'];
export const bounds=[0,24,48,72,84,104,128];
const titles=['첫 서브','힘찬 발돋움','번개 리시브','역전의 순간','완벽한 수비','승리의 환호','남강의 질주','바람을 가르다','공중전','결승 랠리','마지막 1점','축제의 주인공','달빛의 약속','진주의 별'];
export function card(n){
 const tier=bounds.findIndex(x=>x>n)-1,k=n-bounds[tier],set=Math.floor((n-84)/4);
 const id=cast[n<84?n%6:Math.max(0,set-5)],pose=Math.floor(n/6),actor=characters[id];
 return {tier,id,pose,set,part:k%4,stage:pose<10?pose%5:[0,0,1,2,3,4][n%6],name:tier===3?actor.name+' / '+['남강의 달빛 진주','가을빛 서브','벚꽃 리시브','과일 가게의 랠리','코인 잭팟','진주성의 불꽃','달밤의 산책','별을 잡아라','소원의 유등','야시장의 간식','픽셀 은하수','새벽의 출정'][n-72]:n<84?actor.name+' · '+titles[pose]:(set<5?stages[set].court:actor.skill),num:grades[tier]+'  '+String(k+1).padStart(2,'0')+' / '+(bounds[tier+1]-bounds[tier])};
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
export function currentGoal(book,i){
 const q=book.quests[i],target=[1,3,i===0||i===2?5:1,3,i===2?1:5][q.step];
 return target?tracks[i][1][q.step]+'   '+q.value+' / '+target:'모든 의뢰 완료';
}
export function complete(book,{hero,track,stage,level,superUsed=false,finish=false,endless=false},rng=Math.random){
 const ids=[],q=book.quests[track],step=q.step;
 function pick(a,b){
  const pool=[];for(let i=a;i<b;i++)if(!book.cards.includes(i))pool.push(i);
  if(pool.length){const n=pool[Math.floor(rng()*pool.length)];ids.push(n);book.cards.push(n);return true}
 }
 const tier=Math.max(0,Math.min(3,level-2));
 if(finish&&['hamo','ayo'].includes(hero)&&!book.first[hero]){
 const pool=[72,78].map(n=>n+cast.indexOf(hero)).filter(n=>!book.cards.includes(n))
 if(pool.length){let n=pool[Math.floor(rng()*pool.length)];ids.push(n);book.cards.push(n)}
 book.first[hero]=true
 }
 pick(bounds[tier],bounds[tier+1]);pick(84,128);
 let goal='';
 if(step<5){
  const distinct=step===1||step===2&&(track===0||track===2);
  const ok=step===0||distinct||step===2&&(track===1?superUsed:finish)||step===3&&level>=4||step===4&&(track===2?endless:level===5);
  if(ok){
   if(distinct){q.mask|=1<<stage;q.value=q.mask.toString(2).split('1').length-1}else q.value++;
   if(q.value>=[1,3,distinct?5:1,3,track===2?1:5][step]){
    goal=tracks[track][1][step];q.step++;q.mask=q.value=0;
    if(!pick(bounds[tier],bounds[tier+1]))pick(84,128);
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
export function paintCard(c,art,n,x,y,width,height,time=0,back=false,whole=false){
 const {tier,id,pose,set,part,stage,name,num}=card(n),hero=characters[id],wide=n>=84;
 const w=wide?432:300,h=wide?270:432;
 const z=Math.min(width/w,height/h),color=['#995732','#186887','#493394','#602058','#185b59','#8c344d'][tier];
 c.save();c.translate(x+(width-w*z)/2,y+(height-h*z)/2);c.scale(z,z);
 const rect=(x,y,w,h,col,r=0)=>{c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=col;c.fill()};
 const label=(s,x,y,size,col,align='center')=>{c.font=size+'px Jua, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)};
 const img=(key,x,y,w,h,fit=false,part=-1)=>{
  const im=art.images.get(key);if(!im)return;
  const sw=im.width/(part<0?1:2),sh=im.height/(part<0?1:2),k=(fit?Math.min:Math.max)(w/sw,h/sh);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.drawImage(im,part<0?0:sw*(part%2),part<0?0:sh*Math.floor(part/2),sw,sh,x+(w-sw*k)/2,y+(h-sh*k)/2,sw*k,sh*k);c.restore();
 };
 const grad=c.createLinearGradient(0,0,w,h);
 [color,'#ffebae',color,'#fff7dc',color].forEach((v,i)=>grad.addColorStop(i/4,v));
 rect(0,0,w,h,grad,16);rect(5,5,w-10,h-10,back?'#142e56':color,13);
 if(back){
  c.save();c.beginPath();c.roundRect(9,9,w-18,h-18,12);c.clip();
  for(let i=-10;i<20;i++){c.beginPath();c.ellipse(w*.5,h*.52,102+i*4,80+i*3,i*.19,0,Math.PI*2);c.strokeStyle='#8ddced42';c.lineWidth=1.8;c.stroke()}
  img('assets/brand/card-logo.png',w*.12,h*.29,w*.76,h*.42,true);
  label('J I N J U    /    V O L L E Y',w/2,h*.16,15,'#ffe2a4');label('하모 VS 아요   /   배구배틀 2',w/2,h*.85,15,'#fef3c6');c.restore();
 }else if(wide){
  const key=set<5?'assets/courts/stage-'+(set+1)+'.webp':'assets/cutins/'+id+'.webp';
  rect(12,36,w-24,h-76,'#243964');
  img(key,12,36,w-24,h-76,false,whole?-1:part);
  label(name,18,21,19,'#fff8da','left');label(whole?'완성':(part+1)+' / 4',w-18,21,16,'#fff','right');
  label(whole?'진주 컬렉션   /   완성 일러스트':num+'     '+['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래'][part],w/2,h-21,17,'#fff4d5');
 }else{
  if(tier===3&&art.images.has('ur-'+n)){rect(0,0,w,h,grad,16);c.save();c.beginPath();c.roundRect(5,5,w-10,h-10,12);c.clip();img('ur-'+n,5,5,290,422);prism(c,time);rect(5,372,290,55,'#091a42b0');c.save();c.font=hero.name.length>4?'25px Jua':'32px Jua';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#311850';c.strokeText(hero.name,18,49);c.lineWidth=2;c.strokeStyle='#e99322';c.strokeText(hero.name,18,49);let gold=c.createLinearGradient(0,17,0,54);['#ffca49','#fffad9','#fff','#ffa927','#ffe787'].forEach((v,i)=>gold.addColorStop(i/4,v));c.fillStyle=gold;c.fillText(hero.name,18,49);c.restore();label(name.split('/').pop().trim(),150,391,22,'#fff5bc');label(num,150,414,12,'white');c.restore()}else if(art.images.has('sample-'+n))img('sample-'+n,0,0,300,432);else face(c,art,card(n),hero,titles[pose],time,prism);
 }
 if(!back&&!art.noMark&&(wide||tier>0)){
  c.save();c.beginPath();c.roundRect(5,5,w-10,h-10,13);c.clip();
  if(wide){
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){
 const X=i*51+(j%2)*25,Y=j*55,phase=time*1.8+i*.64+j*.45;
 c.fillStyle='hsla('+((i*32+j*48+time*78)%360)+',95%,63%,'+(.035+.27*Math.max(0,Math.cos(phase))**4)+')';
 c.beginPath();c.moveTo(X,Y-29);c.lineTo(X+26,Y);c.lineTo(X,Y+29);c.lineTo(X-26,Y);c.fill()
 }c.restore()}
 const p=tier<3?w*(.39+.48*Math.sin(time*1.64+n)):((time*.31+n*.17)%1*1.8-.4)*w,g=c.createLinearGradient(p-100,0,p+80,h*.18);
  const colors=tier===3?['#fff0','#f980ca70','#ffc35970','#ffffffaa','#73daff70','#ab9cff77','#fff0']:['#fff0','#d0faff22','#ffffff99','#ecffff39','#fff0'];
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));rect(0,0,w,h,g);
  if(tier>=2)for(let i=0;i<34;i++){
   const r=13*Math.max(0,Math.sin(time*3+i*4))**4;
   c.save();c.translate(18+i*131%(w-36),23+i*i*31%(h-46));c.rotate(.45);c.fillStyle='#fffadc';c.beginPath();
   for(let j=0;j<8;j++){const d=j%2?r*.18:r;c.lineTo(Math.cos(j*Math.PI/4)*d,Math.sin(j*Math.PI/4)*d)}c.fill();c.restore();
  }c.restore();
 }
 if(!back&&(wide||tier===3)){
 c.save();c.lineWidth=1.5;c.strokeStyle='#733d17';c.lineJoin='round';
 for(let i=0;i<(wide?4:5);i++){
 let x=(wide?291:111)+16*i,y=wide?20:62;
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

