export const heroes=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
export const challenges=[
 {id:'first-serve',title:'성문을 여는 첫 서브',detail:'스토리 1스테이지 공북문에서 승리',stage:1,reward:'아요 · 스토리 주인공 선택'},
 {id:'river-heart',title:'남강처럼 단단한 마음',detail:'스토리 2스테이지 남강에서 승리',stage:2,reward:'논개 · 모든 모드에서 선택'},
 {id:'market-friend',title:'어서오소, 새로운 친구!',detail:'스토리 3스테이지 중앙시장에서 승리',stage:3,reward:'오소 · 모든 모드에서 선택'},
 {id:'insert-friend',title:'계속되는 한 판',detail:'스토리 4스테이지 파워덕질에서 승리',stage:4,reward:'파워덕질 · 모든 모드에서 선택'},
 {id:'jinju-defender',title:'진주성을 밝힌 승부',detail:'스토리 5스테이지 미디어아트에서 승리',stage:5,reward:'김시민 장군 · 모든 모드에서 선택'},
 {id:'deathmatch',title:'데스매치',detail:'서로 다른 캐릭터 2명으로 스토리 5스테이지를 각각 난이도 3 이상으로 클리어',reward:'타이틀 메뉴 · 데스매치'},
 {id:'all-journeys',title:'여섯 빛깔 진주 한 바퀴',detail:'여섯 주인공의 기본 엔딩을 모두 해금',all:true,reward:'최종 엔딩 · 다 같이 진주 한 바퀴'}
];
const FULL_STORY=31;
export function normalizeSave(raw={}){
 const cleared=Math.max(0,Math.min(5,raw.cleared|0)),routes={},endingStages={},hardRoutes={},deathmatchRoutes={};
 for(const id of heroes){
  routes[id]=Math.max(0,Math.min(5,raw.routes?.[id]|0));
  hardRoutes[id]=(raw.hardRoutes?.[id]|0)&FULL_STORY;
  deathmatchRoutes[id]=((raw.deathmatchRoutes?.[id]|0)|hardRoutes[id]|(raw.endingStages?.[id]|0))&FULL_STORY;
  endingStages[id]=raw.endingStages?(raw.endingStages[id]|0)&FULL_STORY:routes[id]===5?FULL_STORY:0;
 }
 if(!raw.routes){routes.hamo=cleared;if(!raw.endingStages&&cleared===5)endingStages.hamo=FULL_STORY;}
 const masterRoutes=Object.fromEntries(heroes.map(id=>[id,(raw.masterRoutes?.[id]|0)&FULL_STORY]));
 const previousHard=(raw.miniBasic|0)&FULL_STORY;
 const miniHard=((raw.miniHard|0)|(raw.minigameUnlockVersion===2?0:previousHard))&FULL_STORY;
 const miniBasic=previousHard|miniHard|Object.values(deathmatchRoutes).reduce((total,mask)=>total|mask,0);
 const finishes=Object.fromEntries(heroes.map(id=>[id,raw.finishes?.[id]??(masterRoutes[id]===31?5:hardRoutes[id]===31?4:deathmatchRoutes[id]===31?3:0)]));
 return {finishes,runs:{...raw.runs},basicEndingSeen:raw.basicEndingSeen===true,cleared:Math.max(cleared,...Object.values(routes)),wins:Math.max(0,raw.wins|0),routes,endingStages,hardRoutes,deathmatchRoutes,masterRoutes,miniBasic,miniHard,minigameUnlockVersion:2};
}
export const minigameHosts=['hamo','nongae','oso','powerduk','kimsimin'];
export const minigameCharacterSelectUnlocked=(save,index)=>save.hardRoutes[minigameHosts[index]]===FULL_STORY;
export const deathmatchUnlocked=save=>heroes.filter(id=>save.finishes[id]>=3).length>=2;
export const masterRewardsUnlocked=(save,id)=>save.finishes[id]>=5;
export const masterTitleUnlocked=save=>heroes.every(id=>masterRewardsUnlocked(save,id));
// One shared real-time match clock for story, CPU, deathmatch and card adventure.
export const storySpeed=difficulty=>difficulty===5?1.5:difficulty===4?1.2:1;
export const endingUnlocked=(save,id)=>save.finishes[id]>=3||save.endingStages[id]===FULL_STORY;
export function storyResumeStage(save,id,death=false){return save.runs[(death?'d':'s')+id]?.next??0}
export function assessWin(save,id,stage,difficulty,target,story,death){
 const key=(death?'d':'s')+id,prev=story&&stage>0?save.runs[key]:null;
 const sequential=story&&(stage===0||prev?.next===stage);
 const level=Math.min(difficulty,prev?.level??difficulty),score=death?null:Math.min(target,prev?.score??target);
 const paid=death||target>=10,eligible=death||score>=10;
 const full=sequential&&stage===4&&eligible;
 if(story){
  if(sequential&&stage<4)save.runs[key]={next:stage+1,level,score};
  else if(stage===4)delete save.runs[key]
 }
 return {level,score,paid,full,ending:full&&level>=3,draw:paid&&(!story||stage!==4||full)}
}
export const finalEndingUnlocked=save=>heroes.every(id=>endingUnlocked(save,id));
export const endingStageCount=(save,id)=>Array.from({length:5},(_,i)=>i).filter(i=>save.endingStages[id]&(1<<i)).length;
export function recordStoryWin(save,id,stage,difficulty,target,run=assessWin(save,id,stage,difficulty,target,true,false)){
 if(!run.paid)return;
 if(run.full)save.finishes[id]=Math.max(save.finishes[id],run.level);
 const bit=1<<stage;
 save.routes[id]=Math.max(save.routes[id],stage+1);
 save.cleared=Math.max(save.cleared,stage+1);
 if(run.ending)save.endingStages[id]=FULL_STORY;
 if(difficulty>=3){save.miniBasic|=bit;save.deathmatchRoutes[id]|=bit;}
 if(difficulty>=4){save.miniHard|=bit;save.hardRoutes[id]|=bit;}
 if(difficulty>=5)save.masterRoutes[id]|=bit;
}
export function available(save,id,story=false){if(id==='hamo')return true;if(id==='ayo')return !story||save.cleared>=1;return save.cleared>=heroes.indexOf(id)}
export function opponentFor(hero,opponent){return hero===opponent?'hamo':opponent}
export function achieved(save,challenge){
 if(challenge.id==='deathmatch')return deathmatchUnlocked(save);
 if(challenge.all)return finalEndingUnlocked(save);
 return save.cleared>=challenge.stage;
}

// Slot 0 is the best team medal, 1..5 are the actual rivals, 6 is the finisher.
export function medalColumn(save,id,stages){
 const best=(hero,i)=>save.masterRoutes[hero]&(1<<i)?4:save.hardRoutes[hero]&(1<<i)?3:save.deathmatchRoutes[hero]&(1<<i)?2:0;
 const complete=hero=>save.finishes[hero]>=3?save.finishes[hero]-1:0;
 const team=Math.min(...heroes.map(complete)),own=complete(id);
 return [{id:null,rank:team>=2?team+3:0},...stages.map((s,i)=>({id:opponentFor(id,s.opponent),rank:best(id,i)})),{id,rank:own>=2?own:0}];
}
