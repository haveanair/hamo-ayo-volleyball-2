// A terminal adventure report reads actual progress and never alters records,
// rewards, or the new-run resource reset. Keep paid/revival retries distinct.
export function adventureLossChoices({coins,retryCost,revivals,endless=false}){
 const retry=coins>=retryCost,revive=revivals>0,terminal=!retry&&!revive;
 return {retry,revive,terminal,endless:!!endless};
}
export function retryRecap(run,court){
 const s=run.s||{},stat=run.stats||{},target=Math.max(0,Number(s.target)||0),score=Math.max(0,Number(s.total)||0);
 const reached=Math.max(1,stat.reached||0,run.endlessStage||court+1);
 return {reached,leg:(Number(run.leg)||0)+1,wins:stat.wins||0,cleared:stat.cleared||0,total:stat.total||0,best:stat.best||null,chain:stat.chain||0,fresh:[...new Set(stat.fresh||[])],score,target,remaining:Math.max(0,target-score),tip:target>0&&score>=target*.75?'close':s.hp===0?'life':s.tries===0?'chance':'first',practice:!!(run.test||run.direct)};
}
