// The shopkeeper's coaching is read-only. Predictions use the same 22
// representative rallies as the book audit; no unlocks, resources or live
// scoring state are ever mutated by advice.
import {cards} from './abilities.js?v=20261223-r22';
import {calculate} from './scoring.js?v=run180';
import {exampleSession,JOKBO_SCENE_COPY} from './jokbo-examples.js?v=r91';
import {JOKBO_FORMS,rallyJokboIds,winJokboIds} from './jokbo.js?v=r91';
const scenes=Object.keys(JOKBO_SCENE_COPY);
const samples=scenes.map(key=>exampleSession(key,[]));
const formMap=new Map(JOKBO_FORMS.map(f=>[f.id,f]));
const clean=deck=>[...new Set((deck||[]).filter(i=>Number.isInteger(i)&&cards[i]))].slice(0,5);
const group=(d,key)=>d.reduce((out,i)=>{const k=cards[i][key];out[k]=(out[k]||0)+1;return out},{});
const meaningful=id=>formMap.get(id)?.kind!=='rally';
const lifeKind=id=>id===27||id===81?'heal':id===63?'protect':[33,71].includes(id)?'chance':'';
const technicalOrder=(a,b)=>Number(b.startsWith('tech-'))-Number(a.startsWith('tech-'))||formMap.get(b).chapter-formMap.get(a).chapter;
export function createDeckEvaluator(context={},includeForms=true){
 const states=samples.map(s=>({...s,...context,deck:[],r:{...s.r,coins:context.coins??s.r.coins},used:{},history:[]}));
 const base=states.map(s=>Math.max(1,calculate({...s,upgrades:[],cardGrowth:{}}).score));
 const cache=new Map();
 return function evaluate(input){
  const deck=clean(input),key=deck.join(',');
  if(cache.has(key))return cache.get(key);
  const result={deck,average:0,peak:0,coins:0,life:0,control:deck.filter(i=>cards[i].group==='조작').length,forms:new Set(includeForms?winJokboIds({deck,won:true,history:[]}).filter(meaningful):[])};
  const kinds=new Set();
  for(let i=0;i<states.length;i++){
   const s={...states[i],deck};
   const r=calculate(s);
   result.average+=r.score/base[i];result.peak=Math.max(result.peak,r.score);result.coins+=r.coins;
   result.life+=r.heals+r.extra;
   if(includeForms)for(const id of rallyJokboIds(s,r,{hp:s.hp,tries:s.tries}))if(meaningful(id))result.forms.add(id);
   // A single sample may certify a match conditional such as small-deck.
   if(includeForms)for(const id of winJokboIds({deck,won:true,history:[r]}))if(meaningful(id))result.forms.add(id);
   for(const step of r.steps)if(step.id&&lifeKind(step.id)&&['하트 +1','기회 +1','하트 보호'].includes(step.label))kinds.add(lifeKind(step.id));
  }
  // Recovery/protection are potential roles, not a claim of one completed match.
  result.life+=Number(deck.includes(63)&&states.some(s=>s.hp===1));
  result.average/=states.length;result.coins/=states.length;result.life/=states.length;
  result.forms=[...result.forms].sort(technicalOrder);
  result.lifeRoles=[...new Set(deck.map(lifeKind).filter(Boolean))];
  if(cache.size<1200)cache.set(key,result);
  return result;
 };
}
function roleNear(deck,owned,records){
 const set=new Set(deck),allowed=new Set(owned),near=[];
 for(const f of JOKBO_FORMS){
  if(f.kind==='rally'||records[f.id])continue;
  const needed=f.needed||[],missing=needed.filter(i=>!set.has(i));
  if(needed.length>=2&&missing.length===1&&allowed.has(missing[0])&&needed.length-missing.length>=1)near.push({kind:'near',form:f.id,missing:missing[0],rank:100+needed.length});
 }
 if(deck.length>=3&&deck.length<5){
  const chars=group(deck,'id'),grades=group(deck,'grade');
  for(const [id,n] of Object.entries(chars))if(n>=3&&Object.keys(chars).length===1&&owned.filter(i=>!set.has(i)&&cards[i].id===id).length>=5-n&&!records['mono-'+id])near.push({kind:'formation',form:'mono-'+id,count:5-n,hero:cards[deck[0]].hero,rank:60+n});
  for(const [grade,n] of Object.entries(grades))if(n>=3&&Object.keys(grades).length===1&&owned.filter(i=>!set.has(i)&&cards[i].grade===grade).length>=5-n&&!records['grade-'+grade])near.push({kind:'formation',form:'grade-'+grade,count:5-n,grade,rank:50+n});
  if(deck.length===4&&Object.keys(chars).length===4&&!records['shape-11111']&&owned.some(i=>!set.has(i)&&!chars[cards[i].id]))near.push({kind:'near',form:'shape-11111',rank:82});
  if(deck.length===4&&Object.keys(grades).length===3&&!records['grade-mix']&&owned.some(i=>!set.has(i)&&!grades[cards[i].grade]))near.push({kind:'near',form:'grade-mix',rank:80});
 }
 if(deck.includes(70)&&deck.filter(i=>cards[i].grade==='N').length===2&&!records['tech-normal']&&owned.some(i=>!set.has(i)&&cards[i].grade==='N'))near.push({kind:'near',form:'tech-normal',rank:120});
 if(deck.map(lifeKind).filter(Boolean).length&&new Set(deck.map(lifeKind).filter(Boolean)).size<2&&!records['tech-life']&&owned.some(i=>!set.has(i)&&lifeKind(i)&&!deck.map(lifeKind).includes(lifeKind(i))))near.push({kind:'near',form:'tech-life',rank:76});
 return near.sort((a,b)=>b.rank-a.rank)[0]||null;
}
const inserted=(deck,id,to)=>[...deck.slice(0,to),id,...deck.slice(to)];
const moreForm=(a,b,records)=>a.forms.find(id=>!b.forms.includes(id)&&!records[id]);
function localPlans(deck,focus){
 if(!cards[focus])return [];
 const from=deck.indexOf(focus),plans=[];
 if(from>=0){
  const rest=deck.filter(i=>i!==focus);
  for(let pos=0;pos<=rest.length;pos++)if(pos!==from)plans.push({deck:inserted(rest,focus,pos),pos,replace:null});
 }else if(deck.length<5){
  for(let pos=0;pos<=deck.length;pos++)plans.push({deck:inserted(deck,focus,pos),pos,replace:null});
 }else{
  for(let pos=0;pos<5;pos++){const next=deck.slice();const replace=next[pos];next[pos]=focus;plans.push({deck:next,pos,replace})}
 }
 return plans;
}
// Free coaching makes a localized suggestion for the card being considered,
// or a missing-role hint. It does not reveal unrevealed gift candidates.
export function freeDeckAdvice({deck:input,focus=null,owned=[],records={},context={},previous=null}){
 const deck=clean(input);
 const pool=[...new Set(owned.filter(i=>cards[i]))],evalDeck=createDeckEvaluator(context),now=evalDeck(deck);
 if(!deck.length&&!focus)return {kind:'begin'};
 const currentForm=now.forms.find(id=>!records[id])||now.forms[0];
 let changed=null;
 if(previous){
  const prior=evalDeck(previous),fresh=moreForm(now,prior,records);
  if(fresh?.startsWith('tech-'))return {kind:'prepared',form:fresh,known:!!records[fresh]};
  if(fresh)changed={kind:'prepared',form:fresh,known:!!records[fresh]};
  else if(now.average>prior.average*1.08)changed={kind:'improved',percent:Math.round((now.average/prior.average-1)*100)};
 }
 if(cards[focus]&&(deck.includes(focus)||pool.includes(focus))){
  const options=localPlans(deck,focus).map(p=>({...p,m:evalDeck(p.deck)}));
  // Prioritize a genuinely new form; prefer relative score, then coin/life
  // when one focused card makes a measurable resource difference.
  const ranked=options.map(p=>({...p,form:moreForm(p.m,now,records),percent:Math.round((p.m.average/Math.max(.01,now.average)-1)*100)})).sort((a,b)=>Number(!!b.form)-Number(!!a.form)||b.m.average-a.m.average||b.m.coins-a.m.coins||a.pos-b.pos);
  const best=ranked[0];
  if(best?.form)return {kind:'candidate',form:best.form,known:!!records[best.form],focus,pos:best.pos+1,replace:best.replace,percent:best.percent};
  if(best&&best.percent>=15)return {kind:deck.includes(focus)?'move':'candidateScore',focus,pos:best.pos+1,replace:best.replace,percent:best.percent};
  const coin=options.slice().sort((a,b)=>b.m.coins-a.m.coins)[0];
  if(coin&&coin.m.coins>now.coins+.18)return {kind:'resource',focus,role:'coin',pos:coin.pos+1,replace:coin.replace};
  const life=options.slice().sort((a,b)=>b.m.life-a.m.life)[0];
  if(life&&life.m.life>now.life+.06)return {kind:'resource',focus,role:'life',pos:life.pos+1,replace:life.replace};
  if(cards[focus].group==='조작'&&!deck.includes(focus))return {kind:'resource',focus,role:'control',pos:Math.min(deck.length+1,5),replace:null};
 }
 // When all required cards are present but the order is wrong, do not
 // drown out the advanced form with a generic completed formation. Test
 // a single move of each card; comprehensive replacement remains paid.
 if(!focus&&deck.length>=2){
  const orderSensitive=deck.filter(i=>[65,67,68,83].includes(i));
  let best=null;
  for(const id of orderSensitive)for(const p of localPlans(deck,id)){
   const m=evalDeck(p.deck),form=m.forms.find(f=>f.startsWith('tech-')&&!now.forms.includes(f)&&!records[f]);
   if(!form)continue;
   if(!best||m.average>best.average)best={kind:'candidate',form,known:false,focus:id,pos:p.pos+1,replace:null,average:m.average};
  }
  if(best)return best;
 }
 // Strong technical and collection forms are verified via actual scoring or
 // the same win-condition predicate; no record is written here.
 if(changed)return changed;
 if(currentForm&&!records[currentForm])return {kind:'prepared',form:currentForm,known:false};
 const near=roleNear(deck,pool,records);if(near)return near;
 if(now.lifeRoles.length>=2&&!records['tech-life'])return {kind:'near',form:'tech-life'};
 if(currentForm)return {kind:'prepared',form:currentForm,known:true};
 if(now.control>=2)return {kind:'control'};
 if(deck.length<5)return {kind:'grow'};
 return {kind:'order'};
}
export const adviceForm=id=>formMap.get(id);
export function shopAdviceCost(current,order){
 const old=new Set(current),next=new Set(order),buy=order.filter(i=>!old.has(i)),sell=current.filter(i=>!next.has(i));
 return {buy,sell,net:3*buy.length-sell.length};
}
// Exhaustively visit all ordered subsets of the visible stack, including the
// small-deck tactic. No hidden offers, sold/destroyed cards, or unpaid cards.
export async function analyzeVisibleShop({deck:input,offers=[],budget=0,context={},onProgress=()=>{},cancel=()=>false,yieldFrame=()=>new Promise(r=>setTimeout(r,0))}){
 const deck=clean(input),pool=[...new Set([...deck,...clean(offers)])],original=createDeckEvaluator(context,false)(deck),evaluators=new Map();
 let best={deck:deck.slice(),metrics:original,...shopAdviceCost(deck,deck)},tested=0,affordable=0,lastYield=performance.now();
 function consider(order){
  tested++;
  const cost=shopAdviceCost(deck,order);
  if(cost.net>budget)return;
  affordable++;
  // Coins left after the proposed purchases, sales and fee affect card #82.
  const remaining=budget-cost.net;let evaluate=evaluators.get(remaining);if(!evaluate){evaluate=createDeckEvaluator({...context,coins:remaining},false);evaluators.set(remaining,evaluate)}
  const m=evaluate(order);
  if(m.average>best.metrics.average+1e-8||(Math.abs(m.average-best.metrics.average)<1e-8&&cost.net<best.net)){
   best={deck:order.slice(),metrics:m,...cost};
  }
 }
 function* sequences(prefix,rest){
  if(prefix.length)yield prefix;
  if(prefix.length===5)return;
  for(let i=0;i<rest.length;i++)yield* sequences([...prefix,rest[i]],[...rest.slice(0,i),...rest.slice(i+1)]);
 }
 for(const order of sequences([],pool)){
  consider(order);
  if(performance.now()-lastYield>18){if(cancel())return null;onProgress(tested);await yieldFrame();lastYield=performance.now();}
 }
 if(cancel())return null;
 return {...best,original,percent:Math.round((best.metrics.average/Math.max(.01,original.average)-1)*100),tested,affordable,better:best.metrics.average>original.average*1.005};
}
