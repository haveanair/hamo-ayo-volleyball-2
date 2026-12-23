// Rearrange between rallies without restarting the scoring session or consuming effects.
export function canReorderMatch(run,state,{playing=true,handled=false,counting=false}={}){
 return !!(playing&&!handled&&!counting&&run?.s&&!run.s.over&&Array.isArray(run.s.deck)&&run.deck?.length>1&&[1,2,4].includes(state));
}
export function reorderMatchDeck(run,from,to,state,flags){
 if(!canReorderMatch(run,state,flags)||!Number.isInteger(from)||!Number.isInteger(to)||from===to||from<0||to<0||from>=run.deck.length||to>=run.deck.length)return false;
 const deck=run.deck;
 deck.splice(to,0,deck.splice(from,1)[0]);
 // session() normally shares the run array; preserve identity and support restored copies.
 if(run.s.deck!==deck)run.s.deck.splice(0,run.s.deck.length,...deck);
 return true;
}
export const continuingStoryWin=(mode,won,stage)=>mode==='story'&&won&&stage<4;
export const hideMiniResultExit=outcome=>outcome==='clear';
