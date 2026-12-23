// This parser understands only scoring.js presentation labels. It never feeds
// the localized copy back into calculate()/settle(), which use source strings
// for combo identity and base score bookkeeping. Unknown data fails closed.
import {t,message} from './i18n.js';
const ui=(s,l)=>t(s,l,{strict:true});
const fmt=(s,p,l)=>message(s,p,l,{strict:true});
const num='([\\d]+(?:\\.\\d+)?(?:e[+-]?\\d+)?)';
const stats={'기본':'기본 +{amount}','배수':'배수 +{amount}','코인':'코인 +{amount}','강화':'강화 +{amount}'};
export function scoreLabelCopy(label,locale='ko'){
 if(locale==='ko'||!label)return label;
 let m=label.match(/^#(\d+) 복제 (.+)$/u);
 if(m)return fmt('#{id} 복제 {effect}',{id:m[1],effect:scoreLabelCopy(m[2],locale)},locale);
 m=label.match(new RegExp('^(기본|배수|코인|강화) \\+'+num+'$','u'));
 if(m)return fmt(stats[m[1]],{amount:m[2]},locale);
 m=label.match(/^(흡수 성장|희생 성장 #(\d+)) · (.+)$/u);
 if(m)return (m[2]?fmt('희생 성장 #{id}',{id:m[2]},locale):ui('흡수 성장',locale))+' · '+scoreLabelCopy(m[3],locale);
 m=label.match(new RegExp('^축복 · (.+?) · (기본|배수|코인) \\+'+num+'$','u'));
 if(m)return fmt('축복 · {name} · '+stats[m[2]],{name:ui(m[1],locale),amount:m[3]},locale);
 m=label.match(new RegExp('^축복 · (.+?) ×'+num+'$','u'));
 if(m)return fmt('축복 · {name} ×{amount}',{name:ui(m[1],locale),amount:m[2]},locale);
 m=label.match(/^(.+?) 각성 ([+×][\d.]+)$/u);
 if(m)return fmt('{name} 각성 {effect}',{name:ui(m[1],locale),effect:m[2]},locale);
 m=label.match(new RegExp('^보스 특성 ×'+num+'$','u'));
 if(m)return fmt('보스 특성 ×{amount}',{amount:m[1]},locale);
 m=label.match(new RegExp('^난이도 보상 상한 · 코인 \\+'+num+'$','u'));
 if(m)return fmt('난이도 보상 상한 · 코인 +{amount}',{amount:m[1]},locale);
 return ui(label,locale);
}
export function scoreResultCopy(result,locale='ko'){
 if(locale==='ko'||!result)return result;
 return {...result,h:result.h?{...result.h,name:ui(result.h.name,locale)}:result.h,steps:result.steps?.map(step=>({...step,label:scoreLabelCopy(step.label,locale)}))};
}
