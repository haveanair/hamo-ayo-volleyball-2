// Only adventure presentation nodes are passed here. The Korean labels in
// state, scoring, deck rules, data attributes and event handlers never change.
import {t,message,getDocumentLocale} from './i18n.js';
import {CATALOG} from './locales/catalog.js';
import {cards} from './abilities.js?v=20261223-r22';
import {destructionSpec,absorptionReward} from './destruction.js?v=20261223-r30';
import {boostEffectText,BOOST_POWER} from './boost-cards.js?v=20261223-r94';
import {destructionCopy,absorptionRewardCopy,boostEffectCopy} from './card-copy.js';
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const H=/[가-힣]/u,cache=new Map();
const cleanEffect=s=>s.replace(/ \/ (?:상점 희생|보스 감점|패배 시 희생|상점에서 오른쪽 카드 흡수).*$/,'');
const effects=new Map();
for(const card of cards.filter(Boolean)){
 const clean=cleanEffect(card.effect);
 if(clean!==card.effect)effects.set(clean,l=>t(card.effect,l,{strict:true}).split(' / ')[0]);
 const spec=destructionSpec(card.no);
 effects.set(spec.label,l=>destructionCopy(card.no,l).label);
 if(spec.kind==='absorb')for(const victim of [1,25,49,73]){
  if(victim===card.no)continue;
  const reward=absorptionReward(card.no,victim);
  effects.set(reward.label,l=>absorptionRewardCopy(reward,l).label);
 }
}
for(let i=0;i<11;i++)for(const x of BOOST_POWER.slice(1)){
 const source=boostEffectText(i,x);effects.set(source,l=>boostEffectCopy(i,source,l));
}
const escapePattern=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const templates=Object.keys(CATALOG).filter(k=>/\{\w+\}/u.test(k)).map(key=>{
 const parts=key.split(/(\{\w+\})/gu),names=[];
 const pattern=parts.map((part,i)=>{
  if(i%2===0)return escapePattern(part);
  names.push(part.slice(1,-1));
  return '(.+?)';
 }).join('');
 return {key,names,pattern:new RegExp('^'+pattern+'$','u'),weight:key.replace(/\{\w+\}/gu,'').length};
}).sort((a,b)=>b.weight-a.weight);
function copyInner(source,locale,depth=0){
 if(!H.test(source))return source;
 if(has(CATALOG,source))return t(source,locale,{strict:true});
 if(effects.has(source))return effects.get(source)(locale);
 if(depth>8)throw Error('Adventure copy recursion limit: '+source);
 // Try authored complete message templates. A captured Korean placeholder
 // must independently resolve; unknown prose is never silently passed through.
 for(const entry of templates){
  const match=source.match(entry.pattern);
  if(!match||!entry.weight)continue;
  try{
   const params={};entry.names.forEach((name,i)=>{params[name]=copyInner(match[i+1],locale,depth+1)});
   return message(entry.key,params,locale,{strict:true});
  }catch{}
 }
 const leading=source.match(/^(\s*[|·→]\s*)(.+)$/u);
 if(leading)try{return leading[1]+copyInner(leading[2],locale,depth+1)}catch{}
 // Explicit compound display labels use visual separators. No substring
 // replacement inside words or sentences; each component resolves as a
 // full authored string, or a numeric/ASCII identifier.
 const spaced=source.split('　');
 if(spaced.length>2)try{return spaced.map(part=>copyInner(part,locale,depth+1)).join('　')}catch{}
 const separators=[...source.matchAll(/(　+|\s*\|\s*|\s+\/\s+|\s+→\s+|\s*[·／]\s*|\s*:\s*)/gu)];
 // Try boundaries in display priority; leave already-authored complete
 // phrases intact instead of splitting every nested separator at once.
 for(const split of separators){
  const at=split.index,tail=at+split[0].length;
  if(at===0||tail===source.length)continue;
  try{return copyInner(source.slice(0,at),locale,depth+1)+split[0]+copyInner(source.slice(tail),locale,depth+1)}catch{}
 }
 // The settlement log has a compact score-event form with a card ID,
 // its exact original ability title and a separate effect description.
 // Resolve the title from the card identity rather than guessing word breaks.
 const scoreEvent=source.match(/^#(\d+) (.+)$/u);
 if(scoreEvent){
  const card=cards[Number(scoreEvent[1])],rest=scoreEvent[2];
  if(card&&rest.startsWith(card.title+' ')){
   try{return '#'+scoreEvent[1]+' '+t(card.title,locale,{strict:true})+' '+copyInner(rest.slice(card.title.length+1),locale,depth+1)}catch{}
  }
 }
 // Card number and grade labels are commonly prefixed by the immutable ID.
 const prefixed=source.match(/^(#\d+\s+|[0-9]+\s+|N\s+|R\s+|SR\s+|UR\s+)(.+)$/u);
 if(prefixed)try{return prefixed[1]+copyInner(prefixed[2],locale,depth+1)}catch{}
 const trailing=source.match(/^(.+?)(\s+(?:N|R|SR|UR)|\s+[+×]\d+(?:\.\d+)?|\s*\d+\/\d+|\s*→)$/u);
 if(trailing&&H.test(trailing[1]))try{return copyInner(trailing[1],locale,depth+1)+trailing[2]}catch{}
 // Long rules paragraphs retain full sentence translations, then the normal
 // semantic description formatter handles portrait line boundaries.
 const sentences=source.split(/(?<=[.!?。！？])\s+/u);
 if(sentences.length>1)try{return sentences.map(s=>copyInner(s,locale,depth+1)).join(' ')}catch{}
 const trimmed=source.trim();
 if(trimmed!==source)try{return source.replace(trimmed,()=>copyInner(trimmed,locale,depth+1))}catch{}
 throw Error('Untranslated Adventure display: '+source);
}
export function adventureCopy(source,locale='ko'){
 if(locale==='ko'||!source||typeof source!=='string')return source;
 const key=locale+'\0'+source;
 if(cache.has(key))return cache.get(key);
 const result=copyInner(source,locale);
 cache.set(key,result);return result;
}
export function localizeAdventure(root,locale=getDocumentLocale(root?.ownerDocument)){
 if(locale==='ko'||!root)return;
 const doc=root.ownerDocument,tree=doc.createTreeWalker(root,4);
 while(tree.nextNode()){
  const node=tree.currentNode;
  if(node.parentElement?.closest('script, style, [data-no-translate]'))continue;
  node.nodeValue=adventureCopy(node.nodeValue,locale);
 }
 for(const node of [root,...root.querySelectorAll('[title],[aria-label],[alt]')]){
  for(const attr of ['title','aria-label','alt'])if(node.hasAttribute(attr))node.setAttribute(attr,adventureCopy(node.getAttribute(attr),locale));
 }
}
