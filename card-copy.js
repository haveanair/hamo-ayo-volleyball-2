// Presentation-only card localization. Source ability and scoring data are untouched.
import {t,message} from './i18n.js';
import {conditionLabels,destructionSpec,absorptionReward} from './destruction.js?v=20261223-r30';
import {boostCardDetails} from './boost-cards.js?v=20261223-r94';
const translate=(source,locale)=>t(source,locale,{strict:true});
const format=(source,params,locale)=>message(source,params,locale,{strict:true});
export function abilityCopy(ability,locale='ko'){
 if(!ability||locale==='ko')return ability;
 const result={...ability};
 for(const key of ['line','name','num','visual','when','effect','why','hero','title','place','group','warn'])result[key]=translate(ability[key],locale);
 return result;
}
export function destructionCopy(id,locale='ko'){
 const spec=destructionSpec(id);
 if(!spec||locale==='ko')return spec;
 const ui=s=>translate(s,locale),fmt=(s,p)=>format(s,p,locale);
 const {kind,amount,condition,direction,growthKind,hearts,chances,bonusCoin}=spec;
 const stat=k=>ui(k==='mult'?'배수':'기본점수');
 let label;
 if(kind==='base'||kind==='mult')label=fmt('대모험 희생 · {condition} 시 {stat} +{amount}',{condition:ui(conditionLabels[condition]),stat:stat(kind),amount});
 else if(kind==='heart')label=ui('상점 희생 · 다음 경기 첫 도전 하트 +1 (최대 4개)');
 else if(kind==='revive')label=ui('패배 시 희생 · 무료 부활 (대모험 전체 1회)')+(hearts?' · '+ui('시작 하트 +1'):'')+(chances?' · '+ui('득점 기회 +1'):'');
 else if(kind==='coin')label=fmt('희생 · {amount}코인',{amount});
 else if(kind==='chance')label=fmt('희생 · 다음 경기 득점 기회 +{amount}',{amount})+(bonusCoin?' · '+fmt('코인 +{amount}',{amount:bonusCoin}):'');
 else if(kind==='absorb'){
  // Values are taken from the source spec label so there is no second balance calculation.
  const amounts=spec.label.match(/\+([\d/]+) \(희생 대상 N\/R\/SR\/UR\)/u)?.[1];
  if(!amounts)throw Error('Unrecognized absorption label: '+id);
  label=fmt('{direction} 인접 카드 흡수 · {condition} 시 {stat} +{amounts} (희생 대상 N/R/SR/UR)',{direction:ui(direction==='left'?'왼쪽':'오른쪽'),condition:ui(conditionLabels[condition]),stat:stat(growthKind),amounts});
 }else if(kind==='seal')label=fmt('희생 · 해당 보스 특성 {amount}% 봉인',{amount});
 else throw Error('Unrecognized destruction kind: '+kind);
 return {...spec,label};
}
const boostTemplates=['첫 기본점수 보너스 ×{amount}','연속 득점마다 배수 +{amount}','카드 코인 +{amount}% (올림)','카드 3종 발동 ×{amount}','마지막 기회 ×{amount}','첫 실점 뒤 득점 ×{amount}','파워슛 득점 ×{amount}','하트 1개로 득점 ×{amount}','다이빙·강타 수비 후 +{amount}','카드 4종 발동 ×{amount}','반격 득점 ×{amount}'];
export function boostEffectCopy(index,source,locale='ko'){
 if(locale==='ko')return source;
 if(source==='조각 미보유')return translate(source,locale);
 const main=source.split(' · ')[0],suffix=source.split(' · ')[1];
 const m=main.match(/[+×]([\d.]+)%?(?: \(올림\))?$/u);
 if(!m)throw Error('Unrecognized boost effect: '+source);
 return format(boostTemplates[index],{amount:m[1]},locale)+(suffix?' · '+translate(suffix,locale):'');
}
export function boostCopy(n,cards,locale='ko'){return boostDetailsCopy(boostCardDetails(n,cards),locale)}
export function boostDetailsCopy(boost,locale='ko'){
 if(!boost||locale==='ko')return boost;
 return {...boost,name:translate(boost.name,locale),kind:translate(boost.kind,locale),condition:translate(boost.condition,locale),timing:translate(boost.timing,locale),current:boostEffectCopy(boost.index,boost.current,locale),levels:boost.levels.map(level=>({...level,effect:boostEffectCopy(boost.index,level.effect,locale)}))};
}
export function absorptionRewardCopy(reward,locale='ko'){
 if(!reward||locale==='ko')return reward;
 return {...reward,label:format('흡수 성장 · {condition} 시 {stat} +{amount}',{
  condition:translate(conditionLabels[reward.condition],locale),stat:translate(reward.kind==='mult'?'배수':'기본점수',locale),amount:reward.amount
 },locale)};
}

export function absorptionCopy(absorber,victim,locale='ko'){return absorptionRewardCopy(absorptionReward(absorber,victim),locale)}
