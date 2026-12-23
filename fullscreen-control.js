// Keep the top-layer fullscreen control at the same viewport anchor.
// A dialog in the browser top layer makes the background button inaccessible.
export function installFullscreenControls(doc,source,toggle){
 const selector='#book-full,#inspect-full,#jokbo-full,#runFull';
 const created=new WeakMap();
 function sync(){
  const active=!!doc.fullscreenElement;
  for(const dialog of doc.querySelectorAll('dialog[open]')){
   let button=created.get(dialog);
   if(dialog.querySelector(selector)){button?.remove();continue}
   if(!button||!button.isConnected){button=source.cloneNode(true);button.removeAttribute('id');button.className='screen-fullscreen';button.onclick=e=>{e.stopPropagation();toggle()};dialog.append(button);created.set(dialog,button)}
   button.hidden=source.hidden;button.title=source.title;button.setAttribute('aria-label',source.title);
   button.querySelector('path')?.setAttribute('d',source.querySelector('path').getAttribute('d'));
   button.setAttribute('aria-pressed',String(active));
  }
 }
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||r.target.tagName==='DIALOG'||Array.from(r.addedNodes||[]).some(n=>n.nodeType===1&&(n.tagName==='DIALOG'||n.querySelector?.('dialog[open]')))))sync()});
 observer.observe(doc.body,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
 doc.addEventListener('fullscreenchange',sync);sync();
}
