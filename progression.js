export const heroes=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
export const challenges=[
 {id:'first-serve',title:'성문을 여는 첫 서브',detail:'스토리 1스테이지 공북문에서 승리',stage:1,reward:'아요 · 스토리 주인공 선택'},
 {id:'river-heart',title:'남강처럼 단단한 마음',detail:'스토리 2스테이지 남강에서 승리',stage:2,reward:'논개 · 모든 모드에서 선택'},
 {id:'market-friend',title:'어서오소, 새로운 친구!',detail:'스토리 3스테이지 중앙시장에서 승리',stage:3,reward:'오소 · 모든 모드에서 선택'},
 {id:'insert-friend',title:'계속되는 한 판',detail:'스토리 4스테이지 파워덕질에서 승리',stage:4,reward:'파워덕질 · 모든 모드에서 선택'},
 {id:'jinju-defender',title:'진주성을 밝힌 승부',detail:'스토리 5스테이지 미디어아트에서 승리',stage:5,reward:'김시민 장군 · 모든 모드에서 선택'},
 {id:'deathmatch',title:'데스매치',detail:'아무 캐릭터의 기본 엔딩을 마지막 대사까지 한 번 보기',basicEnding:true,reward:'타이틀 메뉴 · 데스매치'},
 {id:'all-journeys',title:'여섯 빛깔 진주 한 바퀴',detail:'여섯 주인공의 기본 엔딩을 모두 해금',all:true,reward:'최종 엔딩 · 다 같이 진주 한 바퀴'}
];
const FULL_STORY=31;
export function normalizeSave(raw={}){
 const cleared=Math.max(0,Math.min(5,raw.cleared|0)),routes={},endingStages={},hardRoutes={};
 for(const id of heroes){
  routes[id]=Math.max(0,Math.min(5,raw.routes?.[id]|0));
  hardRoutes[id]=(raw.hardRoutes?.[id]|0)&FULL_STORY;
  endingStages[id]=raw.endingStages?(raw.endingStages[id]|0)&FULL_STORY:routes[id]===5?FULL_STORY:0;
 }
 if(!raw.routes){routes.hamo=cleared;if(!raw.endingStages&&cleared===5)endingStages.hamo=FULL_STORY;}
 const miniBasic=(raw.miniBasic|0)&FULL_STORY,miniHard=(raw.miniHard|0)&FULL_STORY;
 return {basicEndingSeen:raw.basicEndingSeen===true,cleared:Math.max(cleared,...Object.values(routes)),wins:Math.max(0,raw.wins|0),routes,endingStages,hardRoutes,miniBasic:miniBasic|miniHard,miniHard};
}
export const minigameHosts=['hamo','nongae','oso','powerduk','kimsimin'];
export const minigameCharacterSelectUnlocked=(save,index)=>save.hardRoutes[minigameHosts[index]]===FULL_STORY;
export const storySpeed=difficulty=>difficulty===5?2:difficulty===4?1.5:1;
export const endingUnlocked=(save,id)=>save.endingStages[id]===FULL_STORY;
export function storyResumeStage(save,id){
 const latest=Math.min(save.routes[id],4);
 for(let stage=0;stage<latest;stage++){
  if((save.endingStages[id]&(1<<stage))===0)return stage;
 }
 return latest;
}
export const finalEndingUnlocked=save=>heroes.every(id=>endingUnlocked(save,id));
export const endingStageCount=(save,id)=>Array.from({length:5},(_,i)=>i).filter(i=>save.endingStages[id]&(1<<i)).length;
export function recordStoryWin(save,id,stage,difficulty,target){
 const bit=1<<stage;
 save.routes[id]=Math.max(save.routes[id],stage+1);
 save.cleared=Math.max(save.cleared,stage+1);
 if(difficulty>=3&&target>=10)save.endingStages[id]|=bit;
 if(difficulty>=4){save.miniBasic|=bit;save.hardRoutes[id]|=bit;}
 if(difficulty>=5)save.miniHard|=bit;
}
export function available(save,id,story=false){if(id==='hamo')return true;if(id==='ayo')return !story||save.cleared>=1;return save.cleared>=heroes.indexOf(id)}
export function opponentFor(hero,opponent){return hero===opponent?'hamo':opponent}
export function achieved(save,challenge){
 if(challenge.basicEnding)return save.basicEndingSeen;
 if(challenge.all)return finalEndingUnlocked(save);
 return save.cleared>=challenge.stage;
}
