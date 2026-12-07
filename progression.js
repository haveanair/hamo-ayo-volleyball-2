export const heroes=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
export const challenges=[
 {id:'first-serve',title:'성문을 여는 첫 서브',detail:'스토리 1스테이지 공북문에서 승리',stage:1,reward:'아요 · 스토리 주인공 선택'},
 {id:'river-heart',title:'남강처럼 단단한 마음',detail:'스토리 2스테이지 남강에서 승리',stage:2,reward:'논개 · 모든 모드에서 선택'},
 {id:'market-friend',title:'어서오소, 새로운 친구!',detail:'스토리 3스테이지 중앙시장에서 승리',stage:3,reward:'오소 · 모든 모드에서 선택'},
 {id:'insert-friend',title:'계속되는 한 판',detail:'스토리 4스테이지 파워덕질에서 승리',stage:4,reward:'파워덕질 · 모든 모드에서 선택'},
 {id:'jinju-defender',title:'진주성을 밝힌 승부',detail:'스토리 5스테이지 미디어아트에서 승리',stage:5,reward:'김시민 장군 · 모든 모드에서 선택'},
 {id:'all-journeys',title:'여섯 빛깔 진주 한 바퀴',detail:'여섯 주인공으로 각각 스토리 완주',all:true,reward:'모든 주인공의 엔딩 추억 완성'}
];
export function normalizeSave(raw={}){const cleared=Math.max(0,Math.min(5,raw.cleared|0)),routes={};for(const id of heroes)routes[id]=Math.max(0,Math.min(5,raw.routes?.[id]|0));if(!raw.routes)routes.hamo=cleared;return {cleared:Math.max(cleared,...Object.values(routes)),wins:Math.max(0,raw.wins|0),routes}}
export function available(save,id,story=false){if(id==='hamo')return true;if(id==='ayo')return !story||save.cleared>=1;return save.cleared>=heroes.indexOf(id)}
export function opponentFor(hero,opponent){return hero===opponent?'hamo':opponent}
export function achieved(save,challenge){return challenge.all?heroes.every(id=>save.routes[id]>=5):save.cleared>=challenge.stage}
