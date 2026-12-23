// Quest progression remains Korean source identity; copy only at presentation.
import {tracks,goalText} from './quests.js';
import {t,message} from './i18n.js';
const ui=(s,l)=>t(s,l,{strict:true});
const fmt=(s,p,l)=>message(s,p,l,{strict:true});
export function questGoalCopy(book,i,locale='ko'){
 const raw=goalText(book,i);if(locale==='ko')return raw;
 return questGoalTextCopy(raw,locale);
}
export function questGoalTextCopy(raw,locale='ko'){
 if(locale==='ko'||!raw)return raw;
 const title=raw.match(/^칭호 획득 · (.+)$/u);
 if(title)return fmt('칭호 획득 · {title}',{title:ui(title[1],locale)},locale);
 const next=raw.match(/^(.+)   (\d+) \/ (\d+)$/u);
 if(next)return ui(next[1],locale)+'   '+next[2]+' / '+next[3];
 return ui(raw,locale);
}
export function questNoticeCopy(notice,locale='ko'){
 if(locale==='ko'||!notice)return notice;
 const failed=notice.endsWith(' 저장 실패');
 const raw=failed?notice.slice(0,-' 저장 실패'.length):notice;
 let localized='';
 if(raw){
  const m=raw.match(/^(.+) (\d+)단계 달성 · (.+)$/u);
  if(!m||!tracks.some(track=>track[0]===m[1]))throw Error('Unrecognized quest notice: '+notice);
  const next=m[3].startsWith('다음 의뢰  ');
  const goal=questGoalTextCopy(next?m[3].slice('다음 의뢰  '.length):m[3],locale);
  localized=fmt('{track} {step}단계 달성 · {goal}',{
   track:ui(m[1],locale),step:m[2],goal:next?fmt('다음 의뢰  {goal}',{goal},locale):goal
  },locale);
 }
 return localized+(failed?(localized?' ':'')+ui('저장 실패',locale):'');
}
export function challengeCopy(challenge,locale='ko'){
 if(locale==='ko'||!challenge)return challenge;
 return {...challenge,title:ui(challenge.title,locale),detail:ui(challenge.detail,locale),reward:ui(challenge.reward,locale)};
}
