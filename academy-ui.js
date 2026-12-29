import {MenuPercussion} from './menu-percussion.js?v=18';
import {typeOwnerSpeech,finishOwnerSpeech,cancelOwnerSpeech} from './owner-speech.js?v=20261228-academy12';
import {finaleCopy,finaleSeen,markFinaleSeen,FINALE_ART,FINALE_PAGES} from './academy-finale.js?v=20261228-academy11';
import {academyCopy,readAcademy,beginAcademy,academyHref,academyUnlocked,academyCanClaim,academyRewardCard,markAcademyBonus,TOTAL} from './academy-flow.js?v=20261228-academy15';
import {syncFullscreenGlyph,guideLines} from './academy-guide.js?v=20261228-academy8';
import {getPreferredLocale} from './locale-entry.js';
import {setDocumentLocale} from './i18n.js';
import {Artwork} from './art.js';
import {Sound} from './audio.js?v=20261228-academy8';
import {AcademyMusic,academyHost,academyEntryHost,academyFullscreenDocument} from './academy-music.js?v=20261228-academy14';
import {COUNTER_CUE_FILES} from './minigames/counter-cues.js?v=15';
import {readBook,announce} from './album-ui.js?v=20261228-academy13';
const inherited=academyHost();
if(inherited){inherited.returnToLobby()}else{
const entryHost=academyEntryHost();
const locale=setDocumentLocale(document,getPreferredLocale(localStorage,'ko')),c=academyCopy(locale),by=id=>document.getElementById(id),sound=entryHost?.voice||new Sound(),practiceSound=new Sound();
let state=readAcademy(),busy=false,frame=null,finalePage=0,finaleDone=finaleSeen();
let entryCueWaiting=false,entryCueTimer=0,entrySpeech=null;
const finale=finaleCopy(locale),finaleImages=new Map(),rewardArt=new Artwork(),rewardImages=new Map();
function warmRewardCard(n){if(!Number.isInteger(n))return null;if(rewardImages.has(n))return rewardImages.get(n);const img=new Image(),key=n<72?'sample-'+n:'ur-'+n;const pending=new Promise(resolve=>{img.onload=()=>{rewardArt.images.set(key,img);resolve(true)};img.onerror=()=>{rewardImages.delete(n);resolve(false)}});rewardImages.set(n,pending);img.src='cards/'+n+(n<24?'.png':'.webp');return pending}
function warmNextReward(){if(!state||state.claimed)return;const candidate=academyRewardCard(readBook(),{...state,step:TOTAL});if(candidate!==undefined)warmRewardCard(candidate)};
sound.academyMusicExternal=true;sound.musicEnabled=false;practiceSound.academyMusicExternal=true;practiceSound.musicEnabled=false;
function voiceLevels(){try{const v=JSON.parse(localStorage.getItem('hamo-ayo-web.sound-levels')||'{}');const ml=Number.isFinite(v.music)?Math.max(0,Math.min(1,v.music/100)):1,fx=Number.isFinite(v.effects)?Math.max(0,Math.min(1,v.effects/100)):1;sound.setLevels(ml,fx);practiceSound.setLevels(ml,fx)}catch{}}
voiceLevels();
const ownerVoice=(character,index)=>sound.shopVoice(character,index);
const speak=line=>{const speech=typeOwnerSpeech(by('academy-speech'),line,ownerVoice,{active:()=>!lobby.hidden&&!busy,defer:entryCueWaiting});if(entryCueWaiting)entrySpeech=speech;return speech};
const unlockVoice=()=>{if(sound.ctx?.state!=='running')void sound.unlock();if(sound.ctx&&!practiceSound.ctx)practiceSound.ctx=sound.ctx};
function warmPracticeAudio(){unlockVoice();if(!practiceSound.ctx)return;for(const file of COUNTER_CUE_FILES)void practiceSound.loadClip(file)}
function finaleImage(src){
 if(!finaleImages.has(src)){const img=new Image();img.src=src;img.decode?.().catch(()=>{});finaleImages.set(src,img)}
 return finaleImages.get(src)
}
const showingFinale=()=>state?.step===TOTAL&&!finaleDone;
const fullDoc=academyFullscreenDocument();
const menuPercussion=entryHost?.percussion||new MenuPercussion();
const music=entryHost?.theme||new AcademyMusic(),lobby=document.querySelector('main.academy'),fullButton=by('academy-full');
if(!entryHost?.theme){music.audio.id='academy-theme';music.audio.hidden=true;document.body.append(music.audio)}
// The title already played the entry cue. Do not trigger any other percussion.
// The parent owns the actual WebAudio source / HTMLAudio fallback. Wait only
// for that cue, including its possible 700-ms decode/activation fallback.
function entryGongGate(p,onReady){
 if(!p||!Number.isFinite(p.last?.gong)||typeof p.now!=='function'||!p.level?.())return false;
 const started=p.last.gong,token=p.serial?.gong,a=p.audio?.gong;
 const elapsed=()=>p.now()-started;
 const duration=Number(p.buffers?.gong?.duration||a?.duration||0);
 const limit=Math.min(6000,Math.max(4500,Number.isFinite(duration)?duration*1000+800:4500));
 const playing=()=>Boolean(p.nodes?.gong||a&&!a.paused&&!a.ended);
 const waiting=()=>p.serial?.gong===token&&p.level()!==0&&elapsed()<limit&&(elapsed()<700||playing());
 if(!waiting())return false;
 const check=()=>{if(!entryCueWaiting)return;if(waiting())entryCueTimer=setTimeout(check,25);else{entryCueTimer=0;if(p.serial?.gong===token&&playing()&&(elapsed()>=limit||p.level()===0))p.cancel?.('gong');onReady()}};
 entryCueTimer=setTimeout(check,25);return true;
}
function cancelEntryCue(){const pending=entryCueWaiting;clearTimeout(entryCueTimer);entryCueTimer=0;entryCueWaiting=false;entrySpeech=null;if(pending)cancelOwnerSpeech(by('academy-speech'),{reveal:true})}
function beginEntryCue(){
 entryCueWaiting=entryGongGate(entryHost?.percussion,()=>{
  entryCueWaiting=false;for(const id of ['academy-start','academy-replay','academy-finale-skip'])by(id).disabled=false;
  const speech=entrySpeech;entrySpeech=null;
  if(!lobby.hidden&&!busy&&(!entryHost||entryHost.owns(window)))speech?.start();
 });
 if(entryCueWaiting)for(const id of ['academy-start','academy-replay','academy-finale-skip'])by(id).disabled=true;
}
function returnToLobby(){
 if(frame){const previous=frame;frame=null;previous.remove();}
 lobby.hidden=false;fullButton.hidden=false;
 state=readAcademy();finaleDone=finaleDone||finaleSeen();render();music.sync();by('academy-start').focus({preventScroll:true});
}
function removeLesson(){if(frame){const previous=frame;frame=null;previous.remove()}}
function nextLesson(){removeLesson();state=readAcademy();if(state?.step<TOTAL)openLesson();else returnToLobby()}
function openLesson(){
 if(frame||!state||state.step>=TOTAL)return;
 if(state.step>=4)warmNextReward();
 if(state.step===3)warmPracticeAudio();
 music.start();cancelOwnerSpeech(by('academy-speech'));lobby.hidden=true;fullButton.hidden=true;
 frame=document.createElement('iframe');frame.className='academy-lesson-frame';
 frame.title=c.title;frame.allow='autoplay; fullscreen; gamepad';frame.allowFullscreen=true;
 const lessonFrame=frame;lessonFrame.addEventListener('load',()=>{if(frame===lessonFrame&&!document.hidden)try{lessonFrame.contentWindow.focus()}catch{}});lessonFrame.src=academyHref(state.step)+'&jing=20&counter=15';document.body.append(lessonFrame);
}
window.__academyHost={returnToLobby,nextLesson,fullscreenDocument:()=>fullDoc,resumeMusic:()=>{music.start();unlockVoice()},ownerVoice,practiceSound,warmPracticeAudio,menuPercussion};
for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>{music.start();unlockVoice()},{passive:true,capture:true});
window.addEventListener('storage',e=>{if(e.key==='hamo-ayo-web.sound-levels'||e.key===null){music.updateVolume();voiceLevels()}});
document.addEventListener('visibilitychange',()=>music.sync());
window.addEventListener('pagehide',()=>{cancelEntryCue();practiceSound.stopVoices();if(!entryHost?.theme)music.stop()});
window.addEventListener('pageshow',()=>music.sync());
sound.musicEnabled=false;
const fullLabels={ko:['전체 화면','전체 화면 해제'],en:['Fullscreen','Exit fullscreen'],ja:['全画面','全画面解除'],'zh-Hans':['全屏','退出全屏'],'zh-Hant':['全螢幕','退出全螢幕']};
function syncFull(){const active=Boolean(fullDoc.fullscreenElement||document.fullscreenElement);syncFullscreenGlyph(fullButton,active,(fullLabels[locale]||fullLabels.en)[Number(active)])}
fullButton.onclick=async()=>{try{if(fullDoc.fullscreenElement)await fullDoc.exitFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else await fullDoc.documentElement.requestFullscreen()}catch{}syncFull()};document.addEventListener('fullscreenchange',syncFull);if(fullDoc!==document){fullDoc.addEventListener('fullscreenchange',syncFull);window.addEventListener('pagehide',()=>fullDoc.removeEventListener('fullscreenchange',syncFull),{once:true})}syncFull();
function exitTitle(toMini=false){cancelEntryCue();music.stop();if(entryHost){window.parent.postMessage(toMini?'academy:minigames':'academy:return',location.origin)}else location.href=toMini?'minigames/':'./'}
by('academy-home').onclick=e=>{e.preventDefault();exitTitle()};by('academy-mini').onclick=e=>{e.preventDefault();exitTitle(true)};
by('academy-title').textContent=c.title;by('academy-coach').textContent=c.coach;by('academy-home').textContent=c.home;by('academy-mini').textContent=c.mini;by('academy-replay').textContent=c.replay;
if(locale!=='ko')by('academy-logo').src='assets/brand/title-logo-en.png';
function render(){
 const done=academyUnlocked(),idx=state?.step??0,complete=idx===TOTAL,available=complete&&academyCanClaim(readBook(),state);
 if(available)warmNextReward();
 const teaser=showingFinale();
 lobby.classList.toggle('finale-guide',teaser);
 lobby.classList.toggle('finale-climax',teaser&&finalePage===FINALE_PAGES-1);
 by('academy-finale').hidden=!teaser;
 by('academy-finale-skip').hidden=!teaser;
 if(teaser){
  const [heading,speech,captions]=finale.pages[finalePage];
  by('academy-title').textContent=heading;
  speak(speech);
  by('academy-finale-count').textContent=finale.count+' '+(finalePage+1)+' / '+FINALE_PAGES;
  const art=by('academy-finale-art');art.classList.toggle('cards',finalePage===3);
  art.replaceChildren(...FINALE_ART[finalePage].map((src,i)=>{
   const f=document.createElement('figure'),img=finaleImage(src),cap=document.createElement('figcaption');
   img.alt=captions[i];cap.textContent=captions[i];f.append(img,cap);return f;
  }));
  // Decode only the next page while the player reads; never during lessons.
  for(const src of FINALE_ART[finalePage+1]||[])finaleImage(src);
  by('academy-start').textContent=finalePage===FINALE_PAGES-1?finale.finish:finale.next;
  const shortcut=document.createElement('span');shortcut.className='academy-key-shortcut';shortcut.textContent=' · Space';shortcut.setAttribute('aria-hidden','true');by('academy-start').append(shortcut);
  by('academy-start').setAttribute('aria-keyshortcuts','Space Enter');
  by('academy-home').hidden=false;by('academy-replay').hidden=true;by('academy-mini').hidden=true;
  by('academy-finale-skip').textContent=finale.skip;return;
 }
 by('academy-start').removeAttribute('aria-keyshortcuts');
 by('academy-title').textContent=complete?c.finish:c.title;
 speak(guideLines(complete?(available?c.bridge[5]+' '+(done?c.repeatDone:c.firstDone):c.done):state?c.tip[idx]:c.intro));
 by('academy-start').textContent=complete?(available?c.reward:c.home):state?c.resume:c.go;
 by('academy-replay').hidden=!state&&!done;by('academy-mini').hidden=!done;
 // After claiming the graduation reward, the primary button itself returns to title.
 by('academy-home').hidden=complete&&!available;
}
function finishFinale(){finaleDone=true;markFinaleSeen();finaleImages.clear();by('academy-finale-art').replaceChildren();render();by('academy-start').focus({preventScroll:true})}
by('academy-finale-skip').onclick=()=>{if(!entryCueWaiting&&showingFinale())finishFinale()};
window.addEventListener('keydown',e=>{
 if(frame||busy||entryCueWaiting||!showingFinale()||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'||e.code==='Enter'&&(!e.target.closest?.('button,a')||e.target===by('academy-start'))){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)by('academy-start').click()}
},true);
by('academy-start').onclick=()=>{
 if(busy||entryCueWaiting)return;
 if(showingFinale()){if(finishOwnerSpeech(by('academy-speech')))return;if(finalePage===FINALE_PAGES-1)finishFinale();else {finalePage++;render();by('academy-start').focus({preventScroll:true})}return;}
 if(state?.step===TOTAL){
  if(!academyCanClaim(readBook(),state)){exitTitle();return}
  cancelOwnerSpeech(by('academy-speech'));busy=true;by('academy-start').disabled=true;void sound.unlock();const draw=markAcademyBonus(readBook());
  if(draw.error){by('academy-notice').textContent=locale==='ko'?'저장 공간을 확인한 뒤 다시 시도하세요.':'Save unavailable. Please retry.';busy=false;by('academy-start').disabled=false;return}
  state=readAcademy();const finish=()=>{busy=false;by('academy-start').disabled=false;render()};try{if(draw.ids.length){const pending=warmRewardCard(draw.ids[0]);announce(rewardArt,draw,[],finish,n=>sound.cardDraw(n<24?'N':n<48?'R':n<72?'SR':'UR','acquire'),{singleDirect:true,assetReady:pending});}else finish()}catch(e){console.error('Academy reward display',e);finish()}
  return;
 }
 if(!state)state=beginAcademy();openLesson();
};
by('academy-replay').onclick=()=>{
 // A replay is an explicit new attempt: retain earned album cards and unlocks, but
 // replace only this tab's tutorial progress, then immediately enter lesson one.
 if(busy||frame||entryCueWaiting)return;
 try{state=beginAcademy();rewardImages.clear();rewardArt.images.clear();by('academy-notice').textContent='';render();openLesson()}
 catch{by('academy-notice').textContent=locale==='ko'?'저장 공간을 확인한 뒤 다시 시도하세요.':'Save unavailable. Please retry.'}
};
beginEntryCue();render();
// Start immediately when autoplay is permitted; the title-owned media is
// already playing, and direct-entry browsers may still require a gesture.
music.start();unlockVoice();

}
