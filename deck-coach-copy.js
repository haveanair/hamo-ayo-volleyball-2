import {t,message} from './i18n.js';
import {cards} from './abilities.js?v=20261223-r22';
import {adviceForm} from './deck-advisor.js?v=r95';
export function deckCoachCopy(a,locale='ko'){
 const ui=s=>t(s,locale,{strict:true}),fmt=(s,p)=>message(s,p,locale,{strict:true});
 const name=id=>'#'+id+' '+ui(cards[id].name),form=a.form&&adviceForm(a.form);
 const hint=form?ui(form.hint):'',formName=form?(a.known?ui(form.title):ui('미습득 초식')):'';
 const swap=a.replace?' · '+fmt('교체할 카드: {name}',{name:name(a.replace)}):'';
 const place=a.focus?fmt('{name} → {position}번 자리',{name:name(a.focus),position:a.pos})+swap:'';
 switch(a.kind){
 case 'prepared':return {bubble:fmt('오호, 조합이 갖춰졌소! {hint}',{hint}),led:fmt('{name} 준비 · 실전에서 성립시켜 보세요.',{name:formName})+' · '+hint,celebrate:true};
 case 'candidate':return {bubble:fmt('{name}, {position}번 자리로 옮겨 보시오. {hint}',{name:name(a.focus),position:a.pos,hint}),led:place+' · '+fmt('{name}에 필요한 배치',{name:formName})+' · '+hint};
 case 'near':{
  const role=a.missing?fmt('찾을 카드: {hero} · {grade} · {group}',{hero:ui(cards[a.missing].hero),grade:cards[a.missing].grade,group:ui(cards[a.missing].group)}):'';
  return {bubble:fmt('초식에 가까워졌소. {hint}',{hint})+(role?' / '+role:''),led:ui('비급 힌트')+' · '+hint+(role?' · '+role:'')};
 }
 case 'formation':return {bubble:fmt('같은 계열 카드 {count}장만 더 모아 보시오. {hint}',{count:a.count,hint}),led:fmt('진형까지 {count}장 남음',{count:a.count})+' · '+hint};
 case 'improved':return {bubble:fmt('좋은 배치요! 예시 랠리의 평균 점수가 {percent}% 올랐소.',{percent:a.percent}),led:fmt('예시 랠리 평균 점수 +{percent}%',{percent:a.percent}),celebrate:true};
 case 'move':case 'candidateScore':return {bubble:fmt('{name}, {position}번 자리에 두면 예시 점수가 올라갈 수 있소.',{name:name(a.focus),position:a.pos}),led:place+' · '+fmt('예시 랠리 평균 점수 +{percent}%',{percent:a.percent})};
 case 'resource':{
  const role=ui({coin:'코인 수급에 유리',life:'회복·추가 기회에 유리',control:'조작 능력에 유리'}[a.role]);
  return {bubble:fmt('점수만이 답은 아니지! {role}한 카드요.',{role}),led:(a.role==='control'?name(a.focus):place)+' · '+role};
 }
 case 'control':return {bubble:ui('몸놀림을 돕는 카드가 여럿 있구려. 득점 기회를 놓치지 마시오.'),led:ui('조작 능력을 보완하는 덱')};
 case 'begin':return {bubble:ui('첫 덱은 같은 인물이나 같은 등급부터 모아 보시오. 다른 조합도 길이 있소!'),led:ui('인물과 등급을 모으면 진형을 이룰 수 있습니다.')};
 case 'grow':return {bubble:ui('기본점수와 배수를 함께 챙겨 보시오. 둘이 맞물려야 힘이 나지!'),led:ui('기본점수 카드와 배수 카드를 조합해 보세요.')};
 default:return {bubble:ui('곱배수는 가산 배수 뒤에 두어 보시오. 순서가 달라지면 점수도 달라지지!'),led:ui('카드 효과는 왼쪽부터 계산됩니다.')};
 }
}
export function paidCoachCopy(r,locale='ko'){
 const ui=s=>t(s,locale,{strict:true}),fmt=(s,p)=>message(s,p,locale,{strict:true});
 const list=ids=>ids.length?ids.map(i=>'#'+i).join(' → '):ui('없음');
 if(!r.better)return {bubble:ui('지금 조합이 예시 기준으로 가장 낫구려. 이번 분석은 무료요!'),led:ui('현재 코인으로 더 유리한 조합 없음 · 분석비 0코인')};
 const caution=r.metrics&&r.original&&(r.metrics.coins<r.original.coins-.05||r.metrics.life<r.original.life-.05||r.metrics.control<r.original.control)?' · '+ui('자원·회복·조작의 이점은 줄어들 수 있습니다.') : '';
 return {bubble:fmt('왼쪽부터 이 순서로 맞춰 보시오! {order}. 예시 평균이 {percent}% 올랐소.',{order:list(r.deck),percent:r.percent}),led:fmt('추천 덱 {order} · 예시 평균 +{percent}% · 구매 {buy} · 판매 {sell} · 카드 거래 순비용 {cost}코인',{order:list(r.deck),percent:r.percent,buy:list(r.buy),sell:list(r.sell),cost:r.net})+caution};
}
