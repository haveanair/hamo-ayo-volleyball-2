// The card album and traditional manual use exactly the same pointer gesture.
export function bindBookSwipe(binder,turn){
 binder.style.touchAction='pan-y pinch-zoom';let drag=null,ignoreClick=false;
 binder.addEventListener('pointerdown',e=>{
  ignoreClick=false;
  if(!e.isPrimary||binder.inert||e.button!==0){drag=null;return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 },true);
 binder.addEventListener('pointercancel',()=>drag=null,true);
 binder.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  if(Math.abs(dx)<Math.min(68,Math.max(32,binder.clientWidth*.09))||Math.abs(dx)<Math.abs(dy)*1.4)return;
  ignoreClick=true;e.preventDefault();turn(dx<0?1:-1);
 },true);
 binder.addEventListener('click',e=>{if(ignoreClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();ignoreClick=false}},true);
 binder.addEventListener('dragstart',e=>e.preventDefault());
}
export function clampBookPage(index,last){return Math.max(-1,Math.min(last,index))}

// Right-bound books advance from RIGHT reading page to LEFT reading page.
// The sheet on the physical left turns toward the right, about its right edge.
export function rightBoundTurnPlan(from,to,last){
 const next=to>from,oldClosed=from===-1||from===last,newClosed=to===-1||to===last;
 return {next,oldClosed,newClosed,oldSide:next?'left':'right',newSide:next?'right':'left',
  oldHinge:next?'right center':'left center',newHinge:next?'left center':'right center',
  oldAngle:next?90:-90,newAngle:next?-90:90,
  oldShift:next?-50:50,newShift:next?50:-50};
}

export function partitionBookBlocks(blocks,fits){
 const pages=[];let current=[];
 for(const block of blocks){const trial=[...current,block];if(current.length&&!fits(trial)){pages.push(current);current=[block]}else current=trial;}
 if(current.length)pages.push(current);return pages;
}
export function bookStep(index,part,count,last,delta){
 if(delta>0)return index>=0&&index<last&&part+1<count?{index,part:part+1}:{index:clampBookPage(index+1,last),part:0};
 return index>=0&&index<last&&part>0?{index,part:part-1}:{index:clampBookPage(index-1,last),part:Infinity};
}
