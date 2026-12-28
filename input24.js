import {t,message,getDocumentLocale,localizeStatic} from './i18n.js';
const locale=()=>getDocumentLocale(document),ui=source=>t(source,locale(),{strict:true}),fmt=(source,params)=>message(source,params,locale(),{strict:true});
const defaults=['KeyA','KeyD','KeyW','KeyS','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'];
const storage='hamo.input24',names=['왼쪽','오른쪽','점프','아래','공격'];
const fresh=()=>({keys:[...defaults],swap:false,dead:35,rumble:70,buttons:[[0,2],[0,2]],solo:0});
let cfg=fresh(),capture=-1,device='키보드',dialog;
function read(){try{const v=JSON.parse(localStorage.getItem(storage));if(v?.keys?.length===10&&new Set(v.keys).size===10&&v.buttons?.length===2)cfg={...fresh(),...v}}catch{}}
read();
function save(){try{localStorage.setItem(storage,JSON.stringify(cfg))}catch{notice('저장 공간을 사용할 수 없어 이번 실행에만 적용됩니다.')}}
window.addEventListener('storage',e=>{if(e.key===storage){read();guide()}});
const el=id=>document.getElementById(id);
const pads=()=>Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false);
const label=k=>k.replace(/^Key|^Digit/,'').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓');
const btn=['A / ×','B / ○','X / □','Y / △','LB / L1','RB / R1'];
const notice=source=>el('io-note').textContent=ui(source);
const isToss=()=>document.body.dataset.autoToss==='true';
function guide(){
 const g=el('device-guide');if(!g)return;
 const selection=document.querySelector('.selection-keys');
 if(selection)selection.textContent=ui(device==='패드'?'좌우 캐릭터 · 상하 메뉴 · A 선택 · Start 시작':device==='터치'?'캐릭터와 경기 조건을 터치하세요':'방향키 이동 · Enter 선택 · Esc 뒤로');
 const toss=isToss(),race=document.body.dataset.runner==='true';
 const arr=[0,1].map(i=>{
 const [l,r,u,d,a]=cfg.keys.slice(5*i,5*i+5).map(label),[jump,hit]=cfg.buttons[i];
 return (i+1)+'P  '+(device==='패드'?ui('스틱 · 십자키')+(toss?'':'  '+ui('점프')+' '+btn[jump]+'  '+ui('공격')+' '+btn[hit]):l+' '+r+(toss?'':'  '+ui('점프')+' '+u+'  '+ui('아래')+' '+d+'  '+ui('공격')+' '+a))});
 g.textContent=ui(device)+'  ·  '+(device==='터치'?ui('스틱으로 이동')+(toss?'':' · '+ui(race?'아래 점프 · 위 공격':'위로 점프 · 공격 버튼')):arr.join('  /  '))+(toss?' · '+ui('공 아래로 이동하면 자동 토스'):'')+(device==='패드'?' · '+ui('메뉴 A 결정 / B 뒤로 / Start 일시정지'):'');
}
function change(d){if(d!==device){device=d;document.body.dataset.input=d==='패드'?'pad':'other';guide()}}
function status(){
 const p=pads();if(!el('io-status'))return;
 el('io-status').textContent=p.length?p.slice(0,2).map((v,i)=>((p.length===1?cfg.solo:cfg.swap?1-i:i)+1)+'P · '+v.id.slice(0,32)+(v.mapping==='standard'?'':' ('+ui('호환 모드')+')')).join(' / '):ui('패드 연결 후 버튼을 눌러 주세요. 키보드만으로도 두 명이 함께할 수 있어요.');
}
function render(){
 capture=-1;
 const grid=el('io-keys');grid.replaceChildren();
 for(let i=0;i<5;i++){
  const n=document.createElement('span');n.textContent=ui(names[i]);grid.append(n);
  for(const k of [i,i+5]){
   const b=document.createElement('button');b.textContent=label(cfg.keys[k]);b.onclick=()=>{capture=k;el('io-note').textContent=fmt('{player} {action} 키를 누르세요. Esc 취소',{player:k<5?'1P':'2P',action:ui(names[i])})};grid.append(b)
  }
 }
 el('io-swap').checked=cfg.swap;el('io-solo').value=cfg.solo;
 for(const k of ['dead','rumble']){el('io-'+k).value=cfg[k];el('io-'+k+'-out').textContent=cfg[k]+'%'}
 for(let i=0;i<4;i++)el('io-b'+i).value=cfg.buttons[i>>1][i%2];
 status();guide();notice('키를 선택해 변경하세요. 이미 쓰는 키를 선택하면 서로 바뀝니다.')
}
export function setupInput(active){
 const style=document.createElement('style');style.textContent=`
 body[data-input=pad] :is(button,a,select,input,[tabindex]):focus{outline:3px solid #ffac31!important;outline-offset:-2px} #io-panel{box-sizing:border-box;width:min(94vw,630px);max-height:91dvh;overflow:auto;background:#fffbeb;color:#184b57;border:3px solid #7ccdc4;border-radius:22px;padding:16px;font:inherit;text-align:left}
 #io-panel::backdrop{background:#123648a6}#io-panel h2{margin:0;font-size:1.35rem}
 #io-panel button,#io-panel select,#io-open,#io-pause{font:inherit;font-size:clamp(14px,2.2vmin,19px);color:#174553;background:#d8f2ed;border:0;border-radius:12px;padding:6px 10px;min-width:0;max-width:100%;cursor:pointer}
 #io-panel :focus-visible,#io-panel button:focus,#io-open:focus,#io-pause:focus{outline:3px solid #ef951b}
 #io-panel p,#device-guide{font-size:clamp(14px,2.3vmin,18px);margin:8px 0;line-height:1.35;word-break:keep-all}
 #io-panel .columns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;text-align:center;align-items:center}
 #io-panel label{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:16px}#io-panel input[type=range]{flex:1;min-width:60px;accent-color:#228577}
 #io-panel footer{display:flex;justify-content:space-between;gap:6px;margin-top:10px}#io-panel #io-close{background:#165668;color:white}
 #io-panel #io-note{color:#9b401a}#io-panel #io-status{color:#216880}#device-guide{white-space:normal}
 `;document.head.append(style);
 dialog=document.createElement('dialog');dialog.id='io-panel';
 dialog.innerHTML=`<h2>조작 설정</h2><p id="io-note" role="status"></p>
 <div class="columns"><b>키보드</b><b>1P</b><b>2P</b></div><div class="columns" id="io-keys"></div>
 <p id="io-status"></p><div class="columns"><b>패드</b><b>점프</b><b>공격</b>${[0,1].map(i=>'<span>'+(i+1)+'P</span>'+[0,1].map(j=>'<select aria-label="'+(i+1)+'P '+ui(j?'공격':'점프')+'" id="io-b'+(2*i+j)+'">'+btn.map((b,k)=>'<option value="'+k+'">'+b+'</option>').join('')+'</select>').join('')).join('')}</div>
 <label>패드 한 대 · 2인전 <select id="io-solo"><option value="0">1P</option><option value="1">2P</option></select></label>
 <label><input type="checkbox" id="io-swap">패드 두 대 · 1P와 2P 바꾸기</label>
 <label>스틱 무반응 범위<input id="io-dead" type="range" min="10" max="65" step="5"><output id="io-dead-out"></output></label>
 <label>진동 세기<input id="io-rumble" type="range" min="0" max="100" step="5"><output id="io-rumble-out"></output></label>
 <p>패드 메뉴 · A 결정 / B 뒤로 / Start 일시정지 / Y 조작 설정</p>
 <footer><button id="io-reset">기본값</button><button id="io-test">진동 테스트</button><button id="io-close">완료</button></footer>`;
 document.body.append(dialog);
 if(locale()!=='ko')localizeStatic(dialog,locale(),{strict:true});
 const open=()=>{if(!dialog.open){render();dialog.showModal();dialog.scrollTop=0}};
 for(const [id,target] of [['io-open',el('show-sound-test')||el('show-help')],['io-pause',el('resume')||el('practice-resume')]]){
  const b=document.createElement('button');b.id=id;b.textContent=ui('조작 설정');b.onclick=open;target.after(b)
 }
 const g=document.createElement('p');g.id='device-guide';el('help-dialog').querySelector('h2').after(g);
 const table=el('help-dialog').querySelector('table');if(table)table.remove();
 el('help-dialog').addEventListener('toggle',guide);guide();
 el('io-close').onclick=()=>dialog.close();dialog.onclose=()=>{capture=-1};
 el('io-reset').onclick=()=>{cfg=fresh();save();render()};
 el('io-test').onclick=()=>notice(rumble(190)?'진동 요청을 보냈습니다.':'진동이 꺼져 있거나 지원 장치가 없습니다.');
 for(const k of ['dead','rumble'])el('io-'+k).oninput=e=>{cfg[k]=+e.target.value;el('io-'+k+'-out').textContent=cfg[k]+'%';save()};
 el('io-solo').onchange=e=>{cfg.solo=+e.target.value;save();status()};
 el('io-swap').onchange=e=>{cfg.swap=e.target.checked;save();status()};
 for(let i=0;i<4;i++)el('io-b'+i).onchange=e=>{const b=cfg.buttons[i>>1],j=i%2;if(b[1-j]===+e.target.value)b[1-j]=b[j];b[j]=+e.target.value;save();render()};
 for(const type of ['gamepadconnected','gamepaddisconnected'])window.addEventListener(type,status);
 window.addEventListener('pointerdown',e=>change(e.pointerType==='touch'?'터치':'키보드'),true);
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(!e.code)return;
  if(type==='keydown')change('키보드');
  if(dialog.open){
   e.stopImmediatePropagation();
   if(type==='keydown'&&capture>=0){
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'){render();return}
    if(!/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Enter|Numpad[0-9]|ShiftLeft|ShiftRight)$/.test(e.code)||e.code==='KeyF'||e.ctrlKey||e.metaKey||e.altKey){notice('다른 키를 선택하세요. F와 Esc는 메뉴 전용입니다.');return}
    const other=cfg.keys.indexOf(e.code);if(other>=0)cfg.keys[other]=cfg.keys[capture];cfg.keys[capture]=e.code;save();render();notice('저장했습니다.')
   }return
  }
  if(!active()||e.target.matches?.('input,textarea,select')||e.ctrlKey||e.altKey||e.metaKey)return;
  const i=cfg.keys.indexOf(e.code);
  if(i>=0)Object.defineProperty(e,'code',{value:defaults[i]});
  else if(defaults.includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
// Tutorial-only device-aware hints, reusing the configured bindings. The
// normal help dialog remains untouched and keeps its original 2P information.
export function academyInputGuide(mode){
 const active=device==='키보드'&&matchMedia('(pointer:coarse)').matches?'터치':device;
 const [l,r,u,d,a]=cfg.keys.slice(0,5).map(label),[jump,hit]=cfg.buttons[0];
 const move=active==='터치'?ui('스틱으로 이동'):active==='패드'?ui('스틱 · 십자키'):l+' / '+r+' · ← / →';
 const jumpKey=active==='터치'?ui('위로 점프 · 공격 버튼'):active==='패드'?ui('점프')+' '+btn[jump]:ui('점프')+' '+u;
 const attack=active==='터치'?ui('공격'):active==='패드'?ui('공격')+' '+btn[hit]:ui('공격')+' '+a;
 return ui(active)+' · '+(mode===0?move+' · '+ui('공 아래로 이동하면 자동 토스'):mode===2?move+' + '+attack:mode===3?jumpKey+' · '+move+(active==='키보드'?' / '+u+' / '+d:'')+' + '+attack:jumpKey+' + '+attack);
}
// Actual configured buttons for a single academy jump-shot target.
export function academyShotKeys(direction){
 const active=device==='키보드'&&matchMedia('(pointer:coarse)').matches?'터치':device;
 const [l,r,u,d,a]=cfg.keys.slice(0,5).map(label),[jump,hit]=cfg.buttons[0];
 const dirKey=({1:l,2:r,4:u,8:d})[direction],arrow=({1:'←',2:'→',4:'↑',8:'↓'})[direction];
 if(active==='터치')return {jump:ui('점프'),direction:arrow,attack:ui('공격')};
 if(active==='패드')return {jump:btn[jump],direction:arrow,attack:btn[hit]};
 return {jump:u,direction:dirKey,attack:a};
}
export function rumble(pattern){
 if(!cfg.rumble)return false;
 const v=cfg.rumble/100,ms=Array.isArray(pattern)?pattern.reduce((a,b)=>a+b,0):pattern;
 let ok=false;
 try{ok=!!navigator.vibrate?.(Array.isArray(pattern)?pattern.map((n,i)=>i%2?n:Math.round(n*v)):Math.round(ms*v))}catch{}
 for(const p of pads().slice(0,2)){
  const a=p.vibrationActuator;if(!a?.playEffect)continue;
  try{a.playEffect('dual-rumble',{duration:Math.min(ms,1000),strongMagnitude:v,weakMagnitude:v*.65})?.catch(()=>{});ok=true}catch{}
 }
 return ok
}
function navigate(root,k){
 if(!root)return;
 const outside=root.id==='result'?[...document.querySelectorAll('#game-select,#leave-practice,#fullscreen')]:[];
 const list=[...root.querySelectorAll('button:not(:disabled),a[href],select,input,[tabindex="0"]'),...outside].filter(b=>b.getClientRects().length&&!b.closest('[hidden]')&&b.tabIndex>=0);
 const a=document.activeElement,i=list.indexOf(a);
 if(k&16){const target=list[i]||list[0];if(target?.matches('select')){target.selectedIndex=(target.selectedIndex+1)%target.options.length;target.dispatchEvent(new Event('change',{bubbles:true}))}else if(target?.matches('.arcade-row'))target.querySelectorAll('button')[1]?.click();else target?.click();return}
 const dir=k&5?-1:1;
 if(i>=0&&(k&3)){
  if(a.matches('select,input[type=range]')){
   if(a.matches('select'))a.selectedIndex=Math.max(0,Math.min(a.options.length-1,a.selectedIndex+dir));
   else if(dir<0)a.stepDown();else a.stepUp();
   for(const type of ['input','change'])a.dispatchEvent(new Event(type,{bubbles:true}));
   return
  }
  if(a.matches('.arcade-row')){a.querySelectorAll('button')[dir>0?1:0]?.click();return}
 }
 if(k&15){const next=list[i<0?0:(i+dir+list.length)%list.length];next?.focus();next?.scrollIntoView({block:'nearest'})}
}
export function padReader(){
 let previous=[0,0],last='',deviceIds='',blocked=[0,0],nextRepeat=0;
 return (scene,pair,emit,back,disconnect,pick)=>{
  const connected=pads().slice(0,2),ids=connected.map(p=>p.index).join(',');
  if(ids!==deviceIds){
   if(deviceIds&&last==='play'&&scene==='play'&&deviceIds.split(',').some(id=>!ids.split(',').includes(id))){
    disconnect();previous=[0,0];deviceIds=ids;last='';return
   }
   deviceIds=ids;status();previous=[0,0]
  }
  let slots=connected.length===2&&cfg.swap?connected.reverse():connected;
  if(pair&&slots.length===1&&cfg.solo)slots=[null,slots[0]];
  if(!connected.length){last='';return}
  const modal=dialog.open?dialog:document.activeElement?.closest('dialog[open]')||[...document.querySelectorAll('dialog[open]')].at(-1);
  if(modal)scene=modal.id;
  for(let side=0;side<2;side++){
   const p=slots[side],b=i=>!!p?.buttons[i]?.pressed,x=p?.axes[0]||0,y=p?.axes[1]||0,d=cfg.dead/100;
   let m=(b(14)||x< -d?1:0)|(b(15)||x>d?2:0)|(b(12)||y< -Math.max(.6,d)?4:0)|(b(13)||y>Math.max(.5,d)?8:0)|(b(9)?32:0);
   if(scene==='play'){
    if(b(cfg.buttons[side][0]))m|=4;
    if(b(cfg.buttons[side][1])||(cfg.buttons[side][1]===2&&cfg.buttons[side][0]!==1&&b(1)))m|=16;
   }else m|=(b(0)?16:0)|(b(1)?64:0)|(b(3)?128:0);
   if(last!==scene)blocked[side]=m&(scene==='play'?~3:255);
   blocked[side]&=m;m&=~blocked[side];
   const old=previous[side];previous[side]=m;
   let k=m&~old;if(k)change('패드');
   if(scene==='play'){if(!side||pair)emit(side,m,k,old&~m);continue}
   if(!scene||scene==='ignore'||scene==='loading')continue;
   if(k&15)nextRepeat=performance.now()+390;
   else if((m&15)&&performance.now()>nextRepeat){k|=m&15;nextRepeat=performance.now()+156}
   if(!k)continue;
   if(scene==='selection'&&pair&&pick&&(k&3)&&!(k&12)){pick(side,k&1?-1:1);blocked[side]|=m&~15;break}
   if(scene==='selection'&&(k&32)){el('start')?.click();blocked[side]|=m;break}
   if(modal){
    if(k&64||((k&32)&&modal.id==='practice-paused')){
     if(capture>=0)render();
     else {
      const close=modal.querySelector('button.close,.dialog-close,#io-close,#practice-resume,#skip-rank-entry');
      if(close)close.click();else if(modal.dispatchEvent(new Event('cancel',{cancelable:true}))&&modal.open)modal.close()
     }
    }
    else navigate(modal,k)
   }else if(k&128&&scene!=='demo')el('io-open').click();
   else if(k&64)back();
   else if(scene==='pause-panel'&&(k&32))back();
   else if(['story','sponsor','demo','ending','retry-roll'].includes(scene)){if(k&48)back(true)}
   else navigate(el(scene)||document.body,k)
   blocked[side]|=m&~15;break
  }
  last=scene
 }
}
