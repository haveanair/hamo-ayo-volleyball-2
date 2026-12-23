// Card Adventure run-only destruction design. Index is the permanent card ID (1–84).
import {cards} from './abilities.js?v=20261223-r22'
export const GROWTH_CAP=Object.freeze({base:600,mult:24})
export const conditionLabels=Object.freeze({
 always:'모든 득점',serve:'내 서브',receive:'수신 성공',dive:'다이빙 수신',jump:'점프 수신',power:'파워슛 마무리',long:'양측 6회 이상 접촉',counter:'반격 성공',lowLife:'하트 1개',streak:'연속 득점',fresh:'새 족보',lastTry:'마지막 기회',item:'아이템 획득',direction:'파워슛 방향 2종 이상',attack:'공중 공격·강타',afterLoss:'직전 실점'
})
// Each row is a different card pose in the six-character collection.
const hamo=[['serve',25],['receive',30],['receive',35],['afterLoss',45],['dive',60],['streak',45],['attack',50],['direction',65],['jump',90],['long',110],['lastTry',150],['fresh',100],['receive',150],['long',180]]
const ayo=[['serve',1],['power',1],['jump',2],['direction',2],['receive',2],['streak',2],['direction',3],['attack',3],['attack',4],['power',4],['lastTry',6],['fresh',4],['serve',6],['direction',8]]
const oso=[['coin',1],['chance',1],['coin',2],['coin',3],['chance',1,2],['coin',5],['coin',4],['coin',6],['chance',2],['coin',8],['coin',9],['coin',7],['coin',10],['coin',12]]
const powerduk=[
 ['left','base','serve',20],['right','base','always',15],['left','mult','receive',1],['right','mult','item',1],
 ['left','base','dive',30],['right','base','fresh',35],['right','mult','item',1.25],['left','mult','direction',1.25],
 ['right','base','attack',40],['left','mult','attack',1.5],['right','mult','always',1],['left','base','fresh',50],
 ['left','mult','item',2],['right','base','always',45]
]
const seals=[10,15,18,20,40,25,30,35,50,70,60,55,100,90]
const formatGrowth=(kind,amount,condition)=>conditionLabels[condition]+' 시 '+(kind==='mult'?'배수':'기본점수')+' +'+amount
const valid=id=>Number.isInteger(id)&&id>=1&&id<=84&&!!cards[id]
export function destructionSpec(id){
 if(!valid(id))return null
 const row=Math.floor((id-1)/6),hero=(id-1)%6
 if(hero<=1){
  const kind=['base','mult'][hero],[condition,amount]=[hamo,ayo][hero][row]
  return {kind,amount,condition,label:'대모험 희생 · '+formatGrowth(kind,amount,condition)}
 }
 if(hero===2){
  const tier=cards[id].tier;
  if(tier===0)return {kind:'heart',amount:1,label:'상점 희생 · 다음 경기 첫 도전 하트 +1 (최대 4개)'}
  const hearts=tier>=2?1:0,chances=tier===3?1:0;
  return {kind:'revive',amount:1,hearts,chances,label:'패배 시 희생 · 무료 부활 (대모험 전체 1회)'+(hearts?' · 시작 하트 +1':'')+(chances?' · 득점 기회 +1':'')}
 }
 if(hero===3){
  const [kind,amount,bonusCoin=0]=oso[row]
  return {kind,amount,bonusCoin,label:kind==='coin'?'희생 · '+amount+'코인':'희생 · 다음 경기 득점 기회 +'+amount+(bonusCoin?' · 코인 +'+bonusCoin:'')}
 }
 if(hero===4){
  const [direction,growthKind,condition,amount]=powerduk[row]
  return {kind:'absorb',direction,growthKind,condition,amount,label:(direction==='left'?'왼쪽':'오른쪽')+' 인접 카드 흡수 · '+conditionLabels[condition]+' 시 '+(growthKind==='base'?'기본점수':'배수')+' +'+[1,2,4,7].map(v=>Math.floor(v*amount)).join('/')+' (희생 대상 N/R/SR/UR)'}
 }
 const amount=seals[row]
 return {kind:'seal',amount,label:'희생 · 해당 보스 특성 '+amount+'% 봉인'}
}
export function absorptionReward(id,victim){
 const spec=destructionSpec(id)
 if(spec?.kind!=='absorb'||!valid(victim)||id===victim)return null
 const factor=[1,2,4,7][cards[victim].tier]
 const amount=Math.floor(spec.amount*factor),kind=spec.growthKind,condition=spec.condition
 return {kind,amount,condition,label:'흡수 성장 · '+formatGrowth(kind,amount,condition)}
}
