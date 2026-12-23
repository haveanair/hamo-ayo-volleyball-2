import {Sound} from '../audio.js?v=20261223-r79';
import {bindLogoVoice} from '../logo-voice.js?v=20261223-r79';
const sound=new Sound();
sound.musicEnabled=false;
try{const level=JSON.parse(localStorage.getItem('hamo-ayo-web.sound-levels')||'{}').effects;if(Number.isFinite(level))sound.effectsLevel=Math.max(0,Math.min(1,level/100))}catch{}
bindLogoVoice(sound);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.stopVoices()});
