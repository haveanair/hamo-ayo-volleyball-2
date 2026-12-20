import {album,tracks,currentGoal,complete,route,sets,card,paintCard,pageSlots,bounds,grades} from './album.js?v=run180';

const key='hamo-ayo.album.3',all=document.documentElement.hasAttribute('data-all-practice');
export function readBook(){
 for(const source of [key,key+'.backup']){
  try{
   const raw=JSON.parse(localStorage.getItem(source));
   if(!Array.isArray(raw?.cards))continue;
   const book=album(raw,all);
   if(source!==key&&!all)try{localStorage.setItem(key,JSON.stringify(book))}catch{}
   return book;
  }catch{}
 }
 return album({},all)
}
export function resetBook(){localStorage.removeItem(key+'.backup');localStorage.removeItem(key)}
export function reward(event){
 const book=readBook();
 if(event.route)event.finish=route(book,event.route,event.stage);
 const draw=complete(book,event);
 try{
  const data=JSON.stringify(book);
  localStorage.setItem(key,data);
  try{localStorage.setItem(key+'.backup',data)}catch{console.warn('카드 백업 실패')}
 }catch{draw.error=true}
 return {...draw,ending:event.finish,book}
}
const el=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e};
const btn=(s,fn)=>{const e=el('button',s);e.type='button';e.onclick=fn;return e};
const banner=document.createElement('style');
banner.textContent=`
dialog.card-popup{color:#fff8d8;background:radial-gradient(ellipse at top,#376198,#162349 70%);border:3px solid #ffe199;border-radius:26px;width:min(94vw,820px);padding:1em;text-align:center;max-height:95dvh;overflow:auto;font:clamp(16px,3vmin,24px) Jua,sans-serif}
dialog.card-popup::backdrop{background:#09112bca}.card-popup h2{color:#ffe077;font-size:1.6em;margin:.3em auto}.card-popup button,.binder button{font:inherit;border:0;color:#fff;background:#275876;border-radius:22px;padding:.5em 1em;cursor:pointer}.card-popup button{background:#ffe496;color:#493151;margin:.3em}.card-popup button:focus-visible,.binder button:focus-visible{outline:3px solid coral}
.card-loot{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}.card-loot figure{margin:0;max-width:45%;animation:revealCard .52s ease-out}.card-loot canvas,.card-loot img{display:block;width:min(35vw,225px);height:min(38dvh,300px);object-fit:contain;margin:auto}.card-loot figcaption{color:#fff4c4;font-size:.88em;overflow-wrap:anywhere}
@keyframes revealCard{from{transform:translateY(36px) scale(.55);opacity:0}to{transform:none;opacity:1}}
.binder{display:grid;grid-template-columns:repeat(3,1fr);background:linear-gradient(95deg,#193556,#385979 50%,#162f4d 51%,#254363);border:4px solid #ba9862;border-radius:14px;gap:6px;padding:9px}.binder button{padding:3px;min-height:70px;background:#ffffff18;color:#f7e7be;border:1px solid #fff4}.binder canvas{display:block;width:100%;max-height:24vh;object-fit:contain}.card-nav{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.4em;margin:.6em 0}.card-popup .inspect{display:block;width:100%;height:60dvh;object-fit:contain;touch-action:none;cursor:grab}
#challenge-list .reward-tabs{grid-template-columns:repeat(auto-fit,minmax(82px,1fr))}.card-task{padding:.6em;border-bottom:1px dashed #c8ab80}.card-task strong{color:#076b72}.card-task p{margin:.3em 0}

.binder.shut{display:flex;justify-content:center;background:none;border:0;box-shadow:none;padding:0}.binder.shut:after,.binder button.cover:after{display:none}.binder button.cover{width:min(76vw,49dvh);border:0;padding:0;border-radius:5% 6% 6% 5%;background:#102843;box-shadow:0 6px #dabf86,0 9px #50382a,0 18px 35px #0008;position:relative;z-index:3}.binder button.cover canvas{width:100%;height:auto;max-height:none!important}.binder button.cover:before{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,#0005,#fff2 3%,#0006 5%,transparent 7%,transparent 96%,#fff3)}.binder{grid-template-columns:1fr 1fr;gap:0;background:#122c41;padding:8px;border:2px solid #cda971;box-shadow:0 9px 24px #0007,inset 0 0 0 4px #26516a;position:relative}
.binder section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,1fr);gap:5px;padding:12px 16px 26px;position:relative;background:linear-gradient(90deg,#315772,#294b63 80%,#102338);border-radius:9px 2px 2px 9px;box-shadow:0 3px #ddd4bd,0 5px #807465;transform-origin:right}
.binder section+section{background:linear-gradient(90deg,#102338,#294b63 20%,#315772);transform-origin:left;border-radius:2px 9px 9px 2px}
.binder section:after{content:attr(data-page);position:absolute;bottom:3px;left:48%;font-size:14px;color:#ffebbf}
.binder:after{content:'';position:absolute;inset:8% calc(50% - 13px);background:repeating-linear-gradient(transparent 0 7%,#071721 7%,#fff2d4 7.5%,#aa874e 8.2%,#443528 9%,transparent 9.2% 20%);pointer-events:none}
.binder button{min-height:0;min-width:0;border-radius:5px;padding:3px;position:relative;box-shadow:inset 0 0 5px #fff2}
.binder button:disabled{opacity:1;cursor:default}.binder span{font-size:clamp(9px,1.7vmin,15px);display:block}
dialog.collection{width:min(95vw,128dvh);padding:5px;box-sizing:border-box}dialog.collection li{list-style:none}dialog.collection h3{margin:0}dialog.collection canvas{max-height:25dvh}dialog.collection li>p{display:none}dialog.collection>button{position:absolute;right:4px;top:0;font-size:14px}dialog.collection button.cover canvas{max-height:none}dialog.card-popup.view::backdrop{background:#08102774}dialog.view h2{-webkit-text-stroke:1px #372444;text-shadow:0 2px 5px #081027}.card-nav button:disabled{opacity:.32;cursor:default}.card-nav button{font:inherit;background:#ffdf96;color:#26395b;border:0;border-radius:18px;padding:5px 13px;cursor:pointer}dialog.card-popup.view{background:transparent;border:none;outline:0;box-shadow:none;border-radius:0;overflow:visible;width:95vw;padding:0}dialog.view .inspect{height:auto;width:auto;max-height:70dvh;max-width:94vw;margin:auto;outline:0;border:0;box-shadow:none;clip-path:inset(0 1px)}
@media(max-width:600px) and (orientation:portrait){.binder section{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,1fr);padding:6px 9px 22px;gap:3px}.binder:after{inset-inline:calc(50% - 8px)}}
`;document.head.append(banner);
function modal(){
 const d=el('dialog');d.className='card-popup';document.body.append(d);d.onclose=()=>d.remove();return d
}
function picture(art,n,whole=false){
 const c=el('canvas');c.width=n<84?600:648;c.height=n<84?864:405;
 const paint=t=>paintCard(c.getContext('2d'),art,n,0,0,c.width,c.height,t,false,whole);
 paint(performance.now()/1000);return c
}
banner.textContent+=`
dialog.view h2{margin:1dvh 0;font-size:clamp(14px,4vmin,26px)}
dialog.view .zoom-nav{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1vw;margin:1dvh auto}
dialog.view .zoom-nav button{margin:0;padding:.25em .55em;font-size:clamp(14px,3.7vmin,22px);white-space:nowrap;min-height:min(40px,10dvh)}
dialog.view .zoom-nav .arrow{font-size:clamp(21px,5vmin,31px);min-width:42px;background:none;color:#ffdf85;padding:0;border:0;text-shadow:0 2px 4px #131938}
dialog.view .arrow:disabled{opacity:.32}
dialog.view .skill-actions{display:flex;gap:1vw}
@media(max-width:600px),(min-height:500px){dialog.view .skill-actions{order:2;flex-basis:100%;justify-content:center}}
`;
function inspect(art,n,whole=false,source,locate,book){
 const d=modal(),c=picture(art,n,whole),ctx=c.getContext('2d');c.className='inspect';c.style.width='min(94vw,'+(70*c.width/c.height)+'dvh)';
 let angle=0,target=0,drag=null,front=true;if(source)art.paper?.('out');
 d.append(el('h2',card(n).name),c,btn('앞뒤 돌리기',()=>target+=Math.PI),btn('돌아가기',()=>putBack()));
 const pool=(whole?sets(book):book.cards.slice()).sort((a,b)=>a-b);
 const controls=el('div'),skills=el('div'),[flip,back]=d.querySelectorAll('button');
 controls.className='zoom-nav';skills.className='skill-actions';
 const prev=btn('◀',()=>browse(-1)),next=btn('▶',()=>browse(1));
 prev.className=next.className='arrow';
 prev.setAttribute('aria-label','이전 카드');next.setAttribute('aria-label','다음 카드');
 skills.append(btn('일반 필살기',()=>art.replaySkill(card(n).id,false)),btn('황금 필살기',()=>art.replaySkill(card(n).id,true)));
 controls.append(prev,flip,back,next);d.append(controls);
 function sync(){
  const i=pool.indexOf(n);prev.disabled=i<=0;next.disabled=i<0||i===pool.length-1;
  if(whole&&n>=104)back.before(skills);else skills.remove();
  d.querySelector('h2').textContent=card(n).name;d.dataset.number=n;
 }
 sync();
 function browse(step){
  const id=pool[pool.indexOf(n)+step];
  if(id==null||closing||art.replaying||drag)return;
  flight?.cancel();source.style.opacity=1;n=id;source=locate(n);
  c.width=n<84?600:648;c.height=n<84?864:405;c.style.width='min(94vw,'+(70*c.width/c.height)+'dvh)';
  sync();paintCard(ctx,art,n,0,0,c.width,c.height,performance.now()/1000,!front,whole);
  prepareFlight();flight.finish();art.paper?.('flip')
 }
 c.onpointerdown=e=>{drag=[e.clientX,target];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(drag)target=drag[1]+(e.clientX-drag[0])*.018};
 c.onpointerup=e=>{target=Math.abs(e.clientX-drag[0])<5?target+Math.PI:Math.round(target/Math.PI)*Math.PI;drag=null};
 c.onpointercancel=()=>{drag=null;target=Math.round(target/Math.PI)*Math.PI};
 d.showModal();
 let closing=false,flight;
 async function putBack(){
 if(closing)return;closing=true;art.stopPaper?.();drag=null;target=Math.round(angle/(2*Math.PI))*2*Math.PI;
 d.style.pointerEvents='none';
 if(flight){while(Math.abs(angle-target)>.025)await new Promise(requestAnimationFrame);art.paper?.('insert');flight.reverse();await flight.finished;}
 d.close();if(source)source.style.opacity=1
 }
 d.oncancel=e=>{e.preventDefault();putBack()};
 if(source)prepareFlight();
 function prepareFlight(){
 d.classList.add("view");const a=source.querySelector('canvas,img').getBoundingClientRect(),b=c.getBoundingClientRect(),x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2,s=a.height/b.height;
 const frames=[{transform:'translate('+x+'px,'+y+'px) scale('+s+')'},{transform:'translate('+x+'px,'+(y-a.height*.62)+'px) scale('+s+') rotate(-5deg)',offset:.37},{transform:'translate(0,0) scale(1)'}];
 source.style.opacity=0;flight=c.animate(frames,{fill:'backwards',duration:620,easing:'cubic-bezier(.22,.65,.25,1)'})
 }
 function frame(t){
  if(!d.open)return;if(art.replaying){requestAnimationFrame(frame);return}
  angle+=(target-angle)*.21;
  const rotation=Math.cos(angle);if(front!==(rotation>=0)){front=rotation>=0;if(!closing)art.paper?.('flip')}c.style.transform=Math.abs(Math.sin(angle))<.0001?'none':'perspective(1000px) rotateY('+Math.asin(Math.sin(angle))+'rad)';
  ctx.clearRect(0,0,c.width,c.height);paintCard(ctx,art,n,0,0,c.width,c.height,t/1000,rotation<0,whole);requestAnimationFrame(frame)
 }frame(performance.now())
}
banner.textContent+=`
dialog.card-popup.prizes{box-sizing:border-box;width:min(96vw,1060px);height:min(94dvh,760px);max-width:96vw;max-height:94dvh;margin:auto;padding:1.5vmin 2vmin;overflow:hidden;display:grid;grid-template-rows:11% minmax(0,1fr) 10% 12%;align-items:center;background:radial-gradient(ellipse at 50% 44%,#486aa8,#162646 72%);isolation:isolate}
dialog.prizes:not([open]){display:none}.prizes h2,.prizes p{margin:0;line-height:1.05;color:#ffe8ab;font-size:clamp(13px,4vmin,30px)}.prizes p{font-size:clamp(10px,2.9vmin,20px);color:#fff}.prizes button{justify-self:center;max-height:100%;margin:0;padding:.25em 1.6em;font-size:clamp(14px,4vmin,26px)}
.prizes main{display:grid;width:100%;height:100%;min-height:0;gap:1vmin}.prizes figure{margin:0;display:grid;grid-template-rows:minmax(0,1fr) auto;min-width:0;min-height:0;place-items:center;animation:unwrap .55s ease-out both}.prizes figure>*:first-child,.prizes figure img{position:static!important;display:block!important;width:100%!important;height:100%!important;max-height:100%!important;max-width:100%!important;min-height:0;min-width:0;object-fit:contain;transform:none!important}.prizes figure .gold-stage-medal{background:none;border:0;box-shadow:none;aspect-ratio:auto;overflow:visible;border-radius:0}.prizes figure .gold-stage-medal:before,.prizes figure .gold-stage-medal:after{display:none!important}.prizes figcaption{font-size:clamp(11px,3vmin,21px);line-height:1.1;color:#fff2bd;overflow-wrap:anywhere}.prizes main.single figcaption{font-size:clamp(16px,5vmin,34px)}.prizes main.single:before{content:"";position:absolute;inset:11% 10% 30%;z-index:-1;background:repeating-conic-gradient(#ffeb9e26 0deg 8deg,transparent 9deg 21deg);mask-image:radial-gradient(closest-side,#000,transparent);animation:shineSpin 10s linear infinite}
@keyframes shineSpin{to{transform:rotate(360deg)}}@keyframes unwrap{0%{transform:perspective(700px) rotateY(90deg) scale(.5);filter:brightness(4)}67%{transform:scale(1.03);filter:brightness(1.35)}100%{transform:none;filter:none}}
`;
export function announce(art,draw,extra=[],after=()=>{},onReveal=()=>{}){
 const prizes=[...extra,...draw.ids.map(n=>[null,grades[card(n).tier]+' · '+card(n).name+(n>=84?' '+(card(n).part+1)+'/4':''),n])];
 if(!prizes.length&&!draw.goal&&!draw.error){after();return}
 const d=modal(),title=el('h2'),row=el('main'),info=el('p'),next=btn('',advance);
 d.classList.add('prizes');d.id='prize-show';d.append(title,row,info,next);
 let index=0,ready=Infinity,shown=[],timer;
 function fit(){
  const count=shown.length||1,w=row.clientWidth,h=row.clientHeight;
  let best=0,cols=1;
  for(let i=1;i<=count;i++){const size=Math.min(w/i,(h/Math.ceil(count/i)-28)*.82);if(size>best){best=size;cols=i}}
  row.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';row.style.gridTemplateRows='repeat('+Math.ceil(count/cols)+',minmax(0,1fr))'
 }
 function display(){
  const all=index===prizes.length;if(!all)onReveal();
  shown=all?prizes:[prizes[index]];row.className=all?'':'single';row.replaceChildren();
  title.textContent=all?'획득 보상 모아 보기':'새 보상 획득!   '+(index+1)+' / '+prizes.length;
  for(const item of shown){
   const n=item[2],f=el('figure');
   if(!item[0])item[0]=picture(art,n);
   f.append(item[0],el('figcaption',item[1]));row.append(f)
  }
  fit();info.textContent=draw.error?'저장 실패 · 저장 공간을 확인하세요':all?(draw.goal||'카드북   '+draw.book.cards.length+' / 128'):'축하합니다!';
  next.textContent=all?'확인':index===prizes.length-1?'모아 보기':'다음 보상';next.focus({preventScroll:true});ready=performance.now()+420
 }
 function advance(){if(performance.now()<ready)return;if(index===prizes.length)d.close();else{index++;display()}}
 function key(e){if(!d.open)return;e.stopImmediatePropagation();if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();if(!e.repeat)advance()}}
 d.oncancel=e=>e.preventDefault();window.addEventListener('keydown',key,true);window.addEventListener('resize',fit);
 d.addEventListener('close',()=>{clearInterval(timer);window.removeEventListener('resize',fit);window.removeEventListener('keydown',key,true);after()},{once:true});
 d.showModal();display();
 timer=setInterval(()=>{for(const [c,,n] of shown)if(n>=24)paintCard(c.getContext('2d'),art,n,0,0,c.width,c.height,performance.now()/1000)},80)
}
export function albumTab(art,summary,demo=false){
 const book=readBook(),tasks=el('div');tasks.append(el('h3','오늘의 의뢰 · 다음 목표에 도전하세요!'));
 tracks.forEach(([title],i)=>{const row=el('div');row.className='card-task';row.append(el('strong',title+' · '+book.quests[i].step+'/5'),el('p',currentGoal(book,i)));tasks.append(row)});
 
 const page=el('li'),heading=el('h3'),binder=el('div'),nav=el('div'),info=el('p'),select=el('select');binder.className='binder';nav.className='card-nav';
 let index=0,lastFoil=0;
 if(!demo){
  binder.style.touchAction='pan-y pinch-zoom';
  let drag=null,ignoreClick=false;
  binder.addEventListener('pointerdown',e=>{
   ignoreClick=false;
   if(!e.isPrimary||binder.inert||e.button!==0){drag=null;return}
   drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  },true);
  binder.addEventListener('pointercancel',()=>drag=null,true);
  binder.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
   if(Math.abs(dx)<Math.min(68,Math.max(32,binder.clientWidth*.09))||Math.abs(dx)<Math.abs(dy)*1.4)return;
   ignoreClick=true;e.preventDefault();open(index+(dx<0?1:-1));
  },true);
  binder.addEventListener('click',e=>{if(ignoreClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();ignoreClick=false}},true);
  binder.addEventListener('dragstart',e=>e.preventDefault());
 }
 function refresh(t){
 if(!binder.isConnected)return;
 requestAnimationFrame(refresh);
 if(t-lastFoil<42||binder.inert||document.querySelector('dialog.view[open]')||!binder.offsetWidth)return;
 lastFoil=t;
 for(const b of binder.querySelectorAll('[data-number]')){
 const n=+b.dataset.number;if(n<24)continue;
 const cv=b.querySelector('canvas'),ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);paintCard(ctx,art,n,0,0,cv.width,cv.height,t/1000,false,false)
 }
 }
 requestAnimationFrame(refresh);
 function locate(n){
  open(n<84?Math.floor(n/12):7+Math.floor((n-84)/8),true);
  return binder.querySelector('[data-number="'+n+'"]')
 }
 function open(i,quiet=false){
  if(binder.inert){select.value=index;return}
 const prev=[...binder.children],forward=i>index;if(i< -1||i>13||prev.length&&index===i)return;if(!quiet&&prev.length&&index!==i)art.paper?.('page');const wasClosed=index===-1||index===13;index=i;nav.firstElementChild.disabled=index===-1;nav.lastElementChild.disabled=index===13;select.value=index;const whole=false,completeSets=sets(book);
  heading.textContent='진주 카드북   '+book.cards.length+' / 128   ·   그림 '+completeSets.length+' / 11';
  const closed=i===-1||i===13;
 binder.classList.toggle('shut',closed)
 if(closed){
 const cover=btn('',()=>open(i===-1?0:12));cover.className='cover';cover.setAttribute('aria-label',i===-1?'앞표지 열기':'뒷표지 열기')
 const front=i===-1;
 cover.classList.toggle('back-cover',!front);
 const emblem=el('div');emblem.className='emblem';
 if(front){const logo=art.images.get('assets/brand/card-logo.png').cloneNode();logo.alt='하모 VS 아요 배구배틀 2';emblem.append(logo)}
 else emblem.textContent='파워덕질';
 cover.append(el('strong',front?'진주 카드북':''),emblem,el('small',front?'COLLECTOR  /  01':'JINJU  2026'));binder.replaceChildren(cover);binder.dataset.spread=i
 if(prev.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const dir=i===13?-1:1
 const ghost=el('div');ghost.className='binder';ghost.append(...prev);Object.assign(ghost.style,{position:'absolute',top:'0',left:'0',right:'0',pointerEvents:'none'});binder.prepend(ghost)
 ghost.animate([{opacity:1},{opacity:1,offset:.46},{opacity:0}],{duration:760,fill:'forwards'})
 ghost.children[dir<0?1:0].animate([{transform:'none'},{transform:'perspective(1300px) rotateY('+dir*92+'deg)'}],{duration:390,fill:'forwards'})
 cover.style.transformOrigin=dir<0?'right':'left';binder.inert=nav.inert=true
 cover.animate([{transform:'translateX('+dir*50+'%) perspective(1300px) rotateY('+(-dir*90)+'deg)'},{transform:'none'}],{delay:360,duration:480,fill:'backwards',easing:'ease-out'}).onfinish=()=>{ghost.remove();binder.inert=nav.inert=false}
 }
 return
 }
  const left=el('section'),right=el('section');binder.replaceChildren(left,right);binder.dataset.spread=index;
 for(const [j,s] of [left,right].entries()){s.dataset.page=String(index*2+j+1);}
  for(const n of pageSlots(index)){
   const known=demo||(whole?completeSets.includes(n):book.cards.includes(n)),b=btn('',()=>inspect(art,n,whole,b,locate,book));
   if(known){b.dataset.number=n;b.append(n<24?art.images.get("sample-"+n).cloneNode():picture(art,n,whole),el('span','No. '+String(whole?(n-84)/4+1:n+1).padStart(3,'0')));b.setAttribute('aria-label',card(n).name)}
   else{b.disabled=true;const back=el('canvas');back.width=n>=84?432:300;back.height=n>=84?270:432;paintCard(back.getContext('2d'),art,n,0,0,back.width,back.height,0,true);b.append(back,el('span','No. '+String(whole?(n-84)/4+1:n+1).padStart(3,'0')))
   }(left.children.length<(index>=7?4:6)?left:right).append(b);
  }
  info.textContent=''
 if(index>=7)for(const [j,leaf] of [left,right].entries()){
 leaf.className='pieces';const first=84+8*(index-7)+4*j;
 if(first>=128){leaf.className='endleaf';leaf.textContent='진주 카드북  ·  '+completeSets.length+' / 11';continue}
 if(completeSets.includes(first)){let join=btn('합쳐 보기',()=>inspect(art,first,true,leaf.firstChild,locate,book));join.className='join';leaf.append(join)}
 }
 if(quiet||!prev.length||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 if(wasClosed){
 const cover=prev[0],dir=forward?1:-1
 Object.assign(cover.style,{position:'absolute',left:'50%',top:'0',transformOrigin:forward?'left':'right',zIndex:4})
 binder.append(cover);binder.inert=nav.inert=true
 cover.animate([{transform:'translateX(-50%)'},{transform:'translateX('+ (forward?0:-100)+'%) perspective(1200px) rotateY('+(-dir*90)+'deg)'}],{duration:420,fill:'forwards',easing:'ease-in'}).onfinish=()=>cover.remove()
 const leaf=forward?left:right
 leaf.animate([{transform:'perspective(1200px) rotateY('+dir*90+'deg)'},{transform:'none'}],{delay:410,duration:410,fill:'backwards',easing:'ease-out'}).onfinish=()=>binder.inert=nav.inert=false
 return
 }
 const front=prev[forward?1:0],under=prev[forward?0:1],rear=forward?left:right,sign=forward?-1:1
 binder.inert=true;nav.inert=true
 const wrap=el('div');Object.assign(wrap.style,{position:'absolute',inset:'8px',display:'grid',gridTemplateColumns:'1fr 1fr',pointerEvents:'none',perspective:'1450px'})
 wrap.append(...prev);binder.append(wrap)
 const turn=el('div');Object.assign(turn.style,{position:'absolute',inset:'8px',display:'grid',gridTemplateColumns:'1fr 1fr',perspective:'1450px',pointerEvents:'none'})
 binder.append(turn);let spacer=el('div');spacer.style.gridColumn=forward?'1':'2';spacer.style.gridRow=1;rear.replaceWith(spacer)
 turn.append(rear);rear.style.gridColumn=forward?'1':'2';rear.style.background=getComputedStyle(under).background;rear.style.transformOrigin=forward?'right':'left'
 const start=performance.now()
 function tick(now){
 const t=Math.min(1,(now-start)/840),v=t*t*(3-2*t),bend=Math.sin(v*Math.PI)
 front.style.visibility=v>=.5?'hidden':'visible';rear.style.visibility=v<.5?'hidden':'visible'
 const sheet=v<.5?front:rear
 sheet.style.transform='rotateY('+sign*180*(v<.5?v:v-1)+'deg) skewY('+sign*bend*1.4+'deg)'
 sheet.style.filter='brightness('+(1-.32*bend)+')'
 sheet.style.boxShadow='0 5px '+(bend*24+3)+'px #06152999'
 under.style.filter='brightness('+(1-.35*v)+')'
 if(t<1)return requestAnimationFrame(tick)
 rear.removeAttribute('style');spacer.replaceWith(rear);wrap.remove();turn.remove();binder.inert=nav.inert=false
 }tick(start)
 }
 select.add(new Option("앞표지",-1));for(let i=0;i<13;i++)select.add(new Option((2*i+1)+' - '+(2*i+2)+'쪽',i));
 select.add(new Option("뒷표지",13));select.onchange=()=>open(+select.value);nav.append(btn('이전',()=>open(index-1)),select,btn('다음',()=>open(index+1)));
 page.append(heading,el('p','일반 경기 1·2 일반, 3 레어, 4·5 슈퍼레어. 조각은 3 이상에서만 등장해요. 5점 경기와 이를 포함한 완주는 보상 제외. 회차 최저 난이도별 완주 보상 1 조각, 2 레어, 3 슈퍼레어, 4·5 UR. 중복 없이 최대 한 장!'),info,nav,binder);open(demo?6:-1);
 if(demo){heading.textContent='진주 카드북';nav.replaceChildren(el('strong','울트라레어 · 13 – 14쪽'));binder.style.pointerEvents='none';for(const b of binder.querySelectorAll('button'))b.tabIndex=-1}
 return page
}

