import {LOCALE_NAMES,RELEASE_LOCALES,releaseLocale,t,localizeStatic,setDocumentLocale} from './i18n.js';
export const LANGUAGE_KEY='hamo-ayo.language.v1';
export function getPreferredLocale(storage,defaultLocale='ko'){
 try{return releaseLocale(storage?.getItem(LANGUAGE_KEY)||defaultLocale)}catch{return releaseLocale(defaultLocale)}
}
export function applyEntryLocale(doc=document,storage){
 if(storage===undefined)try{storage=globalThis.localStorage}catch{}
 const locale=getPreferredLocale(storage,'ko');
 if(locale!=='ko')localizeStatic(doc,locale,{strict:true});
 return setDocumentLocale(doc,locale);
}
// It is impossible for unverified languages to appear in this picker: the
// explicit verified release list is the sole authority. This also preserves
// the Korean UI exactly until at least one other language passes all gates.
export function attachLanguagePicker(container,locale,{storage,reload=()=>globalThis.location.reload(),allowed=()=>true}={}){
 if(RELEASE_LOCALES.length<2||!container)return null;
 if(storage===undefined)try{storage=globalThis.localStorage}catch{return null}
 const doc=container.ownerDocument,label=doc.createElement('label'),select=doc.createElement('select');
 label.className='game-language-select';label.textContent=t('언어',locale,{strict:true})+' ';
 for(const lang of RELEASE_LOCALES){const option=doc.createElement('option');option.value=lang;option.textContent=LOCALE_NAMES[lang];select.append(option)}
 select.value=locale;
 select.onchange=()=>{if(!allowed()||!RELEASE_LOCALES.includes(select.value)){select.value=locale;return}try{storage.setItem(LANGUAGE_KEY,select.value)}catch{return}reload()};
 label.append(select);container.append(label);return label;
}
