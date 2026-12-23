import {t,message} from './i18n.js';
// Only the display label changes. Callback order, effect IDs, and real audio
// sources remain exactly those in the original soundtrack catalog.
export function soundEffectLabel(id,label,characters,locale='ko'){
 if(locale==='ko')return label;
 const tr=s=>t(s,locale,{strict:true}),msg=(s,p)=>message(s,p,locale,{strict:true});
 if(/^card-(?:n|r|sr|ur)$/.test(id))return msg('{grade} 카드 획득',{grade:id.slice(5).toUpperCase()});
 if(id.startsWith('sonic-'))return msg('황금 필살기 · 충격파 {index}',{index:Number(id.slice(6))+1});
 if(id.startsWith('gold-')&&characters[id.slice(5)])return msg('{name} · 황금 필살기 음성',{name:tr(characters[id.slice(5)].name)});
 if(id.startsWith('speech-')&&characters[id.slice(7)])return msg('{name} · 대사음',{name:tr(characters[id.slice(7)].name)});
 if(characters[id])return msg('{skill} · {name}',{skill:tr(characters[id].skill),name:tr(characters[id].name)});
 return tr(label);
}
