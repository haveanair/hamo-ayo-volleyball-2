import {cards} from './abilities.js?v=20261223-r22'
import {GROWTH_CAP} from "./destruction.js?v=20261223-r30"
export function session(deck,target,coins=5){
 return {deck,target,coins,total:0,tries:5,hp:3,used:{},seen:[],streak:0,prev:null,prevLoss:false,losses:0,served:false,bonus:0,over:false,history:[]}
}
export function round(s,server){
 s.r={server,own:0,opp:0,points:0,rec:[],dirs:[],air:0,items:0,rolls:0,returns:0,counters:0,last:'',lastEnemy:'',x:[],coins:s.coins,energy:0}
 return s.r
}
export function contact(r,{side,type,x=56,moving=false,full=false,dir=0}){
 const strong=['pow','super','gold','counter','reflect'].includes(type)
 if(type==='counter'||type==='reflect')r.counters++
 if(side){r.opp++;r.lastEnemy=strong?'strong':'weak';return}
 r.own++
 if(!r.server&&r.own===1&&!r.opp&&type==='plain'){r.last='serve';return}
 if(strong)r.strongAttack=true
 const recv=['plain','jump','dive'].includes(type)
 if(recv){
  const last=r.x.at(-1)
  if(last!=null&&Math.abs(last-x)>=72)r.far=true
  if(!r.rec.length){r.movingJump=moving&&type==='jump';r.back=x<108}
  if(r.rec.includes('dive'))r.afterDive=true
  if(r.lastEnemy==='strong'){
   r.strong=true
   if(type==='jump')r.airBlock=true
   if(type==='plain')r.groundBlock=true
   if(type==='dive')r.diveBlock=true
  }
  r.x.push(x);r.rec.push(type)
 }
 if(type==='toss')r.toss=true
 if(strong||type==='hit'){
  if(r.toss)r.link=true
  if(x>=108&&r.x.some(z=>z<108))r.rush=true
  if(r.rec.includes('jump')&&!r.pair)r.pair=10+({hit:10,pow:({1:25,2:20,4:20,8:25})[dir]||10,super:40,gold:80,counter:60,reflect:100})[type]
  r.air++;if(full)r.full=true
 }

 if(type==='pow'){
  if(moving&&dir===2)r.forward=true
  r.dirs.push(dir)
 }
 if(type==='counter'||type==='reflect')r.returns++
 r.points+=({plain:5,toss:10,jump:10,dive:20,hit:10,pow:dir===1||dir===8?25:dir?20:10,super:40,gold:80,counter:60,reflect:100})[type]
 r.last=type
}
export function calculate(s){
 const r=s.r,{own,opp,rec,air,dirs,items,rolls,returns,counters,last}=r
 const n=own+opp,ds=new Set(dirs.filter(Boolean)),k=ds.size,serve=!r.server,ace=serve&&!opp&&own>0,dive=rec.includes('dive'),jump=rec.includes('jump'),power=last==='pow',fin=last==='super'||last==='gold',counter=last==='counter'||last==='reflect',lastTry=s.tries===1
 const family=[]
 function add(ok,name,p,m,kind=name){if(ok)family.push({name,p,m,kind})}
 add(true,'가볍게 한 점',20,1);add(ace,'서비스 에이스',30,2);add(power,'강력한 한 방',40,2);add(r.link,'찰떡 호흡',50,2);add(dive,'몸을 날려라',60,3);add(air>=2,'공중의 지배자',70,3);add(rec.length>=3,'철벽 수비',80,3);add(k>=2,'변화무쌍',90,4,'방향');add(n>=10,'끈질긴 승부',100,4);add(fin,'필살의 일격',120,4,'필살');add(k>=3,'사방팔방',150,5,'방향');add(counter,'역전의 반격',180,5,'반격');add(last==='gold','황금의 일격',200,6,'필살');add(returns&&counters>=2,'연쇄 반격',250,8,'반격');add(k===4,'완벽한 배구',300,10,'방향')
 family.reverse().sort((a,b)=>b.p*b.m-a.p*a.m)
 const h=family[0],other=family.find(v=>v.kind!==h.kind&&v.p>20),fresh=!s.seen.includes(h.name)
 const deck=s.deck,faces=deck.map(i=>cards[i].id),most=Math.max(0,...faces.map(a=>faces.filter(b=>a===b).length))
 const steps=[],used={...s.used}
 let p=h.p+r.points,m=h.m,coins=0,heals=0,extra=0
 function apply(id,index,source=id){
  const base=v=>{if(v>0){p+=v;note('기본 +'+v)}},mult=v=>{if(v>0){m+=v;note('배수 +'+v)}},times=v=>{if(v>1){m*=v;note('×'+v)}}
  function note(label){steps.push({p,m,id:source,label:(id===source?'':'#'+id+' 복제 ')+label})}
  function claim(limit=1){if((used[id]||0)>=limit)return false;used[id]=(used[id]||0)+1;return true}
  function money(v,limit){if(v>0&&claim(limit)){coins+=v;note('코인 +'+v)}}
  function life(){if(s.hp+heals<3&&claim()){heals++;note('하트 +1')}}
  function chance(){if(s.bonus+extra<2&&claim()){extra++;note('기회 +1')}}
  switch(id){
  case 1:if(serve)base(35);break
  case 2:if(ace)mult(3);break
  case 3:if(!serve&&rec.length)base(40);break
  case 4:if(serve)money(2);break
  case 6:if(serve&&own<=2)base(50);break
  case 7:if(r.far)base(45);break
  case 8:if(r.forward)base(35);break
  case 9:if(r.movingJump)mult(2);break
  case 10:if(items)base(40);break
  case 13:base(15*Math.min(5,rec.filter(a=>a==='plain').length));break
  case 14:if(r.airBlock)base(55);break
  case 15:if(jump)base(40);break
  case 16:if(r.groundBlock)money(1,3);break
  case 18:if(r.strong)mult(2);break
  case 19:if(s.prevLoss)base(70);break
  case 20:if(new Set(dirs).size>1&&k>=2)mult(2);break
  case 22:if(s.hp<=2)base(45);break
  case 23:if(rolls)mult(2);break
  case 24:if(power&&dirs.at(-1)===8)base(65);break
  case 25:if(r.afterDive)base(100);break
  case 27:if(s.hp===1&&dive)life();break
  case 30:if(dive)mult(4);break
  case 31:if(s.streak)base(60);break
  case 32:mult(Math.min(6,s.streak*2));break
  case 33:if(!s.losses&&s.streak===2)chance();break
  case 34:money(1,3);break
  case 35:if(fresh)base(h.p/2);break
  case 36:if(!s.losses)mult(3);break
  case 38:if(ds.has(1)&&ds.has(2))base(120);break
  case 39:if(r.back)mult(3);break
  case 42:if(r.x.some(x=>x<108)&&r.x.some(x=>x>=108))mult(4);break
  case 43:if(r.rush)base(90);break
  case 44:base(30*Math.min(4,dirs.length));break
  case 45:if(s.prev&&h.name!==s.prev)mult(4);break
  case 46:if(items>=2)money(3);break
  case 48:if(k>=2)mult(2*k);break
  case 49:base(45*Math.min(4,air+rec.filter(a=>a==='jump').length));break
  case 50:if(air>=2)times(1.8);break
  case 51:base(r.pair);break
  case 53:if(r.full)mult(6);break
  case 54:if(ds.has(4)&&ds.has(8))times(2);break
  case 55:if(n>=6)mult(Math.min(10,2*Math.floor((n-4)/2)));break
  case 56:if(own<=3&&power)times(1.9);break
  case 58:if(n>=8)money(2,2);break
  case 60:mult(Math.min(15,returns*5));break
  case 61:if(lastTry&&dive)base(250);break
  case 62:if(lastTry&&power)times(2.5);break
  case 64:if(lastTry)base(Math.min(3,items)*100);break
  case 65:if(lastTry){const j=deck.slice(0,index).findLastIndex(t=>cards[t].group==='기본점수'&&t<=72&&steps.some(e=>e.id===t));if(j>=0)apply(deck[j],j,id)}break
  case 66:if(s.hp===1&&rec.length)times(2);break
  case 67:if(faces[index-1]&&faces[index+1]&&faces[index-1]!==faces[index+1])mult(6);break
  case 68:if(index===2&&deck[3])times(1.6);break
  case 69:if(most>=3)base(55*most);break
  case 70:mult(deck.filter(t=>t<=24).length*2);times(1+.5*Math.max(0,5-deck.length));break
  case 71:if(fresh&&s.seen.length===2)chance();break
  case 72:if(new Set(faces).size===5)times(2);break
  case 73:base(35*Math.min(rec.length,6));if(rec.length>=4)times(1.5);break
  case 74:if(ace)times(3);else if(serve&&dirs.length)base(100);break
  case 75:times([1,1,1.8,3][new Set(rec).size]);break
  case 76:base(Math.min(items,3)*50);money(Math.min(items,3),10);break
  case 77:if(rolls)times(rolls>1?3.5:2);break
  case 78:if(returns)times(counters>=2?2.5:1.5);break
  case 79:if(!r.strongAttack&&n>=6)times(2.4);break
  case 80:times([1,1,1.5,2.5,4][k]);break
  case 82:mult(Math.min(10,2*Math.floor(r.coins/4)));break
  case 83:{const t=deck[index+1];if(t<=72&&['기본점수','배수','곱배수'].includes(cards[t].group))apply(t,index+1,id);break}
  case 84:if(r.triad&&other){base(other.p);mult(other.m)}break
  }
 }
 // Run-wide sacrifices score before deck cards. Absorption growth scores only
 // at its eater's equipped position, never when a card is copied.
 const growthUsed={base:0,mult:0},conditions={always:true,serve,receive:rec.length>0,dive,jump,power,long:n>=6,counter:returns>0,lowLife:s.hp===1,streak:s.streak>0,fresh,lastTry,item:items>0,direction:k>=2,attack:air>0||r.strongAttack,afterLoss:s.prevLoss}
 function applyGrowth(entries,owner=0){
  for(const e of entries||[]){
   if(!e||!conditions[e.condition||'always'])continue
   const kind=e.kind==='resilience'?'base':e.kind
   if(!Object.hasOwn(GROWTH_CAP,kind)||!Number.isFinite(e.amount)||e.amount<=0)continue
   const amount=Math.min(e.amount,Math.max(0,GROWTH_CAP[kind]-growthUsed[kind]))
   if(!amount)continue
   growthUsed[kind]+=amount
   if(kind==='base')p+=amount;else m+=amount
   steps.push({id:owner,p,m,growth:true,label:(owner?'흡수 성장':'희생 성장 #'+e.id)+' · '+(kind==='base'?'기본 +':'배수 +')+amount})
  }
 }
 applyGrowth(s.sacrificeGrowth)
 deck.forEach((id,i)=>{
  const start=steps.length
  apply(id,i)
  if(s.cardGrowth)applyGrowth(s.cardGrowth[id],id)
  else if(id===65&&s.absorbedMult>0){m+=s.absorbedMult;steps.push({id,p,m,label:'흡수 성장 · 배수 +'+s.absorbedMult})}
  const n=s.upgrades?.filter(i=>i===id).length||0
  if(n&&steps.length>start){
   p+=50*n;steps.push({id,p,m,label:'강화 +'+50*n})
  }
 })
 const [[field,f],[hero,z]]=s.boost||[[-1,0],[-1,0]]
 const ids=new Set(steps.map(e=>e.id).filter(Boolean))
 function boost(label,plus=0,add=0,x=1){
  p+=plus;m=(m+add)*x;steps.push({id:0,p,m,boost:true,label:label.includes('각성')?label:'축복 · '+label})
 }
 const first=steps.find(e=>e.label.startsWith('기본 +'))
 if(field===0&&first){const a=Math.round(Number(first.label.split('+')[1])*f);boost('공북문 · 기본 +'+a,a)}
 if(field===1&&s.streak)boost('남강 · 배수 +'+Number((s.streak*f).toFixed(2)),0,s.streak*f)
 if(field===2&&coins){const a=Math.ceil(coins*f);coins+=a;boost('시장 · 코인 +'+a)}
 if(field===3&&ids.size>=3)boost('파워덕질 ×'+(1+.5*f),0,0,1+.5*f)
 if(field===4&&lastTry)boost('진주성 ×'+(1+2*f),0,0,1+2*f)
 if(hero>=5&&!used.awake&&[s.losses>0,power,s.hp===1,dive||r.strong,ids.size>=4,counter][hero-5]){
  used.awake=true
  if(hero===7&&z===1&&s.hp+heals<3)heals++
  const x=1+[1,1,1,0,1.5,3][hero-5]*z
  boost(['하모','아요','논개','오소','파워덕질','김시민'][hero-5]+' 각성 '+(hero===8?'+'+Math.round(100*z):'×'+Number(x.toFixed(2))),hero===8?Math.round(100*z):0,0,x)
 }
 const countered=[ace,n>=4,dive,power||ids.size>=3,fin||counter][s.boss]
 if(countered){p+=100;steps.push({p,m,id:0,label:'보스 공략 +100'})}
 if(Number.isFinite(s.bossFactor)&&s.bossFactor<1){
  const penalty=[s.history.length===0&&!ace,n<4,!dive,!power&&ids.size<3,lastTry&&!fin&&!counter][s.boss]
  if(penalty){m*=s.bossFactor;steps.push({p,m,id:0,label:'보스 특성 ×'+s.bossFactor})}
 }
 if(r.double){m*=2;steps.push({p,m,id:0,label:'룰렛 ×2'})}
 if(Number.isFinite(s.coinCap)){const cap=Math.max(0,s.coinCap-(s.earned||0));if(coins>cap){coins=cap;steps.push({id:0,p,m,label:'난이도 보상 상한 · 코인 +'+coins})}}
 const score=Math.floor(p*m+1e-7)
 if(deck.includes(81)&&s.hp===1&&s.tries>1&&!used[81]&&score*2>=s.target-s.total&&heals<2){used[81]=1;heals++;steps.push({p,m,id:81,label:'하트 +1'})}
 return {score,p,m,steps,used,extra,coins,heals,h,actions:r.points}
}
export function settle(s,won){
 let result
 if(won){
  result=calculate(s)
  const {score,extra,heals,coins,h,used}=result
  s.used=used;s.total+=score;s.coins+=coins;s.earned=(s.earned||0)+coins;s.tries+=extra-1;s.bonus+=extra;s.hp+=heals;s.streak++
  s.prev=h.name;if(!s.seen.includes(h.name))s.seen.push(h.name)
 }else{
  const shield=s.boost?.[1][0]===5&&s.boost[1][1]===1&&!s.losses
  const protect=!shield&&s.hp===1&&s.deck.includes(63)&&!s.used[63]
  if(protect)s.used[63]=1;else if(!shield)s.hp--
  s.losses++;s.streak=0;result={score:0,h:{name:'실점'},steps:shield?[{id:0,boost:true,label:'하모 · 첫 실점 보호'}]:protect?[{id:63,label:'하트 보호'}]:[]}
 }
 s.prevLoss=!won;s.won=s.total>=s.target;s.over=s.won||!s.hp||!s.tries
 s.history.push(result);return result
}
