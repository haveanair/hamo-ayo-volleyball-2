// Localization at the presentation boundary, never on rules, storage, IDs,
// filenames or player state. Not wired into the release entry point until
// all text and glyph coverage gates pass.
import {CATALOG} from './locales/catalog.js';

export const LOCALES=Object.freeze(['ko','en','ja','zh-Hans','zh-Hant']);
export const LOCALE_NAMES=Object.freeze({ko:'한국어',en:'English',ja:'日本語','zh-Hans':'简体中文','zh-Hant':'繁體中文'});
export const RELEASE_LOCALES=Object.freeze(['ko','en','ja','zh-Hans','zh-Hant']); // reviewed candidate; publish only after release verification
const missing=new Map();
const hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
export function normalizeLocale(locale){return LOCALES.includes(locale)?locale:'ko'}
export function t(source,locale='ko',{strict=false}={}){
 if(typeof source!=='string')throw new TypeError('Expected source message string');
 const lang=normalizeLocale(locale);
 if(lang==='ko')return source;
 if(hasOwn(CATALOG,source)&&hasOwn(CATALOG[source],lang))return CATALOG[source][lang];
 // Generic tokens (numbers, icons, shared abbreviations) need no translation.
 if(!/[가-힣]/u.test(source))return source;
 const key=lang+'\0'+source;
 missing.set(key,(missing.get(key)||0)+1);
 if(strict)throw new Error('Missing '+lang+' message: '+source);
 return source; // preview only; never an acceptance criterion for release
}
export function missingMessages(){
 return [...missing.entries()].map(([key,count])=>{const [locale,source]=key.split('\0');return {locale,source,count}});
}
export function resetMissingMessages(){missing.clear()}
export function message(source,params,locale='ko',options){
 return t(source,locale,options).replace(/\{([a-zA-Z_][a-zA-Z_0-9]*)\}/gu,(_,name)=>{
  if(!hasOwn(params,name))throw new Error('Missing message parameter: '+name);
  return String(params[name]);
 });
}
export function localizedLines(lines,locale,options){return lines.map(line=>t(line,locale,options))}
export function number(value,locale='ko',options){return new Intl.NumberFormat(normalizeLocale(locale),options).format(value)}

// Static shell renderer: explicitly called before app initialization. Preserve
// whitespace, markup and all attributes other than the user-facing allowlist.
// Never walk live dynamic subtree mutations or translate values/data attributes.
const textOriginal=new WeakMap(), attributeOriginal=new WeakMap();
const attributes=['title','aria-label','alt','placeholder'];
const excluded='script, style, textarea, [data-no-translate]';
export function localizeStatic(root,locale='ko',options){
 const lang=normalizeLocale(locale);
 const doc=root.nodeType===9?root:root.ownerDocument;
 const tree=doc.createTreeWalker(root,4); // SHOW_TEXT
 while(tree.nextNode()){
  const node=tree.currentNode;
  if(node.parentElement?.closest(excluded))continue;
  const previous=textOriginal.get(node);
  // A live app changed this node after initial render. Its display boundary
  // owns translation; do not restore or rewrite a dynamic value.
  if(previous&&node.nodeValue!==previous.last)continue;
  const source=previous?.source??node.nodeValue;
  if(!source.trim())continue;
  const translated=source.replace(source.trim(),()=>t(source.trim(),lang,options));
  node.nodeValue=translated;
  textOriginal.set(node,{source,last:translated});
 }
 const elements=[...(root.nodeType===1?[root]:[]),...root.querySelectorAll('*')];
 for(const node of elements){
  if(node.closest(excluded))continue;
  const keys=[...attributes,...(node.matches('meta[name="description"],meta[property^="og:"]')?['content']:[])];
  let sources=attributeOriginal.get(node);
  if(!sources){sources=new Map();attributeOriginal.set(node,sources)}
  for(const key of keys){
   if(!node.hasAttribute(key))continue;
   const now=node.getAttribute(key),prior=sources.get(key);
   if(prior&&prior.last!==now)continue;
   const source=prior?.source??now;
   const translated=t(source,lang,options);
   node.setAttribute(key,translated);
   sources.set(key,{source,last:translated});
  }
 }
 if(root.nodeType===9||root===doc.documentElement)doc.documentElement.lang=lang;
 return lang;
}

// Only the verified release locales may reach live entry points. Preview and
// test callers can exercise t/message directly without changing this gate.
export function releaseLocale(locale){return RELEASE_LOCALES.includes(locale)?locale:'ko'}
// The selected game language is authoritative. Browser translation tools can
// rewrite the HTML lang attribute; no gameplay or card renderer should read it.
const documentLocales=new WeakMap();
export function setDocumentLocale(doc,locale){
 const lang=releaseLocale(locale);documentLocales.set(doc,lang);
 doc.documentElement.lang=lang;
 // Keep the semantic language used by fonts and accessibility in sync even
 // if a browser translation extension changes it after initialization.
 const Observer=doc.defaultView?.MutationObserver;
 if(Observer){const root=doc.documentElement;new Observer(()=>{if(root.lang!==getDocumentLocale(doc))root.lang=getDocumentLocale(doc)}).observe(root,{attributes:true,attributeFilter:['lang']})}
 return lang;
}
export function getDocumentLocale(doc=globalThis.document){return documentLocales.get(doc)??'ko'}

export function localeFont(locale='ko'){
 const fallback={en:'HamoSymbols',ja:'HamoSansJP,HamoSymbols,"Noto Sans CJK JP","Noto Sans JP",Meiryo','zh-Hans':'HamoSansSC,HamoSymbols,"Noto Sans CJK SC","Noto Sans SC","Microsoft YaHei"','zh-Hant':'HamoSansTC,HamoSymbols,"Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei"'}[locale];
 return fallback?(locale==='zh-Hans'||locale==='zh-Hant'?fallback+', sans-serif':'Jua, '+fallback+', sans-serif'):'Jua, sans-serif';
}
