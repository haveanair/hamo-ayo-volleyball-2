// Read only the last match's real scoring events, with no future draft
// predictions and no inference of unlogged passive/control effects.
import {cards} from './abilities.js?v=20261223-r22';
import {t,message} from './i18n.js';
const scoreGroup=new Set(['기본점수','배수','곱배수']);
const valid=id=>Number.isInteger(id)&&!!cards[id];
export function reviewLastDeck(run){
 const s=run.s||{},history=Array.isArray(s.history)?s.history:[],ids=[...new Set((s.deck||run.deck||[]).filter(valid))].slice(0,5),upgrades=s.upgrades||run.upgrades||[];
 const deck=ids.map(id=>({id,level:upgrades.filter(x=>x===id).length,activations:0,gain:0}));
 const byId=new Map(deck.map(e=>[e.id,e]));
 let scored=0,bossMiss=0;
 for(const rally of history){
  const positive=rally.score>0;if(positive)scored++;
  let prior=positive?(Number(rally.h?.p||0)+Number(rally.actions||0))*Number(rally.h?.m||0):0;
  const triggered=new Set();
  for(const step of rally.steps||[]){
   if(step.label?.startsWith('보스 특성 ×'))bossMiss++;
   const entry=byId.get(step.id);if(entry)triggered.add(step.id);
   if(positive&&Number.isFinite(step.p)&&Number.isFinite(step.m)){
    const total=step.p*step.m;
    if(entry&&total>prior)entry.gain+=Math.round(total-prior);
    prior=total;
   }
  }
  for(const id of triggered)byId.get(id).activations++;
 }
 const ranked=deck.filter(x=>x.activations).slice().sort((a,b)=>b.gain-a.gain||b.activations-a.activations||a.id-b.id);
 // Only score cards with no logged effect on a scored rally qualify for
 // "no activation"; passive controls and once-per-match resources do not.
 const weak=scored?deck.find(e=>scoreGroup.has(cards[e.id].group)&&!e.activations):null;
 const base=deck.some(e=>cards[e.id].group==='기본점수'),mult=deck.some(e=>['배수','곱배수'].includes(cards[e.id].group));
 return {deck,scored,rallies:history.length,best:ranked[0]||null,weak,bossMiss,base,mult,hearts:s.hp,tries:s.tries,remaining:Math.max(0,(s.target||0)-(s.total||0))};
}
export function deckReviewCopy(review,locale='ko'){
 const ui=x=>t(x,locale,{strict:true}),fmt=(x,p)=>message(x,p,locale,{strict:true});
 const name=e=>ui(cards[e.id].name),num=n=>Number(n).toLocaleString(locale==='ko'?'ko-KR':locale);
 const {best,weak,scored,bossMiss,hearts,tries,deck,base,mult}=review;
 const praise=best?(best.gain>0?fmt('{card}, 점수 계산 중 +{score}점을 올렸소! 잘 골랐구려.',{card:name(best),score:num(best.gain)}):fmt('{card}, {count}번의 랠리에서 효과를 발휘했소!',{card:name(best),count:best.activations})):scored?fmt('{count}번이나 득점을 해냈구려. 그 감각을 잊지 마시오!',{count:scored}):ui('오늘의 한 수가 다음 승부의 밑거름이오. 다시 시작해 봅시다!');
 const issue=!scored?ui('이번 경기에서는 득점까지 이어가지 못했구려.'):bossMiss?fmt('보스 감점이 {count}번 기록되었소. 점수가 깎인 게 아쉽구려.',{count:bossMiss}):weak?fmt('{card}, 득점 랠리에서 발동 기록이 없었소.',{card:name(weak)}):hearts===0?ui('하트가 다했구려. 한 번 더 버틸 여유가 아쉬웠소.'):tries===0?ui('득점 기회를 다 썼구려. 더 큰 한 방이 필요했소.'):ui('조합은 잘 버텼소. 마지막 고비를 조금 더 연습해 봅시다.');
 let advice;
 if(!deck.length)advice=ui('다음에는 기본점수 카드와 배수 카드를 함께 모아 보시오!');
 else if(hearts===0)advice=ui('다음엔 회복 또는 실점 보호 카드가 나오면 눈여겨보시오.');
 else if(bossMiss)advice=ui('다음 보스전 직전 전광판에서 발동 조건과 감점 규칙을 확인해 보시오.');
 else if(weak)advice=fmt('{card}의 발동 조건을 노려 보시오. {condition}',{card:name(weak),condition:ui(cards[weak.id].when)});
 else if(!base&&mult)advice=ui('배수에 기본점수 카드도 더해 보시오. 둘을 함께 키워야 힘이 나지!');
 else if(base&&!mult)advice=ui('기본점수가 있다면 배수 카드도 노려 보시오. 큰 점수를 만들 기회요!');
 else advice=ui('자주 성공하는 동작에 맞는 카드를 모아, 한 랠리에서 여러 효과를 함께 노려 보시오.');
 return [{title:ui('잘한 점'),line:praise},{title:ui('아쉬운 점'),line:issue},{title:ui('다음 도전'),line:advice}];
}
