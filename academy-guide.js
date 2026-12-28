// Academy-only presentation helpers. No restriction on lateral controls.
export const EXPAND_PATH='M9 4H4V9 M15 4H20V9 M4 15V20H9 M15 20H20V15';
export const COLLAPSE_PATH='M4 9H9V4 M15 4V9H20 M4 15H9V20 M15 20V15H20';
export function syncFullscreenGlyph(button,active,label){
 button.querySelector('path')?.setAttribute('d',active?COLLAPSE_PATH:EXPAND_PATH);
 button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(active));
}
export const guideCopy=locale=>({'ko':['계속','낙하 지점으로 이동하면 자동 토스!'],'en':['Continue','Move to the landing mark to receive automatically.'],'ja':['続ける','落下地点へ移動すると自動でレシーブ。'],'zh-Hans':['继续','移到落点即可自动接球。'],'zh-Hant':['繼續','移到落點即可自動接球。']}[locale]||['Continue','Move to the landing mark to receive automatically.']);
export function guideLines(text){return String(text).replace(/([.!?。！？])\s*(?=\S)/gu,'$1\n');}
export function holdStart(g){
 const keys=['kickoff','at','serveAt','stageIntroUntil','counterEntranceAt'];
 g.academyStartTimes=Object.fromEntries(keys.filter(k=>Number.isFinite(g[k])).map(k=>[k,g[k]]));
 g.kickoff=Infinity;g.serveAt=Infinity;g.stageIntroUntil=Infinity;
 if(g.counterEntranceAt!==null&&Number.isFinite(g.counterEntranceAt))g.counterEntranceAt=Infinity;
 g.academyCoachPending='start';
}
export function releaseGuide(g,now){
 if(!g?.academyCoachPending)return false;
 if(g.academyCoachPending==='start'){
  const shift=now+3-g.academyStartTimes.kickoff;
  for(const [k,v] of Object.entries(g.academyStartTimes))g[k]=v+shift;
  g.countLabel=null;g.academyStartTimes=null;
 }else g.next=now+.64;
 g.last=now;g.academyCoachPending=null;return true;
}
