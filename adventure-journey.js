// Physical court remains 0..4 for WASM, art and music; logical stage never
// wraps. Persistent run resources are not recreated when the course loops.
export const REGULAR_STAGES=5,REGULAR_MATCHES=15,ENDLESS_GROWTH=1.8;
const TARGETS=[500,1000,2000,4000,8000], LEVEL=[0,.48,.72,1,1.5,2];
const MAX_TARGET=Math.floor(Number.MAX_SAFE_INTEGER/64);
export const runStageNumber=(run,court=0)=>run?.endlessStage||court+1;
export const runMatchKey=(run,court=0)=>(runStageNumber(run,court)-1)*3+(run.leg||0);
export function runTarget(run,court){
 const n=runStageNumber(run,court),level=LEVEL[run.level]||1,leg=run.leg;
 if(n<=REGULAR_STAGES)return Math.round(TARGETS[court]*[.6,.8,1.16][leg]*level);
 const boss=Math.min(MAX_TARGET,TARGETS[4]*1.16*level*ENDLESS_GROWTH**(n-5));
 return Math.round(boss*[.62,.80,1][leg]);
}
export function nextRunMatch(run,court,{beginEndless=false,shuffle}={}){
 if(beginEndless){
  if(!run.regularComplete||run.endlessStage||run.test||run.direct||court!==4||run.leg!==2||!run.s?.won)return null;
  run.endlessStage=6;run.endlessEnded=false;run.bosses=shuffle();court=0;run.leg=0;run.shop=false;
 }else{
  if(!run.s?.won)return null;
  if(!run.endlessStage&&court===4&&run.leg===2)return null;
  run.leg++;
  run.shop=run.leg<3;
  if(!run.shop){
   run.leg=0;court=(court+1)%5;
   if(run.endlessStage){run.endlessStage++;if(court===0)run.bosses=shuffle()}
  }
 }
 // Stage blessings and awakenings survive the first two transitions, and
 // expire only before the next court. Match-scoped tickets/seals keep their
 // established behavior; awakening activation is reset by session().
 if(run.leg===0){run.boost=[-1,-1];run.boostLocked=false}
 Object.assign(run,{ticket:false,sacrificeChance:0,sacrificeHeart:0,revivalBonus:null,note:'',sold:0,offer:[],sealedBoss:run.shop?run.sealedBoss:null});
 return court;
}
export function freshAdventureStats(){return {reached:0,cleared:0,chain:0,best:null,last:null,fresh:[],total:0,wins:0}}
function stats(run){return run.stats??=freshAdventureStats()}
export function equippedSnapshot(deck,upgrades=[]){
 return (deck||[]).map(id=>({id,level:upgrades.filter(n=>n===id).length}))
}
export function markMatchStarted(run,court){
 const v=stats(run),n=runStageNumber(run,court);v.reached=Math.max(v.reached,n);
 v.last={stage:n,leg:run.leg+1,cards:equippedSnapshot(run.s?.deck||run.deck,run.s?.upgrades||run.upgrades)}
}
export function recordRunRally(run,court,result,chain=0){
 const v=stats(run);v.chain=Math.max(v.chain,Number(chain)||0);
 if(!result||!Number.isFinite(result.score)||result.score<=0)return;
 if(!v.best||result.score>v.best.score)v.best={score:result.score,form:result.h.name,stage:runStageNumber(run,court),leg:run.leg+1,cards:equippedSnapshot(run.s?.deck||run.deck,run.s?.upgrades||run.upgrades)};
}
export function noteRunForms(run,learned){
 const v=stats(run);for(const f of learned?.fresh||[])if(!v.fresh.includes(f.id))v.fresh.push(f.id);
}
export function recordMatchResult(run,court,s){
 const v=stats(run);markMatchStarted(run,court);
 for(const result of s.history||[])recordRunRally(run,court,result);
 if(!s.won)return;
 const key=runMatchKey(run,court);
 if(!run.results[key]){
  const best=s.history.reduce((a,b)=>a.score>=b.score?a:b,{score:0,h:{name:''}});
  run.results[key]={total:s.total,best};
  v.total+=s.total;v.wins++;
 }
 if(run.leg===2)v.cleared=Math.max(v.cleared,runStageNumber(run,court));
}
export function snapshotAdventure(run){
 const v=stats(run),copy=JSON.parse(JSON.stringify(v));
 return {...copy,hero:run.hero,level:run.level,endless:!!run.endlessStage,coins:run.coins||0};
}
export function rollUnlocked(log,heroes){
 return !!(log?.rollUnlocked||log?.all||heroes.some(id=>[3,4,5].some(n=>log?.[id+n]?.times>0)));
}
export function storeEndlessBest(log,run){
 const snap=snapshotAdventure(run);if(!snap.endless||!run.regularComplete||run.test||run.preview||run.direct)return null;
 const key=run.hero+run.level,records=log.endless??={},old=records[key];
 if(!old||snap.cleared>old.cleared||(snap.cleared===old.cleared&&(snap.reached>old.reached||(snap.reached===old.reached&&snap.total>old.total))))records[key]=snap;
 return snap;
}

// One player-facing record per character/difficulty. Legacy 5-stage records
// remain valid unlock evidence; they are never replaced with an invented deck.
export function displayedRunRecord(log,key){
 const latest=log?.records?.[key],endless=log?.endless?.[key],old=log?.[key];
 const legacy=old?.times>0?{reached:5,cleared:5,total:old.best||0,last:{stage:5,leg:3,cards:equippedSnapshot(old.deck||[])},legacy:true}:null;
 return [latest,endless,legacy].filter(Boolean).reduce((best,v)=>!best||betterRun(v,best)?v:best,null);
}
function betterRun(a,b){return a.reached>b.reached||(a.reached===b.reached&&(a.cleared>b.cleared||(a.cleared===b.cleared&&a.total>b.total)))}
export function storeRunBest(log,run){
 if(run.test||run.preview||run.direct||!run.stats?.reached)return null;
 const snap=snapshotAdventure(run),key=run.hero+run.level,old=displayedRunRecord(log,key);
 if(!old||betterRun(snap,old)||(old.legacy&&snap.reached===old.reached&&snap.cleared===old.cleared&&snap.total===old.total))(log.records??={})[key]=snap;
 return snap;
}
