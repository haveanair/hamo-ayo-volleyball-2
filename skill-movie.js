// Use a fresh game engine for the same real masked demo replay used by the
// album. Never advance the campaign's existing engine.
import {stages} from './story.js';
export function prepareSkillMovie(createCore,hero,gold=false){
 const court=hero==='hamo'?0:stages.findIndex(s=>s.opponent===hero);
 if(court<0)return null;
 const core=createCore();core.demo(court+1);
 // The first court alternates Hamo / Ayo on the same fresh instance.
 if(hero==='ayo')core.demo(1);
 const flag=gold?8388608:0;
 let steps=0;while(!core.get(17,0)&&steps++<800)core.step(flag,flag);
 if(!core.get(17,0)||core.get(19,0)!==(hero==='hamo'?0:1))return null;
 return {core,court};
}
