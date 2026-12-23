import {getDocumentLocale,message} from './i18n.js';
// All real title-logo image instances share one gesture and audio route.
// The publisher's logo is deliberately excluded; its own link remains intact.
export const LOGO_IMAGE_SELECTOR='img[src*="/title-logo-2.png"],img[src*="/title-logo-blink.png"],img[src*="/title-logo-en.png"],img[src*="/card-logo.png"]';
const ACTION_SELECTOR='#title-logo-button,[data-logo-voice]';
export function isGameLogo(node){return Boolean(node?.matches?.(LOGO_IMAGE_SELECTOR))}
export function bindLogoVoice(sound,doc=document){
 const win=doc.defaultView;
 const decorate=img=>{
  if(!isGameLogo(img))return;
  const button=img.closest('button');
  if(button){button.dataset.logoVoice='1';return}
  img.dataset.logoVoice='1';img.tabIndex=0;img.setAttribute('role','button');
  img.setAttribute('aria-label',message('하모 목소리 듣기 · {title}',{title:img.alt||'하모VS아요 배구배틀 2'},getDocumentLocale(doc),{strict:true}))
 };
 const scan=root=>{if(isGameLogo(root))decorate(root);root.querySelectorAll?.(LOGO_IMAGE_SELECTOR).forEach(decorate)};
 scan(doc);
 const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')decorate(r.target);for(const node of r.addedNodes||[])if(node.nodeType===1)scan(node)}});
 observer.observe(doc.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
 const logoTarget=target=>target?.closest?.(ACTION_SELECTOR)||target?.closest?.(LOGO_IMAGE_SELECTOR);
 const play=()=>{void sound.playLogoVoice()};
 // Record down-target before the demo return or roll speed handlers capture
 // the pointer. On touch, pointer-up is the trusted audio activation gesture.
 let pending=null;
 win.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  const node=logoTarget(e.target);
  pending=node?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 },true);
 win.addEventListener('pointerup',e=>{
  if(!pending||pending.id!==e.pointerId)return;
  const p=pending;pending=null;
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<=18)play()
 },true);
 win.addEventListener('pointercancel',()=>{pending=null},true);
 win.addEventListener('click',e=>{if(e.detail===0&&logoTarget(e.target))play()},true);
 win.addEventListener('keydown',e=>{
  if(e.repeat||!['Enter','Space'].includes(e.code)||!isGameLogo(e.target)||e.target.closest('button'))return;
  e.preventDefault();e.stopPropagation();e.target.click()
 },true);
 return {observer}
}
