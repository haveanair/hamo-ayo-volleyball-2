import {MenuPercussion} from './menu-percussion.js?v=18';
import {typeOwnerSpeech,finishOwnerSpeech,cancelOwnerSpeech,ownerBlip,OWNER_CHAR_MS} from './owner-speech.js?v=20261228-academy12';
import {syncFullscreenGlyph,guideLines,guideCopy} from './academy-guide.js?v=20261228-academy8';
import {academyCopy,readAcademy,advanceAcademy,academyNeedsTutorial,academyFirstMenuCopy,academyDeckGate,ACADEMY_DECK_TARGET,ACADEMY_DECK_RALLIES,academyPracticeCards} from './academy-flow.js?v=20261228-academy15';
import {prepareSkillMovie} from './skill-movie.js?v=r105';
import {reviewLastDeck,deckReviewCopy} from './deck-review.js?v=r100';
import {adventureLossChoices,retryRecap} from './adventure-retry.js?v=r96';
import {shopDialogueTurns} from './shop-dialogue.js?v=20261228-academy13';
import {freeDeckAdvice,analyzeVisibleShop} from './deck-advisor.js?v=r95';
import {deckCoachCopy,paidCoachCopy} from './deck-coach-copy.js?v=r95';
import {canReorderMatch,reorderMatchDeck,continuingStoryWin} from './match-flow.js?v=20261223-r93';
import {ADVENTURE_RULE_LINES,setDescriptionLines,formatDescriptionParagraphs} from './description-lines.js?v=20261223-r77';
import {BOOST_NAMES,BOOST_POWER,boostCardPower,boostCardCost,boostEffectText,stageBoostEditable,toggleStageBoost,lockStageBoost} from './boost-cards.js?v=20261223-r94';
import {rewardChime} from './reward-sound.js';
import {albumTab,albumCover,inspect,readBook,reward,announce,resetBook} from './album-ui.js?v=20261228-academy13';
const ADVENTURE_UNLOCK_COUNT=20
function ownedAdventureCards(book=readBook()){return [...new Set(book.cards.filter(i=>Number.isInteger(i)&&i>=0&&i<84))].sort((a,b)=>a-b)}
function adventureUnlocked(book=readBook()){return ownedAdventureCards(book).length>=ADVENTURE_UNLOCK_COUNT}
let releaseBook=null;
function stopBookAudio(){art.stopPaper?.();art.stopCardReward?.();releaseBook?.();releaseBook=null}
function startBookAudio(d,file=CARD_BOOK_BGM_FILE){
 stopBookAudio(); sound.stopVoices();sound.setPaused(true);
 let bg;const stop=()=>{bg?.();bg=null};releaseBook=stop;
 if(sound.musicEnabled){
 const ctx=sound.ctx,url=file.startsWith('cards/')?file:'assets/audio/'+file,volume=file===JOKBO_BGM_FILE?.37:.43;
 (async()=>{
 if(!ctx)throw Error('audio');
 await ctx.resume();
 sound.bookLoops??=new Map();if(!sound.bookLoops.has(file))sound.bookLoops.set(file,fetch(url).then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)));const buffer=await sound.bookLoops.get(file);
 if(!d.open||releaseBook!==stop)return;
 const gain=ctx.createGain();gain.gain.value=volume*sound.musicLevel;gain.connect(ctx.destination);
 const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(gain);src.start();
 bg=()=>{src.stop();src.disconnect();gain.disconnect()}
 })().catch(()=>{sound.bookLoops?.delete(file);if(!d.open||releaseBook!==stop)return;const track=new Audio(url);track.loop=true;track.volume=volume*sound.musicLevel;track.play().catch(()=>{});bg=()=>track.pause()})
 }
}
async function cardLoad(ids){
 art.extractCard=tier=>sound.cardDraw(tier);
 art.stopCardReward=()=>sound.stopCardAcquire();
 art.stopPaper=()=>sound.stopCardPaper();
 art.paper=kind=>{
  if(screen!=='cardbook'&&!document.querySelector('dialog.card-popup.view[open]')||art.replaying)return;
  if(kind==='flip'||kind==='insert'||kind==='page')art.stopCardReward();
  sound.cardPaper(kind);
 };
 await Promise.all([...Array.from({length:5},(_,i)=>{const key='cards/court-'+(i+1)+'.webp';return [key,key+'?v=147']}),...ids.map(n=>[n<72?'sample-'+n:'ur-'+n,'cards/'+n+(n<24?'.png?v=147':'.webp?v=147')]),['assets/brand/card-logo.png','assets/brand/card-logo.png'],...(typeof uiLocale!=='undefined'&&uiLocale!=='ko'?[['assets/brand/title-logo-en.png','assets/brand/title-logo-en.png']]:[])].map(async ([key,url])=>{if(art.images.has(key))return;let im=new Image;im.src=url;await im.decode();art.images.set(key,im)}))
}
async function openCards(demo=false){
 if(screen!=='title')return;show('cardbook');
 const d=document.createElement('dialog');d.className='card-popup collection';document.body.append(d);const close=document.createElement('button');close.textContent=tr('타이틀로');close.onclick=()=>d.close();d.id='card-library';const full=$('fullscreen').cloneNode(true);full.id='book-full';full.classList.add('book-fullscreen');full.onclick=fullscreen;const sync=()=>{full.title=tr(document.fullscreenElement?'전체 화면 종료':'전체 화면');full.setAttribute('aria-label',full.title);full.querySelector('path').setAttribute('d',document.fullscreenElement?'M4 9H9V4 M15 4V9H20 M4 15H9V20 M15 20V15H20':'M9 4H4V9 M15 4H20V9 M4 15V20H9 M15 20H20V15')};sync();document.addEventListener('fullscreenchange',sync);d.append(close,full,' '+ tr('카드북을 열고 있어요…'));d.showModal()
 startBookAudio(d);
 let timer,finished=false;
 const finish=()=>{if(d.open){finished=true;d.close()}};
 if(demo)timer=setTimeout(finish,30000);
 d.onclose=()=>{clearTimeout(timer);document.removeEventListener('fullscreenchange',sync);stopBookAudio();d.remove();sound.setPaused(false);if(finished)completeAttractClip();else home()}
 try{
  await cardLoad(demo?Array.from({length:12},(_,i)=>72+i):readBook().cards.filter(n=>n<84));
  if(d.open){
   d.replaceChildren(close,full,albumTab(art,document.createElement('div'),demo));
   if(demo){clearTimeout(timer);timer=setTimeout(finish,12000)}
  }
 }catch(e){d.replaceChildren(close,full,' '+ tr('그림을 불러오지 못했습니다. 다시 열어 주세요.'));console.error(e)}
}
import {tracks,goalText,webProgress,webQuests} from './quests.js?v=run180';
let deathRun=false;
import {vibrationPatterns} from './vibration-patterns.js?v=glass-heavy';
const finalPreview=location.hostname==='127.0.0.1'&&location.port==='8777'&&new URLSearchParams(location.search).get('preview')==='final';
const endingPreview = new URLSearchParams(location.search).get('preview') === 'endings';
import {assessWin,medalColumn,heroes,challenges,normalizeSave,available,opponentFor,achieved,recordStoryWin,endingUnlocked,finalEndingUnlocked,endingStageCount,storySpeed,storyResumeStage,minigameHosts,minigameCharacterSelectUnlocked,deathmatchUnlocked,masterRewardsUnlocked,masterTitleUnlocked} from './progression.js?v=run180-speed120150';
import {VictoryEnding} from './ending.js?v=20261228-academy12';
import {versusEncounter,varyEncounter,deathmatchEncounter} from './versus-dialogue.js?v=court-specific-encounters';
import {installTitleMotion,drawTitleWeather} from './title-motion.js?v=20261223-r78';
import {characters,stages,encounters,victories} from './story.js?v=20261209-final-journey';
import {Artwork,trophyFinish,defaultMedalPositions,drawVolleyballCoin,volleyballCoin,collectionMedalPath,collectionTrophyPath} from './art.js?v=bounce179';
import {Sound,SHOP_BGM_FILE,CARD_BOOK_BGM_FILE,JOKBO_BGM_FILE} from './audio.js?v=20261228-academy8';
import {extraSoundEffects} from './sound-catalog.js?v=20261224-r99';
import {soundEffectLabel} from './sound-copy.js';
import {questGoalCopy,questNoticeCopy,challengeCopy} from './quest-copy.js';
import {scoreLabelCopy} from './score-copy.js';
import {bindLogoVoice} from './logo-voice.js?v=20261223-r79';
import {releaseLocale,t as translateText,message as translateMessage,localeFont} from './i18n.js';
import {mainLogoPath,applyBrandLogos} from './brand-logo.js';
import {applyEntryLocale,attachLanguagePicker} from './locale-entry.js';
import {blankJokbo,readJokbo,saveJokbo,collectJokbo,rallyJokboIds,winJokboIds,JOKBO_FORMS} from './jokbo.js?v=r91';
import {runStageNumber,runMatchKey,runTarget,nextRunMatch,freshAdventureStats,markMatchStarted,recordRunRally,noteRunForms,recordMatchResult,snapshotAdventure,rollUnlocked,storeEndlessBest,displayedRunRecord,storeRunBest} from './adventure-journey.js?v=r94';
import {openJokboBook,jokboCover,showJokboAcquisition} from './jokbo-ui.js?v=r91';
const uiLocale=applyEntryLocale(document);
import {academyHost,returnToAcademy,academyFullscreenDocument,AcademyMusic,ACADEMY_THEME} from './academy-music.js?v=20261228-academy14';
const academyC=academyCopy(uiLocale);
const percussion=academyHost()?.menuPercussion||new MenuPercussion();
const playMenuCue=kind=>percussion.play(kind);
const academyParam=new URLSearchParams(location.search).get('academy');
let academyMatchCoachUntil=0;
let academyStage=academyParam==='match'&&readAcademy()?.step===4?'match':academyParam==='deck'&&readAcademy()?.step===5?'deck':null;
if(academyParam&&(!academyStage||!academyHost()))location.replace('academy.html');
const academyBack=()=>returnToAcademy('academy.html');
const coachVoice=(ch,i)=>{const host=academyHost();if(academyStage&&host?.ownerVoice)host.ownerVoice(ch,i);else sound.shopVoice(ch,i)};
function academyCoach(lesson){
 const e=document.createElement('div');e.className='academy-app-coach';e.dataset.noTranslate='1';
 const icon=document.createElement('i');icon.setAttribute('aria-hidden','true');
 const text=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');b.textContent=academyC.coach;text.append(b,p);e.append(icon,text);return e;
}

function academyTitleLabel(node,value){if(uiLocale==='ko'&&(value==='배구아카데미-튜토리얼'||value==='배구아카데미 · 튜토리얼')){node.replaceChildren('배구아카데미',document.createElement('br'),'튜토리얼')}else node.textContent=value}
const academyMenu=document.createElement('button');academyMenu.id='title-academy';academyMenu.className='arcade-choice minor';academyMenu.innerHTML='<span class="menu-label"></span>';academyTitleLabel(academyMenu.querySelector('span'),academyC.title);academyMenu.setAttribute('aria-label',academyC.title);academyMenu.dataset.noTranslate='1';academyMenu.hidden=true;
document.getElementById('title-minigames').after(academyMenu);

function firstRunRequired(){return academyNeedsTutorial({all:document.documentElement.hasAttribute('data-all-practice')})}
const firstMenu=academyFirstMenuCopy(uiLocale);
function syncAcademyMenu(){
 const required=firstRunRequired(),title=document.getElementById('title'),start=document.getElementById('title-start');
 title.dataset.onboarding=String(required);
 const menuLabel=start.querySelector('.menu-label');
 let note=start.querySelector('.academy-first-note');
 if(required){
  const state=readAcademy();menuLabel.textContent=state?firstMenu.resume:firstMenu.start;
  if(!note){note=document.createElement('small');note.className='academy-first-note';start.append(note)}academyTitleLabel(note,firstMenu.note);
  for(const button of title.querySelectorAll('.title-actions button'))button.hidden=button!==start;
  start.setAttribute('aria-label',menuLabel.textContent+' · '+firstMenu.note);
 }else{
  note?.remove();menuLabel.textContent=tr('진주 한 바퀴');start.removeAttribute('aria-label');
  for(const id of ['title-start','title-minigames','title-cardbook','title-achievements','demo-start'])document.getElementById(id).hidden=false;
  academyMenu.hidden=false;document.querySelector('#title-minigames .menu-label').textContent=academyC.mini;
  document.getElementById('title-minigames').classList.remove('academy-entry');
 }
}

const tr=source=>translateText(source,uiLocale,{strict:true}),msg=(source,params)=>translateMessage(source,params,uiLocale,{strict:true});
applyBrandLogos(document,uiLocale);
import {CombatEffects} from './effects.js?v=cards176';
const foregroundOverlay=document.createElement('canvas');foregroundOverlay.id='portrait-foreground';foregroundOverlay.setAttribute('aria-hidden','true');document.getElementById('game').append(foregroundOverlay);
let combat=new CombatEffects(uiLocale),lastHitter=0;
const $=id=>document.getElementById(id),art=new Artwork(),sound=new Sound(),touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(academyStage){sound.academyMusicExternal=true;sound.musicEnabled=false;
 document.getElementById('show-sound-test').hidden=true;
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>academyHost()?.resumeMusic(),{passive:true});}
bindLogoVoice(sound);
// Separate persistent mastery history; no cardbook or run-state fields are modified.
let jokboBook=readJokbo();const learnedRallies=new WeakSet(),learnedMatches=new WeakSet();
function jokboUnlocked(){return fullUnlockBook()||Object.keys(jokboBook.records).length>0}
function syncJokboAccess(){const b=$('title-cardbook');if(b)b.dataset.jokboUnlocked=String(jokboUnlocked())}
function saveJokboProgress(){const ok=saveJokbo(jokboBook);let warning=$('jokbo-save-warning');if(!ok&&!warning){warning=document.createElement('output');warning.id='jokbo-save-warning';warning.setAttribute('role','alert');warning.textContent=tr('저장 공간을 사용할 수 없어 이번 실행에만 적용됩니다.');document.body.append(warning)}else if(ok)warning?.remove();return ok}
function openJokboPanel(){
 if(!jokboUnlocked()||(screen==='match'&&!handled)||lab?.inspect||lab?.destroying||lab?.settlementBusy||screen==='demo')return;
 const opener=document.activeElement;sound.unlock();clearInput();
 const d=openJokboBook({locale:uiLocale,book:jokboBook,deck:lab?.deck||[],sound,fullscreen,all:fullUnlockBook(),renderCard:paintJokboCard,inspectCard:inspectJokboCard,onChange:saveJokboProgress,onClose:()=>{stopBookAudio();sound.setPaused(false);if(screen==='title')resetTitleIdle();opener?.focus?.({preventScroll:true})}});if(d)startBookAudio(d,JOKBO_BGM_FILE);return d
}
async function inspectJokboCard(id,source,ids,locate){
 if(document.querySelector('dialog.card-popup.view[open]'))return;
 await cardLoad(ids.map(n=>n-1));if(!source.isConnected||document.querySelector('dialog.card-popup.view[open]'))return;
 const original=readBook();inspect(art,id-1,false,source,n=>locate(n+1),original,ids.map(n=>n-1));
}
function chooseCollection(){
 if(screen!=='title')return;
 if(!jokboUnlocked()){openCards();return}
 sound.unlock();const d=document.createElement('dialog');d.id='collection-choice';d.className='card-popup collection-choice';d.setAttribute('aria-label',tr('카드북'));
 const h=document.createElement('h2');h.textContent=tr('카드북');
 const close=document.createElement('button');close.className='collectionClose';close.textContent=tr('타이틀로');close.onclick=()=>d.close();
 const shelf=document.createElement('div');shelf.className='bookShelf';
 let choice=null,transitioning=false;
 const warming=cardLoad(readBook().cards.filter(n=>n<84)).catch(()=>{});
 async function select(fn,cover,needsArt=false){
  if(transitioning)return;transitioning=true;choice=fn;shelf.inert=true;close.disabled=true;
  const r=cover.getBoundingClientRect(),dx=innerWidth/2-(r.x+r.width/2),dy=innerHeight/2-(r.y+r.height/2);
  const other=[...shelf.children].find(el=>el!==cover),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:460;
  other?.animate([{opacity:1},{opacity:0}],{duration:duration*.7,fill:'forwards'});
  if(!needsArt){const curtain=document.createElement('div');curtain.className='shelfTransition';d.insertBefore(curtain,shelf);curtain.animate([{opacity:0},{opacity:1}],{duration,fill:'forwards'})}
  h.animate([{opacity:1},{opacity:0}],{duration,fill:'forwards'});close.animate([{opacity:1},{opacity:0}],{duration,fill:'forwards'});
  cover.style.zIndex='4';await cover.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration,fill:'forwards',easing:'cubic-bezier(.2,.75,.22,1)'}).finished.catch(()=>{});
  if(needsArt)await warming;if(d.open)d.close();
 }
 const western=albumCover(art,true,()=>select(()=>openCards(),western,true));western.setAttribute('aria-label',tr('진주 카드북'));
 const eastern=jokboCover(document,tr,false,()=>select(openJokboPanel,eastern));eastern.setAttribute('aria-label',tr('족보보감'));
 shelf.append(western,eastern);d.append(h,close,shelf);document.body.append(d);
 d.oncancel=e=>{if(transitioning)e.preventDefault()};d.onclose=()=>{stopBookAudio();d.remove();if(choice)choice();else{sound.setPaused(false);resetTitleIdle()}};d.showModal();startBookAudio(d);western.focus({preventScroll:true});
}
async function paintJokboCard(canvas,id){await cardLoad([id-1]);if(canvas.isConnected)paintCard(canvas.getContext('2d'),art,id-1,0,0,canvas.width,canvas.height,performance.now()/1000)}
function collectRunJokbo(found,run,score){const learned=collectJokbo(jokboBook,found,{run,score,level:run?.level,court:stage});if(learned.changed){saveJokboProgress();syncJokboAccess();noteRunForms(run,learned)}return learned}
function addJokboAccess(container){if(!container||lab?.inspect||lab?.academy)return;if(!jokboUnlocked()){if(container.classList?.contains('wallet')&&lab?.deck.length===0&&!lab.test&&labPanel.querySelector('.giftChoices')){const hint=document.createElement('small');hint.className='jokboFirstHint';hint.textContent=tr('첫 족보를 완성하면 비급이 열립니다.');container.append(hint)}return;}const button=document.createElement('button');button.type='button';button.className='jokboAccess';button.textContent=tr('족보보감');button.onclick=e=>{e.stopPropagation();openJokboPanel()};container.append(button)}
function showLearnedJokbo(found,host){if(!found?.fresh?.length)return;showJokboAcquisition({locale:uiLocale,found,sound,host});buzz(found.unlocked||found.completed?[25,50,55]:[15,35,20]);}
function previewJokboBook(){home();const sample=blankJokbo(),run={deck:[45,67,68,83,72],level:4};collectJokbo(sample,['rally-point','rally-ace','rally-wall','tech-arrangement','shape-11111'],{run,score:1536,court:1});const d=openJokboBook({locale:uiLocale,book:sample,deck:run.deck,sound,fullscreen,all:fullUnlockBook(),renderCard:paintJokboCard,inspectCard:inspectJokboCard,onChange:()=>{},onClose:()=>{stopBookAudio();sound.setPaused(false);resetTitleIdle()}});if(d)startBookAudio(d,JOKBO_BGM_FILE)}


if(touch)document.body.classList.add('touch');
const endingPlayer=new VictoryEnding($('ending'),art,sound,()=>{stage=0;home()},()=>{saved.basicEndingSeen=true;storeSave()},uiLocale);
const saveKey='hamo-ayo-web.v1';let matchDifficulty=2,matchTarget=15;const backupKey=saveKey+'.backup';
function readProgress(key){
 const raw=JSON.parse(localStorage.getItem(key));
 if(!raw||Array.isArray(raw)||typeof raw!=='object'||(!Number.isInteger(raw.cleared)&&!raw.routes))return null;
 return normalizeSave(raw);
}
function loadProgress(){
 for(const key of [saveKey,backupKey]){
  try{
   const data=readProgress(key);
   if(!data)continue;
   if(key===backupKey)try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}
   return data;
  }catch{}
 }
 return normalizeSave();
}
let saved=loadProgress();
function storeSave(reset=false){
 try{
  if(reset)localStorage.removeItem(backupKey);
  const data=JSON.stringify(saved);
  localStorage.setItem(saveKey,data);
  try{localStorage.setItem(backupKey,data)}catch{console.warn('진행 기록 백업 실패')}
  document.getElementById('save-warning')?.remove();
 }catch{
  if(document.getElementById('save-warning'))return;
  const msg=document.createElement('div');
  msg.id='save-warning';msg.setAttribute('role','alert');
  msg.style.cssText='position:fixed;top:4%;left:50%;transform:translateX(-50%);background:#fff4dd;color:#902607;padding:10px;z-index:9999;pointer-events:none';
  msg.textContent=tr('진행 기록 저장 실패 · 저장 공간과 브라우저 설정을 확인해 주세요.');
  document.body.append(msg);setTimeout(()=>msg.remove(),6500);
 }
}
let core=null,screen='loading',mode='story',stage=Math.min(saved.cleared,4),chosen=['hamo','ayo'],storyHero='hamo',replayHero='hamo',side=0,cursor=0,paused=false,handled=false,last=performance.now(),acc=0,t=0,lastPhase=0,voiceScore='',haptics=true;
const analogs=new Map();
const marketSnacks=['kimbap','tteokbokki','fruit','fishcake'];
function drawCollectible(ctx,kind,size,animation=0,snack='kimbap'){
 ctx.save();
 ctx.scale(size/28,size/28);
 ctx.lineWidth=1.4;ctx.lineJoin='round';ctx.lineCap='round';
 const path=(commands,fill,stroke)=>{
  ctx.beginPath();commands();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
 };
 const oval=(x,y,rx,ry,fill,stroke)=>path(()=>ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2),fill,stroke);
 switch(kind){
  case 0:{
   const bend=Math.sin(animation)*2;
   path(()=>{ctx.moveTo(-10,8);ctx.quadraticCurveTo(-16,-8,11,-12);ctx.quadraticCurveTo(15,8+bend,-10,8);ctx.closePath()},'#82ca52','#315638');
   path(()=>{ctx.moveTo(-13,12);ctx.quadraticCurveTo(-2,0,8,-8);ctx.moveTo(-4,3);ctx.lineTo(-6,-4);ctx.moveTo(0,-1);ctx.lineTo(7,1)},null,'#397349');
   break;
  }
  case 1:
   path(()=>{ctx.moveTo(0,-10);ctx.bezierCurveTo(5,-16,13,-9,9,-2);ctx.quadraticCurveTo(6,5,0,12);ctx.quadraticCurveTo(-8,6,-10,-3);ctx.bezierCurveTo(-13,-10,-5,-15,0,-10);ctx.closePath()},'#ffb3ca','#a94e75');
   path(()=>{ctx.moveTo(-2,7);ctx.quadraticCurveTo(-6,0,-5,-5);},null,'#ffe8f2');
   break;
  case 2:
   switch(snack){
    case 'kimbap':
     for(const [x,y] of [[-4,-4],[4,3]]){
      oval(x,y+3,7.8,6.7,'#30433b','#132721');
      oval(x,y,7.8,6.4,'#20332d','#132721');
      oval(x,y,6.1,4.8,'#fff2ce');
      oval(x-2,y+.3,1.5,1.7,'#f58138');oval(x+1.6,y-1.2,1.8,1.2,'#e6c348');
      oval(x+1,y+1.8,2,1,'#65a45a');
     }
     break;
    case 'tteokbokki':
     path(()=>{ctx.moveTo(-12,0);ctx.lineTo(-9,8);ctx.quadraticCurveTo(0,13,9,8);ctx.lineTo(12,0);ctx.closePath()},'#fff2d5','#722b29');
     oval(0,0,12,5,'#d84027','#722b29');
     ctx.lineWidth=4;path(()=>{ctx.moveTo(-7,-2);ctx.lineTo(-2,.5);ctx.moveTo(0,-3);ctx.lineTo(5,-1);ctx.moveTo(2,3);ctx.lineTo(7,2)},null,'#ffb47c');
     break;
    case 'fruit':
     oval(4,4,7.6,7.1,'#ffa63d','#9e482a');
     oval(-4,1,7.5,8,'#e65e49','#963733');
     oval(-6,-2,2,3,'#ff9b79');
     path(()=>{ctx.moveTo(-4,-5);ctx.lineTo(-3,-11);ctx.moveTo(-3,-8);ctx.quadraticCurveTo(0,-14,5,-10);ctx.quadraticCurveTo(1,-6,-3,-8);},'#80bb4c','#4b723a');
     break;
    case 'fishcake':
     path(()=>{ctx.moveTo(-10,13);ctx.lineTo(9,-12)},null,'#855032');
     path(()=>{ctx.moveTo(6,-10);ctx.quadraticCurveTo(13,-8,7,-4);ctx.lineTo(-1,-3);ctx.quadraticCurveTo(9,0,4,5);ctx.lineTo(-6,6);ctx.quadraticCurveTo(-1,8,-5,10);ctx.lineTo(-10,6);ctx.quadraticCurveTo(-11,1,-5,0);ctx.lineTo(-1,-1);ctx.quadraticCurveTo(-8,-5,-3,-8);ctx.closePath()},'#efb670','#98562f');
     path(()=>{ctx.moveTo(5,-7);ctx.lineTo(-2,-5);ctx.moveTo(3,1);ctx.lineTo(-5,4)},null,'#ffe1a0');
     break;
   }
   break;
  case 3:
   drawVolleyballCoin(ctx,art.images.get(volleyballCoin),0,0,26,animation);
   break;
  case 4:{
   const pulse=.78+.22*Math.sin(animation);
   const halo=ctx.createRadialGradient(0,0,1,0,0,15);
   halo.addColorStop(0,'#fff9b8');halo.addColorStop(.24,'#faff7bf5');
   halo.addColorStop(.53,'#d9ff5b8f');halo.addColorStop(1,'#caff4300');
   oval(0,0,15,15,halo);
   oval(0,0,4.6*pulse,4.6*pulse,'#ffffe5');
   break;
  }
 }
 ctx.restore();
}
const coinSpots=[[58,230],[100,198],[153,216],[183,185],[249,185],[279,216],[332,198],[374,230]];
let stopRetryRoulette=null;
const reelBrakeTicks=70;
const reelSpeed=.85;
function reelOffset(age,stop=null){
 if(stop===null||age<=stop)return age*reelSpeed;
 const p=Math.min(1,(age-stop)/reelBrakeTicks);
 return stop*reelSpeed+reelSpeed*reelBrakeTicks*(1-(1-p)**3)/3;
}
function skyCut(){
 const phase=core.get(17,0);
 return phase>=1&&phase<=3&&combat.masterGold?.[names()[core.get(19,0)]];
}
function spinPool(side){
 const pool=[];
 matchRewards().forEach(([name],i)=>{
  if(lab&&name==='상대 점수 −1')return;
  if(!classic&&((name==='체력 20 회복'&&core.get(44,side)>=100)||
     (name==='상대 점수 −1'&&!core.get(5,1-side))||
     (name==='필살기 게이지 MAX'&&core.get(7,side)>=10)||
     (name==='황금 초필살기'&&roulette.gold[side])))return;
  pool.push(i)
 });
 return pool
}
function consumeRouletteAttack(side){
 if(screen==='match'&&!handled&&skyCut())return false;
 if(screen!=='match'||paused)return false;
 if(handled&&side===0&&stopRetryRoulette){stopRetryRoulette();return true;}
 if(handled)return false;
 if(screen==='match'&&!paused&&roulette?.roll?.side===side&&!roulette.roll.stopping){
  const r=roulette.roll;
  r.stopping=true;r.stop=roulette.tick-r.born;r.end=roulette.tick+reelBrakeTicks;
  r.effect=r.pool[Math.floor(reelOffset(r.stop+reelBrakeTicks,r.stop))%r.pool.length];
  return true;
 }
 return false;
}

const rouletteRewards=[
 ['득점 2배','#ffd66e',1,false],
 ['상대 감속','#ed8cff',4,true],['상대 코트 결빙','#83dcff',8,true],
 ['상대 점수 −1','#ff927c',0,true],['필살기 게이지 MAX','#fff3ad',0,false],
 ['이동 가속 1.5배','#9dff83',64,false]
];
const deathmatchRewards=[
 ['공격력 2배','#ffd66e',1,false],
 ['상대 감속','#ed8cff',4,true],['상대 코트 결빙','#83dcff',8,true],
 ['체력 20 회복','#ff9fd2',0,false],['필살기 게이지 MAX','#fff3ad',0,false],
 ['피해 무효 1회','#a6f7ff',16,false],['피해 절반','#ffe0a1',32,false],['이동 가속 1.5배','#9dff83',64,false]
];
for(const pool of [rouletteRewards,deathmatchRewards])pool.push(['황금 초필살기','#ffca38',0,false]);
function scoreLabel(side){
 const power=core.get(53,side),base=core.get(54,side);
 if(!power)return core.get(5,side);
 if(power>52)return (base?base+'+':'')+'2^'+power;
 return 2**power+base;
}
function chainFactor(){const n=core.get(51,0);return n<2?'1':n<=32?String(2**(n-1)):'2^'+(n-1)}
function wireStrike(){
 combat.onBoom=i=>{sound.clip('sonic-'+i,.94);buzz([55,15,24])};
 combat.onTear=()=>sound.clip('se_glass_shatter',.34);
}
function shotInput(i){return (screen==='demo'?Object.values(combat.masterGold).some(Boolean):combat.masterGold?.[names()[i]]||roulette?.gold?.[i])?8388608:0}
function prepareShot(){const ids=names();
 const owner=core.get(19,0);
 combat.baseGold??=combat.masterGold;
 if(screen==='demo')return;combat.masterGold={...combat.baseGold,[ids[owner]]:!!(combat.baseGold?.[ids[owner]]||roulette?.gold?.[owner])};
 if(roulette?.gold)roulette.gold[owner]=false;
}
const localRouletteRewards=[...rouletteRewards,['상대 점수 +1','#ffa08e',0,true]];
const matchRewards=()=>deathRun?deathmatchRewards:mode==='local'?localRouletteRewards:rouletteRewards;
const rouletteSetting=$('roulette-setting');
try{rouletteSetting.checked=localStorage.getItem('hamo-ayo.roulette')!=='off'}catch{}
rouletteSetting.onchange=()=>{try{localStorage.setItem('hamo-ayo.roulette',rouletteSetting.checked?'on':'off')}catch{}};
let roulette;
const retryRewards=['상대 리시브 판정 축소','2점 먼저 시작','필살기 게이지 MAX','1분 이동 가속 1.5배','5점 먼저 시작'];
function resetRoulette(){
 roulette={enabled:deathRun||rouletteSetting.checked,tick:0,next:24,item:null,
  gold:[false,false],counts:[0,0],snackDirection:1,roll:null,effects:[new Map(),new Map()],active:[null,null],iceBrokenAt:[-Infinity,-Infinity],notice:null};
}
function syncEffects(side){
 const list=[...roulette.effects[side].values()];
 roulette.active[side]=list.find(e=>e.flag===8)||list.at(-1)||null;
}
function addEffect(side,effect){
 const effects=roulette.effects[side];
 if(effect.flag===4||effect.flag===64)effects.delete(effect.flag===4?64:4);
 const prior=effects.get(effect.flag);
 if(prior)effect.until=Math.max(effect.until,prior.until);
 effects.set(effect.flag,effect);
 syncEffects(side);
}
function rouletteInput(){
 const flags=[0,0];
 if(!roulette?.enabled||screen!=='match'||skyCut())return flags;
 const r=roulette,live=core.get(6,0)===0;
 if(!live&&!r.roll)return flags;
 const t=++r.tick;
 for(let i=0;i<2;i++)for(const [flag,effect] of r.effects[i])if(effect.until<=t){
  if(flag===8){
   r.iceBrokenAt[i]=matchClock(performance.now());
   sound.playCue([[0,1730,740,.16,.14,'triangle'],[.055,2360,1100,.15,.085,'triangle']]);
   buzz('ice');
   sound.tone(610,.14,.03);
  }
  r.effects[i].delete(flag);syncEffects(i);
 }
 if(r.roll){
  const reel=r.roll;
  const slot=Math.floor(reelOffset(t-reel.born,reel.stop??null));
  if(slot!==reel.lastAudioSlot&&t<reel.end){reel.lastAudioSlot=slot;sound.rouletteTick();}
 }
 if(r.roll&&t>=r.roll.end){
  const side=r.roll.side,effect=r.roll.effect,[name,color,flag,opponent]=matchRewards()[effect];
  if(flag)addEffect(opponent?1-side:side,{name,color,flag,until:t+(flag===4?250:500)*storySpeed(matchDifficulty)});
  else if(name==='황금 초필살기'){r.gold[side]=true;flags[side]=8192;}
  else if(name==='상대 점수 +1')flags[side]=2097152;
  else if(effect===3)flags[side]=deathRun?65536:4096;
  else flags[side]=deathRun?131072:8192;
  if(lab&&!side){lab.s.r.rolls++;if(flag===1){lab.s.r.double=true;r.effects[0].delete(1);syncEffects(0)}}sound.rouletteConfirm();buzz('roll');r.notice={name,color,side,until:t+50};r.roll=null;
 }
 if(live&&!r.roll&&!r.item&&t>=r.next){
  const origin=65+Math.random()*302;
  const [x,y]=stage===3?coinSpots[Math.floor(Math.random()*coinSpots.length)]:[origin,70];
  r.item={origin,x,y,born:t,rotation:0,scale:1,alpha:1,phase:Math.random()*Math.PI*2};
  if(stage===2){
   r.item.snack=marketSnacks[Math.floor(Math.random()*marketSnacks.length)];
   const direction=r.snackDirection;
   r.snackDirection=-direction;
   r.item.flight={direction,duration:76+Math.random()*25,
    center:216,radius:232,
    height:192+Math.random()*23,arc:104+Math.random()*36};
  }
 }
 if(live&&r.item){
  const item=r.item,age=t-item.born,wave=age*.13+item.phase;
  let expired=false;
  switch(stage){
   case 0:
    item.x=item.origin+37*Math.sin(wave)+17*Math.sin(wave*.4);
    item.y+=1.4+Math.sin(wave)*.6;item.rotation=Math.sin(wave)*.8;
    break;
   case 1:
    item.x=item.origin+55*Math.sin(wave*.80)+9*Math.sin(wave*1.7);
    item.y+=1.25+Math.cos(wave*.8)*.55;item.rotation=Math.sin(wave)*1.35;
    break;
   case 2:
    {
     const {direction,duration,center,radius,height,arc}=item.flight;
     const progress=Math.min(1,age/duration);
     // Traverse a single half-ellipse and leave the opposite side.
     const angle=Math.acos(1-2*progress);
     item.x=center-direction*radius*Math.cos(angle);
     item.y=height-arc*Math.sin(angle);
     item.rotation=-direction*.38*Math.cos(angle);
     expired=progress===1;
    }
    break;
   case 3:
    item.alpha=age<6?.45+age/12:age<20?1:Math.floor(age/3)%2?.22:1;
    expired=age>=38;break;
   case 4:
    item.x=item.origin+31*Math.sin(wave*.7)+10*Math.sin(wave*1.7);
    item.y+=1.08+Math.sin(wave)*.82;
    item.scale=1+Math.sin(wave)*.3;
    item.alpha=.55+.45*Math.sin(age*.11)**4;
    break;
  }
  if(expired||(stage!==2&&item.y>258)){r.item=null;r.next=t+24;}
  if(r.item&&item.alpha>=.3){
   const {width:w,height:h}=$('court'),ids=names();
   const itemX=item.x/432*w,itemY=art.worldY(item.y,w,h);
   const radius=Math.max(8,w*([.01,.01,.018,.020,.015][stage]));
   const height=Math.min(h*.32,w*.25);
   for(let side=0;side<2;side++){
    const id=ids[side],meta=id==='powerduk'?art.frames[id][side?'left':'right']:art.frames[id];
    const frame=meta.frames[0],visualHeight=height*art.actorScale(id);
    const scale=id==='hamo'||id==='ayo'?visualHeight*.61/(id==='hamo'?255:275):visualHeight/frame.h;
    const halfWidth=frame.w*scale/2;
    const x=Math.max(halfWidth+7+art.camera.x,Math.min(w-halfWidth-7+art.camera.x,core.get(0,side)/432*w));
    const feet=art.worldY(core.get(1,side)+30,w,h);
    const extra=!side&&lab&&lab.deck.includes(40)?radius*.35:0;
    if(Math.abs(x-itemX)>halfWidth+radius+extra||itemY<feet-frame.h*scale-radius-extra||itemY>feet+radius+extra)continue;
    if(!side&&lab){lab.s.r.items++;if(extra)flash(40,'수집 반경 +35%')}
   r.item=null;r.next=t+40;
   if(!side&&lab?.deck.includes(41))flash(41,'룰렛 '+(r.counts[0]+1)+'/2');
   if(++r.counts[side]>=(!side&&lab?.deck.includes(41)?2:3)){r.counts[side]=0;const pool=spinPool(side);r.roll={pool,side,born:t,end:side===1&&mode!=='local'?t+35:Infinity,effect:pool[Math.floor(Math.random()*pool.length)]};}
    sound.pickup(stage);
    break;
   }
  }
 }
 return flags.map((flag,side)=>{
  let active=0;for(const bit of r.effects[side].keys())active|=bit;
  return flag|((active&15)<<8)|((active&112)<<14);
 });
}
function drawRoulette(c,w,h,ids){
 if((screen==='match'||adventureDemo)&&skyCut())return;
 if(!roulette?.enabled||(screen!=='match'&&!adventureDemo))return;
 const courtStage=adventureDemo?demoStage:stage;
 const r=roulette,t=r.tick;
 c.save();c.textAlign='center';c.textBaseline='middle';
 const label=(text,x,y,size,color,localized=false)=>{c.font=size+'px '+localeFont(uiLocale);if(!localized)text=tr(text);c.lineWidth=Math.max(3,size*.13);c.strokeStyle='#153346';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)};
 const size=Math.max(15,w*.017);
 const courtRect=$('court').getBoundingClientRect();
 const scaleY=h/courtRect.height;
 const meterAnchor=side=>{
  const rect=$('charge'+(side+1)).parentElement.getBoundingClientRect();
  return (rect.bottom-courtRect.top)*scaleY+size*.85;
 };

 if(r.item){
  const item=r.item;
  c.save();c.translate(item.x/432*w,art.worldY(item.y,w,h));
  c.rotate(item.rotation);c.scale(item.scale,courtStage===3?1:item.scale);
  c.globalAlpha=item.alpha;
  drawCollectible(c,courtStage,size*[1.22,1.22,1.85,1.92,1.65][courtStage],(t-item.born)*.24,item.snack);
  c.restore();
 }
 for(let i=0;i<2;i++){
  const edgeY=meterAnchor(i),edge=Math.max(size*.65,w*.018);
  const iconX=i?w-edge-size*1.75:edge+size*.5;
  const countX=i?w-edge:edge+size*1.75;
  c.save();c.translate(iconX,edgeY);drawCollectible(c,courtStage,size);c.restore();
  c.textAlign=i?'right':'left';label(r.counts[i]+(!i&&(lab||adventureDemo)?.deck.includes(41)?'/2':'/3'),countX,edgeY,size,'#fff');c.textAlign='center';
  if(r.active[i]){
   const id=ids[i],effects=[...r.effects[i].values()],effect=effects[Math.floor(t/(35*storySpeed(matchDifficulty)))%effects.length];
   const meta=id==='powerduk'?art.frames[id][i?'left':'right']:art.frames[id];
   const state=visualCore.get(2,i);
   const frame=meta.frames[state===1?2:state===2?3:state===3||state===4?4:state===5?5:0]||meta.frames[0];
   const actorHeight=Math.min(h*.32,w*.25)*art.actorScale(id);
   const scale=id==='hamo'||id==='ayo'?actorHeight*.61/(id==='hamo'?255:275):actorHeight/meta.frames[0].h;
   const inset=meta.frames[0].w*scale/2+7;
   const x=Math.max(inset,Math.min(w-inset,visualCore.get(0,i)/432*w-art.camera.x));
   const y=art.worldY(visualCore.get(1,i)+30,w,h)-art.camera.y-frame.h*scale-size*.65;
   const seconds=Math.ceil((effect.until-t)/(25*storySpeed(matchDifficulty)));
   const caption=msg('{effect} · {seconds}초',{effect:tr(effect.name),seconds})+(effects.length>1?' +'+(effects.length-1):'');
   const fontSize=size*.84,centerY=Math.max(fontSize,y);
   c.font=fontSize+'px '+localeFont(uiLocale);
   const boxWidth=c.measureText(caption).width+fontSize;
   const centerX=Math.max(boxWidth/2+4,Math.min(w-boxWidth/2-4,x));
   c.fillStyle='#172335e6';
   c.beginPath();
   c.roundRect(centerX-boxWidth/2,centerY-fontSize*.73,boxWidth,fontSize*1.46,fontSize*.34);
   c.fill();
   label(caption,centerX,centerY,fontSize,effect.color,true);
  }
 }
 if(r.roll){
  const r0=r.roll, option=matchRewards()[r0.pool[Math.floor(reelOffset(t-r0.born,r0.stop??null))%r0.pool.length]];
  const edgeY=meterAnchor(r0.side),edge=Math.max(size*.65,w*.018),x=r0.side?w-edge:edge;
  c.textAlign=r0.side?'right':'left';
  label('랜덤 주사위!',x,edgeY+size*1.2,size*.8,'#fff3ad');
  label(option[0],x,edgeY+size*2.2,size,option[1]);
  if(!r0.stopping&&(r0.side===0||mode==='local'))label(touch?'공격으로 정지':r0.side?'Enter로 정지':'Space로 정지',x,edgeY+size*3.2,size*.78,'#fff');
 }else if(r.notice?.until>t){
  const side=r.notice.side===1?1:0,edgeY=meterAnchor(side),edge=Math.max(size*.65,w*.018),x=side?w-edge:edge;
  c.textAlign=side?'right':'left';
  label(r.notice.name,x,edgeY+size*1.3,size,r.notice.color);
 }
 c.restore();
}
const recentTouchDirection=[null,null];
let counterBannerTimer;
let story=null,storyIndex=0,storyAt=0,storyDone=null,storyOpponent='ayo',autoStory=false,titleAt=0,demoAt=0,demoStage=0,demoGold=false,demoPhase='play',demoElapsed=0,dialogueBlip=0;
import {classic,engine} from './controls.js?v=20261223-r16';
document.documentElement.classList.add('release169');
import {setupInput,padReader,rumble} from './input24.js?v=20261223-r93';
const poll=padReader(),padHeld=[0,0],padTap=[0,0];
window.addEventListener('keydown',e=>{if(academyMatchCoachUntil&&!paused&&!document.querySelector('dialog[open]')&&['Space','Enter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)document.querySelector('.academy-match-speech .academy-guide-next')?.click();}},true);
setupInput(()=>screen==='match'&&!paused&&!handled&&!minigameFrame);
function pollMatch(){
 if(minigameFrame||document.hidden)return;
 const scene=labPanel.open?'labPanel':screen==='match'?(handled?(stopRetryRoulette?'retry-roll':'result'):paused?'pause-panel':'play'):screen;
 poll(scene,!labPanel.open&&mode==='local',(side,mask,pressed)=>{
  if(side&&mode!=='local')return;
  if(scene==='title'&&pressed)resetTitleIdle();
  if(pressed&32){pause();return}
  if(paused)return;
  padHeld[side]=mask&15;
  padTap[side]=(padTap[side]&~((pressed&1?2:0)|(pressed&2?1:0)|(pressed&4?8:0)|(pressed&8?4:0)))|(pressed&15);
  if((pressed&16)&&!consumeRouletteAttack(side))padTap[side]|=16;
 },(confirm)=>{
  if(scene==='pause-panel')pause(false);
  else if(scene==='retry-roll')consumeRouletteAttack(0);
  else if(scene==='story'){if(autoStory&&attractActive)home();else if(confirm)nextLine();else $('story-skip').click()}
  else if(scene==='sponsor')advanceSponsor();
  else if(scene==='ending'){if(confirm)endingPlayer.next();else endingPlayer.credits()}
  else if(scene==='result'){if(performance.now()>resultReadyAt&&!$('result-select').hidden)$('result-select').click()}
  else if(scene==='selection'||scene==='demo')home();
  else if(scene==='title'){resetTitleIdle();$('open-settings').click()}
 },()=>pause(true),(player,dir)=>{
  if(academyStage==='match')return;
  const cards=[...$('roster').children];
  const index=cards.findIndex(b=>b.dataset.character===chosen[player]);
  for(let i=1;i<=cards.length;i++){
   const b=cards[(index+dir*i+cards.length)%cards.length];
   if(b&&!b.disabled&&!b.classList.contains('locked')&&b.dataset.character!==chosen[1-player]){
    side=player;b.click();return
   }
  }
 });
}
const keys=new Set(),edges=new Set(),pointers=new Map(),trail=[];
let vibrationUntil=0,vibrationPriority=0;
function buzz(value=7){
 if(!haptics)return;
 const [pattern,priority]=typeof value==='string'?vibrationPatterns[value]:[value,0];
 const now=performance.now();
 if(now<vibrationUntil&&priority<=vibrationPriority)return;
 if(!rumble(pattern))return;
 vibrationPriority=priority;
 vibrationUntil=now+(Array.isArray(pattern)?pattern.reduce((sum,ms)=>sum+ms,0):pattern);
}
function clearInput(){padHeld.fill(0);padTap.fill(0);recentTouchDirection.fill(null);for(const reset of analogs.values())reset();keys.clear();edges.clear();pointers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
function clearMatchNotices(){
 clearTimeout(counterBannerTimer);
 $('counter-multiplier').hidden=true;
 for(const id of ['counter-multiplier','message','stage-label','live'])$(id).textContent='';
 $('hud').classList.remove('super','super-cutin');
}
function show(next){if(next!=='demo'&&adventureDemo)clearAdventureAttract();art.motion=null;art.surfaceAt=-Infinity;art.reboundAt=-Infinity;
 if(next==='title'||next==='story'||next==='demo')clearMatchNotices();
 if(next==='title'){
  story=null;storyDone=null;autoStory=false;combat.reset();resetRoulette();
  art.screenImpact=null;trail.length=0;powerTrailOwner=null;
 }
 matchDelay=0;frozenAt=null;if(next!=="cardbook")stopBookAudio();stopRetryRoulette=null;art.portraitGroundExtra=0;foregroundOverlay.hidden=true;screen=next;document.body.dataset.screen=next;document.body.dataset.attractDemo=String(attractActive&&(next==='demo'||next==='story'&&autoStory));for(const id of ['loading','sponsor','title','selection','game','ending'])$(id).hidden=id!==(next==='match'||next==='story'||next==='demo'?'game':next);$('story-dialog').hidden=next!=='story';$('story-skip').hidden=next!=='story';if(next==='story')$('story-skip').textContent=tr(autoStory?'타이틀로 »':'건너뛰기 »');$('hud').hidden=next==='story';$('demo-banner').hidden=next!=='demo';$('result').hidden=true;$('pause-panel').hidden=true;if(paused){paused=false;sound.setPaused(false);updatePauseIcon(false)}clearInput();fit()}
let pauseNeedsPaint=true, frozenAt=null, matchDelay=0;
function matchClock(now){return screen==='match'?(frozenAt??now)-matchDelay:now}
function fit(){pauseNeedsPaint=true;if(screen==='ending')endingPlayer.resize();const portrait=innerHeight>innerWidth&&innerWidth<650,head=document.querySelector('header').getBoundingClientRect().height,main=document.querySelector('main'),style=getComputedStyle(main),width=main.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),dw=portrait?900:1280,dh=800;
 const fullTitle=screen==='title'&&Boolean(document.fullscreenElement);const heroH=fullTitle?innerHeight:Math.max(210,innerHeight-head-(portrait?62:52)),heroW=fullTitle?innerWidth:Math.min(width,1500);document.querySelector('.hero').style.width=heroW+'px';document.querySelector('.hero').style.height=heroH+'px';$('title-art').width=1280;$('title-art').height=Math.round(1280*heroH/heroW);
 if(['match','story','demo'].includes(screen)){const reserved=portrait&&touch&&screen==='match'?(mode==='local'?168:144):0,cw=innerWidth,ch=innerHeight-reserved;document.documentElement.style.setProperty('--touch-dock',reserved+'px');const shell=$('court-shell');shell.style.width=cw+'px';shell.style.height=ch+'px';const renderW=1280,renderH=Math.round(renderW*ch/cw);if($('court').width!==renderW||$('court').height!==renderH){$('court').width=renderW;$('court').height=renderH;trail.length=0}}

}
window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);function syncGameFull(){fit();const active=Boolean(academyFullDoc().fullscreenElement||document.fullscreenElement);syncFullscreenGlyph($('fullscreen'),active,tr(active?'전체 화면 해제':'전체 화면'))}
document.addEventListener('fullscreenchange',syncGameFull);if(academyHost()){const fd=academyFullscreenDocument();fd.addEventListener('fullscreenchange',syncGameFull);window.addEventListener('pagehide',()=>fd.removeEventListener('fullscreenchange',syncGameFull),{once:true})}
function names(){return mode==='story'?[storyHero,opponentFor(storyHero,stages[stage].opponent)]:chosen}
function setNames(){const ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names();$('name1').textContent=tr(characters[ids[0]].name);$('name2').textContent=tr(characters[ids[1]].name);return ids}
let previousPose=null,currentPose=null;
function snapshot(){return [core.get(0,0),core.get(1,0),core.get(0,1),core.get(1,1),core.get(3,0),core.get(4,0),core.get(6,0),core.get(5,0),core.get(5,1)]}
function resetPose(){art.screenImpact=null;clearTimeout(counterBannerTimer);$('counter-multiplier').hidden=true;currentPose=snapshot();previousPose=currentPose.slice()}
const visualCore={interpolation:()=>Math.max(0,Math.min(1,acc/.04)),get(field,side=0){const idx=field===0?side*2:field===1?side*2+1:field===3?4:field===4?5:-1;if(idx<0||!currentPose)return core.get(field,side);const a=Math.max(0,Math.min(1,acc/.04));return previousPose[idx]+(currentPose[idx]-previousPose[idx])*a}};
let armedTitle=null,lastTitleCursor=null;
function titleCursorCue(button){if(screen==='title'&&!minigameFrame&&button&&!button.hidden&&button!==lastTitleCursor){lastTitleCursor=button;playMenuCue('drum')}}
function armTitle(button){armedTitle=button;for(const b of document.querySelectorAll('.title-actions button')){const active=b===button;b.classList.toggle('menu-lit',active);b.setAttribute('aria-pressed',String(active))}}
let sponsorAt=0,sponsorIndex=0;
function sponsors(index=0){sound.stopVoices();sponsorIndex=index;sponsorAt=performance.now();show('sponsor');$('sponsor').classList.toggle('powerduk-sponsor',index===1);$('sponsor-logo').src=index?'assets/brand/logo-horizontal.png':'assets/brand/powerotaking-transparent.png';$('sponsor-caption').textContent=tr(index?'파워덕질':'경남서브컬처협회 파워오타킹');sound.track=0;sound.music.pause();sound.surf.pause()}
function advanceSponsor(){if(sponsorIndex===0)sponsors(1);else home(attractRunning)}
let titleVisit=0;
function home(keepAttract=false){if(academyStage){academyBack();return}if(keepAttract!==true)stopAttract();labClose();$('title-lab').hidden=!adventureUnlocked();syncJokboAccess();pendingPrizes=null;const visit=++titleVisit;deathRun=false;document.body.dataset.death='false';syncStoryRewards();armTitle(null);sound.stopVoices();show('title');$('title-deathmatch').hidden=!deathmatchUnlocked(saved);$('title-ending').hidden=!fullUnlockBook()&&!Object.keys(readJourney()).length&&!heroes.some(id=>endingUnlocked(saved,id)||webQuests().endings.includes(id)||epilogueUnlocked(id));syncAcademyMenu();if(firstRunRequired())armTitle($('title-start'));titleAt=performance.now();if(endingPreview&&!firstRunRequired())showEndingGallery();const logo=$('title-logo-wrap');logo.classList.remove('hero-impact');void logo.offsetWidth;logo.classList.add('hero-impact');for(const delay of [510,690])setTimeout(()=>{if(visit===titleVisit&&screen==='title'&&!minigameFrame&&!document.hidden&&!document.querySelector('dialog[open]')){sound.tone(75,.22,.075);buzz(10)}},delay);sound.setTitleWeather((titleVisit-1)%3);sound.playTitle(masterTitleUnlocked(saved)&&rewardOptions.title);lastTitleCursor=$('title-start');$('title-start').focus({preventScroll:true})}
function openSelection(){labClose();if(mode==='story')stage=storyResumeStage(saved,storyHero,deathRun);sound.stopVoices();show('selection');side=0;updateSelection()}
function setMode(next){if(lab)return;mode=next;if(mode==='story')stage=storyResumeStage(saved,storyHero,deathRun);side=0;document.body.dataset.mode=mode;updateSelection();fit()}
const captionHome=document.createComment("roster-caption");
const caption=$('roster-caption').parentElement;caption.before(captionHome);
function updateSelection(){
 if(lab&&screen==='selection')stage=0
 if(mode==='story')$('story-route').prepend(caption);else captionHome.after(caption);
 document.body.dataset.death=String(deathRun);if(mode!=='story')for(let i=0;i<2;i++)if(!available(saved,chosen[i]))chosen[i]=i?'ayo':'hamo';sound.playMusic(mode==='story'?stage:Number($('court-select').value));document.body.dataset.mode=mode;const death=deathRun;$('win-score').parentElement.hidden=death;rouletteSetting.parentElement.hidden=death;document.querySelectorAll('#modes button').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});$('story-route').hidden=mode!=='story';$('free-options').hidden=mode==='story';$('level-label').hidden=mode==='local';$('select-side').hidden=mode==='story';$('select-side').textContent=tr(side?'← 1P 캐릭터 선택':mode==='cpu'?'상대 캐릭터 선택 →':'2P 캐릭터 선택 →');$('opponent-chip').textContent=tr(mode==='local'?'2P':'컴퓨터');$('start').textContent=tr(mode==='story'?(deathRun?'데스매치 시작 →':'이야기 시작 →'):mode==='local'?'둘이서 경기 시작 →':death?'데스매치 시작 →':'컴퓨터 대전 시작 →');$('roster-caption').textContent=mode==='story'?msg('{name}와 진주를 한 바퀴!',{name:tr(characters[storyHero].name)}):tr(side?'상대 캐릭터를 골라 주세요':'1P 캐릭터를 골라 주세요');$('selection-status').textContent=mode==='story'?tr('스테이지를 선택하세요'):msg('{name} 선택됨',{name:tr(characters[chosen[side]].name)});$('mode-note').textContent=tr(deathRun?'데스매치 · 진주 한 바퀴를 1~5 순서로 완주하면 엔딩이 열려요.':mode==='story'?'기본 엔딩은 난이도 3 이상 · 승리 점수 10점 이상으로 다섯 코트에서 승리하면 열려요.':mode==='local'?'PC는 키보드 하나로, 휴대폰은 가로 화면 양쪽 패드로 함께 즐겨요.':'원하는 캐릭터·코트·난이도를 골라 한 판!');
 const ids=names();ids.forEach((id,i)=>attachStageMedals($('portrait'+(i+1)),id,i));$('selected1').textContent=tr(characters[ids[0]].name);$('selected2').textContent=tr(characters[ids[1]].name);$('tag1').textContent=tr(characters[ids[0]].tag);$('tag2').textContent=tr(characters[ids[1]].tag);art.portrait($('portrait1'),ids[0]);art.portrait($('portrait2'),ids[1],0,0,-1);
 const roster=$('roster');roster.replaceChildren();Object.entries(characters).forEach(([id,data],i)=>{const b=document.createElement('button');b.className='character-card'+(id===ids[0]?' active':'')+(id===ids[1]?' opponent':'');b.dataset.character=id;b.setAttribute('aria-label',msg('{name} 선택',{name:tr(data.name)}));b.setAttribute('aria-pressed',String(id===ids[side]));const locked=!available(saved,id,mode==='story');b.classList.toggle('locked',locked);b.setAttribute('aria-disabled',String(locked));if(locked)b.setAttribute('aria-label',msg('{name} 잠김 · 스토리 {stage}스테이지 클리어로 해금',{name:tr(data.name),stage:heroes.indexOf(id)}));const canvas=document.createElement('canvas');canvas.width=200;canvas.height=200;const label=document.createElement('b');label.textContent=(locked?'🔒 ':'')+tr(data.name);b.append(canvas,label);if(ids.includes(id)){const tag=document.createElement('small');tag.textContent=tr(id===ids[0]?'1P':mode==='local'?'2P':'컴퓨터');b.append(tag)}art.icon(canvas,id);b.onclick=()=>{sound.unlock();playMenuCue('drum');buzz();cursor=i;if(locked){$('selection-status').textContent=msg('{name} 해금 조건: 스토리 {stage}스테이지 승리',{name:tr(data.name),stage:heroes.indexOf(id)});sound.tone(220,.08);return}if(mode==='story'){storyHero=id;stage=storyResumeStage(saved,id,deathRun)}else chosen[side]=id;updateSelection();roster.children[i]?.focus({preventScroll:true})};roster.append(b)});
 const map=$('stage-map');map.replaceChildren();stages.forEach((s,i)=>{const b=document.createElement('button');b.className='stage-stop'+(stage===i?' active':'');b.disabled=!deathRun&&i>saved.routes[storyHero];const num=document.createElement('b');num.textContent=i<saved.routes[storyHero]?'✓':String(i+1);const text=document.createElement('span');text.textContent=tr(characters[opponentFor(storyHero,s.opponent)].name);const small=document.createElement('small');small.textContent=tr(s.court);text.append(small);b.append(num,text);b.onclick=()=>{stage=i;updateSelection();sound.tone(640,.06);buzz()};map.append(b)});
 if(lab){
 $('start').textContent=tr('카드 선택 →')
 $('win-score').parentElement.hidden=rouletteSetting.parentElement.hidden=true
 if(uiLocale==='ko')setDescriptionLines($('selection-status'),ADVENTURE_RULE_LINES,' · ');else setDescriptionLines($('selection-status'),ADVENTURE_RULE_LINES.map(tr),' · ')
 $('mode-note').textContent=tr(jokboUnlocked()?'1·2경기 승리 후 파워덕질 상점이 열립니다.':'첫 족보를 완성하면 비급이 열립니다.')
 $('roster-caption').textContent=msg('{name}의 카드 대모험',{name:tr(characters[storyHero].name)})
 }

}
let warmSequence=0;
// Prime the same filtered draw path used by the shop, without replacing source images.
async function prepareShop(){
 if(!art.layers?.[3]||document.hidden)return;
 const w=1280,h=Math.round(w*innerHeight/innerWidth);
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');
 const renderer=Object.create(art);
 renderer.softParts=art.softParts??=new WeakMap();
 try{
  if(!ctx)return;
  renderer.backdrop(ctx,3,w,h,0);
  renderer.court(ctx,w,h);
  renderer.actor(ctx,'hamo',w*.24,h*.6,h*.32,0,{dim:true});
  renderer.actor(ctx,'powerduk',w*.76,h*.6,h*.32,0,{facing:-1});
  await new Promise(resolve=>setTimeout(resolve,0));
  renderer.foreground(ctx,3,w,h,0);
  if(h>w){
   // Isolate the tall match viewport from live input, sound and progression.
   const sample=art.movieCore();
   sample.demo(4);
   renderer.camera={x:0,y:0};
   renderer.match(ctx,sample,['hamo','powerduk'],3,.5,{w,h,effects:new CombatEffects()});
  }
  // Finish queued raster work before releasing the temporary canvas.
  ctx.getImageData(0,0,1,1);
 }finally{canvas.width=canvas.height=0}
}
// Decode only the upcoming opponents during dialogue.
function warmMatchArt(ids){
 sound.warmCalls(ids);sound.primeStrike();
 const token=++warmSequence;
 const pending=ids.map((id,i)=>art.images.get('assets/cutins/'+(i===1&&id==='powerduk'?'powerduk-left':id)+'.webp')).filter(Boolean);
 const next=async()=>{
  if(token!==warmSequence||screen!=='story'||!pending.length)return;
  const image=pending.shift();
  try{
   if(!combat.cutinCache?.has(image)){
    await image.decode();
    if(token===warmSequence&&screen==='story')combat.fadedCutin(image);
   }
  }catch{}
  if(pending.length)schedule()
 };
 const schedule=()=>window.requestIdleCallback?window.requestIdleCallback(next,{timeout:600}):setTimeout(next,60);
 schedule()
}
function intro(index,after,demo=false){const hero=demo?'hamo':storyHero;storyOpponent=opponentFor(hero,stages[index].opponent);story=hero==='hamo'?encounters[index]:[[''+hero,msg('{court}에 도착했네. {opening}',{court:tr(stages[index].court),opening:tr(['첫 공부터 내 방식으로 시작해 볼까?','물빛처럼 길게 이어 받을 준비가 됐어.','시장 골목의 응원을 코트까지 가져왔어.','네 번째 승부, 쉽게 끝낼 생각은 없어.','마지막 공까지, 진주 한 바퀴를 완성하자!'][index])}),'ready'],...versusEncounter(hero,storyOpponent),[storyOpponent,['좋아, 공북문 앞 첫 승부를 시작하자!','남강처럼 흔들림 없는 승부를 해 보자.','시장 친구들도 기다리니, 한 판 시작해 보소!','기록은 준비됐어. 이제 직접 보여 줘!','진주성의 마지막 승부, 끝까지 받아내겠네.'][index],'ready']];story=varyEncounter((deathRun&&!demo||demo&&attractRunning&&demoGold)?deathmatchEncounter(hero,storyOpponent,index):story,hero,storyOpponent,(demo?'demo':'story')+index);if(demo){const heroLine=story.find(line=>line[0]===hero),enemyLine=story.find(line=>line[0]===storyOpponent);story=[heroLine,enemyLine].filter(Boolean)}storyIndex=0;storyDone=after;autoStory=demo;show('story');warmMatchArt([hero,storyOpponent]);sound.playMusic(index);setLine()}
function beginText(lines,opponent,after){story=lines;storyOpponent=opponent;storyIndex=0;storyDone=after;autoStory=false;show('story');warmMatchArt([chosen[0],opponent]);setLine()}
let dialogueDisplay='',dialogueDurationText='';
const storyRate=()=>story?.[storyIndex]?.[0]==='powerduk'?OWNER_CHAR_MS:24;
function setLine(){storyAt=performance.now();const line=story[storyIndex];dialogueBlip=line[0]==='powerduk'?-2:0;dialogueDurationText=tr(line[1]);dialogueDisplay=dialogueDurationText.replace(uiLocale==='ko'||uiLocale==='en'?/([!?。！？]+|(?<![.])\.(?![.]))[ \t]+/g:/([。！？]+)[ \t]*/g,'$1\n');if(uiLocale!=='ko')dialogueDurationText=dialogueDisplay;$('speaker').textContent=tr(characters[line[0]].name);$('speaker').style.background=characters[line[0]].color+'45';$('speaker').style.color=characters[line[0]].ink;$('dialogue').textContent='';$('dialogue-count').textContent=`${storyIndex+1} / ${story.length}`;$('dialogue-next').textContent=tr(storyIndex===story.length-1?'준비 완료 ▸':'다음 ▸');$('live').textContent=tr(characters[line[0]].name)+': '+tr(line[1])}
function nextLine(){if(screen!=='story'||!story)return;const line=story[storyIndex],rate=storyRate(),count=Math.floor((performance.now()-storyAt)/rate);if(count<dialogueDurationText.length){storyAt=performance.now()-dialogueDurationText.length*rate;dialogueBlip=dialogueDurationText.length;return}if(++storyIndex>=story.length){const fn=storyDone;story=null;fn?.()}else{setLine();sound.tone(story[storyIndex][0]==='hamo'?640:460,.035,.012)}}
let trophyStartedAt=0;
let rallyCount=0,bestRally=0,lastReceiver=-1,bestCounter=0;
function noteReceive(side){
 if(lastReceiver>=0&&lastReceiver!==side)bestRally=Math.max(bestRally,++rallyCount);
 lastReceiver=side;
}
function startMatch(retryReward=-1){
 rallyCount=bestRally=bestCounter=0;lastReceiver=-1;
 sound.stopVoices();sound.warmCalls(names());
 trophyStartedAt=performance.now()/1000;
 show('match');
 const selectedDifficulty=mode==='local'?3:Number($('level').value);
 matchDifficulty=selectedDifficulty;
 matchTarget=Number($('win-score').value);
 core.init((retryReward===0?8:0)|(deathRun?4:0)|(mode==='local'?1:0),mode==='local'?3:lab?.leg===2?Math.min(5,matchDifficulty+1):matchDifficulty,lab?50:matchTarget);
 if(!classic&&mode!=='local')core.set_style(heroes.indexOf(names()[1]));
 resetRoulette();
 if(academyStage==='match')roulette.enabled=false;
 if(lab){
  roulette.enabled=true;
  labInit()
 }
 if(retryReward===1)core.step(16384,0);
 if(retryReward===4&&matchTarget>5)core.step(4194304,0);
 if(retryReward===2)core.step(32768,0);
 if(retryReward===3)addEffect(0,{name:'이동 가속 1.5배',color:'#9dff83',flag:64,until:1500*storySpeed(matchDifficulty)});
 if(retryReward>=0)roulette.notice={name:retryRewards[retryReward],color:'#fff3ad',until:50};
syncStoryRewards();handled=false;resetPose();acc=0;last=performance.now();lastPhase=0;combat.reset();wireStrike();lastHitter=0;voiceScore='';trail.length=0;powerTrailOwner=null;setNames();$('message').textContent='';$('stage-label').textContent=(mode==='story'?`${stage+1} / 5 · `:tr(mode==='local'?'2인 대전':deathRun?'데스매치':'컴퓨터 대전')+' · ')+tr(stages[stage].court);if(academyStage)$('stage-label').textContent=academyC.lesson[academyStage==='match'?4:5];sound.playMusic(stage);$('court').focus({preventScroll:true});fit()}
function start(){if(academyStage==='match'&&screen==='selection'){sound.unlock();startMatch();return}if(lab){chooseRun(false);return}sound.unlock();if(mode==='story')intro(stage,startMatch);else{stage=Number($('court-select').value);const ids=names();const lines=deathRun?deathmatchEncounter(...ids,stage):varyEncounter(versusEncounter(...ids),...ids,mode+stage);beginText(lines,ids[1],startMatch)}}
let resultReadyAt=0;
function finish(){if(handled)return;if(lab)return labEnd();if(academyStage==='match'){academyMatchResult();return;}handled=true;resultReadyAt=performance.now()+650;sound.stopVoices();clearInput();const won=core.get(10,0)===0;const score=deathRun?'':`${scoreLabel(0)} : ${scoreLabel(1)}`;const run=won?assessWin(saved,storyHero,stage,matchDifficulty,matchTarget,mode==='story',deathRun):{};const quest=won&&run.draw&&mode!=='local'?webProgress({track:deathRun?3:mode==='story'?0:1,level:run.level,runFull:run.full,runEnding:run.ending,stage,hero:mode==='story'?storyHero:null,superUsed:core.get(16,0)>0}):{};
if(won&&run.draw&&mode!=='local'&&screen!=='demo'){const draw=reward({track:deathRun?3:mode==='story'?0:1,level:run.level,runFull:run.full,runEnding:run.ending,stage,hero:storyHero,superUsed:core.get(16,0)>0,finish:mode==='story'&&stage===4&&(!deathRun||quest.ending)});
 const resultId=resultReadyAt;const extra=[];pendingPrizes=extra;
 cardLoad(draw.ids.filter(n=>n<84)).catch(err=>console.warn(err)).then(()=>{
  if(screen==='match'&&handled&&resultReadyAt===resultId){pendingPrizes=null;announce(art,draw,extra,()=>{resultReadyAt=performance.now()+400;if(extra.details)extra.details()},n=>{if(Number.isInteger(n)&&n>=0&&n<128)sound.cardDraw(n<84?skills[n+1].grade:n<104?4:5,draw.error?'reveal':'acquire');else rewardChime(sound.ctx,sound.effectsEnabled?sound.effectsLevel:0)})}
 }).catch(err=>console.warn('카드 이미지 로딩 실패',err))}
const priorRewards=won&&run.paid&&!deathRun&&mode==="story"?storyRewardSnapshot(storyHero,stage):null;const previousBadge=priorRewards?.rank??0;if(won){if(run.paid)saved.wins++;if(!deathRun&&mode==='story')recordStoryWin(saved,storyHero,stage,matchDifficulty,matchTarget,run);storeSave()}if(priorRewards)celebrateStoryRewards(priorRewards,storyHero,stage,quest.notice);else if(quest.notice)questPopup(quest.notice,names()[0]);showStageBadgeAward(stage,previousBadge,won&&run.paid&&!deathRun&&mode==='story'?stageBadgeRank(storyHero,stage):0);$('result').classList.toggle('winner',won||mode==='local');$('result').hidden=false;$('result-select').hidden=continuingStoryWin(mode,won,stage);$('result-kicker').textContent=tr(won?'멋진 경기!':'한 번 더 도전!');$('result-title').textContent=mode==='local'?msg('{name} 승리!',{name:tr(characters[names()[core.get(10,0)]].name)}):tr(won?'승리! 멋진 승부였어요!':'다시 이어 받을 수 있어요!');$('result-score').hidden=deathRun;$('result-score').textContent=score;
 $('result-stats').hidden=classic;
 $('result-stats').textContent=msg('최장 랠리 {rally}회  ·  최대 반격 {chain}연쇄',{rally:bestRally,chain:bestCounter});
 if(!classic){
  try{
   const key='hamo.rally.'+[mode,deathRun,matchDifficulty,matchTarget,stage].join('.');
   const old=JSON.parse(localStorage.getItem(key)||'[0,0]');
   const high=[Math.max(bestRally,old[0]||0),Math.max(bestCounter,old[1]||0)];
   localStorage.setItem(key,JSON.stringify(high));
   $('result-stats').textContent+=' · '+msg('최고 {rally}회 / {chain}연쇄',{rally:high[0],chain:high[1]});
  }catch{}
 }
 const retryPool=[0,1,2,3];if(matchTarget>5)retryPool.push(4);let retryReward=-1;const showRetry=!won&&mode!=='local'&&!deathRun&&roulette?.enabled;$('result-copy').textContent=tr(mode==='story'?(won?stage===4?((deathRun?quest.ending:run.ending)?'진주 한 바퀴를 완주했어요!':deathRun?'난이도 3 이상으로 다섯 코트를 순서대로 이기면 엔딩을 볼 수 있어요.':'난이도 3 이상, 10점 이상으로 다섯 코트를 순서대로 이겨 보세요!'):'다음 만남이 기다리고 있어요.':'놓친 공보다, 다음에 받을 공을 생각해요!'):'함께한 한 판, 고마워요!');$('result-next').textContent=tr(mode==='story'&&won?(stage===4?((deathRun?quest.ending:run.ending)?'함께한 이야기 →':'타이틀로 →'):'다음 만남으로 →'):'다시 한 판 →');if(!deathRun&&matchTarget===5)$('result-copy').textContent=tr('5점 경기는 보상이 없으며 이번 회차의 완주 보상도 제외됩니다.');if(showRetry){
 const label=$('result-copy'),button=$('result-next');
 button.disabled=true;
 const started=performance.now();let stopped=null,lastAudioSlot=-1;
 stopRetryRoulette=()=>{if(stopped===null)stopped=(performance.now()-started)/40;};
 function spinRetry(now){
  if(screen!=='match'||!handled||$('result').hidden){button.disabled=false;return}
  const age=(now-started)/40;
  if(stopped===null||age<stopped+reelBrakeTicks){
   const slot=Math.floor(reelOffset(age,stopped));
   if(slot!==lastAudioSlot){lastAudioSlot=slot;sound.rouletteTick();}
   label.textContent=tr('재도전 룰렛')+' · '+tr(retryRewards[retryPool[slot%retryPool.length]])+(stopped===null?' · '+tr(touch?'공격으로 정지':'Space로 정지'):'');
   requestAnimationFrame(spinRetry);
  }else{
   retryReward=retryPool[Math.floor(reelOffset(stopped+reelBrakeTicks,stopped))%retryPool.length];
   label.textContent=tr('재도전 룰렛')+' · '+tr(retryRewards[retryReward]);
   sound.rouletteConfirm();buzz('roll');stopRetryRoulette=null;button.disabled=false;
  }
 }
 requestAnimationFrame(spinRetry);
}
$('result-next').onclick=()=>{if(pendingPrizes||performance.now()<resultReadyAt||screen!=='match'||!handled)return;if(retryReward>=0){if(mode==='story')intro(stage,()=>startMatch(retryReward));else startMatch(retryReward);return}if(mode==='story'&&won){const done=()=>{if(stage===4){if((deathRun?quest.ending:run.ending))ending();else home()}else{stage++;intro(stage,startMatch)}};if(deathRun){done();return}beginText(varyEncounter(storyHero==='hamo'?victories[stage]:[[names()[1],msg('{hero}의 공은 끝까지 방심할 수 없었어. 함께한 승부를 기억할게.',{hero:tr(characters[storyHero].name)}),'happy'],[storyHero,['첫 번째 문을 넘었어. 이제 남강에서 기다릴 다음 친구를 만나자!','물빛에 오늘의 약속을 남겼어. 다음은 중앙시장으로!','장바구니보다 추억이 더 무거워졌네. 다음 코트에서도 잘 부탁해!','마지막 기록은 진주성에서 완성하자. 불빛을 따라 출발!','마지막 공까지 이어 받았어. 함께한 친구들에게 인사하러 가자!'][stage],'happy']],...names(),'post'+stage),names()[1],done)}else if(mode==='story')intro(stage,startMatch);else startMatch()};sound.tone(won?880:350,.26,.03);buzz('point')}
function academyMatchResult(){
 handled=true;resultReadyAt=performance.now()+650;clearInput();sound.stopVoices();
 const won=core.get(10,0)===0;
 const evidence={step:4,attempt:readAcademy()?.attempt,finished:true,kind:'match',winner:core.get(10,0),points:core.get(5,0)};let advanced=false;
 $('result').classList.toggle('winner',won);$('result').hidden=false;$('result-select').hidden=false;
 $('result-kicker').textContent=academyC.coach;$('result-title').textContent=won?academyC.pass:academyC.fail;
 $('result-score').hidden=false;$('result-score').textContent=scoreLabel(0)+' : '+scoreLabel(1);$('result-stats').hidden=true;
 typeOwnerSpeech($('result-copy'),guideLines(won?academyC.bridge[4]:academyC.tip[4]),coachVoice,{force:true,active:()=>screen==='match'&&handled&&!$('result').hidden});
 $('result-next').disabled=false;$('result-next').textContent=won?academyC.next:academyC.retry;
 $('result-select').textContent=academyC.exit;$('result-select').onclick=academyBack;
 $('result-next').onclick=()=>{if(performance.now()<resultReadyAt||!handled)return;if(finishOwnerSpeech($('result-copy')))return;if(won){if(advanced)return;advanced=true;$('result-next').disabled=true;if(!advanceAcademy(4,evidence)){academyBack();return}const host=academyHost();if(host?.nextLesson)host.nextLesson();else{academyStage='deck';openAcademyDeck().catch(console.error)}}else startMatch()};
 sound.tone(won?880:350,.26,.03);buzz('point')
}
function openAcademyMatch(){
 document.body.dataset.academyMatch='1';mode='cpu';stage=0;deathRun=false;chosen=['hamo','ayo'];side=0;
 $('court-select').value='0';$('level').value='1';$('win-score').value='5';
 $('game-select').onclick=academyBack;$('pause-select').onclick=academyBack;
 academyMatchCoachUntil=1;startMatch();
 const coach=academyCoach(4);coach.classList.add('academy-match-speech');$('court-shell').append(coach);const line=coach.querySelector('p');typeOwnerSpeech(line,guideLines(academyC.tip[4]),coachVoice,{force:true,active:()=>screen==='match'&&!!academyMatchCoachUntil&&!paused});
 const btn=document.createElement('button');btn.className='academy-guide-next';btn.type='button';btn.textContent=guideCopy(uiLocale)[0]+' · Space';btn.title=guideCopy(uiLocale)[0]+' (Space / Enter)';btn.setAttribute('aria-keyshortcuts','Space Enter');coach.querySelector('div').append(btn);btn.onclick=()=>{academyHost()?.resumeMusic();if(finishOwnerSpeech(line))return;cancelOwnerSpeech(line);coach.remove();academyMatchCoachUntil=0;clearInput();acc=0;document.activeElement?.blur()};
}
async function openAcademyDeck(){
 delete document.body.dataset.academyMatch; $('modes').hidden=false;$('roster').inert=false;$('mode-note').textContent='';
 labOpen(true);if(!lab)return;
 const run=lab;run.test=true;run.preview=true;run.academy=true;run.academyAttempt=readAcademy()?.attempt;run.hero='hamo';run.level=1;run.owned=academyPracticeCards(readAcademy());run.boost=[-1,-1];run.boostLocked=true;
 run.note=academyC.loan;
 await Promise.all([run.assets,cardLoad(run.owned.map(id=>id-1))]);if(lab!==run)return;
 show('academy-deck');startRackPaint(run);labPick(true);
 $('game-select').onclick=()=>requestAdventureExit();$('pause-select').onclick=()=>requestAdventureExit();
}
function ending(hero=storyHero){replayHero=hero;show('ending');endingPlayer.start(performance.now(),hero)}

let demoImpactShown=false,finishReplay=null,adventureDemo=null,adventurePending=false;
art.replaySkill=(id,gold)=>{
 const viewer=document.querySelector('dialog.card-popup.view[open]');
 const boostView=labPanel.open&&labPanel.querySelector('[data-do=boostConfirm]')&&stageBoostEditable(lab)&&!lab.count;
 if(!viewer||finishReplay||(screen!=='cardbook'&&!boostView))return;
 const prepared=prepareSkillMovie(art.movieCore,id,gold);if(!prepared)return;
 // The exact album movie is reused. Only its temporary engine, effects,
 // drawing state and screen are changed; no run/scoring/economy is touched.
 const old={core,screen,handled,paused,demoStage,demoGold,demoAt,demoImpactShown,combat,lastPhase,lastHitter,powerTrailOwner,currentPose,previousPose,trail:trail.slice(),hudHidden:labHud.hidden,foregroundHidden:foregroundOverlay.hidden,
  artState:Object.fromEntries(['camera','screenImpact','motion','surfaceAt','surfaceStrength','reboundAt','reboundKind','portraitForegroundOverlay','portraitGroundExtra','hudBottom','courtStage','ballCharacter'].map(k=>[k,art[k]]))};
 const modal=document.createElement('dialog'),exit=document.createElement('button'),canvas=$('court'),anchor=document.createComment('court'),opener=document.activeElement;
 const oldWidth=canvas.width,oldHeight=canvas.height;
 modal.id='skill-movie';exit.textContent=tr('카드로 돌아가기');exit.type='button'
 canvas.before(anchor);modal.append(canvas,exit);document.body.append(modal);modal.showModal()
 finishReplay=()=>{
  if(!finishReplay)return;
  finishReplay=null;art.replaying=false;anchor.replaceWith(canvas);modal.close();modal.remove();
  sound.stopVoices();core=old.core;screen=old.screen;handled=old.handled;paused=old.paused;demoStage=old.demoStage;demoGold=old.demoGold;demoAt=old.demoAt;demoImpactShown=old.demoImpactShown;
  combat=old.combat;lastPhase=old.lastPhase;lastHitter=old.lastHitter;powerTrailOwner=old.powerTrailOwner;currentPose=old.currentPose;previousPose=old.previousPose;
  trail.splice(0,trail.length,...old.trail);Object.assign(art,old.artState);clearTimeout(counterBannerTimer);$('counter-multiplier').hidden=true;
  canvas.width=oldWidth;canvas.height=oldHeight;labHud.hidden=old.hudHidden;foregroundOverlay.hidden=old.foregroundHidden;
  acc=0;last=performance.now();fit();if(opener?.isConnected)opener.focus({preventScroll:true});
 }
 exit.onclick=finishReplay;modal.oncancel=e=>{e.preventDefault();finishReplay?.()}
 art.stopPaper?.();art.stopCardReward?.();sound.unlock();sound.primeStrike();sound.warmCalls([id]);
 art.replaying=true;screen='demo';paused=false;demoStage=prepared.court;demoGold=gold;core=prepared.core;combat=new CombatEffects(uiLocale);wireStrike();combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(h=>[h,gold]));
 art.camera={x:0,y:0,time:0,stage:-1};art.motion=null;art.screenImpact=null;
 demoAt=last=performance.now();acc=0;lastPhase=0;demoImpactShown=false;handled=false;trail.length=0;powerTrailOwner=null;resetPose();fit();
};
function startDemo(){sound.primeStrike();sound.warmCalls(['hamo',stages[demoStage].opponent]);combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,({normal:false,gold:true}[new URLSearchParams(location.search).get('intro-demo')]??demoGold)]));demoImpactShown=false;sound.stopVoices();demoAt=performance.now();demoElapsed=0;demoPhase='play';const deathDemo=attractRunning&&demoGold&&!finishReplay;if(deathDemo)core.init(6,demoStage+1,15);else core.demo(demoStage+1);document.body.dataset.death=String(deathDemo);resetPose();show('demo');handled=false;lastPhase=0;combat.reset();wireStrike();lastHitter=0;trail.length=0;powerTrailOwner=null;setNames();$('stage-label').textContent=tr(deathDemo?'데스매치 데모':'데모')+' · '+tr(stages[demoStage].court);$('message').textContent='';sound.playMusic(demoStage);acc=0;last=performance.now()}
function updatePauseIcon(paused){
 const button=$('pause');
 const label=tr(paused?'계속하기':'일시정지');
 button.querySelector('path').setAttribute('d',paused?'M9 5v14l10-7z':'M9 5v14m6-14v14');
 button.setAttribute('aria-label',label);
 button.title=label;
}
function pause(value=!paused){if(screen!=='match'||handled)return;if(value===paused)return;
 if(value)cancelMatchDrag();
 $('pause-reorder').hidden=!(value&&matchCanReorder());
 if(value)frozenAt=performance.now();
 else if(frozenAt!==null){matchDelay+=performance.now()-frozenAt;frozenAt=null}
 paused=value;pauseNeedsPaint=true;sound.setPaused(value);if(value)sound.stopVoices();clearInput();$('pause-panel').hidden=!value;updatePauseIcon(value);last=performance.now();acc=0}
function bits(side){if(screen==='demo')return 0;const m=side?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','Space'];let b=0;for(let i=0;i<4;i++)if(keys.has(m[i])||edges.has(m[i])||[...pointers.values()].some(p=>p.key===m[i]||p.directions?.includes(m[i])))b|=1<<i;if(edges.has(m[4])){
 b|=16;
 const recent=recentTouchDirection[side];
 if(recent&&performance.now()<recent.until){
  if(!(b&3))b|=recent.bits&3;
  if(!(b&12))b|=recent.bits&12;
 }
 recentTouchDirection[side]=null;
}const dive=pointers.get(side?'dive-pad2':'dive-pad1');if(dive&&performance.now()<dive.until&&core.get(6,0)===0&&core.get(2,side)===0&&!(b&20))b=(b&~15)|dive.direction|16;
 b|=padHeld[side]|padTap[side];padTap[side]=0;
 if(!classic){if((b&3)===3)b&=~3;if((b&12)===12)b&=~12}
 return b}
function normalizedWorldY(v){return art.worldY(v,$('court').width,$('court').height)/$('court').height}
const goldenBounceEvents=[2048,8192,16384,4096];
const goldenBounceSounds=goldenBounceEvents.reduce((mask,bit)=>mask|bit,1<<7);
let powerTrailOwner = null;
function tick(){if(!currentPose)resetPose();const rallyBefore=core.get(6,0),charges=[core.get(7,0),core.get(7,1)],states=[core.get(2,0),core.get(2,1)],contacts=[core.get(14,0),core.get(14,1)],beat=core.get(27,0),beforePhase=core.get(17,0),beforeTicks=core.get(18,0);previousPose=currentPose;const rouletteFlags=rouletteInput();
const shieldHits=deathRun&&screen==='match'?[core.get(45,0),core.get(45,1)]:null;
// Fill only the showcased fighter's gauge after two readable returns.
const demoFuel=screen==='demo'&&attractRunning&&!finishReplay&&!beforePhase&&contacts[0]+contacts[1]>=2?8192:0;
if(screen==='demo'&&adventureDemo){
 core.step(...adventureDemoInputs(core,adventureDemo));
 const result=recordAdventureDemo(core,adventureDemo,rallyBefore,contacts,charges,beforePhase);
 if(!result){const r=adventureDemo.s.r,events=r.own+r.opp;if(events!==adventureDemo.lastEvents){adventureDemo.lastEvents=events;showRunEstimate(adventureDemo,demoStage)}}
}else core.step(bits(0)|rouletteFlags[0]|shotInput(0)|(demoOwner===0?demoFuel:0),bits(1)|rouletteFlags[1]|shotInput(1)|(demoOwner===1?demoFuel:0));
if(lab&&screen==='match')labTick(rallyBefore,contacts,charges,states,beforePhase);
art.trackImpact(core,matchClock(performance.now())/1000);
if(shieldHits)for(let side=0;side<2;side++){
 if(core.get(45,side)!==shieldHits[side]&&roulette.effects[side].has(16)){
  roulette.effects[side].delete(16);syncEffects(side);
  roulette.notice={name:'피해 차단!',color:'#a6f7ff',side,until:roulette.tick+50};
  buzz('roll');
 }
}if(screen==='match'&&charges.some((charge,side)=>charge<10&&core.get(7,side)===10)){sound.clip('se_gauge_full_chime',.7);buzz('charge')}currentPose=snapshot();if(currentPose[6]!==previousPose[6]||currentPose[7]!==previousPose[7]||currentPose[8]!==previousPose[8])previousPose=currentPose.slice();edges.clear();pointers.delete('super-pad1');pointers.delete('super-pad2');for(const [side,id] of ['dive-pad1','dive-pad2'].entries()){const queued=pointers.get(id);if(queued&&(core.get(2,side)===3||performance.now()>=queued.until))pointers.delete(id);}const now=matchClock(performance.now())/1000,ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names();for(let i=0;i<2;i++){const state=core.get(2,i),contact=core.get(14,i)>contacts[i];if(screen==='match'||screen==='demo'){if(contact){if(!classic){
 if(screen==='match')noteReceive(i);art.reboundAt=now;art.reboundKind=core.get(12,0)>0?3:core.get(46,i);
}const powered=core.get(12,0)>0;sound.receive(powered);buzz(powered?'power':'receive')}else if(state!==states[i]){if(state===1&&states[i]===0){sound.jump();buzz('jump')}else if(state===2||state===3){sound.action(state===3);if(state===3)buzz('dive')}}}if(contact){if(powerTrailOwner!==null&&powerTrailOwner!==i)trail.length=0;powerTrailOwner=core.get(17,0)===0&&core.get(12,0)>0?i:null;lastHitter=i;combat.contact(now,ids[i],core.get(3,0)/432,normalizedWorldY(core.get(4,0)),core.get(12,0)>0)}}if(core.get(6,0)!==0){if(powerTrailOwner!==null)trail.length=0;powerTrailOwner=null}const events=core.sounds();const goldenBounce=beforePhase===7&&combat.masterGold?.[ids[core.get(19,0)]];if(screen==='match'||screen==='demo')sound.hit(goldenBounce?events&~goldenBounceSounds:events);if(screen==='match'){const rally=core.get(6,0);
 if(rally===2||rally===4){rallyCount=0;lastReceiver=-1}
 if(events&16)buzz('floor');else if(rallyBefore===2&&rally===0)buzz('serve');}
const phase=core.get(17,0);if(phase!==lastPhase){lastPhase=phase;if(phase===1||phase===4||phase===5||phase===6)previousPose=currentPose.slice();if(phase===1){prepareShot();sound.primeStrike();}combat.change(phase,ids[core.get(19,0)],core,now,normalizedWorldY);if(phase===3||phase===4||phase===5){lastHitter=core.get(19,0);trail.length=0}if((screen==='match'||screen==='demo')&&phase){if(!document.hidden)sound.phase(phase,ids[core.get(19,0)],combat.masterGold?.[ids[core.get(19,0)]]);if(phase===5){if(!classic&&screen==='match'){noteReceive(core.get(19,0));bestCounter=Math.max(bestCounter,core.get(51,0))}sound.praise();if(core.get(51,0)>1){const banner=$('counter-multiplier');banner.textContent=lab?msg('{n}연쇄! 반격 성공!',{n:core.get(51,0)}):classic?msg('점수 ×{factor}! 멋진 연속 반격!',{factor:chainFactor()}):msg(deathRun?'{n}연쇄! 피해 ×{factor}':'{n}연쇄! 점수 ×{factor}',{n:core.get(51,0),factor:chainFactor()});banner.hidden=false;clearTimeout(counterBannerTimer);counterBannerTimer=setTimeout(()=>banner.hidden=true,1900);}}if(phase===6)buzz('impact');else if(phase===5)buzz('counter');else if(phase===1)buzz('windup');else if(phase===3)buzz('launch')}}if(goldenBounce){
 const before=Math.floor((66-beforeTicks)*8/66),elapsed=phase===8?66:66-core.get(18,0),after=Math.floor(elapsed*8/66);
 if(after>before){
  const index=(after-1)%4,kind=['wall','ceiling','net','ground'][index];
  const [x,y]=art.goldenKnockback(core,after*66/8);
  combat.rebound(now,ids[core.get(19,0)],x/432,normalizedWorldY(kind==='ground'?274:y+20),kind);
  sound.hit(goldenBounceEvents[index]);
  buzz(kind==='ground'?'superFloor':kind);
 }
}else if(core.get(27,0)!==beat&&(phase===7||phase===8)){const target=core.get(20,0),elapsed=phase===8?66:66-core.get(18,0),ground=elapsed===16||elapsed===66;combat.rebound(now,ids[core.get(19,0)],core.get(0,target)/432,normalizedWorldY(ground?274:core.get(1,target)+20),ground?'ground':elapsed===36?'ceiling':elapsed===50?'net':'wall');if(screen==='match'||screen==='demo'){buzz(ground?'superFloor':elapsed===36?'ceiling':elapsed===50?'net':'wall');if(ground)sound.clip('se_big_explosion',.55)}}if(screen==='match'&&(lab?lab.s.over&&!lab.count:core.get(6,0)===3))finish()}

function drawStory(now){const canvas=$('court'),c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,index=autoStory?demoStage:stage;art.backdrop(c,index,w,h,now/1000);art.court(c,w,h);const line=story?.[storyIndex];if(!line)return;const dialogRect=$('story-dialog').getBoundingClientRect(),rect=canvas.getBoundingClientRect(),limit=(dialogRect.top-rect.top)/rect.height*h;const feet=Math.min(h*.75,limit-12),height=Math.min(h*.44,feet*.72),ids=autoStory?['hamo',storyOpponent]:mode==='story'?[storyHero,storyOpponent]:names();art.stageTrophies(c,stageTrophyRewards(index),w,h,undefined,-1,feet);
 for(let i=0;i<2;i++){const active=ids[i]===line[0];let frame=line[2]==='excited'||line[2]==='happy'?5:line[2]==='ready'?0:0;if(i===0&&line[0]!==ids[0])frame=0;if(i===1&&line[0]!==ids[1])frame=0;art.actor(c,ids[i],w*(i?.76:.24),feet,Math.min(height*(active?1.03:.97),(feet-12)/art.actorScale(ids[i]),w<h?w*.44/art.actorAspect(ids[i]):Infinity),frame,{facing:i?-1:1,alpha:1,dim:!active,bob:active?Math.sin(now/180)*2:0,tilt:active&&line[2]==='surprised'?.04:0})}
 art.foreground(c,index,w,h,now/1000);
 const count=Math.min(dialogueDurationText.length,Math.floor((now-storyAt)/storyRate()));$('dialogue').textContent=dialogueDisplay.slice(0,count);if(line[0]==='powerduk'){if(count>0)dialogueBlip=ownerBlip(coachVoice,dialogueDisplay[count-1],count,dialogueBlip)}else if(count-dialogueBlip>=4){sound.speech(line[0]);dialogueBlip=count}
}
installTitleMotion($('title-logo'),uiLocale);
let logoBlink=false;const blinkImage=new Image();blinkImage.src=mainLogoPath(uiLocale,{blink:true});
function drawTitle(now){const blink=(now-titleAt)%4700>4510&&!matchMedia('(prefers-reduced-motion:reduce)').matches;if(blink!==logoBlink){logoBlink=blink;$('title-logo').src=mainLogoPath(uiLocale,{blink})}const canvas=$('title-art'),c=canvas.getContext('2d');const masterTheme=masterTitleUnlocked(saved)&&rewardOptions.title;if($('title').dataset.masterTheme!==String(masterTheme))$('title').dataset.masterTheme=String(masterTheme);if(masterTheme){const mw=canvas.width,mh=canvas.height;art.backdrop(c,4,mw,mh,now/1000);heroes.forEach((id,i)=>art.actor(c,id,mw*(.03+.94*(i+.5)/6),mh*.895,Math.min(mw*.11,mh*.30),0,{facing:i<3?1:-1}));return}drawTitleWeather(c,canvas,art.images,now,titleVisit,sound)}
function renderMatch(now){const c=$('court').getContext('2d'),w=$('court').width,h=$('court').height,ids=screen==='demo'?['hamo',stages[demoStage].opponent]:names(),index=screen==='demo'?demoStage:stage;const trophies=stageTrophyRewards(index);const time=now/1000,phase=core.get(17,0),superHit=phase>=3&&(phase<=5||phase<=8&&combat.masterGold?.[ids[core.get(19,0)]]),power=powerTrailOwner!==null||core.get(12,0)>0||superHit;while(trail.length&&time-trail[0].time>1.35)trail.shift();if(power){const x=visualCore.get(3,0)/432,y=art.worldY(visualCore.get(4,0),w,h)/h,prev=trail.at(-1);if(!prev||time-prev.time>=.012)trail.push({x,y,time,super:superHit});if(trail.length>80)trail.shift()}art.portraitForegroundOverlay=touch&&innerHeight>innerWidth&&innerWidth<650&&screen==='match';art.portraitGroundExtra=art.portraitForegroundOverlay?Math.round(w*innerHeight/innerWidth)-h:0;art.hudBottom=finishReplay?0:$('hud').getBoundingClientRect().height/$('court').getBoundingClientRect().height*h;art.match(c,visualCore,ids,index,time,{w,h,particles:trail,effects:combat,lastHitter,trophy:trophies.length?{items:trophies,age:time-trophyStartedAt}:null,rouletteEffects:screen==='match'&&roulette?.enabled?roulette.active:[],iceBrokenAt:screen==='match'&&roulette?.enabled?roulette.iceBrokenAt:[],onScreenImpact:kind=>{if(handled||paused||document.hidden)return;if(screen==='demo')demoImpactShown=true;if(kind==='glass'){sound.clip('se_glass_shatter_heavy',1);buzz('glass');combat.shakeAt=time;combat.shakePower=42}else{sound.clip('se_big_explosion',.8);buzz('screen')}}});$('hud').classList.toggle('super-cutin',phase===2);if(foregroundOverlay.hidden===Boolean(art.portraitForegroundOverlay))foregroundOverlay.hidden=!art.portraitForegroundOverlay;if(art.portraitForegroundOverlay){const ow=1280,oh=Math.round(ow*innerHeight/innerWidth);if(foregroundOverlay.width!==ow||foregroundOverlay.height!==oh){foregroundOverlay.width=ow;foregroundOverlay.height=oh}const front=foregroundOverlay.getContext('2d');front.clearRect(0,0,ow,oh);front.save();front.beginPath();front.rect(0,h-2,ow,oh-h+2);front.clip();art.groundLayer(front,index,ow,h,art.camera);front.restore();art.foreground(front,index,ow,oh,time,{x:art.camera.x||0,y:art.camera.y||0},'bottom')}

 drawRoulette(c,w,h,ids);
 const death=(screen==='match'&&deathRun)||(screen==='demo'&&attractRunning&&demoGold&&!finishReplay);
 const points=$('points'),vs=$('death-vs');
 points.hidden=!!death;if(lab||adventureDemo)labHud.hidden=paused||skyCut()||labPanel.open;
 if(vs.hidden===death)vs.hidden=!death;
 const scoreText=scoreLabel(0)+' : '+scoreLabel(1);
 if(points.textContent!==scoreText)points.textContent=scoreText;
 const scale=String(Math.min(1,7/scoreText.length));
 if(points.style.scale!==scale)points.style.scale=scale;
 for(let i=0;i<2;i++){
  const n=i+1,health=$('health'+n),bar=health.parentElement;
  if(bar.hidden===death)bar.hidden=!death;
  if(death){
   const hp=String(core.get(44,i));
   if(bar.getAttribute('aria-valuenow')!==hp)bar.setAttribute('aria-valuenow',hp);
   health.parentElement.classList.toggle('critical',!classic&&Number(hp)>0&&Number(hp)<=25);if(health.style.width!==hp+'%')health.style.width=hp+'%';
  }
  const charge=core.get(7,i),fill=$('fill'+n),label=$('charge'+n);
  const text=charge===10?'MAX · 10 / 10':charge+' / 10';
  if(label.textContent!==text)label.textContent=text;
  if(fill.style.width!==charge*10+'%')fill.style.width=charge*10+'%';
  fill.classList.toggle('gold-ready',Boolean(charge===10&&(roulette?.gold?.[i]||combat.baseGold?.[ids[i]])));
  fill.parentElement.classList.toggle('max',charge===10);
 }
 const state=core.get(6,0);if(!handled){const message=state===4?tr('준비됐나요?'):state===2?msg('다음 서브 · {name}',{name:tr(characters[ids[core.get(42,0)]].name)}):state===1?tr('멋진 랠리!'):!classic&&state===0&&!phase&&rallyCount>=5?msg(rallyCount>=20?'전설의 랠리! {n}회':rallyCount>=10?'멋진 랠리! {n}회':'랠리 {n}회',{n:rallyCount}):'';const text=screen==='demo'&&!adventureDemo?'':message;if($('message').textContent!==text)$('message').textContent=text}if(screen==='match'&&voiceScore!==$('points').textContent){voiceScore=$('points').textContent;$('live').textContent=msg('{p1} {score1}점, {p2} {score2}점',{p1:$('name1').textContent,score1:scoreLabel(0),p2:$('name2').textContent,score2:scoreLabel(1)})}
}
function frame(now){pollMatch();const delta=Math.min(.18,(now-last)/1000);last=now;if(art.ready){if(screen==='sponsor'){if(now-sponsorAt>3200)advanceSponsor()}else if(screen==='title'){if(!minigameFrame&&!$("audio-settings").open)drawTitle(now);maybeStartAttract(now)}else if(screen==='story'){drawStory(now);if(autoStory&&now-storyAt>Math.max(2800,dialogueDurationText.length*80)){nextLine()}}else if(screen==='match'||screen==='demo'){now=matchClock(now);if(lab?.count&&!paused)advanceScore(delta)
if((!paused&&!handled&&!lab?.count&&!matchDrag&&!lab?.previewHold&&!academyMatchCoachUntil||screen==='demo')&&!adventureDemo?.result){acc=now/1000<combat.hitStopUntil?0:acc+delta*(screen==='match'?storySpeed(matchDifficulty):1);let ticks=0;while(acc>=.04&&ticks++<6){if(art.screenImpact?.until>now/1000&&core.get(6,0)===2&&core.get(11,0)>=29){acc=0;break}tick();acc-=.04;if(handled||paused||lab?.count||adventureDemo?.result){acc=0;break}if(now/1000<combat.hitStopUntil){acc=0;break}}}if(!paused||screen==="demo"||pauseNeedsPaint){renderMatch(now);pauseNeedsPaint=false}if(adventureDemo&&screen==='demo'){updateAdventureAttract(now,delta)}else if(finishReplay){if((demoImpactShown&&!art.screenImpact&&core.get(17,0)===0)||now-demoAt>30000)finishReplay()}else if(screen==='demo'&&attractRunning&&core.get(21,0)>0&&core.get(17,0)===0&&demoImpactShown&&!art.screenImpact){completeAttractClip()}else if(screen==='demo'&&attractRunning&&now-demoAt>45000){console.warn('Attract demo timed out');home()}}else if(screen==='ending'){endingPlayer.render(now)}else if(screen==='selection'&&!labPanel.open){const bg=$('selection-backdrop'),ctx=bg.getContext('2d');if(bg.width!==innerWidth||bg.height!==innerHeight){bg.width=innerWidth;bg.height=innerHeight}art.backdrop(ctx,mode==='story'?stage:Number($('court-select').value),bg.width,bg.height,now/1000);const ids=names();art.portrait($('portrait1'),ids[0],now/1000);art.portrait($('portrait2'),ids[1],now/1000,0,-1)}}requestAnimationFrame(frame)}
let minigameFrame,demoMinigame=-1,minigameDemoTimer,academyEntryAudio=null;
const attractMatches=gold=>[{kind:'match',stage:0,owner:0,gold},...stages.map((_,stage)=>({kind:'match',stage,owner:1,gold}))];
const attractClips=[...attractMatches(false),...Array.from({length:6},(_,index)=>({kind:'mini',index})),...attractMatches(true),{kind:'book'},{kind:'adventure'}];
let attractIndex=0,attractRunning=false,attractActive=false,demoOwner=1;
// Reserve the next position when a clip is launched, not after it ends.
// Thus tapping out, timeout, and natural completion all move on exactly once.
function claimAttractClip(){
 if(attractActive)return null;
 const clip=attractClips[attractIndex];attractIndex=(attractIndex+1)%attractClips.length;attractActive=true;attractRunning=true;return clip
}
function stopAttract(){attractRunning=false;attractActive=false}
function completeAttractClip(){if(!attractActive)return;attractActive=false;sponsors()}

function maybeStartAttract(now){if(screen==='title'&&!lab&&!document.querySelector('dialog[open]')&&now-titleAt>=20000)showNextDemo()}
function resetTitleIdle(){if(screen==='title')titleAt=performance.now()}
for(const event of ['pointermove','pointerdown','keydown','touchstart','wheel'])window.addEventListener(event,resetTitleIdle,{passive:true});
window.addEventListener('gamepadconnected',resetTitleIdle);
document.addEventListener('visibilitychange',resetTitleIdle);
import {ATTRACT_DECK,startAdventureDemo,adventureDemoInputs,recordAdventureDemo} from './adventure-attract.js?v=20261223-r30';
function clearAdventureAttract(){
 if(!adventureDemo)return;adventureDemo=null;clearTimeout(labTimer);labToast.replaceChildren();labHud.hidden=true;labHud.inert=false;labHud.replaceChildren();
 delete document.body.dataset.adventure;delete document.body.dataset.adventureDemo;
}
async function adventureAttract(){
 if(adventurePending)return;adventurePending=true;
 const visit=titleVisit;
 try{await cardLoad(ATTRACT_DECK.map(id=>id-1))}
 catch(error){console.warn('Adventure demo card artwork unavailable',error);adventurePending=false;if(screen==='title'&&visit===titleVisit&&attractActive)home();return}
 adventurePending=false;
 if(screen!=='title'||!attractRunning||visit!==titleVisit)return;
 // Use the actual full-court renderer and an isolated WASM instance.
 demoStage=4;demoOwner=0;demoGold=false;core=art.movieCore();
 startDemo();adventureDemo=startAdventureDemo(core);resetRoulette();roulette.enabled=true;resetPose();lastPhase=0;acc=0;
 document.body.dataset.adventure='1';document.body.dataset.adventureDemo='1';
 Object.assign(adventureDemo,{deck:adventureDemo.s.deck,upgrades:[],boost:[-1,-1],leg:1,flashes:new Map()});
 mountRunHud(adventureDemo);hud(stages[demoStage].court+' · 2/3경기',adventureDemo,demoStage);
 startRackPaint(adventureDemo);
}
function updateAdventureAttract(now,delta){
 const d=adventureDemo;if(!d)return;
 if(!d.result){if(now-demoAt>45000){console.warn('Adventure demo timed out before actual point');home()}return}
 if(core.get(17,0)!==0||art.screenImpact)return;
 if(!d.result.score){console.warn('Adventure demo did not win the actual point');home();return}
 if(!d.count)startScore(d.result,d,demoStage);
 else advanceScore(delta,d,demoStage);
}
// Nested reward previews leave the title screen mounted.
document.addEventListener('close',event=>{
 if(screen==='title'&&event.target instanceof HTMLDialogElement)titleAt=performance.now();
},true);
function showNextDemo(){
 if(screen!=='title'||minigameFrame||adventurePending||document.hidden||document.querySelector('dialog[open]'))return;
 const clip=claimAttractClip();if(!clip)return;
 if(clip.kind==='book'){openCards(true);return}
 if(clip.kind==='adventure'){adventureAttract();return}
 if(clip.kind==='match'){demoStage=clip.stage;demoOwner=clip.owner;demoGold=clip.gold;intro(demoStage,startDemo,true);return}
 demoMinigame=clip.index;
 sound.stopVoices();sound.setPaused(true);
 const frame=document.createElement('iframe');
 frame.demoResources={images:art.images,frames:art.frames,layers:art.layers,dronePaths:art.dronePaths,parts:art.foregroundParts,createCore:art.movieCore};
 frame.title=tr('미니게임 데모');frame.tabIndex=-1;
 frame.src='./minigames/?demo='+demoMinigame+'&v=20261223-r69';
 frame.allow='autoplay; fullscreen; gamepad';
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#f6f2df';
 minigameFrame=frame;
 frame.onload=()=>frame.contentWindow?.focus();
 (document.fullscreenElement||document.body).append(frame);
 // A stalled clip also advances; do not trap the attract loop on one broken demo.
 minigameDemoTimer=setTimeout(()=>{if(minigameFrame===frame)cancelMinigameDemo()},90000);
}
function closeMini(){
 clearTimeout(minigameDemoTimer);minigameDemoTimer=null;
 const frame=minigameFrame;if(!frame)return;
 if(frame.academyEntry){const entry=academyEntryAudio;academyEntryAudio=null;delete window.__academyEntryHost;entry?.release()}
 minigameFrame=null;frame.onload=null;frame.hidden=true;frame.style.display='none';
 window.focus();document.body.tabIndex=-1;document.body.focus({preventScroll:true});
 if(document.fullscreenElement){
  frame.demoResources=null;frame.onload=()=>frame.remove();frame.src='about:blank';
 }else frame.remove();
}
function cancelMinigameDemo(){
 if(!minigameFrame?.demoResources)return false;
 closeMini();demoMinigame=-1;sound.setPaused(false);home();return true
}
function finishMinigameDemo(){
 if(!minigameFrame)return;
 clearTimeout(minigameDemoTimer);
 closeMini();
 demoMinigame=-1;
 sound.setPaused(false);completeAttractClip();
}
function openAcademy(){
 if(academyStage){academyBack();return}
 if(minigameFrame)return;
 // The confirmed title selection is the original user gesture. Keep the
 // theme/audio context in this document for both windowed and fullscreen
 // entry; navigating first would discard that activation and interrupt music.
 sound.stopVoices();sound.setPaused(true);
 const theme=new AcademyMusic(),voice=new Sound();voice.academyMusicExternal=true;voice.musicEnabled=false;
 try{const v=JSON.parse(localStorage.getItem('hamo-ayo-web.sound-levels')||'{}');voice.setLevels(Number.isFinite(v.music)?Math.max(0,Math.min(1,v.music/100)):1,Number.isFinite(v.effects)?Math.max(0,Math.min(1,v.effects/100)):1)}catch{}
 theme.audio.id='academy-theme';theme.audio.hidden=true;document.body.append(theme.audio);
 theme.start();void voice.unlock();
 const visibility=()=>{theme.sync();if(document.hidden)voice.stopVoices()},volume=e=>{if(e.key==='hamo-ayo-web.sound-levels'||e.key===null)theme.updateVolume()};
 document.addEventListener('visibilitychange',visibility);window.addEventListener('storage',volume);
 academyEntryAudio={theme,voice,release(){document.removeEventListener('visibilitychange',visibility);window.removeEventListener('storage',volume);theme.stop();theme.audio.remove();voice.stopVoices();voice.ctx?.close().catch(()=>{})}};
 const frame=document.createElement('iframe');frame.academyEntry=true;frame.title=academyC.title;frame.src='academy.html?v=15&jing=20&counter=15&entrycue=21';
 frame.allowFullscreen=true;frame.allow='autoplay; fullscreen; gamepad';frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#f6f2df';
 minigameFrame=frame;frame.onload=()=>{if(minigameFrame===frame)frame.contentWindow.focus()};
 window.__academyEntryHost={owns:source=>minigameFrame===frame&&source===frame.contentWindow,fullscreenDocument:()=>document,theme,voice,percussion};
 (document.fullscreenElement||document.body).append(frame);
}
function openMinigames(){
 if(firstRunRequired()){openAcademy();return}
 if(minigameFrame)return;
 sound.stopVoices();sound.setPaused(true);
 const frame=document.createElement('iframe');
 frame.title=tr('미니게임');
 frame.src='./minigames/?v=20261228-academy15&jing=20&counter=15';
 frame.allowFullscreen=true;
 frame.allow='autoplay; fullscreen; gamepad';
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#f6f2df';
 minigameFrame=frame;
 frame.onload=()=>frame.contentWindow.focus();
 (document.fullscreenElement||document.body).append(frame);
}
window.addEventListener('message',event=>{
 if(!minigameFrame||event.origin!==location.origin||event.source!==minigameFrame.contentWindow)return;
 if(event.data==='minigames:demo-ready'&&minigameFrame.demoResources&&demoMinigame>=0){
  clearTimeout(minigameDemoTimer);minigameDemoTimer=setTimeout(cancelMinigameDemo,90000);return;
 }
 if(event.data==='minigames:demo-complete'&&minigameFrame.demoResources){finishMinigameDemo();return;}
 if(minigameFrame.academyEntry&&(event.data==='academy:return'||event.data==='academy:minigames')){
  const toMini=event.data==='academy:minigames';
  closeMini();sound.setPaused(false);home();if(toMini)openMinigames();else $('title-minigames').focus();return;
 }
 if(event.data!=='minigames:return')return;
 if(cancelMinigameDemo())return;
 clearTimeout(minigameDemoTimer);
 closeMini();demoMinigame=-1;
 sound.setPaused(false);home();$('title-minigames').focus();
});
for(const [id,action] of Object.entries({'title-lab':labOpen,'title-start':()=>{if(firstRunRequired()){openAcademy();return}deathRun=false;mode='story';openSelection()},'title-cardbook':chooseCollection,'title-minigames':openMinigames,'title-academy':openAcademy,'title-deathmatch':()=>{if(deathmatchUnlocked(saved)){deathRun=true;mode='story';openSelection()}},'title-ending':()=>showEndingGallery(),'title-achievements':()=>showChallenges(),'demo-start':showNextDemo}))$(id).onclick=()=>{if($(id).hidden||firstRunRequired()&&id!=='title-start')return;sound.unlock();if(armedTitle===$(id)){playMenuCue(['title-start','title-lab','title-deathmatch','title-academy','title-minigames'].includes(id)?'gong':'drum');if(id!=='demo-start')stopAttract();action()}else{armTitle($(id));$(id).focus({preventScroll:true});playMenuCue('drum');buzz(5)}};
for(const b of document.querySelectorAll('.title-actions button')){
 b.addEventListener('focusin',()=>titleCursorCue(b));
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')titleCursorCue(b)});
}
$('sponsor-skip').onclick=()=>{sound.unlock();stopAttract();advanceSponsor()};$('sponsor-logo').addEventListener('pointerdown',()=>sound.unlock());$('selection-home').onclick=home;$('home').onclick=e=>{e.preventDefault();if(core)home()};$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){sound.unlock();setMode(b.dataset.mode)}};$('select-side').onclick=()=>{side=1-side;updateSelection()};$('start').onclick=start;$('story-dialog').onclick=nextLine;$('story-skip').onclick=()=>{if(autoStory){home();return}const fn=storyDone;story=null;fn?.()};$('game-select').onclick=()=>lab?requestAdventureExit():openSelection();$('result-select').onclick=openSelection;$('pause-select').onclick=()=>lab?requestAdventureExit():openSelection();$('pause').onclick=()=>pause();$('resume').onclick=()=>pause(false);$('ending-home').onclick=()=>{stage=0;home()};
const volumeKey='hamo-ayo-web.sound-levels';
const [musicSlider,effectsSlider]=[$('music-volume'),$('effects-volume')];
try{
 const savedVolume=JSON.parse(localStorage.getItem(volumeKey)||'{}');
 if(Number.isFinite(savedVolume.music))musicSlider.value=savedVolume.music;
 if(Number.isFinite(savedVolume.effects))effectsSlider.value=savedVolume.effects;
}catch{}
function applyVolume(){
 const music=Number(musicSlider.value),effects=Number(effectsSlider.value);
 $('music-value').textContent=music+'%';$('effects-value').textContent=effects+'%';
 sound.setLevels(music/100,effects/100);
}
applyVolume();
for(const slider of [musicSlider,effectsSlider])slider.oninput=()=>{
 applyVolume();
 try{localStorage.setItem(volumeKey,JSON.stringify({music:Number(musicSlider.value),effects:Number(effectsSlider.value)}))}catch{}
};
const testEffects=[
 ...['나뭇잎','벚꽃잎','간식','동전','반딧불'].map((name,stage)=>['pickup-'+stage,name+' 획득',()=>sound.pickup(stage)]),
 ['roulette-tick','룰렛 회전',()=>sound.rouletteTick()],
 ['roulette-confirm','룰렛 결과 확정',()=>sound.rouletteConfirm()],
 ['ur-reveal','UR 카드 공개',()=>sound.urSparkle('reveal')],
 ...['N','R','SR','UR'].map(grade=>['card-'+grade.toLowerCase(),grade+' 카드 획득',()=>sound.cardDraw(grade)]),
 ['receive','일반 서브 / 리시브',()=>sound.receive(false)],
 ['power','파워샷',()=>sound.receive(true)],
 ['floor','공이 바닥에 닿는 소리',()=>sound.ballImpact('floor')],
 ['jump','점프',()=>sound.jump(true)],
 ['attack','공격',()=>sound.action(false)],
 ['dive','다이빙',()=>sound.action(true,true)],
 ['gauge','게이지 충전 완료',()=>sound.clip('se_gauge_full_chime',.7)],
 ['counter','반격 성공',()=>sound.praise()],
 ['launch','초필살기 발사',()=>sound.clip('se_fire_shot_launch',.45)],
 ['impact','초필살기 충돌',()=>sound.clip('se_big_explosion',.55)],
 ...heroes.map(id=>[id,characters[id].skill+' · '+characters[id].name,()=>sound.clip(id==='powerduk'?'vc_powerduk_coin_rush':'vc_'+id+'_super_call',.75)]),
 ...extraSoundEffects(sound,heroes,characters)
];
const fxGroups=new Map();
for(const [value,label] of testEffects){
 const category=/^weather-/.test(value)?'타이틀 환경음':/^(card-|fragment-|complete-card|reward$|paper-|ur-reveal|jokbo-)/.test(value)?'카드·보상':/^(upgrade-|sacrifice-|absorb-|life-|shop-voice|shop-select|deck-reorder)/.test(value)?'파워덕질 샵·카드 능력':/^(coin-tally|score-|settle-)/.test(value)?'점수·코인 집계':/^(mini-)/.test(value)?'미니게임':/^(super-|sonic-|glass-|gold-|launch$|impact$|gauge$|counter$)/.test(value)?'초필살기·반격':/^speech-/.test(value)||heroes.includes(value)?'캐릭터 음성':/^(pickup-|roulette-|ice-break|receive$|power$|floor$|jump$|attack$|dive$)/.test(value)?'경기 효과음':'메뉴·게임 진행';
 if(!fxGroups.has(category)){const group=document.createElement('optgroup');group.label=tr(category);fxGroups.set(category,group);$('sound-test-fx').append(group)}
 fxGroups.get(category).append(new Option(soundEffectLabel(value,label,characters,uiLocale),value))
}
const languagePicker=attachLanguagePicker($('audio-settings'),uiLocale,{allowed:()=>screen==='title'});
const creatorInfo=$('creator-info');
$('creator-open').onclick=()=>{
 if(screen!=='title'||creatorInfo.open)return;
 sound.unlock();sound.tone(790,.08);stopAttract();armTitle(null);titleAt=performance.now();creatorInfo.showModal();
};
$('creator-close').onclick=()=>creatorInfo.close();
creatorInfo.addEventListener('close',()=>{titleAt=performance.now();if(screen==='title')$('creator-open').focus({preventScroll:true})});
$('open-settings').onclick=()=>{
 if(languagePicker)languagePicker.hidden=screen!=='title';
 if(screen==='match'&&!handled)pause(true);
 $('sound-test').hidden=true;
 $('audio-settings').showModal();
};
$('audio-settings-close').onclick=()=>$('audio-settings').close();
$('audio-settings').onclose=()=>{previewRequest++;$('audio-settings').classList.remove('listening');$('audio-settings').querySelector('h2').textContent=tr('소리 설정');sound.stopPreview();sound.stopVoices();sound.setPaused(paused);titleAt=performance.now();};
$('show-sound-test').onclick=()=>{
 if(academyStage)return;
 const tracks=$('sound-test-track');tracks.replaceChildren(new Option('타이틀','title-jinju.mp3'));
 for(const [i,location] of stages.entries()){

  const unlocked=saved.cleared>=i+1;
  const option=new Option((i===3?'파워덕질 매장 1':location.court)+(unlocked?'':' · 클리어로 해금'),'stage-'+(i+1)+'.mp3');
  option.disabled=!unlocked;tracks.add(option);
 }
 tracks.add(new Option('파워덕질 매장 2',SHOP_BGM_FILE));
 tracks.add(new Option('진주 카드북',CARD_BOOK_BGM_FILE));
 tracks.add(new Option('족보보감',JOKBO_BGM_FILE));
 tracks.add(new Option(academyC.title.split(/[-·・]/)[0].trim(),ACADEMY_THEME));
 const endingTracks=[
  ['기본 엔딩','ending-jinju.wav',heroes.some(id=>endingUnlocked(saved,id)||webQuests().endings.includes(id)||epilogueUnlocked(id))],
  ['다 같이 진주 한 바퀴','final-journey-arc.wav',finalEndingUnlocked(saved)]
 ];
 for(const [name,file,unlocked] of endingTracks){
  const option=new Option(name+(unlocked?'':' · 클리어로 해금'),file);
  option.disabled=!unlocked;
  tracks.add(option);
 }
 if(uiLocale!=='ko')for(const option of tracks.options){if(option.value===ACADEMY_THEME)continue;const suffix=' · 클리어로 해금',locked=option.text.endsWith(suffix);option.text=tr(locked?option.text.slice(0,-suffix.length):option.text)+(locked?' · '+tr('클리어로 해금'):'')}
 $('sound-test').hidden=false;sound.setPaused(true);$('audio-settings').classList.add('listening');$('audio-settings').querySelector('h2').textContent=tr('사운드 테스트');$('sound-test-track').focus();
};
$('sound-test-play').onclick=()=>{previewRequest++;sound.stopVoices();sound.unlock();sound.previewTrack($('sound-test-track').value);};
let previewRequest=0;
$('sound-test-stop').onclick=()=>{previewRequest++;sound.stopPreview();sound.stopVoices();};
$('sound-test-fx-play').onclick=async()=>{const request=++previewRequest,selected=$('sound-test-fx').value;
 sound.stopVoices();await sound.unlock();
 if(request!==previewRequest||!$('audio-settings').open||document.hidden)return;
 testEffects.find(([id])=>id===selected)?.[2]();};
$('vibration-toggle').hidden=true;
const academyFullDoc=academyFullscreenDocument;
if(academyHost())syncFullscreenGlyph($("fullscreen"),Boolean(academyFullDoc().fullscreenElement),tr(academyFullDoc().fullscreenElement?"전체 화면 해제":"전체 화면"));
async function fullscreen(){if(screen==="sponsor")sponsorAt=performance.now();const doc=academyFullDoc();try{if(doc.fullscreenElement)await doc.exitFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else await doc.documentElement.requestFullscreen()}catch{}}
import {installFullscreenControls} from './fullscreen-control.js';
const fullscreenButton=$('fullscreen');fullscreenButton.hidden=!document.fullscreenEnabled;fullscreenButton.onclick=fullscreen;installFullscreenControls(document,fullscreenButton,fullscreen);
$('help').onclick=()=>{formatDescriptionParagraphs($('help-dialog'));sound.unlock();if(screen==='match'&&!handled)pause(true);$('help-dialog').showModal()};$('help-close').onclick=()=>$('help-dialog').close();$('help-dialog').addEventListener('click',e=>{if(e.target===$('help-dialog'))$('help-dialog').close()});$('retry').onclick=()=>location.reload();
for(const b of document.querySelectorAll('.touch-pad [data-key]')){b.addEventListener('pointerdown',e=>{if(b.classList.contains('attack')&&consumeRouletteAttack(b.dataset.key==='Enter'?1:0)){e.preventDefault();return}if(screen!=='match'||paused||handled)return;e.preventDefault();sound.unlock();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{key:b.dataset.key,button:b});if(b.dataset.key==='Space'||b.dataset.key==='Enter')edges.add(b.dataset.key);b.classList.add('pressed');buzz(5)});const release=e=>{const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(p&&![...pointers.values()].some(other=>other.button===p.button))p.button.classList.remove('pressed')};for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,release)}
for(const [side,id] of ['pad1','pad2'].entries()){
 const pad=$(id),stick=document.createElement('div'),knob=document.createElement('span');
 stick.className='analog-stick';stick.setAttribute('aria-label',tr('원형 스틱. 위로 밀어 점프하고 손을 뗀 뒤 다시 터치하면 초필살기'));const hint=document.createElement('small');hint.className='analog-hint';hint.textContent=tr('↑ 재터치 · ↔ 두 번 다이빙');stick.append(knob,hint);pad.append(stick);
 const letters=side?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','Space'];
 let pointer=null, draggedUp=false, retapUntil=0, horizontalTap=null, draggedHorizontal=0, heldX=0, heldY=0;
 const release=()=>{if(pointer!==null)pointers.delete(pointer);pointer=null;draggedUp=false;draggedHorizontal=0;heldX=heldY=0;stick.classList.remove('active');knob.style.transform='';};
 analogs.set(id,()=>{release();retapUntil=0;horizontalTap=null;hint.hidden=mode!=='local';});
 const drag=event=>{
  if(pointer!==event.pointerId)return;
  const box=stick.getBoundingClientRect(),x=(event.clientX-box.left-box.width/2)/(box.width/2),y=(event.clientY-box.top-box.height/2)/(box.height/2);
  // Small thumb motions should count immediately; hysteresis prevents jitter near neutral.
  const axis=(value,held,start,stop)=>Math.abs(value)>=(Math.sign(value)===held?stop:start)?Math.sign(value):0;
  const oldX=heldX,oldY=heldY;heldX=axis(x,heldX,.16,.09);heldY=axis(y,heldY,y<0?.38:.22,y<0?.25:.13);
  if(heldY<0&&event.type==='pointermove')draggedUp=true;
  if(heldX&&Math.abs(x)>=Math.abs(y))draggedHorizontal=heldX<0?1:2;
  const distance=Math.max(1,Math.hypot(x,y));
  knob.style.transform='translate('+x/distance*box.width*.31+'px,'+y/distance*box.height*.31+'px)';
  const directions=[];if(heldX)directions.push(letters[heldX<0?0:1]);if(heldY)directions.push(letters[heldY<0?2:3]);
  // Retain a short flick until the next simulation tick, even if released first.
  if(heldX&&oldX!==heldX){edges.delete(letters[heldX<0?1:0]);edges.add(letters[heldX<0?0:1]);}
  if(oldY!==heldY&&heldY){edges.delete(letters[heldY<0?3:2]);if(heldY<0)edges.add(letters[2]);}
  if(directions.length){
   const bits=directions.reduce((mask,key)=>mask|(1<<letters.indexOf(key)),0);
   recentTouchDirection[side]={bits,until:performance.now()+450};
  }
  pointers.set(pointer,{directions,button:stick});
 };
 stick.onpointerdown=event=>{
  if(screen!=='match'||paused||handled||pointer!==null)return;
  event.preventDefault();sound.unlock();pointer=event.pointerId;stick.setPointerCapture(pointer);stick.classList.add('active');
  const trigger=mode==='local'&&performance.now()<retapUntil;
  retapUntil=0;
  if(trigger){
   pointers.delete('dive-'+id);
   pointers.set('super-'+id,{directions:[letters[2]],button:stick});
   edges.add(letters[4]);
   horizontalTap=null;
  }else{
   const box=stick.getBoundingClientRect();
   const x=(event.clientX-box.left-box.width/2)/(box.width/2);
   const y=(event.clientY-box.top-box.height/2)/(box.height/2);
   const direction=Math.abs(x)>.16&&Math.abs(x)>=Math.abs(y)*.65?(x<0?1:2):0;
   const now=performance.now();
   const retapDirection=direction||horizontalTap?.dragDirection;
   if(mode==='local'&&retapDirection&&horizontalTap?.direction===retapDirection&&now-horizontalTap.at<=450){
    pointers.set('dive-'+id,{direction:retapDirection,until:now+450});
    horizontalTap=null;
   }else horizontalTap=direction?{direction,at:now}:null;
   drag(event);
  }
 };
 stick.onpointermove=drag;
 stick.onpointerup=event=>{
  if(pointer!==event.pointerId)return;
  retapUntil=draggedUp?performance.now()+450:0;
  const recent=recentTouchDirection[side];
  const now=performance.now();
  if(recent&&now<recent.until){
   recent.until=now+450;
  }
  if(!draggedUp&&draggedHorizontal)
   horizontalTap={direction:draggedHorizontal,dragDirection:draggedHorizontal,at:now};
  release();
 };
 stick.onpointercancel=stick.onlostpointercapture=event=>{
  if(pointer!==event.pointerId)return;
  retapUntil=0;
  recentTouchDirection[side]=null;
  for(const key of letters.slice(0,4))edges.delete(key);
  release();
 };
}
window.addEventListener('keydown',e=>{if(document.querySelector('#jokbo-book[open],#collection-choice[open],#run-exit-confirm[open]'))return;if(labPanel.open){if(e.repeat&&['Space','Enter'].includes(e.code))e.preventDefault();return}if(minigameFrame){
 if(['Enter','Escape','Space'].includes(e.code)){
  e.preventDefault();
  if(!e.repeat)cancelMinigameDemo()
 }
 return;
}
if(pendingPrizes||document.querySelector('#prize-show[open]')||screen==='cardbook'||finishReplay)return;if($('reward-popup').open||$('audio-settings').open||$('help-dialog').open||$('achievements-dialog').open||$('ending-gallery').open)return;if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(screen==='loading')return;if(screen!=='match'&&e.target.closest('#screen-controls,header')&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)e.target.closest('button,a')?.click();return}if(e.repeat&&['Space','Enter','Escape'].includes(e.code)){e.preventDefault();return}if(screen==='sponsor'){if(['Enter','Space','Escape'].includes(e.code)){e.preventDefault();sound.unlock();advanceSponsor()}return}if(screen==='title'){const choices=[...document.querySelectorAll('.title-actions button:not([hidden])')];if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){e.preventDefault();if(choices.length<2)return;const index=choices.indexOf(document.activeElement),direction=['ArrowUp','KeyW'].includes(e.code)?-1:1;const selected=choices[(index+direction+choices.length)%choices.length];selected.focus({preventScroll:true});armTitle(selected);titleCursorCue(selected)}else if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat){sound.unlock();(choices.includes(document.activeElement)?document.activeElement:$('title-start')).click()}}return}if(screen==='ending'){if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)endingPlayer.next()}if(e.code==='Escape')endingPlayer.credits();return}if(screen==='story'){if(autoStory&&attractActive&&['Enter','Space','Escape'].includes(e.code)){e.preventDefault();if(!e.repeat)home();return}if(['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)nextLine()}if(e.code==='Escape'){e.preventDefault();$('story-skip').click()}return}if(screen==='demo'){if(['Enter','Space','Escape'].includes(e.code)){e.preventDefault();if(!e.repeat){sound.unlock();home()}}return}if(screen==='selection'){if(e.code==='Escape'){home();return}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){e.preventDefault();const cols=getComputedStyle($('roster')).gridTemplateColumns.split(' ').length;const delta=['ArrowLeft','KeyA'].includes(e.code)?-1:['ArrowRight','KeyD'].includes(e.code)?1:['ArrowUp','KeyW'].includes(e.code)?-cols:cols;const before=cursor;cursor=(cursor+delta+6)%6;$('roster').children[cursor]?.focus({preventScroll:true});if(cursor!==before)playMenuCue('drum')}else if(['Enter','Space'].includes(e.code)&&!e.target.closest('button:not(.character-card),a')){e.preventDefault();if(!e.repeat){if(e.target.closest('.character-card'))e.target.closest('.character-card').click();else start()}}return}if(screen==='match'){if((paused||handled)&&e.target.closest('button,a')&&['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)e.target.closest('button,a').click();return}if(!e.repeat&&['Space','Enter'].includes(e.code)&&consumeRouletteAttack(e.code==='Enter'?1:0)){e.preventDefault();return}if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return}if(['KeyA','KeyD','KeyW','KeyS','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code)){e.preventDefault();if(!paused&&!handled&&!e.repeat){keys.add(e.code);
 const opposite={KeyA:'KeyD',KeyD:'KeyA',KeyW:'KeyS',KeyS:'KeyW',ArrowLeft:'ArrowRight',ArrowRight:'ArrowLeft',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'}[e.code];
 if(opposite)edges.delete(opposite);
 edges.add(e.code)
sound.unlock()}}}});
window.addEventListener('keyup',e=>{keys.delete(e.code)});window.addEventListener('blur',()=>{clearInput();if(screen==='match'&&!handled)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden){previewRequest++;clearInput();sound.stopVoices();sound.testMusic.pause();if(screen==='match'&&!handled)pause(true)}if(['match','demo','title','story','selection','ending'].includes(screen)&&!minigameFrame){sound.syncMusic();sound.syncSurf()}last=performance.now();acc=0});
window.addEventListener('pointerdown',e=>{if(attractActive&&(screen==='demo'||screen==='story'&&autoStory)){e.preventDefault();e.stopImmediatePropagation();sound.unlock();home()}},true);
$('court-shell').addEventListener('pointerdown',e=>{if(screen==='demo'&&!finishReplay){sound.unlock();home()}});
for(const [i,s] of stages.entries()){const option=document.createElement('option');option.value=i;option.textContent=`${i+1} · ${s.court}`;$('court-select').append(option)}

function stageTrophyDisplay(index){
 const choice=rewardOptions.trophyDisplay;
 const highest=[7,6,5].find(collectionMedalUnlocked)??0;
 return rewardOptions.stageTrophies[index]??{
  regular:rewardOptions.trophy&&['highest','all','2','3','4'].includes(choice)?choice:'off',
  team:rewardOptions.trophy?(choice==='all'?highest:Number(choice)>=5?Number(choice):0):0
 };
}
function stageTrophyRewards(index){
 const {regular,team}=stageTrophyDisplay(index);
 const candidates=index===0?['hamo','ayo']:[stages[index].opponent];
 const trophies=candidates.flatMap(id=>{
  const highest=stageBadgeRank(id,index);
  if(highest<2||regular==='off')return [];
  if(regular==='all')return Array.from({length:highest-1},(_,i)=>({id,rank:highest-i}));
  const rank=regular==='highest'?highest:Number(regular);
  return rank>=2&&rank<=highest?[{id,rank}]:[];
 });
 if(team>=5&&collectionMedalUnlocked(team))trophies.unshift({id:null,rank:team});
 return trophies;
}
function stageBadgeRank(id,index){
 const bit=1<<index;
 return saved.masterRoutes[id]&bit?4:saved.hardRoutes[id]&bit?3:
  saved.deathmatchRoutes[id]&bit?2:0;
}
const collectionTrophyName=rank=>collectionMedals[rank].replace(/ ?메달$/,' 트로피');
const medalName=rank=>tr(collectionMedals[rank]||'');
const trophyName=rank=>tr(collectionTrophyName(rank));
const localizedName=id=>tr(characters[id].name);
const collectionMedals={2:'동색 메달',3:'은색 메달',4:'황금 메달',5:'옥메달',6:'사파이어 메달',7:'다이아몬드 메달'};
function collectionMedalUnlocked(rank){
 return heroes.every(id=>saved.finishes[id]>=rank-2);
}
function reflectPreview(image){
 if(image.dataset.reflecting)return;
 image.dataset.reflecting='1';
 const canvas=document.createElement('canvas');
 canvas.style.cssText='position:fixed;pointer-events:none;z-index:10';
 image.closest('dialog').append(canvas);
 const paint=()=>{
  if(!image.isConnected||!image.closest('dialog')?.open||!image.classList.contains('glint-active')){
   canvas.remove();delete image.dataset.reflecting;return;
  }
  const r=image.getBoundingClientRect();
  if(image.src.includes('troph')&&image.naturalWidth){
   const scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);
   const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   canvas.style.left=(r.left+(r.width-w)/2)+'px';canvas.style.top=(r.top+(r.height-h)/2)+'px';
   const c=canvas.getContext('2d'),t=performance.now()/1000;
   c.clearRect(0,0,w,h);c.save();c.drawImage(image,0,0,w,h);c.globalCompositeOperation='source-in';
   const x=((t%3)/2*2-0.45)*w,band=c.createLinearGradient(x-w*.16,0,x+w*.24,h*.12);
   for(const [a,color] of [[0,'#fff0'],[.5,'#ffffeacc'],[1,'#fff0']])band.addColorStop(a,color);
   c.fillStyle=band;c.fillRect(0,0,w,h);c.restore();
   for(let i=0;i<8;i++){
    const radius=Math.min(w,h)*.065*Math.max(0,Math.sin(t*4+i*2.4))**6;
    c.save();c.translate(w*(.21+i*.311% .58),h*(.18+i*.237% .65));c.rotate(t*.5);
    c.fillStyle='#fffde8';c.shadowBlur=radius*.6;c.shadowColor='#ffdf76';c.beginPath();
    for(let j=0;j<8;j++){const d=j%2?radius*.2:radius;c.lineTo(Math.cos(j*Math.PI/4)*d,Math.sin(j*Math.PI/4)*d)}
    c.fill();c.restore();
   }
   requestAnimationFrame(paint);return;
  }
  const size=Math.round(Math.min(r.width,r.height));
  if(size>0){
   if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size;
   canvas.style.left=(r.left+(r.width-size)/2)+'px';canvas.style.top=(r.top+(r.height-size)/2)+'px';
   const c=canvas.getContext('2d');c.clearRect(0,0,size,size);art.medalGlint(c,size/2,size/2,size);
  }
  requestAnimationFrame(paint)
 };
 requestAnimationFrame(paint)
}
function rewardZoomButton(image){
 const button=document.createElement('button');
 button.type='button';button.className='reward-zoom-button';
 button.setAttribute('aria-label',msg('{name} 확대',{name:image.alt}));
 button.append(image);
 if(image.classList.contains('collection-medal-icon')&&Number(image.dataset.rank)>=4)button.classList.add('reward-medal-shine');
 button.onclick=()=>{
  const dialog=$('reward-zoom'),large=$('reward-zoom-image');
  $('reward-zoom-title').textContent=image.alt;
  large.src=image.src;large.classList.toggle('glint-active',image.dataset.rank===undefined||Number(image.dataset.rank)>=4);large.alt=image.alt;large.style.filter=image.style.filter;if(large.classList.contains('glint-active'))reflectPreview(large);
  dialog.showModal();
 };
 return button;
}
function collectionMedalImage(rank){
 const image=document.createElement('img');
 image.src=collectionMedalPath(rank);image.dataset.rank=rank;image.alt=medalName(rank);image.className='collection-medal-icon';
 return image;
}
function rewardSelect(label,options,selected,onChange){
 const wrapper=document.createElement('label'),select=document.createElement('select');
 for(const [value,name,locked] of options){
  const option=new Option(name,value);option.disabled=Boolean(locked);select.add(option);
 }
 select.value=String(selected);
 select.onchange=()=>{onChange(select.value);syncStoryRewards();saveRewardOptions()};
 wrapper.append(tr(label)+' ',select);return wrapper;
}
function selectedMedal(id){
 const value=rewardOptions.outfits[id];
 const rank=value===true?(masterRewardsUnlocked(saved,id)?4:3):Number(value)||0;
 return rank>=2&&rank<=7&&wearableMedalUnlocked(id,rank)?rank:0;
}
function medalSelection(id){
 return rewardSelect('착용 메달',[[0,tr('착용 안 함')],...Object.entries(collectionMedals).map(([rank,name])=>{
  const locked=!wearableMedalUnlocked(id,Number(rank));
  return [rank,tr(name)+(locked?' · '+tr('미획득'):''),locked];
 })],selectedMedal(id),value=>{rewardOptions.outfits[id]=Number(value)});
}
function collectionCondition(rank){
 return msg('6명 모두 전 스테이지를 난이도 {level} 이상으로 클리어',{level:rank-2});
}
function wearableMedalUnlocked(id,rank){
 return rank>=5?collectionMedalUnlocked(rank):medalColumn(saved,id,stages)[6].rank>=rank;
}
function storyRewardSnapshot(id,index){
 const bit=1<<index;
 const host=minigameHosts.indexOf(id);
 return {
  own:medalColumn(saved,id,stages)[6].rank,rank:stageBadgeRank(id,index),hard:Boolean(saved.miniBasic&bit),endless:Boolean(saved.miniHard&bit),
  face:saved.routes[id]>=5,epilogue:epilogueUnlocked(id),ending:endingUnlocked(saved,id),
  ribbon:Boolean(saved.hardRoutes[id]),master:masterRewardsUnlocked(saved,id),
  title:masterTitleUnlocked(saved),deathmatch:deathmatchUnlocked(saved),final:finalEndingUnlocked(saved),
  collection:[5,6,7].filter(collectionMedalUnlocked),
  characterPick:host>=0&&minigameCharacterSelectUnlocked(saved,host),
  friends:heroes.filter(hero=>available(saved,hero,true))
 };
}
let pendingPrizes=null;
function questPopup(message,id){
 if(pendingPrizes){pendingPrizes.details=()=>questPopup(message,id);return}
 const item=document.createElement('li');item.textContent=questNoticeCopy(message,uiLocale);$('reward-popup-list').replaceChildren(item);
 const canvas=document.createElement('canvas');canvas.width=180;canvas.height=160;art.portrait(canvas,id,0,5);
 $('reward-popup-art').replaceChildren(canvas);$('reward-popup').showModal()
}
function celebrateStoryRewards(before,id,index,goal){
 const after=storyRewardSnapshot(id,index),items=$('reward-popup-list');
 const rewards=goal?[questNoticeCopy(goal,uiLocale)]:[];
 if(after.own>before.own)rewards.push(msg('{name} 완주 {medal}',{name:localizedName(id),medal:medalName(after.own)}));
 if(after.rank>before.rank)rewards.push(msg('{stage}스테이지 {name} {prize}',{stage:index+1,name:localizedName(opponentFor(id,stages[index].opponent)),prize:tr(['','','동색 메달과 트로피','은색 메달과 트로피','황금 메달과 트로피'][after.rank])}));
 const names={
  hard:'해당 미니게임 · 어려움',endless:'해당 미니게임 · 엔들리스',
  face:msg('{name} 얼굴 공',{name:localizedName(id)}),epilogue:'후일담과 일러스트 PNG 저장',ending:'캐릭터 기본 엔딩',
  ribbon:'은빛 리본',master:'황금 리본과 황금 필살기',title:'특별 타이틀 테마',
  deathmatch:'데스매치',final:'최종 엔딩',characterPick:'담당 미니게임 · 캐릭터 선택'
 };
 for(const [key,label] of Object.entries(names)){
  if(after[key]&&!before[key]&&(key!=='ribbon'||!after.master))rewards.push(tr(label));
 }
 const newMedals=after.collection.filter(rank=>!before.collection.includes(rank));
 for(const rank of newMedals)rewards.push(msg('{medal}과 {trophy}',{medal:medalName(rank),trophy:trophyName(rank)}));
 for(const friend of after.friends)if(!before.friends.includes(friend))rewards.push(msg('{name} · 스토리에서 선택 가능',{name:localizedName(friend)}));
 if(!rewards.length)return;
 items.replaceChildren(...rewards.map(label=>{
  const item=document.createElement('li');item.textContent=label;return item;
 }));
 const artwork=$('reward-popup-art');artwork.replaceChildren();
 const prize=(node,name)=>{const fig=document.createElement('figure'),label=document.createElement('figcaption');label.textContent=name;fig.append(node,label);artwork.append(fig)};
 const pic=(src,label,rank)=>{const im=new Image();im.src=src;im.alt=label;im.style.filter=trophyFinish[rank]||'none';prize(im,label)};
 if(after.rank>before.rank){
  const rival=opponentFor(id,stages[index].opponent);
  prize(stageMedal(index,after.rank,id),localizedName(rival)+' '+medalName(after.rank));
  if(after.rank>=2)pic('assets/brand/trophy-'+id+'.webp',msg('{name} 트로피',{name:localizedName(id)}),after.rank);
 }
 if(after.face&&!before.face)pic('assets/brand/orb-'+id+'.webp',msg('{name} 얼굴 공',{name:localizedName(id)}));
 for(const friend of after.friends)if(!before.friends.includes(friend)){const cv=document.createElement('canvas');cv.width=180;cv.height=180;art.portrait(cv,friend,0,5);prize(cv,msg('{name} 합류!',{name:localizedName(friend)}))}
 if(after.own>before.own)prize(stageMedal(5,after.own,id),msg('{name} 완주 {medal}',{name:localizedName(id),medal:medalName(after.own)}));
 for(const rank of newMedals){
  const trophy=document.createElement('img');trophy.src=collectionTrophyPath(rank);trophy.alt=trophyName(rank);trophy.className='collection-medal-icon';
  prize(collectionMedalImage(rank),medalName(rank));prize(trophy,trophyName(rank));
 }
 const dialog=$('reward-popup');
 if(pendingPrizes){
  for(const fig of artwork.children)pendingPrizes.push([fig.querySelector('.relief-medal img')||fig.firstElementChild,fig.lastElementChild.textContent]);
  artwork.replaceChildren();pendingPrizes.details=()=>{if(items.children.length)dialog.showModal()};return
 }
 dialog.showModal();
 dialog.addEventListener('close',()=>$('result-next').focus({preventScroll:true}),{once:true});
}
function stageMedal(index,rank,id=storyHero){
 const medal=document.createElement('span');medal.className='gold-stage-medal';
 medal.dataset.rank=String(rank);medal.textContent=String(index+1);medal.setAttribute('aria-hidden','true');
 if(rank>=2){
  const icon=document.createElement('img');icon.alt='';icon.src='assets/brand/medal-'+(index===5?id:opponentFor(id,stages[index].opponent))+'.webp';
  icon.style.filter=trophyFinish[rank]||'none';medal.classList.add("relief-medal");medal.replaceChildren(icon);
 }
 return medal;
}
function showRewardPreview(id,index,rank,rival=false){
 const dialog=$('medal-detail'),court=$('reward-preview-stage'),canvas=$('reward-preview-scene');
 const ctx=canvas.getContext('2d'),image=$('reward-preview-image');
 const modeButtons=[...dialog.querySelectorAll('[data-preview-kind]')];
 if(image.parentElement.tagName!=='BUTTON'){
  const slot=image.parentElement;
  slot.append(rewardZoomButton(image));
 }
 const rankButtons=[...dialog.querySelectorAll('[data-preview-rank]')];
 const labels={2:'동',3:'은',4:'금',5:'옥',6:'사파이어',7:'다이아몬드'};
 const previewArt=new Artwork();
 let previewFrame;
 dialog.addEventListener('close',()=>cancelAnimationFrame(previewFrame),{once:true});
 previewArt.images=art.images;
 previewArt.layers=art.layers;
 previewArt.dronePaths=art.dronePaths;
 let kind='medal';
 court.replaceChildren(...stages.map((stage,i)=>new Option((i+1)+' · '+tr(stage.court),i)));
 court.value=index;
 function render(){
  const stage=Number(court.value),earned=stageBadgeRank(id,stage);
  const subject=rival&&kind==='medal'?opponentFor(id,stages[stage].opponent):id;
  const gem=rank>=5;
  $('reward-preview-condition').textContent=gem?collectionCondition(rank):!rival&&kind==='medal'?msg('전 스테이지 난이도 {level} 이상 완주',{level:rank+1}):msg('선택한 스테이지를 난이도 {level} 이상으로 클리어',{level:rank+1});
  const w=canvas.width,h=canvas.height;
  $('medal-detail-title').textContent=msg('{name} · 보상 미리보기',{name:localizedName(subject)});
  for(const button of modeButtons)button.setAttribute('aria-pressed',button.dataset.previewKind===kind);
  for(const button of rankButtons){
   const value=Number(button.dataset.previewRank);
   button.setAttribute('aria-pressed',value===rank);
   button.replaceChildren(tr(labels[value]),rewardStatus('',value>=5?collectionMedalUnlocked(value):!rival&&kind==='medal'?wearableMedalUnlocked(id,value):earned>=value));
  }
  cancelAnimationFrame(previewFrame);ctx.clearRect(0,0,w,h);
  if(kind==='medal'){
   art.actor(ctx,subject,w/2,h*.94,Math.min(h*.83/art.actorScale(subject),w*.78/art.actorAspect(subject)),0,
    {facing:subject==='powerduk'?-1:characters[subject].base||1,medalRank:rank});
  }else{
   previewArt.backdrop(ctx,stage,w,h);
   const baseY=previewArt.sceneFrame(w,h).floorTop+h*.12;
   const still=ctx.getImageData(0,0,w,h);
   let last=-100;
   function animate(t){
    if(!dialog.open||kind!=='trophy')return;
    if(t-last>=40){ctx.putImageData(still,0,0);previewArt.trophy(ctx,subject,w,h,undefined,-1,Infinity,rank,baseY);last=t}
    previewFrame=requestAnimationFrame(animate);
   }
   previewFrame=requestAnimationFrame(animate);
  }
  const label=labels[rank]+(kind==='medal'?'메달':' 트로피');
  image.src=gem?(kind==='medal'?collectionMedalPath(rank):collectionTrophyPath(rank)):'assets/brand/'+kind+'-'+subject+'.webp';
  image.dataset.rank=rank;image.classList.toggle('glint-active',rank>=4);if(rank>=4)reflectPreview(image);image.alt=localizedName(subject)+' '+(uiLocale==='ko'?label:kind==='medal'?medalName(rank):trophyName(rank));
  image.style.filter=trophyFinish[rank]??'none';
  image.parentElement.setAttribute('aria-label',msg('{name} 확대',{name:image.alt}));
  canvas.setAttribute('aria-label',msg('{name} 적용 모습',{name:image.alt}));
 }
 court.onchange=render;
 for(const button of modeButtons)button.onclick=()=>{kind=button.dataset.previewKind;render()};
 for(const button of rankButtons)button.onclick=()=>{rank=Number(button.dataset.previewRank);render()};
 render();
 dialog.showModal();
}
function attachStageMedals(canvas,id,side){
 const parent=canvas.parentElement;
 parent.querySelector('.route-medals')?.remove();
 if(lab||side&&mode==='story')return;
 const row=document.createElement('span');
 row.className='route-medals';
 medalColumn(saved,id,stages).forEach(({id:owner,rank},slot)=>{
  if(!rank)return;
  const icon=slot?stageMedal(slot===6?5:slot-1,rank,id):collectionMedalImage(rank);
  icon.style.gridRow=slot+1;
  icon.removeAttribute('aria-hidden');
  icon.setAttribute('aria-label',(slot===6?tr('완주')+' ':slot?msg('{stage}스테이지',{stage:slot})+' ':tr('단체')+' ')+(owner?localizedName(owner)+' ':'')+medalName(rank));
  if(rank>=2){
   const wrap=document.createElement('span');wrap.className=rank>=4?'medal-glint':'medal-glint matte';wrap.style.gridRow=slot+1;wrap.style.setProperty('--lag',(-slot*.14)+'s');wrap.append(icon);row.append(wrap)
  }else row.append(icon);
 });
 parent.append(row);
}
function showStageBadgeAward(index,previous,current){
 const award=$('result-stage-badge');
 award.replaceChildren();award.hidden=current<=previous;
 if(award.hidden)return;
 const label=document.createElement('strong');
 label.textContent=uiLocale==='ko'?(index+1)+'스테이지 '+['','','동색','은색','황금'][current]+' 메달 획득!':msg('{stage}스테이지 {medal} 획득!',{stage:index+1,medal:medalName(current)});
 award.append(stageMedal(index,current),label);
}
function rewardStatus(label,unlocked){
 const status=document.createElement('span');status.className='reward-status';
 status.dataset.unlocked=String(Boolean(unlocked));
 status.textContent=tr(unlocked?'✓ 획득 완료':'○ 미획득')+(label?' · '+tr(label):'');
 return status;
}
function fullUnlockBook(){return document.documentElement.hasAttribute('data-all-practice')}
function showChallenges(){
 const list=$('challenge-list');
 list.replaceChildren();
 const summary=document.createElement('li');
 const count=ownedAdventureCards().length,masteryUnlocked=jokboUnlocked();
 const title=document.createElement('h3');
 title.textContent=msg('도전과제 · {done}/{total} 달성',{done:challenges.filter(challenge=>achieved(saved,challenge)).length+Number(count>=ADVENTURE_UNLOCK_COUNT)+Number(masteryUnlocked),total:challenges.length+2});
 summary.append(title);
 const tasks=document.createElement('ul');
 const gate=document.createElement('li')
 gate.className=count>=ADVENTURE_UNLOCK_COUNT?'achieved':''
 for(const [tag,text] of [['h4',tr('카드 대모험')],['p',msg('조건 · 캐릭터 카드 {count}장 수집 (조각 제외)',{count:ADVENTURE_UNLOCK_COUNT})],['p',msg('보상 · 카드 대모험 해금\u3000{done} / {total}',{done:Math.min(count,ADVENTURE_UNLOCK_COUNT),total:ADVENTURE_UNLOCK_COUNT})]]){const node=document.createElement(tag);node.textContent=text;gate.append(node)}
 gate.append(rewardStatus('',count>=ADVENTURE_UNLOCK_COUNT));const group=(root,name)=>{const h=document.createElement('h3'),ul=document.createElement('ul');h.textContent=tr(name);root.append(h,ul);return ul}
 const modesList=group(summary,'모드 해금'),friendsList=group(summary,'친구 해금')
 const mastery=document.createElement('li');
 mastery.className=masteryUnlocked?'achieved':'';
 for(const [tag,text] of [['h4',tr('족보보감')],['p',tr('조건 · 정식 카드 대모험에서 첫 초식 습득')],['p',tr('보상 · 족보보감 해금')]]){const node=document.createElement(tag);node.textContent=text;mastery.append(node)}
 mastery.append(rewardStatus('',masteryUnlocked));
 modesList.append(gate,mastery);
 const book=webQuests();
 tracks.forEach(([label],i)=>{
  if(i===3&&!deathmatchUnlocked(saved))return;
  const row=document.createElement('div'),title=document.createElement('h4'),desc=document.createElement('p');
  row.className='reward-entry';title.textContent=msg('{name} · 의뢰 {step} / 5',{name:tr(label),step:book.steps[i].step});desc.textContent=questGoalCopy(book,i,uiLocale);row.append(title,desc);tasks.append(row);
 });
 const next=challenges.find(goal=>!achieved(saved,goal));
 for(const challenge of challenges){
  if(challenge.stage&&challenge!==next&&!achieved(saved,challenge))continue;
  const item=document.createElement('li'),done=achieved(saved,challenge);
  item.className=done?'achieved':'';
  const title=document.createElement('h4');title.textContent=challengeCopy(challenge,uiLocale).title;
  const desc=document.createElement('p');desc.textContent=tr('조건')+' · '+challengeCopy(challenge,uiLocale).detail;
  const reward=document.createElement('p');reward.textContent=tr('보상')+' · '+challengeCopy(challenge,uiLocale).reward;
  item.append(title,desc,reward,rewardStatus('',done));if(challenge.id==='deathmatch')modesList.prepend(item)
  else if(challenge.stage)friendsList.append(item)
  else group(summary,'엔딩 해금').append(item)
 }
 const jobs=group(summary,'진행 중인 의뢰');jobs.replaceWith(tasks);list.append(summary);
 const unlocks=document.createElement('li');
 const heading=document.createElement('h3');heading.textContent=tr('미니게임 해금 기록');
 const detail=document.createElement('p');detail.textContent=tr('기본은 처음부터 플레이할 수 있습니다. 스토리에서 해당 스테이지를 난이도 3 이상으로 클리어하면 어려움, 난이도 4 이상으로 클리어하면 엔들리스가 열립니다.');
 unlocks.append(heading,detail);
 const minigameNames=['연속 토스','논개 · 남강 레이스','중앙시장 다이빙','코인 표적','진주성 반격'];
 for(const [i,location] of stages.entries()){
  if(i>saved.cleared&&!fullUnlockBook())continue;
  const entry=document.createElement('div'),row=document.createElement('h4'),bit=1<<i;
  row.textContent=msg('{stage}스테이지 {court} · {mini}',{stage:i+1,court:tr(location.court),mini:tr(minigameNames[i])});
  const modes=document.createElement('p');modes.append(rewardStatus('어려움',saved.miniBasic&bit));if(saved.miniBasic&bit)modes.append(rewardStatus('엔들리스',saved.miniHard&bit));
  const character=document.createElement('p'),pick=minigameCharacterSelectUnlocked(saved,i);
  const host=characters[minigameHosts[i]].name;
  character.append(rewardStatus('캐릭터 선택',pick));
  if(!pick)character.append(' '+msg('{name}로 스토리 5스테이지 모두 난이도 4 이상 클리어',{name:tr(host)}));
  entry.className='reward-entry';entry.append(row,modes);if(pick||saved.miniHard&bit)entry.append(character);unlocks.append(entry);
 }
 list.append(unlocks);appendStoryRewards(list);
 const sections=[...list.children];
 const tabs=document.createElement('li');tabs.className='reward-tabs';
 const buttons=['도전과제','미니게임','캐릭터 보상','공통 설정'].map((name,index)=>{
  const button=document.createElement('button');button.type='button';button.textContent=tr(name);
  button.onclick=()=>sections.forEach((section,i)=>{
   section.hidden=i!==index;
   buttons[i].setAttribute('aria-pressed',String(i===index));
  });
  return button;
 });
 tabs.append(...buttons);list.prepend(tabs);
 buttons[0].click();$('achievements-dialog').showModal();
}
function appendStoryRewards(list){
 const panel=document.createElement('li');
 const title=document.createElement('h3');title.textContent=tr('스토리 도전 보상');panel.append(title);
 const detail=document.createElement('p');
 detail.textContent=tr('난이도 3·4·5에서 이기면 상대의 동·은·금 메달을 얻습니다. 내 메달은 한 회차에서 이긴 다섯 코트 중 가장 낮은 등급으로 받습니다. 난이도 3 이상 완주는 후일담과 일러스트 저장, 난이도 5 완주는 우승 리본과 황금 필살기 연출을 엽니다.');
 panel.append(detail);
 const completed=heroes.filter(id=>masterRewardsUnlocked(saved,id)).length;
 const progress=document.createElement('p');progress.className='reward-overview';
 progress.textContent=msg('난이도 5 완주 {done} / {total}명 · 전원 완주 보상은 특별 타이틀 테마',{done:completed,total:heroes.length});
 panel.append(progress);
 for(const id of heroes){
  if(!available(saved,id,true))continue;
  const group=document.createElement('details'),row=document.createElement('p'),heading=document.createElement('summary');
  group.className='character-reward-group';
  const marks=stages.map((_,i)=>{
   const bit=1<<i;
   return saved.masterRoutes[id]&bit?'황금':saved.hardRoutes[id]&bit?'은색':
    saved.deathmatchRoutes[id]&bit?'동색':'미획득';
  });
  const goldCount=marks.filter(mark=>mark==='황금').length;
  heading.textContent=msg('{name} · 황금 {count} / 5',{name:localizedName(id),count:goldCount});
  row.className='stage-medals';
  for(const [i,mark] of marks.entries()){
   if(i>saved.routes[id]&&mark==='미획득')continue;
   if(mark==='미획득'){
    row.append(rewardStatus(msg('{stage}스테이지',{stage:i+1}),false));
    continue;
   }
   const badge=document.createElement('button');
   badge.type='button';
   badge.className='gold-stage-badge';
   badge.append(stageMedal(i,stageBadgeRank(id,i),id),localizedName(opponentFor(id,stages[i].opponent))+' '+medalName(stageBadgeRank(id,i)));
   badge.onclick=()=>showRewardPreview(id,i,stageBadgeRank(id,i),true);
   row.append(badge);
  }
  const preview=document.createElement('button');
  preview.type='button';preview.textContent=tr('메달·트로피 미리보기');
  preview.onclick=()=>showRewardPreview(id,0,2);
  group.append(heading,row,preview);
  const next=document.createElement('p');
  const nextGold=marks.findIndex(mark=>mark!=='황금');
  next.textContent=nextGold<0?tr('난이도 5 완주 · 우승 보상 획득'):
   saved.routes[id]<5?msg('다음 목표 · 스토리 완주로 {name} 얼굴 공 획득',{name:localizedName(id)}):
   msg('다음 목표 · {stage}스테이지 난이도 5 승리로 황금 메달 획득',{stage:nextGold+1});
  group.append(next);
  if(Object.keys(collectionMedals).some(rank=>wearableMedalUnlocked(id,Number(rank)))){
   group.append(medalSelection(id));
   const position=document.createElement('button');
   position.type='button';position.textContent=tr('메달 위치 조정');
   position.onclick=()=>editMedalPosition(id);group.append(position);
  }
  if(masterRewardsUnlocked(saved,id)){
   rewardToggle(group,'황금 필살기',rewardOptions.gold,id,()=>syncStoryRewards());
  }
  if(epilogueUnlocked(id)){
   const epilogue=document.createElement('button');
   epilogue.type='button';epilogue.append(rewardStatus('우승 후일담',true),' '+tr('보기'));
   epilogue.onclick=()=>showMasterEpilogue(id,heroes.indexOf(id));
   group.append(epilogue);
  }else{
   const hint=document.createElement('p');
   hint.append(rewardStatus('후일담 · 일러스트 저장',false),' '+tr('스토리 전 스테이지 난이도 3 이상 클리어'));
   group.append(hint);
  }
  panel.append(group);
 }
 list.append(panel);
 const shared=document.createElement('li'),sharedTitle=document.createElement('h3');
 sharedTitle.textContent=tr('공통 연출 설정');shared.append(sharedTitle);
 const collectionTitle=document.createElement('h4');collectionTitle.textContent=tr('전 캐릭터 완주 보상');
 shared.append(collectionTitle);
 const medals=document.createElement('div');medals.className='collection-medals';
 for(const rank of [5,6,7]){
  const item=document.createElement('div'),name=document.createElement('strong');
  name.textContent=medalName(rank)+' · '+tr('트로피');
  const trophy=document.createElement('img');trophy.src=collectionTrophyPath(rank);trophy.alt=trophyName(rank);
  const pair=document.createElement('div');pair.className='collection-reward-pair';pair.append(rewardZoomButton(collectionMedalImage(rank)),rewardZoomButton(trophy));requestAnimationFrame(()=>{if(trophy.closest('dialog')?.open){trophy.classList.add('glint-active');reflectPreview(trophy)}});
  const count=heroes.filter(id=>saved.finishes[id]>=rank-2).length;
  const preview=document.createElement('button');preview.type='button';preview.textContent=tr('미리보기');
  preview.onclick=()=>showRewardPreview('hamo',0,rank);
  item.append(pair,name,document.createTextNode(collectionCondition(rank)),document.createTextNode(msg('완주 {done} / {total}명',{done:count,total:heroes.length})),rewardStatus('',count===heroes.length),preview);
  medals.append(item);
 }
 shared.append(medals);
 const help=document.createElement('p');help.textContent=tr('캐릭터 보상에서 착용 메달을 고르세요. 트로피는 코트 진입과 경기 중에 전시되며, 전시 중에는 꽃가루가 떨어집니다.');shared.append(help);
 const display=document.createElement('fieldset'),legend=document.createElement('legend');
 legend.textContent=tr('스테이지별 트로피 전시');
 display.append(legend);
 const settings=document.createElement('div');settings.className='stage-trophy-settings';
 let courtIndex=0;
 function renderTrophySettings(){
  const current=stageTrophyDisplay(courtIndex);
  const set=(key,value)=>{rewardOptions.stageTrophies[courtIndex]={...stageTrophyDisplay(courtIndex),[key]:value}};
  settings.replaceChildren(
   rewardSelect('중앙 단체 트로피',[[0,tr('전시 안 함')],...[5,6,7].map(rank=>[rank,trophyName(rank),!collectionMedalUnlocked(rank)])],
    current.team,value=>set('team',Number(value))),
   rewardSelect('일반 트로피',[['off','전시 안 함'],['highest','캐릭터별 최고 등급'],['2','동색'],['3','은색'],['4','황금'],['all','해당 코트에서 획득한 모든 등급']].map(([value,label])=>[value,tr(label)]),
    current.regular,value=>set('regular',value))
  );
 }
 display.append(rewardSelect('전시 코트',stages.map((stage,index)=>[index,(index+1)+' · '+tr(stage.court)]),courtIndex,
  value=>{courtIndex=Number(value);renderTrophySettings()}),settings);
 renderTrophySettings();
 shared.append(display);
 if(masterTitleUnlocked(saved))rewardToggle(shared,'여섯 친구의 타이틀 테마',rewardOptions,'title',()=>{
  if(screen==='title')sound.playTitle(rewardOptions.title);
 });
 else{
  const p=document.createElement('p');p.append(rewardStatus('타이틀 테마',false),' '+tr('여섯 캐릭터 모두 난이도 5 완주'));shared.append(p);
 }
 const ballLabel=document.createElement('label');ballLabel.textContent=tr('배구공 디자인')+' ';
 const ballSelect=document.createElement('select');
 for(const id of ['default',...heroes]){
  const option=document.createElement('option');option.value=id;
  option.disabled=id!=='default'&&saved.routes[id]<5;
  option.textContent=id==='default'?tr('기본 배구공'):msg('{name} 얼굴 공',{name:localizedName(id)})+(option.disabled?' · '+tr('스토리 완주로 해금'):'');
  ballSelect.append(option);
 }
 ballSelect.value=unlockedBall();
 ballSelect.onchange=()=>{rewardOptions.ball=ballSelect.value;syncStoryRewards();saveRewardOptions();};
 ballLabel.className='reward-overview';
 ballLabel.append(ballSelect);panel.insertBefore(ballLabel,panel.querySelector('.character-reward-group'));
 list.append(shared);
}
const rewardOptions={outfits:{},gold:{},medalPositions:{},title:false,trophy:false,trophyDisplay:'highest',stageTrophies:{},ball:'default'};
try{
 const raw=JSON.parse(localStorage.getItem('hamo-ayo.reward-options')||'{}');
 Object.assign(rewardOptions.outfits,raw.outfits);Object.assign(rewardOptions.gold,raw.gold);rewardOptions.title=raw.title===true;rewardOptions.trophy=raw.trophy===true;
 if(['highest','all','2','3','4','5','6','7'].includes(raw.trophyDisplay))rewardOptions.trophyDisplay=raw.trophyDisplay;
 for(const [key,display] of Object.entries(raw.stageTrophies??{})){
  if(!/^[0-4]$/.test(key)||!display)continue;
  const {regular,team}=display;
  if(['off','highest','all','2','3','4'].includes(regular)&&[0,5,6,7].includes(team))rewardOptions.stageTrophies[key]={regular,team};
 }
 if(heroes.includes(raw.ball))rewardOptions.ball=raw.ball;
 if(raw.medalPositions&&typeof raw.medalPositions==='object')rewardOptions.medalPositions=raw.medalPositions;
}catch{}
function saveRewardOptions(){
 try{localStorage.setItem('hamo-ayo.reward-options',JSON.stringify(rewardOptions));}catch{}
}
function rewardToggle(panel,label,settings,key,apply){
 const button=document.createElement('button');
 const refresh=()=>{button.replaceChildren(rewardStatus(label,true),' '+tr(settings[key]?'적용 중':'적용하기'));button.setAttribute('aria-pressed',Boolean(settings[key]));};
 button.type='button';button.onclick=()=>{
  settings[key]=!settings[key];refresh();apply();
  saveRewardOptions();
 };
 refresh();panel.append(button);
}
function syncStoryRewards(){
 art.medalPositions=rewardOptions.medalPositions;
 const ball=unlockedBall();
 art.ballCharacter=ball==='default'?null:ball;
 art.masterOutfits=Object.fromEntries(heroes.map(id=>[id,selectedMedal(id)]));
 combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,rewardOptions.gold[id]&&masterRewardsUnlocked(saved,id)]));
}
function unlockedBall(){
 return saved.routes[rewardOptions.ball]>=5?rewardOptions.ball:'default';
}
function editMedalPosition(id){
 const dialog=$('medal-position'),canvas=$('medal-position-art'),ctx=canvas.getContext('2d');
 const key=id==='powerduk'?'left':'0';
 $('medal-position-title').textContent=msg('{name} · 메달 위치 조정',{name:localizedName(id)});
 function layout(){
  const data=art.frames[id],meta=id==='powerduk'?data.left:data;
  const frame=meta.frames[0];
  const scale=Math.min((canvas.width-24)/frame.w,(canvas.height-24)/frame.h);
  const width=frame.w*scale,height=frame.h*scale;
  return {key,frame,meta,width,height,x:(canvas.width-width)/2,y:(canvas.height-height)/2};
 }
 function render(){
  const {key,frame,meta,width,height,x,y}=layout();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(art.images.get('assets/characters/'+meta.file),frame.x,frame.y,frame.w,frame.h,x,y,width,height);
  const settings=rewardOptions.medalPositions[id]??defaultMedalPositions[id],position=settings?.[key];
  {
   const referenceHeight=id==='hamo'?255/.61:id==='ayo'?275/.61:frame.h;
   const size=Math.max(7,height*referenceHeight/frame.h*(id==='powerduk'?.105:.12));
   const rank=selectedMedal(id);
   const medal=art.images.get(rank>=5?collectionMedalPath(rank):'assets/brand/medal-'+id+'.webp');
   ctx.filter=trophyFinish[rank]??'none';
   const [ax,ay]=settings?.offset?art.medalAnchor(id,key):position?.center??position??art.medalAnchor(id,key);
   const [dx,dy]=settings?.offset??[0,0];
   const cx=x+(ax+dx)*width,cy=y+(ay+dy)*height+(position?.center&&!settings?.offset||id==='powerduk'?0:size*.70);
   ctx.drawImage(medal,cx-size/2,cy-size/2,size,size);
   ctx.filter='none';
  }
 }
 canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect(),{key,width,height,x,y}=layout();
  const px=((event.clientX-box.left)*canvas.width/box.width-x)/width;
  const py=((event.clientY-box.top)*canvas.height/box.height-y)/height;
  if(px<0||px>1||py<0||py>1)return;
  const [ax,ay]=art.medalAnchor(id,key);
  const ratio=id==='powerduk'?0:id==='hamo'?.12*.70*255/(.61*art.frames[id].frames[0].h):
   id==='ayo'?.12*.70*275/(.61*art.frames[id].frames[0].h):.12*.70;
  rewardOptions.medalPositions[id]={offset:[px-ax,py-ay-ratio]};
  syncStoryRewards();saveRewardOptions();render();
 };
 $('medal-position-reset').onclick=()=>{
  delete rewardOptions.medalPositions[id];
  syncStoryRewards();saveRewardOptions();render();
 };
 render();dialog.showModal();
}
function epilogueUnlocked(id){
 return saved.finishes[id]>=3;
}
function showEndingGallery(){
 const list=$('ending-choices');list.replaceChildren();
 const link=document.createElement('button')
 link.id='adventureEndings';link.textContent=tr('카드 대모험 · 엔딩과 완주 기록 →')
 link.disabled=!adventureUnlocked()
 link.onclick=()=>{$('ending-gallery').close();labOpen();lab.viaGallery=true;journal()}
 const heading=t=>{const h=document.createElement('h3');h.textContent=tr(t);list.append(h)}
 heading('본편 엔딩')
 let mainRoll
 const choices=[...heroes,'final'];
 for(const id of choices){
  const final=id==='final',open=final?finalEndingUnlocked(saved):endingPreview||endingUnlocked(saved,id)||webQuests().endings.includes(id);
  const b=document.createElement('button');
  b.textContent=(final?tr('다 같이 진주 한 바퀴'):localizedName(id))+' · '+(open?tr('엔딩 보기'):final?tr('기본 엔딩 6개로 해금'):msg('조건 달성 {done}/5',{done:endingStageCount(saved,id)}));
  b.disabled=!open;
  b.onclick=()=>{$('ending-gallery').close();sound.unlock();ending(id)};
  if(final)mainRoll=b
  else list.append(b)
 }
 heading('카드 대모험 엔딩')
 link.textContent=tr('캐릭터별 엔딩 · 완주 기록 →')
 list.append(link)
 heading('우승 후일담')
 const before=list.childElementCount
 for(const [index,id] of heroes.entries()){
  if(!epilogueUnlocked(id))continue;
  const b=document.createElement('button');
  b.textContent=msg('{name} · 우승 후일담',{name:localizedName(id)});
  b.onclick=()=>{sound.unlock();showMasterEpilogue(id,index);};
  list.append(b);
 }
 if(before===list.childElementCount)list.append(tr('난이도 3 이상으로 완주해 보세요.'))
 heading('스태프롤 엔딩')
 const roll=document.createElement('button')
 roll.disabled=!(fullUnlockBook()||rollUnlocked(readJourney(),heroes))
 roll.textContent=tr('다 같이 펼친 마지막 장 · 우리의 진주, 영원한 랠리')+(roll.disabled?' · '+tr('카드 대모험 난이도 3 이상 완주'):'')
 roll.onclick=()=>{$('ending-gallery').close();labOpen();lab.viaGallery=true;journal();journeyRoll(true,true)}
 list.append(mainRoll,roll)
 $('ending-gallery').showModal()
 $('ending-gallery').scrollTop=0
}
const masterEpilogues=[
 ['오늘은 성문 앞에서 공 대신 기념사진을 찍자!','좋아. 이번엔 셔터 소리에 점프하지 마!'],
 ['공북문 앞에 처음 섰을 때보다 메달이 묵직하네.','한 바퀴 다 돌고 왔으니 그만큼 묵직하지!'],
 ['강바람이 시원하네요. 오늘은 공 없이 한 바퀴 걸을까요?','좋아요. 이번엔 누가 먼저 도착하는지 세지 말아요.'],
 ['시장 친구들이 축하 간식을 챙겨 줬어.','간식은 나눠 먹고, 빈 바구니에는 배구공을 담자!'],
 ['최고 기록 저장 완료! 이름 뒤에 진주 한 바퀴도 새겨야지.','그럼 오락기 한 칸은 우리 모두의 기록으로 남겨요.'],
 ['진주성의 불빛을 보니 마지막 랠리가 생각나는군.','오늘 제일 오래 떠 있는 건 공이 아니라 저 불꽃이에요!']
];
function showMasterEpilogue(id,index){
 const dialog=$('master-epilogue'),partner=id==='hamo'?'ayo':'hamo';
 const court=Math.max(0,index-1);
 const canvas=$('master-epilogue-art'),ctx=canvas.getContext('2d');
 art.backdrop(ctx,court,canvas.width,canvas.height,0);
 for(const [side,actor] of [id,partner].entries())art.actor(ctx,actor,canvas.width*(side?.72:.28),315,185,0,{facing:side?-1:1});
 $('master-epilogue-title').textContent=msg('{name} · 우승 후일담',{name:localizedName(id)});
 $('master-epilogue-save').onclick=()=>canvas.toBlob(blob=>{
  if(!blob)return;
  const url=URL.createObjectURL(blob),download=document.createElement('a');
  download.href=url;download.download=characters[id].name+'_우승_후일담.png';
  download.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },'image/png');
 const lines=$('master-epilogue-lines');lines.replaceChildren();
 for(const [side,line] of masterEpilogues[index].entries()){
  const p=document.createElement('p');
  p.textContent=localizedName(side?partner:id)+' · '+tr(line);lines.append(p);
 }
 dialog.showModal();
}
$('achievements-close').onclick=()=>$('achievements-dialog').close();$('ending-gallery-close').onclick=()=>$('ending-gallery').close();$('achievements-reset').onclick=()=>{if(!confirm(tr('도전과제와 캐릭터 해금, 주인공별 스토리 진행 및 엔딩 기록을 모두 초기화할까요? 이 작업은 되돌릴 수 없습니다.')))return;webQuests(true);localStorage.removeItem(journeyKey);localStorage.removeItem('hamo-ayo.chain.v1');saved=normalizeSave();storyHero='hamo';chosen=['hamo','ayo'];stage=0;storeSave(true);$('achievements-dialog').close();showChallenges();$('title-ending').hidden=true;$('title-deathmatch').hidden=true};
$('court-select').onchange=()=>{stage=Number($('court-select').value);updateSelection()};
async function animateLoading() {
 const canvas=$('loading-runners'), ctx=canvas.getContext('2d'), runners=new Artwork();
 const response=await fetch('assets/characters/frames.json?v=20261207-web-r29');
 if(!response.ok)return;
 const frames=await response.json(), ids=['hamo','ayo'];
 await Promise.all(ids.map(async id=>{
  const meta=frames[id], file='assets/characters/'+meta.run.file;
  const img=new Image();
  img.src=file+'?v=20261207-web-r29';
  await img.decode();
  runners.frames[id]=meta;
  runners.images.set(file,img);
 }));
 const start=performance.now(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(now){
  if($('loading').hidden||!$('retry').hidden)return;
  const t=(now-start)/1000, x=reduced?415:155+(t*108)%490;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ids.forEach((id,i)=>runners.actor(ctx,id,x-i*130,219,180,0,{run:reduced?0:Math.floor(t*9)+i*2}));
  if(!reduced)requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
animateLoading().catch(()=>{});
try{const result=await Promise.all([fetch('public/'+engine).then(r=>{if(!r.ok)throw Error('경기 코어를 불러오지 못했어요');return r.arrayBuffer()}).then(b=>WebAssembly.instantiate(b)),art.load(v=>$('loading-progress').value=Math.round(5+v*90)),Promise.all([document.fonts.load('20px Jua'),document.fonts.load('22px PoorStory'),document.fonts.load('24px PowerLED')])]);core=result[0].instance.exports;art.movieCore=()=>new WebAssembly.Instance(result[0].module).exports;$('loading-progress').value=96;await Promise.all([new Promise(r=>setTimeout(r,250)),prepareShop().catch(e=>console.warn('Shop warmup skipped',e))]);$('loading-progress').value=100;document.body.dataset.mode=mode;if(academyStage==='match')requestAnimationFrame(openAcademyMatch);else if(academyStage==='deck')requestAnimationFrame(()=>openAcademyDeck().catch(console.error));else if(finalPreview)requestAnimationFrame(()=>ending('final'));else if(endingPreview)requestAnimationFrame(()=>home());else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='jokbo')requestAnimationFrame(previewJokboBook);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='coach')requestAnimationFrame(previewCoach);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='shop')requestAnimationFrame(previewShop);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='endless')requestAnimationFrame(previewEndless);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='reorder')requestAnimationFrame(previewReorder);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='gift')requestAnimationFrame(previewGift);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='loss')requestAnimationFrame(previewLoss);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='settlement')requestAnimationFrame(previewSettlement);else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='mini-demo')requestAnimationFrame(()=>{home();const i=Number(new URLSearchParams(location.search).get('index'));attractIndex=attractClips.findIndex(c=>c.kind==='mini'&&c.index===(Number.isInteger(i)&&i>=0&&i<=5?i:0));showNextDemo()});else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='death-demo')requestAnimationFrame(()=>{home();attractIndex=attractClips.findIndex(c=>c.kind==='match'&&c.gold);showNextDemo()});else if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='adventure-demo')requestAnimationFrame(()=>{home();attractIndex=attractClips.length-1;showNextDemo()});else sponsors();requestAnimationFrame(frame);
 const promo=new URLSearchParams(location.search).get('intro-demo');
 if(window.parent!==window&&(promo==='normal'||promo==='gold')){
  sound.musicEnabled=false;
  combat.baseGold=combat.masterGold=Object.fromEntries(heroes.map(id=>[id,promo==='gold']));
  demoStage=0;startDemo();
  document.body.classList.add('intro-demo');
 }
}catch(error){$('loading-text').textContent=tr('준비 중 문제가 생겼어요. 실행하기.cmd로 실행한 뒤 다시 시도해 주세요.');$('retry').hidden=false;console.error(error)}

import {cards as skills} from './abilities.js?v=20261223-r22'
import {session,round,contact,calculate,settle} from './scoring.js?v=20261223-r30'
let lab=null
const labPanel=document.createElement('dialog'),labToast=document.createElement('output')
labPanel.id='labPanel';labToast.id='labToast';document.body.append(labPanel,labToast)
labPanel.oncancel=e=>{e.preventDefault();home()}
function labClose(){
 if(!lab)return
 cancelMatchDrag();
 clearTimeout(lab.transition)
 $('win-score').value=lab.old[0];$('level').value=lab.old[1];storyHero=lab.old[2];stage=lab.old[3];mode=lab.old[4]
 $('modes').replaceChildren(...lab.nav);delete document.body.dataset.runselect
 labPanel.close();labToast.replaceChildren();labHud.replaceChildren();lab=null;labHud.hidden=true;delete document.body.dataset.adventure;$('game-select').title=tr('캐릭터 선택');$('game-select').setAttribute('aria-label',$('game-select').title);clearTimeout(labTimer)
}
import {adventureCopy,localizeAdventure} from './adventure-copy.js';
const advText=source=>adventureCopy(source,uiLocale);
const advNode=node=>{if(uiLocale!=='ko')localizeAdventure(node,uiLocale)};
function labOpen(academy=false){
 if(!academy&&!adventureUnlocked())return;
 lab={old:[$('win-score').value,$('level').value,storyHero,stage,mode],hero:'hamo',deck:[],level:2,owned:ownedAdventureCards().map(i=>i+1),coins:6,direct:false}
 $('level').value='2';lab.nav=[...$('modes').childNodes];lab.leg=0;lab.shop=false;lab.results=[];lab.stats=freshAdventureStats();lab.regularComplete=false;lab.endlessStage=0;lab.endlessEnded=false;lab.boost=[-1,-1];lab.boostLocked=false;lab.upgrades=[];lab.destroyed=[];lab.retries=0;lab.revived=false;lab.absorbedMult=0;lab.absorbAt=-1;lab.sacrificeGrowth=[];lab.cardGrowth={};lab.sacrificeChance=0;lab.sacrificeHeart=0;lab.revivalBonus=null;lab.sealedBoss=null;lab.bosses=randomBosses();lab.log=readJourney();lab.test=false
 lab.assets=academy?Promise.resolve():cardLoad(Array.from({length:12},(_,i)=>72+i))
 document.body.dataset.runselect='1';mode='story';deathRun=false;stage=0;side=0
 $('modes').innerHTML='<button class="active" data-do="draft">카드 대모험</button><button data-do="custom" aria-label="직접 장착 연습 · 완주 기록에 반영되지 않음">직접 장착 · 연습<small class="practiceNotice">완주 기록 미반영</small></button>'
 $('modes').firstElementChild.onclick=()=>chooseRun(false)
 $('modes').lastElementChild.onclick=()=>chooseRun(true)
 $('modes').insertAdjacentHTML('beforeend','<button id="runJournal">완주 기록</button>')
 $('runJournal').onclick=journal
 advNode($('modes'));addJokboAccess($('modes'));
 if(!academy){show('selection');updateSelection();fit()}
}
async function previewCoach(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;run.test=true;await run.assets;if(lab!==run)return;
 run.level=3;run.deck=[45,67,68,72].filter(id=>run.owned.includes(id));run.coins=12;startRackPaint(run);labPick(true);
}
async function previewShop(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;await run.assets;if(lab!==run)return;
 run.stats.reached=1;const safe=Number(new URLSearchParams(location.search).get('safeTop'));if(safe>0&&safe<=60)labPanel.style.setProperty('--shop-safe-top',safe+'px');
 const leg=Number(new URLSearchParams(location.search).get('leg')||2);
 run.leg=leg===1?1:2;run.level=3;run.coins=12;run.gain=3;run.winCoins=3;run.shop=true;run.sold=0;
 const fixture=new URLSearchParams(location.search).get('fixture'),destructionFixture=fixture==='destruction';if(fixture==='portrait'){run.leg=1;run.coins=8;run.gain=2;run.winCoins=2;run.deck=[21].filter(id=>run.owned.includes(id));run.offer=[49,16,22].filter(id=>run.owned.includes(id));startRackPaint(run);labPick(false,false);return}if(fixture==='coach'){run.deck=[45,67,68,72].filter(id=>run.owned.includes(id));run.offer=[83,60,78].filter(id=>run.owned.includes(id));startRackPaint(run);labPick(false,false);return}run.deck=(destructionFixture?[3,1,2,5,15]:[27,60,65,78,82]).filter(id=>run.owned.includes(id));run.offer=(destructionFixture?[33,75,83]:[34,63,83]).filter(id=>run.owned.includes(id));startRackPaint(run);labPick(false,false)
}
async function previewReorder(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;await run.assets;if(lab!==run)return;
 run.level=3;run.deck=[49,83,60,50,78].filter(id=>run.owned.includes(id));run.upgrades=[49,49,83];run.coins=12;run.hero='hamo';stage=0;startRackPaint(run);labPlay();
 if(new URLSearchParams(location.search).get('scene')==='drag'){run.previewHold=true;$('runCards').dataset.reorderable='true'}else pause(true);
}
async function previewGift(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;await run.assets;if(run!==lab)return;
 run.level=3;run.hero='hamo';run.shop=false;run.deck=[];run.offer=[49,16,22].filter(i=>run.owned.includes(i));startRackPaint(run);giftChoice();if(new URLSearchParams(location.search).get('scene')==='boost')boostMenu();
}
async function previewLoss(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;await run.assets;if(lab!==run)return;
 run.level=3;$('level').value='3';run.hero='hamo';run.deck=[1,34].filter(id=>run.owned.includes(id));run.coins=1;run.entry=1;
 for(let n=0;n<4;n++){stage=Math.floor(n/3);run.leg=n%3;run.s=session(run.deck,100,1);markMatchStarted(run,stage);round(run.s,0);contact(run.s.r,{side:0,type:'plain'});const won=settle(run.s,true);recordRunRally(run,stage,won,0);recordMatchResult(run,stage,run.s)}
 stage=1;run.leg=1;run.s=session(run.deck,600,1);startRackPaint(run);markMatchStarted(run,stage);
 round(run.s,0);contact(run.s.r,{side:0,type:'plain'});const point=settle(run.s,true);recordRunRally(run,stage,point,0);
 while(!run.s.over){round(run.s,1);settle(run.s,false)}labEnd();
}
async function previewSettlement(){
 home();labOpen();if(!lab)return;const run=lab;await run.assets;if(lab!==run)return;run.level=3;run.deck=[1,2,4,34,13].filter(id=>run.owned.includes(id));run.entry=6;run.coins=6;run.test=true;const scene=new URLSearchParams(location.search).get('scene'),endless=['endless','boost-shop','boost-boss'].includes(scene);if(endless){run.regularComplete=true;run.endlessStage=6;run.preview=true;if(scene.startsWith('boost-')){run.boost=[0,6];run.boostLocked=true;run.leg=scene==='boost-boss'?2:0}}run.s=session(run.deck,endless?40:1000,6);run.s.boost=run.boost.map(i=>[i,fragmentPower(i)]);startRackPaint(run);
 for(let i=0;i<5&&!run.s.over;i++){const r=round(run.s,i%2);contact(r,{side:0,type:'plain'});if(i%2){contact(r,{side:1,type:'plain'});contact(r,{side:0,type:'hit'})}settle(run.s,true)}
 if(run.s.over)labEnd()
}

async function previewEndless(){
 home();labOpen();if(!lab)return;const run=lab;run.preview=true;await run.assets;if(lab!==run)return;
 run.level=3;run.deck=[49,83,60,50,78].filter(id=>run.owned.includes(id));run.upgrades=[49,49,83];run.coins=12;run.leg=2;stage=4;run.regularComplete=true;run.roll=true;
 run.stats={...freshAdventureStats(),reached:5,cleared:5,total:120000,wins:15,chain:6,fresh:['rally-chain','tech-counter'],last:{stage:5,leg:3,cards:run.deck.map(id=>({id,level:run.upgrades.filter(x=>x===id).length}))},best:{score:111150,form:'연쇄 반격',stage:5,leg:3,cards:run.deck.map(id=>({id,level:run.upgrades.filter(x=>x===id).length}))}};
 run.s={won:true,over:true,total:111150,target:9280,history:[],hp:3};run.finalScore=120000;run.top=120000;run.rollSnapshot=snapshotAdventure(run);startRackPaint(run);
 if(new URLSearchParams(location.search).get('scene')==='roll'){journeyRoll();return}
 if(new URLSearchParams(location.search).get('scene')==='journal'){
  run.log={hamo3:{best:120000,times:1,deck:run.deck.slice()},records:{hamo3:{...run.rollSnapshot,reached:9,cleared:8,total:456789,last:{...run.rollSnapshot.last,stage:9,leg:1}},ayo2:{...run.rollSnapshot,hero:'ayo',level:2,reached:4,cleared:3,total:32109}},rollUnlocked:true};journal();return
 }
 // Genuine transition logic; fixture itself remains ineligible for records.
 if(new URLSearchParams(location.search).get('scene')==='entry'){beginEndless();return}
 showJourney();
}
function labDraw(head,body,foot,{progress=false}={}){
 clearTimeout(lab.transition);labPanel.shopPicker=null
 labPanel.classList.remove('epilogue','parade','cardCredits')
 labPanel.removeAttribute('data-night')

 if(lab.shop)sound.playShop();else if(sound.track==='shop')sound.playMusic(Math.min(4,stage));
 const shop=lab.shop&&body.includes('class="offer"')
 labPanel.classList.toggle('shopDetail',lab.shop&&!shop)
 if(shop)head='<span class="shopCourtLabel">'+runCourtLabel()+'</span> <span class="shopRoundLabel">'+(lab.leg+1)+'/3경기 · 목표 '+goal().toLocaleString()+'</span>'
 labPanel.classList.toggle('store',shop)
 labPanel.style.setProperty('--court','url("cards/court-'+(stage+1)+'.webp")')
 const wallet='<div class="wallet"><b>보유 '+lab.coins+' 코인</b>'+(lab.gain?'<span>이번 경기 +'+lab.gain+'　(승리 '+lab.winCoins+' · 카드 '+(lab.gain-lab.winCoins)+')</span>':'')+'<em>'+(lab.note||'')+'</em></div>'
 const activeRun=progress||!!(lab.stats?.reached&&!lab.endlessEnded&&(!lab.regularComplete||lab.endlessStage));
 labPanel.innerHTML='<main><header><h1>'+head+'</h1>'+wallet+'</header><section>'+body+'</section><footer>'+(activeRun?'':'<button data-do="home">타이틀로</button>')+foot+'</footer></main>'
 if(!shop)advNode(labPanel);
 if(!shop)formatDescriptionParagraphs(labPanel.querySelector('section'));
 if(shop)openCounter();wireRack();
 advNode(labPanel)
 runFull.disabled=false;labPanel.append(runFull);syncRunFull();if(activeRun){runExit.disabled=false;runExit.title=advText('도전 종료');runExit.setAttribute('aria-label',runExit.title);labPanel.append(runExit)}addJokboAccess(labPanel.querySelector('.wallet'))
 if(!labPanel.open)labPanel.showModal()
 if(!shop&&(body.includes('class="rack"')||body.includes('class="matchDeckEditor"')))installPanelCoach(body.includes('class="compare"')?lab.focus:null);
 labPanel.querySelector('section').scrollTop=0;
 (labPanel.querySelector('.offer button,button.main')||labPanel.querySelector('button'))?.focus({preventScroll:true})
 if(shop&&typeof fitShopHeader==='function'){fitShopHeader();requestAnimationFrame(()=>{fitShopHeader();fitShopTickers()});document.fonts?.ready?.then(()=>{if(labPanel.open&&labPanel.classList.contains('store')){fitShopHeader();fitShopTickers()}})}
}
const labHud=document.createElement('div')
labHud.id='runHud';labHud.hidden=true;document.body.append(labHud)
let labTimer
import {paintCard} from './album.js?v=run180'
import {destructionSpec,absorptionReward} from './destruction.js?v=20261223-r30'
const cardImg=(i,run=lab)=>{const level=run?.upgrades?.filter(n=>n===i).length||0;return '<canvas class="liveCard" width="300" height="432" data-face="'+(i-1)+'"'+(level?' data-upgrade="'+level+'"':'')+' aria-label="'+skills[i].name+(level?' · 강화 +'+level:'')+'"></canvas>'}
const giftBack=()=>'<canvas class="liveCard giftBack" width="300" height="432" data-face="0" data-back="1" aria-hidden="true"></canvas>'
const giftFlip=i=>'<div class="giftFlip"><div class="giftFlipInner"><div class="giftFlipBack">'+giftBack()+'</div><div class="giftFlipFace">'+cardImg(i)+'</div></div></div>'
const upgradeLevel=(i,run=lab)=>run?.upgrades?.filter(n=>n===i).length||0
const upgradeCost=i=>3+upgradeLevel(i)*2
const upgradeLabel=(i,run=lab)=>{const n=upgradeLevel(i,run);return n?'<span class="upgradeMark" data-level="'+n+'">★'+n+'</span>':''}
const boostCost=i=>boostCardCost(i)
const retryCost=()=>2+lab.retries
const revivalIds=Array.from({length:84},(_,i)=>i+1).filter(id=>destructionSpec(id)?.kind==='revive')
const shopKey=()=>runMatchKey(lab,stage)
const sealPower=()=>lab.sealedBoss?.stage===runStageNumber(lab,stage)?lab.sealedBoss.power:0
function effectiveBossFactor(){const base=bossFactors[lab.level];return Number((base+(1-base)*sealPower()).toFixed(3))}
function canBreak(id){return lab.shop&&!lab.test&&lab.deck.includes(id)&&canUseRunCard(id)}
function canSeal(id){return canBreak(id)&&lab.leg===2&&!sealPower()&&destructionSpec(id)?.kind==='seal'}
function canSacrifice(id){if(!canBreak(id))return false;const d=destructionSpec(id);return ['base','mult','coin','chance','heart'].includes(d?.kind)&&(d.kind!=='chance'||(lab.sacrificeChance||0)+Number(!!lab.ticket)+d.amount<=2)&&(d.kind!=='heart'||!lab.sacrificeHeart)}
function absorbTarget(id=lab.focus){const spec=destructionSpec(id),i=lab.deck.indexOf(id);if(spec?.kind!=='absorb'||!canBreak(id)||lab.absorbAt===shopKey())return 0;const target=lab.deck[i+(spec.direction==='left'?-1:1)];return canUseRunCard(target)?target:0}
function clearGrowth(id){if(id===65)lab.absorbedMult=0;if(lab.cardGrowth)delete lab.cardGrowth[id]}
function addSelfGrowth(id,spec){(lab.sacrificeGrowth??=[]).push({id,kind:spec.kind,amount:spec.amount,condition:spec.condition,label:spec.label})}
function addCardGrowth(id,reward){((lab.cardGrowth??={})[id]??=[]).push({id,...reward});if(id===65&&reward.kind==='mult')lab.absorbedMult=(lab.absorbedMult||0)+reward.amount}
function growthText(id){const entries=lab.cardGrowth?.[id]||[];return entries.length?' · 흡수 누적: '+entries.map(v=>v.label).join(' / '):id===65&&lab.absorbedMult?' · 누적 배수 +'+lab.absorbedMult:''}
function destructionText(id){const d=destructionSpec(id);return d?d.label:''}
// One tailored shopkeeper quip per collectible. Exact rules live on the LED.
const cardQuips=[
 '첫 공부터 기선제압이다! 하모한테 선빵은 맡겨 보소.',
 '에이스 한 방이면 아요 꼬리가 하늘까지 올라간다니까!',
 '받아치는 솜씨가 곱제? 상대 서브도 논개 앞에선 얌전해진다.',
 '서브 넣고 동전도 챙기면 남는 장사 아이가!',
 '코트 입장하자마자 충전 완료! 오락기 예열 끝났다.',
 '장군님은 예고편 안 본다. 두어 번 만에 끝내 버리지!',
 '이쪽 저쪽 뛰어다니는 하모 보소. 발바닥에 불 나겠네!',
 '달려들면서 빵! 고양이 발톱보다 매운 한 방이지.',
 '논개가 사뿐히 뛰면 수비도 춤이 되는 거라.',
 '공도 챙기고 아이템도 줍고, 장바구니가 바쁘겠소!',
 '경기 시작부터 기운이 펄펄! 전원 버튼이 아주 싱싱하다.',
 '갑옷 입고 그렇게 높이 뛴다고? 장군님 무릎 대단하네!',
 '공 하나 받을 때마다 차곡차곡! 하모가 적금 붓는 중이다.',
 '강타를 공중에서 받아낸다니, 아요 발에는 자석이라도 있나?',
 '첫 점프 수비부터 품격 있게! 논개는 공도 사뿐히 받아.',
 '센 공 받아내고 돈까지 받는다! 오소의 특급 영업 비결이다.',
 '상대가 세게 쳤다고? 우리 기계 충전만 도와줬네!',
 '장군님한테 강타는 선전포고다. 받아서 바로 승리로 갚소!',
 '한 번 넘어졌다고 끝인가! 하모는 다음 점에 더 신난다.',
 '같은 방향만 치면 아요가 하품한다. 이번엔 반대쪽!',
 '실점했다고 기죽지 마라. 논개가 다음 랠리 준비해 준다.',
 '하트가 아슬아슬할수록 오소는 더 야무지게 친다.',
 '룰렛 돌아가는 소리 들었제? 점수도 같이 돌아간다!',
 '낮게 깔아치는 공은 장군님 특기다. 상대 발밑을 노려 봐.',
 '바닥에서 건져 올리고 또 받는다! 하모 체력은 어디서 샀노.',
 '아요 팔이 길어진 건 아니다. 수비 범위가 넓어지는 거지!',
 '하트 하나 남아도 논개가 포기 말라 하네. 참 든든하지?',
 '넘어진 오소가 벌떡! 바닥이 뜨거운 모양이다.',
 '다이빙 한 번에 충전 팍! 이 오락기는 전기세도 안 받는다.',
 '바닥까지 지키는 장군님! 다이빙 뒤 득점이 제맛이다.',
 '하모는 한 번 이기면 더 신난다. 연승 분위기 타 보소!',
 '연승할수록 아요 콧대가 올라간다. 실점하면 다시 처음!',
 '논개처럼 차분히 세 점을 모아 봐. 기회 하나가 덤이다.',
 '득점할 때마다 짤랑! 오소는 승리에도 장사 수완이 있다.',
 '새 족보를 보여 주면 기계가 축하 점수도 더 얹어 준다.',
 '무실점 행진이라! 장군님 깃발 한 번 펄럭여 보자고.',
 '남강 바람에 하모 발이 빨라졌네. 공보다 먼저 가 보소!',
 '앞뒤로 쏘는 아요! 상대가 방향 감각을 잃겠다.',
 '뒤쪽 공까지 논개한테 맡겨 봐. 물러나도 점수는 전진한다.',
 '멀리 있는 아이템도 싹! 오소 장바구니 자석 기능이다.',
 '아이템 덜 줍고 룰렛을 돌린다니, 이 기계 효율 만점!',
 '앞뒤 코트를 죄다 지켜야 장군님이 고개를 끄덕인다.',
 '뒤에서 받고 앞으로 달려와 강타! 하모가 역습을 참 잘해.',
 '파워슛 한 번, 또 한 번! 아요가 점수탑을 쌓는다.',
 '매번 새 족보를 보여 주면 논개도 다음 장면을 기대하겠지!',
 '아이템 두 개면 오소 장바구니가 꽉! 점수 내고 코인도 받소.',
 '방향 바꿔서 때릴수록 오락기 배터리가 차오른다.',
 '장군님 전술은 한 방향이 아니지. 코트 구석구석을 노려 봐.',
 '하모가 공중에서 수신도 공격도 한다. 여기가 하늘 코트인가!',
 '두 번쯤 하늘에서 때려 봐. 아요 점수가 구름 위로 간다!',
 '공중에서 받고 공중에서 치면 논개의 춤사위 점수가 두둑하다.',
 '아이템 챙겨 뛰어오르면 오소 기력도 덩달아 찬다.',
 '충전 만땅으로 공중에서 쾅! 기계가 불꽃쇼를 한다.',
 '위아래 강타를 다 보여 줘야 장군님 전술 시험 합격이다!',
 '공을 오래 주고받을수록 하모가 더 흥이 난다. 끝까지 버텨 봐.',
 '아요는 결승에서 기다려 주지 않는다. 빠르게 강타로 끝내!',
 '필살기를 되받아치는 논개! 그 기세로 기력까지 채우자.',
 '긴 랠리 끝에 짤랑! 오소는 기다린 보람이 있다.',
 '초필살기 쓰고 기력을 돌려받는다. 보너스 코인 같은 기분이지!',
 '반격할 때마다 장군님 군기가 바짝 든다. 마지막엔 점수도 폭발!',
 '마지막 기회에 몸 던지는 하모! 긴장할수록 더 빛나는 카드다.',
 '마지막 한 방은 아요 발에 맡겨 보소. 상대도 울겠네!',
 '정말 아슬아슬하면 논개가 한 번 막아 준다. 아직 끝나지 않았다.',
 '마지막까지 아이템을 모은 오소! 그 장바구니가 점수 보따리다.',
 '왼쪽 점수 카드를 한 번 더 켠다! 배선 연결이 중요하겠제?',
 '하트 하나 지키고 승리하면 장군님이 성벽처럼 든든하다!',
 '양옆에 다른 친구를 데려오소. 하모가 축제 분위기를 띄운다.',
 '아요는 가운데 자리 예약이래. 양옆 친구도 꼭 데려오라네!',
 '같은 친구 셋만 모여도 논개가 축제 단체사진 찍겠다고 한다.',
 '일반 카드라고 무시 마소! 오소는 소박한 조합도 잘 살린다.',
 '족보를 골고루 보여 주면 오락기가 한 판 더 할 기회를 준다.',
 '다섯 친구가 모두 다르면 장군님 최정예 부대가 완성된다!',
 '달빛 아래 세 가지 수비! 하모가 받아낼수록 점수도 반짝인다.',
 '가을빛 에이스가 터지면 아요가 세상 다 가진 표정이 된다!',
 '벚꽃처럼 수신을 바꿔 보소. 논개가 다른 솜씨를 모아 준다.',
 '과일 가게 오소에게 아이템은 매출이다! 잘 모아 득점하소.',
 '룰렛이 또 돈다고? 주인장도 눈이 번쩍 뜨이는 잭팟이다!',
 '반격으로 성벽의 불꽃을 피워 보소. 장군님이 아주 든든하다!',
 '달밤에 무리해서 강타할 필요 없다. 하모는 긴 랠리를 즐긴다.',
 '별을 잡으려면 방향도 다양하게! 아요가 온 코트를 휘젓는다.',
 '마지막 하트에도 논개가 유등을 밝혀 준다. 소원을 포기 마소.',
 '오소는 지갑이 두툼할수록 신난다. 코인을 아끼는 것도 전략이제!',
 '오른쪽 카드 효과를 복사하는 은하수! 자리 배치가 핵심이다.',
 '수신하고 강타하고 반격까지! 장군님의 완벽한 출정이다.'
]
function cardSpeech(id){const a=skills[id];if(typeof uiLocale==='undefined'||uiLocale==='ko')return a.hero+' 카드, '+a.title+'! '+cardQuips[id-1];return msg('{hero} 카드, {title}! {quip}',{hero:tr(a.hero),title:tr(a.title),quip:tr(cardQuips[id-1])})}
function cardMechanics(id){const a=skills[id],effect=a.effect.replace(/ \/ (?:상점 희생|보스 감점|패배 시 희생|상점에서 오른쪽 카드 흡수).*$/,'');return [a.name+' · '+a.grade,'발동 · '+a.when,'효과 · '+effect+(upgradeLevel(id)?' · 강화 기본 +'+50*upgradeLevel(id):'')+growthText(id),'파괴·흡수 · '+destructionText(id)]}
function sacrificeAction(id){const spec=destructionSpec(id);if(!spec)return '';if(spec.kind==='absorb')return '<button data-do="absorb" '+(absorbTarget(id)?'':'disabled')+'>'+(spec.direction==='left'?'왼쪽':'오른쪽')+' 카드 흡수</button>';if(spec.kind==='revive')return '<button disabled>패배 시 희생 부활</button>';if(spec.kind==='seal')return '<button data-do="seal" '+(canSeal(id)?'':'disabled')+'>희생 · 감점 '+spec.amount+'% 봉인</button>';return '<button data-do="sacrifice" '+(canSacrifice(id)?'':'disabled')+'>카드 희생 · '+(spec.kind==='coin'?'+'+spec.amount+'코인':spec.kind==='chance'?'기회 +'+spec.amount:spec.kind==='heart'?'하트 +1':spec.kind==='mult'?'배수 +'+spec.amount:'기본 +'+spec.amount)+'</button>'}
function runGrowthSummary(){const e=lab.sacrificeGrowth||[],pending=[lab.sacrificeHeart?'다음 경기 첫 도전 하트 +1':'',lab.sacrificeChance?'다음 경기 득점 기회 +'+lab.sacrificeChance:''].filter(Boolean);return e.length||pending.length?'<p class="sacrificeInfo"><b>이번 대모험 희생 효과</b><br>'+[...e.map(v=>'#'+v.id+' '+v.label),...pending].join('<br>')+'</p>':''}
function applyStartSacrifice(s){const bonus=lab.revivalBonus||{};s.tries+=Math.min(3,Number(!!lab.ticket)+(lab.sacrificeChance||0)+(bonus.chances||0));s.hp=3+Math.min(1,(lab.sacrificeHeart||0)+(bonus.hearts||0));s.maxHp=s.hp;lab.sacrificeHeart=0;lab.revivalBonus=null;return s}
const canUseRunCard=id=>lab.owned.includes(id)&&!lab.destroyed.includes(id)
const eligibleRevival=()=>lab.revived||lab.test?[]:revivalIds.filter(id=>lab.deck.includes(id)&&canUseRunCard(id))
function draftCandidates(ids,slots=3,rng=Math.random){
 // All candidates originate only from owned cardbook cards; no guaranteed or loaned cards.
 const pool=[...new Set(ids.filter(canUseRunCard))]
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return pool.slice(0,slots)
}
function goal(){return lab.academy?ACADEMY_DECK_TARGET:runTarget(lab,stage)}
function runCourtLabel(){return lab.endlessStage?'무한 도전 '+runStageNumber(lab,stage)+'스테이지':stages[stage].court}
function destroyRunCard(i){
 clearGrowth(i);lab.deck=lab.deck.filter(n=>n!==i);lab.upgrades=lab.upgrades.filter(n=>n!==i);lab.offer=lab.offer.filter(n=>n!==i);lab.destroyed.push(i)
}
function resetLabRun(){
 stage=0;lab.farewell=false;lab.coachReceipt=null;lab.coachReport=null;lab.coachShowReport=false;lab.coachDeckOrder=null;lab.coachLastSpeech=null;lab.coachLastLiveLine=null;lab.leg=0;lab.results=[];lab.stats=freshAdventureStats();lab.regularComplete=false;lab.endlessStage=0;lab.endlessEnded=false;lab.rollSnapshot=null;lab.reportSeen=null;lab.finalRecorded=null;lab.settlementBusy=false;lab.finishSettlement=null;lab.coins=6;lab.gain=0;lab.note='';lab.deck=[];lab.offer=[];lab.shop=false;lab.sold=0;lab.upgrades=[];lab.ticket=false;lab.boost=[-1,-1];lab.boostLocked=false;lab.destroyed=[];lab.giftDraw=0;lab.revived=false;lab.absorbedMult=0;lab.absorbAt=-1;lab.sacrificeGrowth=[];lab.cardGrowth={};lab.sacrificeChance=0;lab.sacrificeHeart=0;lab.revivalBonus=null;lab.sealedBoss=null;lab.bosses=randomBosses();lab.retries=0;lab.freeRefresh=false;lab.s={over:false};lab.entry=0
 sound.playMusic(0);labPick(lab.test);boostMenu()
}
async function chooseRun(direct){
 const run=lab;if(!run||run.loading||labPanel.open)return
 run.test=direct;run.loading=true;run.hero=storyHero;run.level=+$('level').value
 try{await run.assets}catch{run.loading=false;$('selection-status').textContent=advText('카드 로딩 실패 · 다시 선택해 주세요');run.assets=cardLoad(Array.from({length:12},(_,i)=>72+i));return}
 if(run!==lab)return
 run.loading=false;if(!run.painting)startRackPaint(run);labPick(direct);boostMenu()
}
function startRackPaint(run){
 run.painting=true
 const live=Object.create(art)
 live.images=new Map([...art.images].filter(([k])=>!String(k).startsWith('sample-')))
 let last=0
 function paint(t){
 if(run!==lab&&run!==adventureDemo)return
 requestAnimationFrame(paint)
 if(t-last<65||document.hidden)return
 last=t
 const root=labPanel.open?labPanel:labHud
 if(root.hidden)return
 for(const c of root.querySelectorAll('.liveCard')){
 const r=c.getBoundingClientRect()
 if(!r.width||r.top>innerHeight||r.bottom<0)continue
 const n=+c.dataset.face
 if(n<24&&c.dataset.done)continue
 const w=n>=84?432:r.height>250?600:r.height<115?150:300
 if(c.width!==w){c.width=w;c.height=n>=84?270:w*1.44}
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height)
 paintCard(ctx,live,n,0,0,c.width,c.height,t/1000,c.dataset.back==='1',n>=84&&c.dataset.whole!=='0');if(!c.dataset.back&&+c.dataset.upgrade>0)paintUpgradeFrame(ctx,c.width,c.height,+c.dataset.upgrade);c.dataset.done='1'
 }}
 requestAnimationFrame(paint)
}
function labSlots(){
 return '<div class="rack">'+Array.from({length:5},(_,i)=>{const n=lab.deck[i];return n?'<button data-see="'+n+'">'+cardImg(n)+'<span>'+upgradeLabel(n)+'<span class="rackCardName">#'+n+' '+skills[n].hero+'</span><small>'+skills[n].effect+growthText(n)+'</small></span></button>':'<span>＋ '+(i+1)+'</span>'}).join('')+'</div>'
}
function compatibility(i,hand=lab.deck){
 let a=skills[i],deck=hand.filter(j=>i!==j)
 let lines=deck.filter(j=>a.friends.includes(j)||skills[j].friends.includes(i)).map(j=>'추천 #'+j+' '+skills[j].hero)
 if(deck.includes(i===69?72:69)&&[69,72].includes(i))lines.push('주의 · 같은 얼굴 3장과 다른 얼굴 5장은 동시 달성 불가')
 if(i===83||i===65)lines.push('순서 확인 · '+(i===83?'오른쪽 복사':'왼쪽 재발동'))
 return lines.join(' / ')
}
const boostNames=BOOST_NAMES
function fragmentPower(i){return i<0?0:boostCardPower(i,readBook().cards)}
function boostText(i){return boostEffectText(i,fragmentPower(i))}
function bonusLabel(){return lab.boost.map(i=>i<0?'':'<p class="bonusLine">'+(i<5?'축복':'각성')+' · '+boostNames[i]+'　'+boostText(i)+(i>=5&&lab.inspect&&lab.s?.used?.awake?' · 발동 완료':'')+'</p>').join('')}
function boostArt(i){
 const first=84+i*4,owned=readBook().cards.filter(n=>n>=first&&n<first+4).sort((a,b)=>a-b);
 if(!owned.length)return '';
 return '<canvas class="liveCard" data-face="'+owned[0]+'" data-whole="'+(owned.length===4?'1':'0')+'"></canvas>';
}
async function inspectBoostCard(i,button){
 const run=lab;if(!stageBoostEditable(run)||run.inspectCardBusy||document.querySelector('dialog.card-popup.view[open]'))return;
 const book=readBook(),first=84+i*4,ids=book.cards.filter(n=>n>=first&&n<first+4).sort((a,b)=>a-b);
 if(!ids.length)return;
 const current=()=>run===lab&&stageBoostEditable(run)&&labPanel.open&&button.isConnected;
 const old=run.boost[Number(i>=5)],affordable=old===i||run.coins+boostCost(old)>=boostCost(i);
 run.inspectCardBusy=true;
 try{
  await cardLoad(ids.filter(n=>n<84));if(!current()||document.querySelector('dialog.card-popup.view[open]'))return;
  inspect(art,ids[0],ids.length===4,button,()=>button,book,[ids[0]],{fullscreenSource:runFull,
   manageLabel:old===i?'해제':'장착',
   onManage:affordable?()=>{if(current()&&toggleStageBoost(run,i,fragmentPower(i))){boostMenu();labPanel.querySelector('[data-boost="'+i+'"]')?.focus({preventScroll:true})}}:null,
   onReturn:()=>{if(current())button.focus({preventScroll:true})}});
 }catch(error){console.warn('Boost card view unavailable',error)}
 finally{run.inspectCardBusy=false}
}
function boostDock(){
 return '<div class="boostDock">'+lab.boost.map((i,j)=>'<div class="boostSummary">'+(i<0?'':boostArt(i))+'<span class="bonusLine">'+(j?'초필살기 카드 · 각성':'배경 카드 · 축복')+'<strong>'+(i<0?'미장착':boostNames[i]+' · '+boostText(i))+'</strong></span></div>').join('')+'</div>'
}
function boostMenu(tab=0){
 if(!stageBoostEditable(lab))return;
 const offset=labPanel.querySelector('.boons')?labPanel.querySelector('section').scrollTop:0
 const entries=(start,end)=>boostNames.slice(start,end).map((name,j)=>{
 const i=start+j,v=fragmentPower(i),old=lab.boost[Number(i>=5)],affordable=old===i||lab.coins+boostCost(old)>=boostCost(i)
 return '<button data-boost="'+i+'" '+(v?'':'disabled')+' aria-pressed="'+(lab.boost[Number(i>=5)]===i)+'">'+(v?boostArt(i):'')+name+' · '+BOOST_POWER.indexOf(v)+'/4 · '+boostCost(i)+'코인<small>'+(v?(affordable?boostText(i):'코인 부족'):'조각 미보유')+'</small></button>'
 }).join('')
 labDraw('배경 카드와 초필살기 카드 장착','<p>스테이지당 축복 2코인, 각성 3코인. 선택한 버프는 보스전까지 3경기 유지됩니다. 미선택 시 코인을 카드 구매에 쓸 수 있으며 장착 완료 전 해제하면 환불됩니다.</p><p>조각 1 / 2 / 3 / 4장 → 효과 20 / 40 / 60 / 100%</p><h2>배경 카드 · 축복</h2><div class="boons">'+entries(0,5)+'</div><h2>초필살기 카드 · 각성</h2><p>선수와 관계없이 경기당 한 번 자동 발동 · 재도전 시 유지 · 다음 스테이지에서 새로 장착</p><div class="boons">'+entries(5,11)+'</div>','<button class="main" data-do="boostConfirm">'+(lab.boost.every(i=>i<0)?'장착 없이 계속 →':'장착 완료 →')+'</button>')
 const section=labPanel.querySelector('section')
 section.scrollTop=offset|| (tab?section.querySelectorAll('h2')[1].offsetTop-section.offsetTop:0)
 if(tab) section.querySelectorAll('h2')[1].scrollIntoView({block:'start'})

}
// Rules are shuffled independently of courts. Keep names and both conditions
// in one description set, with no location or character name in the rule.
const bossNames=['서브 에이스','양측 합계 4타','다이빙 수비','강타·카드 연쇄','필살기·반격']
const bossTraits=[
 {title:bossNames[0]+' 시험',short:'서브 에이스 득점',fail:'첫 랠리에서 에이스 없이 득점',success:'내 서브를 상대가 못 받아 득점 (서브 에이스)'},
 {title:bossNames[1]+' 시험',short:'양측 합계 4타 이상',fail:'양쪽이 공을 합쳐 3번 이하로 친 뒤 득점',success:'양쪽이 공을 합쳐 4번 이상 친 뒤 득점'},
 {title:bossNames[2]+' 시험',short:'다이빙 수신 후 득점',fail:'내가 다이빙 수신 없이 득점',success:'내가 다이빙 수신한 뒤 득점'},
 {title:bossNames[3]+' 시험',short:'파워슛 또는 카드 3종',fail:'파워슛 마무리도, 서로 다른 카드 3종 발동도 없이 득점',success:'파워슛으로 득점하거나 서로 다른 카드 3종 이상 발동'},
 {title:bossNames[4]+' 시험',short:'필살기·반격 마무리',fail:'마지막 득점 기회에 필살기·반격 없이 득점',success:'필살기 또는 반격으로 득점'}
]
const bossFactors=[0,.95,.9,.85,.8,.75]
function randomBosses(){
 const ids=bossTraits.map((_,i)=>i)
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 return ids
}
function bossForStage(){return lab.bosses[stage]}
function bossPenalty(){const power=sealPower(),loss=Math.round((1-effectiveBossFactor())*1000)/10;return loss?'배수 '+loss+'% 감소'+(power?' (감점 '+Math.round(power*100)+'% 봉인)':''):'감점 없음 (봉인 완료)'}
function bossRule(){const t=bossTraits[bossForStage()];return t.title+' · '+t.fail+' → '+bossPenalty()+' / '+t.success+' → 기본점수 +100'}
function bossNotice(){const t=bossTraits[bossForStage()];return '<div class="shopBossNotice" role="note"><span class="shopTicker bossTicker"><span class="tickerTrack"><span class="tickerText"><span class="bossTitle">보스 특성 · '+t.title+'</span><span class="bossSegment bossFail"> | 감점 · '+t.fail+' → '+bossPenalty()+'</span><span class="bossSegment bossSuccess"> | 공략 · '+t.success+' → 기본점수 +100</span></span></span></span></div>'}
// LED copy is a factual reference, never an owner speech or a recommendation.
const shopTips=[
 ['점수 조합','카드 발동 조건을 함께 맞추면 연쇄 보너스가 커집니다.'],
 ['카드 순서','장착 카드는 왼쪽부터 계산됩니다.'],
 ['코인 관리','축복은 코인을 소모합니다.'],
 ['카드 강화','같은 카드를 여러 번 강화할 수 있습니다.'],
 ['카드 희생','파괴한 카드는 이번 대모험에서 다시 등장하지 않습니다.']
]
function shopNotice(){
 if(lab.leg===2)return bossNotice();
 const [title,fact]=shopTips[stage%shopTips.length];
 return '<div class="shopBossNotice" role="note"><span class="shopTicker bossTicker"><span class="tickerTrack"><span class="tickerText"><span class="bossTitle">'+title+'</span><span class="bossSegment bossSuccess"> | '+fact+'</span></span></span></span></div>'
}
function isDrawnGift(id){return !lab.shop&&!lab.direct&&lab.giftDraw===id&&lab.offer.includes(id)&&canUseRunCard(id)&&!lab.deck.includes(id)}
function giftChoice(){
 const title='난이도 '+lab.level+' · '+runCourtLabel()+'　'+(lab.leg+1)+'/3경기 · 목표 '+goal().toLocaleString();
 if(lab.giftDraw&&isDrawnGift(lab.giftDraw))return labInfo(lab.giftDraw);
 const count=lab.offer.length;
 const choices=Array.from({length:count},(_,i)=>'<button class="talent giftChoice" data-do="drawGift" data-gift-index="'+i+'" aria-label="'+(i+1)+'번 무료 선물 카드 뽑기">'+giftBack()+'<b>'+(i+1)+'번 카드</b></button>').join('');
 labDraw(title,labSlots()+boostDock()+'<p class="helper">'+(count?'코트 입장 선물 · 카드 '+count+'장 중 한 장을 뽑으세요.':'뽑을 수 있는 보유 카드가 없습니다.')+'</p><div class="offer giftChoices">'+choices+'</div>','<button data-do="guide">점수 규칙</button>'+(count?'':'<button class="main" data-do="play">기존 조합으로 경기 시작</button>'))
}
function drawGift(index){
 if(lab.shop||lab.direct||lab.giftDraw||!Number.isInteger(index)||index<0||index>=lab.offer.length)return false;
 const id=lab.offer[index];if(!canUseRunCard(id)||lab.deck.includes(id))return false;
 // Commit the chosen draw before showing the face. The other hidden cards
 // are removed from the candidate list, so every return/cancel is the same gift.
 lab.giftDraw=id;lab.offer=[id];lab.focus=id;lab.ready=performance.now()+650;
 sound.cardDraw(skills[id].grade);buzz(skills[id].grade==='UR'?[35,30,50]:18);labInfo(id,true);return true
}
function labPick(direct,renew=true){
 lab.direct=direct
 if(renew){
  const ids=lab.owned.filter(i=>!lab.destroyed.includes(i)&&!lab.deck.includes(i)&&!(lab.shop&&lab.offer?.includes(i)))
  const slots=lab.shop?3-(lab.sold||0):3
  lab.offer=draftCandidates(ids,slots);lab.grade='';if(!direct&&!lab.shop)lab.giftDraw=0
 }
 if(!direct&&!lab.shop)return giftChoice();
 const ids=direct?lab.owned.filter(i=>!lab.destroyed.includes(i)&&(!lab.grade||skills[i].grade===lab.grade)):lab.offer
 const filters=direct?['','N','R','SR','UR'].map(k=>'<button data-grade="'+k+'" aria-pressed="'+(k===lab.grade)+'">'+(k||'전체')+'</button>').join(' '):''
 labDraw(direct?(lab.academy?academyC.lesson[5]+' · '+academyC.goal+' '+goal().toLocaleString()+' · ': '직접 장착 연습 · ')+lab.deck.length+' / 5':(lab.shop?'파워덕질 SHOP　':'난이도 '+lab.level+' · '+runCourtLabel()+'　')+(lab.leg+1)+'/3경기 · 목표 '+goal().toLocaleString(),(lab.shop?'':labSlots())+(lab.shop||lab.academy?'':boostDock())+filters+'<p class="helper">'+(lab.shop?'어서 오세요! 오늘의 추천 카드입니다.':direct?(lab.academy?academyC.loan:'수집한 카드만 장착할 수 있습니다. 연습 모드의 완주 기록은 반영되지 않습니다.'):'코트 입장 선물 · 3장 중 1장 무료'+(lab.deck.length===5?'　선물을 고른 뒤 교체할 자리를 선택하세요':''))+'</p><div class="'+(direct?'catalog':'offer')+'">'+ids.map(i=>'<button data-see="'+i+'" class="talent" aria-pressed="'+lab.deck.includes(i)+'">'+cardImg(i)+(lab.shop?'<b class="price">3 코인</b>':'')+'<b>#'+i+' '+skills[i].hero+'</b><span>'+skills[i].title+'</span><span>'+skills[i].effect+'</span>'+'<small>'+compatibility(i)+'</small></button>').join('')+'</div>'+(lab.shop?labSlots():''),direct?'<button data-do="reset">초기화</button><button class="main" data-do="play" '+(lab.academy&&lab.deck.length<2?'disabled':'')+'>경기 시작</button>':'<button data-do="guide">점수 규칙</button>'+(lab.shop?'<button data-do="ticket" '+(lab.ticket||(lab.sacrificeChance||0)>=2||lab.coins<2?'disabled':'')+'>'+(lab.ticket?'기회 +1 적용':'기회 +1 · 2코인')+'</button><button data-do="refresh">새 후보 · '+(lab.freeRefresh?'무료':'1코인')+'</button><button class="main" data-do="play">다음 경기 →</button>':ids.length&&lab.deck.length<5?'':'<button data-do="play">기존 조합 유지</button>'))
}
// A revealed initial gift, an ordinary card detail, or a reviewed last
// deck uses the same album viewer. Hidden gift backs never expose IDs.
async function inspectAdventureCard(id,button,review=false){
 const run=lab;if(!run||run.inspectCardBusy||!labPanel.open||document.querySelector('dialog.card-popup.view[open]'))return;
 const roots=review?[...labPanel.querySelectorAll('[data-recap-card]')]:[button];
 const ids=roots.map(b=>Number(review?b.dataset.recapCard:b.dataset.inspectDraftCard)).filter(i=>skills[i]);
 if(!ids.includes(id))return;
 const locate=n=>{const b=roots.find(b=>Number(review?b.dataset.recapCard:b.dataset.inspectDraftCard)===n+1);return b?.querySelector('.giftFlipFace')||b};
 const start=locate(id-1),current=()=>lab===run&&labPanel.open&&button.isConnected;
 run.inspectCardBusy=true;
 try{await cardLoad(ids.map(i=>i-1));if(current()&&start?.isConnected&&!document.querySelector('dialog.card-popup.view[open]'))inspect(art,id-1,false,start,locate,readBook(),ids.map(i=>i-1),{fullscreenSource:runFull,onReturn:n=>button.isConnected&&roots.find(b=>Number(review?b.dataset.recapCard:b.dataset.inspectDraftCard)===n+1)?.focus({preventScroll:true})})}
 catch(error){console.warn('Card view unavailable',error)}
 finally{run.inspectCardBusy=false}
}
function labInfo(i,reveal=false){
 const a=skills[i],at=lab.deck.indexOf(i),owned=at>=0,drawn=isDrawnGift(i)
 const controls=owned?((at?'<button data-shift="-1">◀ 왼쪽</button>':'')+(at+1<lab.deck.length?'<button data-shift="1">오른쪽 ▶</button>':'')+(lab.direct?'<button data-do="remove">해제</button>':lab.shop?'<button data-do="sell">판매 +1</button><button data-do="upgrade" '+(lab.coins<upgradeCost(i)?'disabled':'')+'>'+('강화 +'+(upgradeLevel(i)+1)+' · '+upgradeCost(i)+'코인')+'</button>'+sacrificeAction(i):'')):lab.deck.length>=5?(!lab.direct&&!lab.shop?'<button class="main" data-do="swap">교체할 카드 선택</button>':'<small>장착 카드부터 선택해 자리를 비워 주세요</small>'):'<button data-do="take" class="main">'+(lab.direct?'장착':lab.shop?(lab.coins>=3?'구매 · 3코인':'코인 부족'):'무료 장착 후 경기 시작')+'</button>'
 lab.focus=i
 const head=(drawn?'무료 선물 · ':'')+'#'+i+'　'+a.name
 labDraw(reveal?'무료 선물 · 카드 공개!':head,'<div class="compare">'+('<button class="detailCardZoom" data-inspect-draft-card="'+i+'" aria-label="카드 확대">'+(reveal?giftFlip(i):cardImg(i))+'</button>')+'<div'+(reveal?' class="giftRevealInfo"':'')+'><small>'+a.grade+' · '+a.group+'　'+(owned?'장착 중':drawn?'뽑은 카드':'후보')+'</small><p>'+a.when+'</p><strong>'+a.effect+growthText(i)+'</strong><p class="sacrificeInfo"><b>파괴·흡수</b> · '+destructionText(i)+'</p><p>'+a.why+'</p><small>'+a.friends.map(j=>'#'+j+' '+skills[j].name).join(' / ')+'</small><p>'+compatibility(i)+'</p><p>'+a.warn+(owned&&lab.shop?'<br>강화 '+upgradeLevel(i)+'회 · 발동할 때마다 기본점수 +'+50*upgradeLevel(i)+'<br>각 강화 +50, 가격 3→5→7…코인. 판매·희생·교체하면 강화가 사라집니다.':'')+'</p></div></div>'+labSlots()+runGrowthSummary(),(drawn?'<button data-do="play">기존 조합 유지</button>':'<button data-do="list">목록</button>')+controls)
 if(reveal){const run=lab;run.transition=setTimeout(()=>{if(lab!==run||!labPanel.open||!labPanel.querySelector('.giftFlip'))return;labPanel.querySelector('h1').textContent=advText(head)},640)}
}
import {playCardShatter,playCardAbsorb,playCardLifeGift,playCardUpgrade,paintUpgradeFrame} from './card-sacrifice.js?v=20261223-r57'
function sacrificeSequence(id,apply,absorption=null){
 const run=lab;if(!run||run.destroying||!canUseRunCard(id)||!run.deck.includes(id))return;
 run.destroying=true;sound.unlock();
 for(const b of labPanel.querySelectorAll('button'))b.disabled=true
 const paint=(card,c,w,h)=>paintCard(c,art,card-1,0,0,w,h,performance.now()/1000);
 const spec=destructionSpec(id),base={panel:labPanel,id,name:skills[id].name,paint:(c,w,h)=>paint(id,c,w,h),current:()=>lab===run&&labPanel.open,done:success=>{run.destroying=false;if(success&&lab===run&&labPanel.open)apply()}};
 if(absorption){
  const {absorber,reward,direction}=absorption;
  playCardAbsorb({...base,absorber,absorberName:skills[absorber].name,direction,reward,paintAbsorber:(c,w,h)=>paint(absorber,c,w,h),cue:phase=>{sound.sacrificeCue('absorb',phase);if(phase==='finish')buzz([15,25,30])}});
 }else if(spec.kind==='revive'||spec.kind==='heart'){
  const revive=spec.kind==='revive',bonus=revive?'부활!'+(spec.hearts?' 하트 +1':'')+(spec.chances?' · 기회 +1':''):'다음 경기 하트 +1';
  playCardLifeGift({...base,revive,rewardText:bonus,cue:phase=>{sound.sacrificeCue('life',phase);if(phase==='finish')buzz([18,100,25])}});
 }else{
  sound.loadClip('se_glass_shatter_heavy');
  playCardShatter({...base,role:spec.kind,reward:spec,
   crack:()=>{sound.tone(210,.17,.035);buzz(20)},
   shatter:()=>{sound.clip('se_glass_shatter_heavy',.78);sound.tone(92,.26,.055);buzz([40,30,65])},
   result:()=>sound.sacrificeCue(spec.kind,'finish')
  });
 }
}
function upgradeSequence(id,level){
 const run=lab;if(!run||run.destroying)return;run.destroying=true;sound.unlock();
 for(const button of labPanel.querySelectorAll('button'))button.disabled=true;
 const redraw=()=>{run.destroying=false;if(lab===run&&labPanel.open)labPick(false,false)};
 playCardUpgrade({panel:labPanel,id,name:skills[id].name,grade:skills[id].grade,level,paint:(c,w,h)=>paintCard(c,art,id-1,0,0,w,h,performance.now()/1000),cue:phase=>{sound.upgradeCue(phase,level);if(phase==='success')buzz([15,30,25])},current:()=>lab===run&&labPanel.open,done:redraw})
}
function labPlay(retry=false){
 if(lab.academy&&lab.deck.length<2)return;if(lab.academy)lab.academyDeckCount=lab.deck.length;
 lockStageBoost(lab);
 if(!retry)lab.retries=0
 lab.shop=false;lab.entry=lab.coins;lab.note='';lab.gain=0
 lab.s=session(lab.deck,goal(),lab.coins);applyStartSacrifice(lab.s)
 lab.s.upgrades=lab.upgrades.slice();lab.s.coinCap=[0,2,3,5,7,9][lab.level];lab.s.boss=lab.leg===2?bossForStage():-1;lab.s.bossFactor=lab.leg===2?effectiveBossFactor():1;lab.s.absorbedMult=lab.absorbedMult||0;lab.s.sacrificeGrowth=(lab.sacrificeGrowth||[]).map(e=>({...e}));lab.s.cardGrowth=Object.fromEntries(Object.entries(lab.cardGrowth||{}).map(([id,entries])=>[id,entries.map(e=>({...e}))]))
 markMatchStarted(lab,stage);if(!lab.test&&!lab.preview&&!lab.direct){storeRunBest(lab.log,lab);if(lab.endlessStage)storeEndlessBest(lab.log,lab);persistJourney()}lab.s.boost=lab.boost.map(i=>[i,fragmentPower(i)]);lab.freeRefresh=lab.boost[0]===2&&fragmentPower(2)===1
 labPanel.close();art.screenImpact=null;clearMatchNotices();$('level').value=lab.level;$('win-score').value=5;storyHero=lab.hero;mode='story';deathRun=false
 startMatch()
}
function flash(i,label,run=lab){
 if(!run.deck.includes(i))return
 const b=$('slot'+i)
 if(b){b.getAnimations().forEach(a=>a.cancel());b.animate([{transform:'translateY(-18%) scale(1.15)',filter:'brightness(1.8)',},{transform:'none'}],830)}
 run.flashes.set(i,label)
 clearTimeout(labTimer)
 labToast.textContent=[...run.flashes].map(([n,x])=>advText(skills[n].hero)+' #'+n+' '+advText(x)).join('　')
 labToast.getAnimations().forEach(a=>a.cancel());labToast.animate([{opacity:1},{opacity:1,offset:.82},{opacity:0}],1480)
 labTimer=setTimeout(()=>run.flashes.clear(),1480)
}
function fuel(i,v){
 if(!lab.deck.includes(i))return
 const amount=Math.min(v,10-core.get(7,0));if(amount>0){core.fuel(amount);flash(i,'기력 +'+amount)}
}
function hud(text,run=lab,court=stage){
 const s=run.s
 $('runSum').textContent=s.total.toLocaleString()+' / '+s.target.toLocaleString()
 $('runLife').textContent=advText((run.endlessStage?'무한 도전 '+runStageNumber(run,court)+'스테이지 ':((court+1)+'코트 '))+(run.leg+1)+'/3 · 기회 '+s.tries+'　'+'♥'.repeat(s.hp)+'♡'.repeat(Math.max(0,(s.maxHp||3)-s.hp))+'　코인 '+s.coins+(run.leg===2?' · 보스전 '+bossTraits[bossForStage()].short+' +100'+(sealPower()?' · 감점 '+Math.round(sealPower()*100)+'% 봉인':''):'') )
 $('runHand').textContent=(run.academy?academyC.rallies+' '+s.history.filter(r=>r.score>0).length+' / '+ACADEMY_DECK_RALLIES+' · ':'')+advText(text)
 const bar=$('runBoost')
 bar.hidden=run.boost.every(i=>i<0)
 bar.textContent=run.boost.map((i,j)=>i<0?'':advText(j?'각성':'축복')+' '+advText(boostNames[i])+(j?' · '+advText(s.used.awake?'완료':'대기'):'')).filter(Boolean).join('　')
}
function mountRunHud(run){
 labHud.innerHTML='<div id="runInfo"><b id="runSum"></b><div id="runLife"></div><div id="runHand"></div><button id="runBoost"></button></div><div id="runCards">'+run.deck.map(i=>'<button id="slot'+i+'" title="'+skills[i].effect+'">'+cardImg(i,run)+'<span>'+upgradeLabel(i,run)+'#'+i+' '+skills[i].hero+'</span></button>').join('')+'</div>'
 advNode(labHud);
 labHud.inert=run===adventureDemo;
 labHud.hidden=false
}
function showRunEstimate(run,court=stage){
 const s=run.s,r=s.r,v=calculate(s);hud(msg('{name} · 예상 {score}',{name:tr(v.h.name),score:v.score.toLocaleString()}),run,court)
 const hits=v.steps.filter(e=>e.id&&!r.shown?.includes(e.id))
 hits.forEach(e=>flash(e.id,msg('예상 {label}',{label:scoreLabelCopy(e.label,uiLocale)}),run));r.shown=v.steps.map(e=>e.id)
}
function beginRound(){
 const s=lab.s;round(s,core.get(42,0));markMatchStarted(lab,stage)
 if(!s.r.server&&!s.served){fuel(5,3);s.served=true}
 if(s.prevLoss)fuel(21,3)
 hud(msg('{court} · {round}/3경기',{court:tr(stages[stage].court),round:lab.leg+1}))
}
function labInit(){
 document.body.dataset.adventure='1'
 $('game-select').title=tr('도전 종료');$('game-select').setAttribute('aria-label',$('game-select').title);
 lab.flashes=new Map();lab.prevLit=0;labToast.replaceChildren()
 mountRunHud(lab)
 core.equip([37,12,28,26].reduce((v,n,i)=>v|(lab.deck.includes(n)?1<<i:0),0))
 fuel(11,2);beginRound()
}
function labTick(before,contacts,charges,states,phase){
 const s=lab.s,r=s.r,state=core.get(6,0),ph=core.get(17,0)
 $('runCards').dataset.reorderable=String(matchCanReorder())
 if(state===0&&before===2){beginRound();return}
 const lit=core.get(90,0)
 ;[37,12,28,26].forEach((i,k)=>{if(lit&~lab.prevLit&(1<<k))flash(i,skills[i].effect)})
 lab.prevLit=lit
 let changed=false
 for(let side=0;side<2;side++){
  const reflect=ph===5&&phase!==5&&core.get(19,0)===side
  if(!reflect&&core.get(14,side)===contacts[side])continue
  let dir=core.get(91,0),type=reflect?(r.gold?'reflect':'counter'):['plain','toss','pow','dive','jump'][0]
  if(!reflect){
   type=['plain','toss','dive','pow','jump'][core.get(46,side)]
   if(ph===1){r.gold=!!shotInput(side);type=r.gold?'gold':'super'}
   else if(!side&&type==='pow'&&!dir)type='hit'
  }
  if(!side&&type==='pow'&&r.rec.length)r.prepared=true
  if(!side&&reflect&&r.prepared)r.triad=true
  const was=r.dirs.at(-1)
  contact(r,{side,type,x:core.get(0,side),moving:core.get(30,side)!==0,full:charges[side]>=10,dir})
  changed=true
  if(side)continue
  if(r.strong&&!r.charged){r.charged=true;fuel(17,2)}
  if(r.diveBlock&&!r.blocked){r.blocked=true;fuel(29,4)}
  if(was&&type==='pow'&&dir!==was&&r.energy<2){r.energy++;fuel(47,2)}
  if(type==='jump'&&r.items&&!r.itemCharge){r.itemCharge=true;fuel(52,4)}
  if(reflect&&r.returns===1)fuel(57,5)
  if(ph===1&&!r.shot){r.shot=true;fuel(59,3)}
 }
 if(changed)recordRunRally(lab,stage,null,Math.max(bestCounter,core.get(51,0)));
 if(state===1&&before===0){
  const beforeJokbo={hp:s.hp,tries:s.tries};
  const result=settle(s,core.get(92,0)===0);if(lab.academy)academyDeckGate(s)
  recordRunRally(lab,stage,result,Math.max(bestCounter,core.get(51,0)))
  if(result.score&&!learnedRallies.has(result)){learnedRallies.add(result);result.jokbo=collectRunJokbo(rallyJokboIds(s,result,beforeJokbo),lab,result.score)}
  const line=result.score?result.h.name+'　+'+result.score.toLocaleString():'실점'
  if(result.score){$('runCards').dataset.reorderable='false';startScore(result);return}
  hud(line);lab.flashes.clear();result.steps.forEach(e=>{if(e.id)flash(e.id,e.label)})
  if(result.steps.length)sound.tone(880,.09)
 }else if(changed){showRunEstimate(lab)}
}
function runReport(s,last){
 const v=lab.stats||freshAdventureStats(),best=v.best,total=v.total;
 return '<p>'+(lab.endlessStage?'승리 '+v.wins+'경기':'승리 '+v.wins+'/15')+'　누적 '+total.toLocaleString()+'점</p>'+(best?'<p>최고 랠리　'+best.form+' · '+best.score.toLocaleString()+'점</p>':'')+(!s.won?'<p>'+(s.hp?'득점 기회 소진':'하트 소진')+' · 목표까지 '+(s.target-s.total).toLocaleString()+'점</p>':'')+(last&&s.won&&!lab.endlessStage?stages.slice(0,5).map((v,i)=>'<p>'+v.court+'　'+lab.results.slice(i*3,i*3+3).reduce((t,x)=>t+x.total,0).toLocaleString()+'점</p>').join(''):'')
}
function recordRow(v,j){return '<p class="log">'+(j+1)+'　'+v.h.name+'　'+(v.score?v.p+' × '+Number(v.m.toFixed(3))+' = '+v.score.toLocaleString():'0점')+'<br><small>'+(v.score?'족보 '+v.h.p+' × '+v.h.m+'　행동 +'+v.actions+'<br>':'')+v.steps.map(e=>{const text=(e.id?'#'+e.id+' '+skills[e.id].title+' ':'')+e.label;return typeof uiLocale!=='undefined'&&uiLocale!=='ko'?'<span class="settlementEffect">'+text+'</span>':text}).join('　')+'</small></p>'}
function record(s){return s.history.map(recordRow).join('')}
function settlementSteps(history){let sum=0;return history.map((v,i)=>{const previous=sum;sum+=v.score||0;return {index:i,previous,total:sum,score:v.score||0,coins:v.coins||0}})}
function stageSettlement(s,head){
 const run=lab,box=labPanel.querySelector('.settlementReport');if(!box)return;
 const rows=[...box.querySelectorAll('.settlementRow')],sum=box.querySelector('.settlementScore'),status=box.querySelector('.settlementStatus'),summary=box.querySelector('.settlementSummary'),skip=labPanel.querySelector('[data-do="settlementSkip"]'),footer=[...labPanel.querySelectorAll('footer button,.wallet .jokboAccess')].filter(b=>b!==skip&&b.dataset.do!=='home');
 const steps=settlementSteps(s.history),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,repeated=run.reportSeen===s;
 const wallet=labPanel.querySelector('.wallet'),balance=wallet?.querySelector('b'),breakdown=wallet?.querySelector('span'),victoryAward=box.querySelector('.settlementVictoryCoins');let coinTotal=run.entry||0,awardDone=false;
 const displayCoins=v=>{if(balance)balance.textContent=advText('보유 '+v+' 코인')};displayCoins(coinTotal);if(breakdown)breakdown.hidden=true;
 let ix=0;run.reportSeen=s;run.settlementBusy=true;lab.ready=0;footer.forEach(b=>b.disabled=true);
 const current=()=>lab===run&&labPanel.open&&box.isConnected;
 const display=v=>sum.textContent=advText(v.toLocaleString()+' / '+s.target.toLocaleString()+'점');
 function awardCoins(amount){
  if(!s.won||amount<=0)return;amount=Math.min(amount,Math.max(0,run.coins-coinTotal));if(!amount)return;
  const before=coinTotal;coinTotal+=amount;const start=performance.now(),duration=Math.min(260,95+amount*38);
  if(wallet){const pop=document.createElement('span');pop.className='settlementCoinPop';pop.textContent=advText('+'+amount+' 코인');wallet.append(pop);pop.animate([{opacity:0,transform:'translate(-50%,6px) scale(.75)'},{opacity:1,transform:'translate(-50%,-5px) scale(1.1)',offset:.24},{opacity:0,transform:uiLocale==='ko'?'translate(-50%,-38px) scale(1)':'translate(-50%,-12px) scale(1)'}],{duration:650,fill:'both'}).onfinish=()=>pop.remove();balance?.animate([{transform:'scale(1)'},{transform:'scale(1.13)',offset:.42},{transform:'scale(1)'}],270)}
  sound.coinTally(amount);function countCoins(now){if(!current()||!run.settlementBusy)return;const f=Math.min(1,(now-start)/duration);displayCoins(before+Math.floor(amount*f+1e-7));if(f<1)requestAnimationFrame(countCoins)}requestAnimationFrame(countCoins)
 }
 function finish(){
  if(!current())return;clearTimeout(run.transition);sound.endSettlementMix();run.settlementBusy=false;run.finishSettlement=null;
  rows.forEach(row=>row.hidden=false);display(s.total);displayCoins(run.coins);if(breakdown)breakdown.hidden=false;if(victoryAward)victoryAward.hidden=false;summary.hidden=false;status.textContent=advText(s.won?'집계 완료 · 승리!':'집계 완료 · 도전 종료');labPanel.querySelector('h1').textContent=advText(head);
  sum.classList.add('settlementFinal');summary.classList.add('settlementPop');footer.forEach(b=>b.disabled=false);skip?.remove();
  if(!reduced&&!repeated){sound.tone(s.won?880:350,.16,.065);sound.tone(s.won?1175:440,.24,.04);buzz(s.won?22:8)}
  labPanel.querySelector('footer .main')?.focus({preventScroll:true})
 }
 run.finishSettlement=finish;
 if(reduced||repeated||!steps.length){finish();return}
 function tick(){if(!current()||!run.settlementBusy)return;if(ix>=steps.length){if(!awardDone&&s.won&&run.coins>coinTotal){awardDone=true;if(victoryAward){victoryAward.hidden=false;victoryAward.classList.add('settlementPop')}status.textContent=advText('승리 코인 보상');awardCoins(run.coins-coinTotal);run.transition=setTimeout(finish,510);return}finish();return}
  const step=steps[ix],row=rows[ix++];row.hidden=false;row.classList.add('settlementPop');status.textContent=advText('랠리 '+ix+' / '+steps.length+' 집계 중');
  const start=performance.now();function count(now){if(!current()||!run.settlementBusy)return;const f=Math.min(1,(now-start)/235);display(Math.round(step.previous+(step.total-step.previous)*(1-Math.pow(1-f,2))));if(f<1)requestAnimationFrame(count);else if(s.won&&step.coins)awardCoins(step.coins)}requestAnimationFrame(count);
  sound.settlementScoreCue(step.score,ix);
  const section=labPanel.querySelector('section');if(row.getBoundingClientRect().bottom>section.getBoundingClientRect().bottom-12)section.scrollTop=section.scrollHeight;
  run.transition=setTimeout(tick,s.won&&step.coins?Math.max(520,620-ix*15):Math.max(320,460-ix*20))
 }
 run.transition=setTimeout(tick,230)
}
function labEnd(){
 labHud.querySelector('.liveCoach')?.remove();
 handled=true;clearInput();sound.stopVoices();labToast.replaceChildren();labHud.hidden=true
 const s=lab.s,last=!lab.endlessStage&&stage===4&&lab.leg===2
 recordMatchResult(lab,stage,s)
 let matchJokbo;if(s.won&&!learnedMatches.has(s)){learnedMatches.add(s);matchJokbo=collectRunJokbo(winJokboIds(s),lab,Math.max(0,...s.history.map(v=>v.score||0)))}
 lab.winCoins=[0,1,2,3,4,5][lab.level];lab.coins=s.won?s.coins+lab.winCoins:lab.entry;lab.gain=s.won?lab.coins-lab.entry:0;
 const summary=runReport(s,last),boosts=s.history.flatMap(v=>v.steps).filter(e=>e.boost).reduce((out,e)=>out.includes('>'+e.label+'<')?out:out+'<p class="bonusLine">'+e.label+'</p>','');
 if(last&&s.won&&lab.finalRecorded!==s){journeyFinish(s,true);lab.finalRecorded=s}
 if(!lab.test&&!lab.preview&&!lab.direct){storeRunBest(lab.log,lab);if(lab.endlessStage)storeEndlessBest(lab.log,lab);persistJourney()}
 const head=lab.academy?academyC.lesson[5]+' · '+(s.won?academyC.pass:academyC.fail):runCourtLabel()+' · '+(lab.leg+1)+'/3　'+(s.won?(last?'완주 성공!':'승리!'):'도전 종료');
 const body='<article class="settlementReport"><div class="settlementHead"><small class="settlementStatus">랠리 집계 준비</small><h2 class="settlementScore" aria-live="off">0 / '+s.target.toLocaleString()+'점</h2></div><div class="settlementRows">'+s.history.map((v,j)=>'<div class="settlementRow" hidden>'+recordRow(v,j)+(s.won&&v.coins?'<b class="settlementCoinBadge">+'+v.coins+' 코인</b>':'')+'</div>').join('')+'</div>'+(s.won?'<p class="settlementVictoryCoins" hidden>승리 보상 · +'+lab.winCoins+' 코인</p>':'<p class="settlementVictoryCoins loss" hidden>패배 · 이번 경기 코인 미정산</p>')+'<div class="settlementSummary" hidden>'+summary+boosts+'</div></article>';
 const loss=adventureLossChoices({coins:lab.coins,retryCost:retryCost(),revivals:eligibleRevival().length,endless:lab.endlessStage});
 const finishLoss=(!loss.endless&&!loss.terminal?'<button data-do="again">새 도전</button>':'')+
  (loss.retry?'<button class="main" data-do="retry">재도전 · '+retryCost()+'코인 → 잔액 '+(lab.coins-retryCost())+'</button>':'')+
  (loss.revive?'<button '+(!loss.retry?'class="main" ':'')+'data-do="revive">논개 카드 희생 · 무료 재도전 (대모험 1회)</button>':'')+
  (loss.endless?'<button '+(loss.terminal?'class="main" ':'')+'data-do="endEndless">무한 도전 종료</button>':loss.terminal?'<button class="main" data-do="farewell">이번 도전 돌아보기 →</button>':'');
 const foot='<button data-do="settlementSkip">집계 바로 보기</button>'+(s.won?(last?'<button class="main" data-do="epilogue">엔딩으로 →</button>':'<button class="main" data-do="next">'+(lab.leg<2?'파워덕질 SHOP':'다음 코트')+'</button>'):finishLoss);
 if(lab.academy){
  const academyFoot='<button data-do="settlementSkip">집계 바로 보기</button><button class="main" data-do="'+(s.won?'academyNext':'academyRetry')+'">'+(s.won?academyC.next:academyC.retry)+'</button>';
  labDraw(academyC.lesson[5],body,academyFoot,{progress:true});stageSettlement(s,head);return;
 }
 labDraw(runCourtLabel()+' · '+(lab.leg+1)+'/3　경기 집계',body,foot,{progress:s.won});stageSettlement(s,head);showLearnedJokbo(matchJokbo,labPanel)
}
function runFarewell(){
 if(!lab||!lab.s?.over||lab.s.won)return;
 lab.shop=false;lab.farewell=true;
 const rec=retryRecap(lab,stage),fresh=rec.fresh.map(id=>JOKBO_FORMS.find(f=>f.id===id)).filter(Boolean);
 const review=reviewLastDeck(lab),turns=deckReviewCopy(review,uiLocale);
 const deck='<div class="retryDeck">'+Array.from({length:5},(_,i)=>{const entry=review.deck[i];return entry?'<button class="retryDeckCard" data-recap-card="'+entry.id+'" aria-label="'+tr('카드 확대')+' · '+tr(skills[entry.id].name)+'">'+cardImg(entry.id,{upgrades:Array(entry.level).fill(entry.id)})+'<small>#'+entry.id+(entry.level?' ★'+entry.level:'')+'</small></button>':'<span class="retryDeckEmpty" aria-hidden="true">＋</span>'}).join('')+'</div>';
 const best=rec.best?'<div class="retryBest"><small>'+tr('최고 랠리')+'</small><strong>'+tr(rec.best.form)+' · '+Number(rec.best.score).toLocaleString()+' '+tr('점')+'</strong></div>':'';
 const forms=fresh.length?'<div class="retryForms"><strong>'+tr('이번 모험에서 습득한 족보')+'</strong><p>'+fresh.map(f=>tr(f.title)).join(' · ')+'</p></div>':'';
 const metrics=[['최종 도달',msg('{stage}스테이지 · {round}/3경기',{stage:rec.reached,round:rec.leg})]];
 if(rec.wins)metrics.push(['승리 경기',rec.wins.toLocaleString()]);
 if(rec.total)metrics.push(['누적 점수',rec.total.toLocaleString()]);
 if(rec.chain)metrics.push(['최대 반격',msg('{count}연쇄',{count:rec.chain})]);
 const body='<article class="retryFarewell" data-no-translate="1"><div class="retryOwner"><i aria-hidden="true"></i><div><b>'+tr('파워덕질 주인장')+'</b><div class="retrySpeech shopSpeech" role="status"></div><div class="retryTalkNav">'+turns.map((turn,i)=>'<button data-retry-talk="'+i+'" aria-pressed="false">'+turn.title+'</button>').join('')+'</div></div></div><p class="retryHero">'+tr(characters[lab.hero].name)+' · '+tr('난이도')+' '+lab.level+'</p><div class="retryStats">'+metrics.map(([key,value])=>'<div><small>'+tr(key)+'</small><strong>'+value+'</strong></div>').join('')+'</div><h3 class="retryDeckTitle">'+tr('마지막 덱')+'</h3>'+deck+best+forms+
  '<div class="retryGoal"><p>'+msg('마지막 경기 · {score} / {target}점',{score:rec.score.toLocaleString(),target:rec.target.toLocaleString()})+'</p><progress value="'+Math.min(rec.score,rec.target)+'" max="'+Math.max(1,rec.target)+'"></progress></div><p class="retryNote">'+tr(rec.practice?'연습 기록은 정식 족보에 반영되지 않습니다.':'습득한 족보와 수집한 카드북은 남습니다. 코인과 장착 카드는 새 도전에서 초기화됩니다.')+'</p></article>';
 const recovery=lab.coins>=retryCost()||eligibleRevival().length;
 labDraw('다시, 한 점부터',body,(recovery?'<button data-do="lossReport">경기 결과로 돌아가기</button>':'')+(lab.endlessStage?'<button class="main" data-do="finishEndlessReview">무한 도전 종료</button>':'<button class="main" data-do="restartAdventure">같은 난이도로 다시 도전 →</button>'),{progress:true});
 const run=lab,box=labPanel.querySelector('.retrySpeech'),buttons=[...labPanel.querySelectorAll('[data-retry-talk]')];let generation=0;
 function select(i){
  if(!turns[i]||!box.isConnected)return;const token=++generation;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  setShopSpeech(box,turns[i].line,i+1<turns.length?()=>{if(box.isConnected&&run===lab&&token===generation)select(i+1)}:null);
 }
 run.retryTalk={select};select(0);
}
let matchDrag=null,unarmedCardPointer=null,blockRunCardClickUntil=0;
function matchCanReorder(){
 return canReorderMatch(lab,core?.get(6,0),{playing:screen==='match',handled,counting:!!lab?.count});
}
function commitMatchOrder(from,to){
 const prior=lab.deck.slice();
 if(!reorderMatchDeck(lab,from,to,core.get(6,0),{playing:screen==='match',handled,counting:!!lab.count}))return false;
 const rack=$('runCards');
 for(const id of lab.deck){const node=$('slot'+id);if(node)rack.append(node)}
 if(lab.previewHold)lab.previewHold=false;
 sound.tone(460+70*to,.04);buzz(6);
 if(labPanel.open)updatePanelCoach(null,prior);else showLiveCoach(prior);
 // Session, coins, history and once-only state are retained. The next rally
 // computes using the new array; already-settled score steps never change.
 return true;
}
function cancelMatchDrag(){
 const d=matchDrag;if(!d)return;matchDrag=null;
 d.b.classList.remove('matchCardLift');d.rack.querySelectorAll('.matchDrop').forEach(n=>n.classList.remove('matchDrop'));
 if(d.b.hasPointerCapture(d.pointer))d.b.releasePointerCapture(d.pointer);
 if(d.moved)blockRunCardClickUntil=performance.now()+300;
 clearInput();acc=0;last=performance.now();
}
labHud.addEventListener('pointerdown',e=>{
 const b=e.target.closest('#runCards button');if(!b||!e.isPrimary||e.button!==0||matchDrag)return;
 if(!matchCanReorder()||paused){unarmedCardPointer={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 const rack=$('runCards'),from=lab.deck.indexOf(Number(b.id.slice(4)));
 if(from<0)return;
 matchDrag={b,rack,from,to:from,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 b.setPointerCapture(e.pointerId);clearInput();
});
labHud.addEventListener('pointermove',e=>{
 const d=matchDrag;if(!d||e.pointerId!==d.pointer){const u=unarmedCardPointer;if(u?.id===e.pointerId&&Math.hypot(e.clientX-u.x,e.clientY-u.y)>=7)blockRunCardClickUntil=performance.now()+1000;return}
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
 e.preventDefault();d.moved=true;d.b.classList.add('matchCardLift');
 const buttons=[...d.rack.querySelectorAll('button')];const distances=buttons.map(n=>{const r=n.getBoundingClientRect();return Math.abs(e.clientX-r.left-r.width/2)});
 d.to=distances.indexOf(Math.min(...distances));buttons.forEach((n,i)=>n.classList.toggle('matchDrop',i===d.to&&d.to!==d.from));
});
labHud.addEventListener('pointerup',e=>{
 const d=matchDrag;if(!d||e.pointerId!==d.pointer){unarmedCardPointer=null;return}
 if(d.moved){
  const r=d.rack.getBoundingClientRect();
  if(e.clientY>=r.top-24&&e.clientY<=r.bottom+24&&e.clientX>=r.left-24&&e.clientX<=r.right+24)commitMatchOrder(d.from,d.to);
 }
 cancelMatchDrag();
});
for(const event of ['pointercancel','lostpointercapture'])labHud.addEventListener(event,e=>{if(matchDrag?.pointer===e.pointerId)cancelMatchDrag()});
function labInspect(fromPause=false){
 if(!lab||handled||(!fromPause&&paused)||lab.count)return;
 const movable=matchCanReorder();
 pause(true);lab.inspect=true;lab.inspectCard=lab.deck[0];
 const controls=movable?'<div class="matchDeckEditor"><div class="matchEditorCards">'+lab.deck.map(i=>'<button data-inspect-card="'+i+'" aria-pressed="'+(i===lab.inspectCard)+'">'+cardImg(i,lab)+'<small>#'+i+' '+skills[i].hero+'</small></button>').join('')+'</div><div class="matchEditorArrows"><button data-inspect-shift="-1">왼쪽</button><button data-inspect-shift="1">오른쪽</button></div></div>':'';
 labDraw('장착 카드 · 왼쪽부터 계산',controls+bonusLabel()+runGrowthSummary()+'<div class="matchDeckDescriptions">'+lab.deck.map(i=>'<p class="log" data-inspect-description="'+i+'">#'+i+' '+skills[i].name+'　'+skills[i].when+'<br><small>'+skills[i].effect+growthText(i)+'</small></p>').join('')+'</div>'+record(lab.s),'<button data-do="resume" class="main">계속하기</button>');
 if(movable)syncMatchInspector();
}
function syncMatchInspector(){
 const rack=labPanel.querySelector('.matchEditorCards');if(!rack)return;
 const descriptions=labPanel.querySelector('.matchDeckDescriptions');
 for(const id of lab.deck){const desc=descriptions?.querySelector('[data-inspect-description="'+id+'"]');if(desc)descriptions.append(desc);const b=rack.querySelector('[data-inspect-card="'+id+'"]');if(b){rack.append(b);b.setAttribute('aria-pressed',String(id===lab.inspectCard))}}
 const i=lab.deck.indexOf(lab.inspectCard);
 labPanel.querySelector('[data-inspect-shift="-1"]').disabled=i<=0;
 labPanel.querySelector('[data-inspect-shift="1"]').disabled=i>=lab.deck.length-1;
}
labHud.onclick=e=>{if(e.target.closest('button')&&performance.now()>=blockRunCardClickUntil)labInspect()}
$('pause-reorder').onclick=()=>labInspect(true);
function labResume(){lab.inspect=false;labPanel.close();pause(false)}
function requestAdventureExit(){
 if(!lab||lab.destroying||lab.adviceBusy||lab.count||document.querySelector('#run-exit-confirm[open]'))return;
 cancelMatchDrag();
 const run=lab,wasPaused=paused,openedDuringMatch=screen==='match'&&!handled;
 if(openedDuringMatch&&!wasPaused)pause(true);
 const d=document.createElement('dialog');d.id='run-exit-confirm';d.className='progress-dialog';
 d.innerHTML='<h2>'+advText(run.endlessStage?'무한 도전 종료':'도전 종료')+'</h2><p>'+advText('현재 도전을 종료하시겠습니까?')+'</p><div class="runExitChoices"><button class="close">'+advText('계속하기')+'</button><button data-exit>'+advText('도전 종료')+'</button></div>';
 document.body.append(d);d.showModal();d.querySelector('.close').focus({preventScroll:true});
 let accepted=false;
 d.querySelector('.close').onclick=()=>d.close();
 d.querySelector('[data-exit]').onclick=()=>{accepted=true;d.close()};
 d.onclose=()=>{d.remove();if(lab!==run)return;if(!accepted){if(openedDuringMatch&&!wasPaused)pause(false);return}
  if(run.endlessStage&&!run.endlessEnded){handled=true;run.count=null;clearInput();labHud.hidden=true;labToast.replaceChildren();endEndless(true)}else home();
 };
}
labPanel.oncancel=e=>{e.preventDefault();if(lab?.destroying||lab?.adviceBusy||labPanel.querySelector('[data-do=boostConfirm]'))return;if(labPanel.shopPicker?.dismiss())return;if(labPanel.querySelector('[data-do=journal]')){journal();return}if(lab.viaGallery&&labPanel.querySelector('[data-do=gallery]')){home();showEndingGallery();return}if(labPanel.querySelector('[data-do=chooseHero]')){labPanel.close();sound.playMusic(0);return}if(labPanel.querySelector('[data-do=list]'))labPick(lab.direct,false);else if(lab.inspect)labResume();else if(!labPanel.querySelector('#runExit'))home()}
labPanel.onclick=e=>{
 const b=e.target.closest('button');if(!lab||lab.destroying||lab.adviceBusy||performance.now()<lab.ready)return;
 if(lab.academy&&!b&&labPanel.querySelector('.deckCoach')){const section=labPanel.querySelector('section');coachBubble(section,{bubble:academyC.deckHelp,led:academyC.loan,celebrate:false});return;}
 const picker=labPanel.shopPicker;
 if(picker){if(b?.dataset.see&&!b.disabled){sound.tone(670,.045);if(picker.activate(b))labInfo(+b.dataset.see);return}else picker.clear()}
 if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.inspectDraftCard){void inspectAdventureCard(+d.inspectDraftCard,b);return}
 if(d.recapCard){void inspectAdventureCard(+d.recapCard,b,true);return}
 if(d.retryTalk!=null){lab.retryTalk?.select(+d.retryTalk);return}
 if(lab.inspect&&d.inspectCard){lab.inspectCard=+d.inspectCard;syncMatchInspector();updatePanelCoach(lab.inspectCard);return}
 if(lab.inspect&&d.inspectShift){const from=lab.deck.indexOf(lab.inspectCard);if(commitMatchOrder(from,from+Number(d.inspectShift)))syncMatchInspector();return}
 if(d.do!=='drawGift')sound.tone(670,.05)
 if(d.do==='settlementSkip'){lab.finishSettlement?.();return}
 if(lab.settlementBusy&&d.do!=='home')return


 if(d.boost!=null){void inspectBoostCard(+d.boost,b);return}
 if(d.exchange&&isDrawnGift(lab.focus)&&lab.deck.includes(+d.exchange)){
 return compareGift(+d.exchange)
 }
 if(d.revisit){showJourney(d.revisit,+d.rank,true);return}
 if(d.runRecord){showAttemptRecord(d.runRecord,+d.rank);return}
 if(d.see&&(lab.shop||lab.direct||lab.deck.includes(+d.see)||isDrawnGift(+d.see)))labInfo(+d.see)
 if(d.grade!==undefined){lab.grade=d.grade;labPick(true,false)}
 if(d.shift){const j=lab.deck.indexOf(lab.focus),k=j+Number(d.shift);[lab.deck[j],lab.deck[k]]=[lab.deck[k],lab.deck[j]];labInfo(lab.focus)}
 switch(d.do){
 case 'academyNext':if(lab?.academy&&lab.s?.won&&lab.s.over&&!lab.academyAdvanced){lab.academyAdvanced=true;b.disabled=true;const s=lab.s;const evidence={step:5,attempt:lab.academyAttempt,finished:true,kind:'deck',score:s.total,wins:s.history.filter(r=>r.score>0).length,cards:lab.academyDeckCount};advanceAcademy(5,evidence);academyBack();}break
 case 'academyRetry':if(lab?.academy&&lab.s?.over&&!lab.s.won){lab.coins=6;labPick(true,false)}break
 case 'report':labDraw('완주 기록',runReport(lab.s,true)+record(lab.s),'<button data-do="epilogue" class="main">엔딩으로</button>');break
 case 'reel':journeyRoll(true);break
 case 'epilogue':showJourney();break
 case 'continueRun':advanceJourney();break
 case 'beginEndless':beginEndless();break
 case 'endEndless':if(lab.s?.over&&!lab.s.won&&!lab.farewell)runFarewell();else endEndless();break
 case 'finishEndlessReview':if(lab.farewell&&lab.endlessStage)endEndless();break
 case 'afterRoll':afterJourney();break
 case 'journal':journal();break
 case 'chooseHero':lab.viaGallery=false;labPanel.close();sound.playMusic(0);break
 case 'approveGift':{
 const i=lab.deck.indexOf(lab.out)
 if(i>=0&&isDrawnGift(lab.focus)){
 clearGrowth(lab.deck[i]);lab.upgrades=lab.upgrades.filter(n=>n!==lab.deck[i]);lab.deck[i]=lab.focus;lab.out=null;labPlay()
 }
 break}
 case 'gallery':home();showEndingGallery();break
 case 'deckAdvice':void purchaseShopAdvice();break
 case 'boostConfirm':if(lockStageBoost(lab))labPick(lab.direct,false);break
 case 'resume':labResume();break
 case 'home':home();break
 case 'again':if(lab.s?.over&&!lab.s.won&&!lab.endlessStage)runFarewell();else{labClose();home();labOpen()}break
 case 'farewell':runFarewell();break
 case 'restartAdventure':if(lab.farewell)resetLabRun();break
 case 'draft':case 'custom':stage=0;labPick(d.do==='custom');break
 case 'guide':labDraw('점수 규칙',`<article class="run-rules">
 <h3>경기 진행</h3>
 <p>한 코트에서 세 경기를 치릅니다.</p>
 <p>처음에 6코인을 받습니다. 난이도 1~5 승리 보상은 1~5코인, 카드 보상 상한은 경기당 2·3·5·7·9코인입니다. 기본 득점 기회는 5회, 하트는 3개입니다.</p><p>상점에서 2코인으로 다음 경기 기회를 1회 늘릴 수 있습니다.</p><p>상점에서 카드를 여러 번 강화할 수 있습니다. 가격은 3, 5, 7…코인, 강화 1회당 발동 시 기본점수 +50입니다.</p><p>재도전은 처음 2코인, 같은 경기에서 실패할 때마다 +1코인. 부족하면 도전 기록을 돌아본 뒤 1코트 첫 경기부터 새 대모험을 시작합니다. 논개 N 희생은 다음 경기 첫 도전 하트 +1(최대 4개), 모든 논개 R·SR·UR 카드의 희생은 패배 시 대모험당 합쳐 한 번 무료 부활입니다. R은 무료 재도전, SR은 추가 하트 +1, UR은 추가 하트 +1과 득점 기회 +1입니다. 모든 카드 후보는 일반 게임에서 직접 수집한 카드북 보유 카드만 무작위 추첨합니다. 코트 입장 무료 선물은 카드 뒷면만 보이는 후보 중 한 장을 뽑고, 뽑은 카드만 공개됩니다. 다시 뽑을 수 없으며 원하지 않으면 기존 조합으로 시작할 수 있습니다. 부활 카드도 일반 후보와 동일하게 추첨하며 확정 등장이나 대여는 없습니다. 이미 장착·희생한 카드는 다시 등장하지 않습니다. 카드 84장 모두 파괴 또는 흡수 효과가 있습니다. 하모는 조건부 기본점수 성장, 아요는 조건부 배수 성장, 논개는 추가 하트와 등급별 부활, 오소는 코인 또는 경기 기회, 김시민 장군은 보스 감점 봉인, 파워덕질은 왼쪽 또는 오른쪽 카드 흡수 성장입니다. 같은 캐릭터라도 카드 종류·등급에 따라 발동 조건과 수치가 다릅니다. 희생·흡수 성장의 합산 상한은 랠리당 기본 +600, 가산 배수 +24입니다. 카드 상세에서 각 효과와 사용 가능 조건을 확인할 수 있습니다. 보스 봉인은 보스 직전 상점에서 보스당 한 번, 흡수는 상점당 한 번, 흡수 카드 자체를 잃으면 그 카드의 성장 효과도 사라집니다. 오소 #70의 빈 슬롯 곱배수는 그대로입니다. 희생한 카드는 해당 대모험에서는 다시 등장하지 않으며 새 대모험에서만 돌아옵니다.</p><p>각 코트의 세 번째 경기는 보스전입니다. 새 대모험마다 보스 규칙 5종을 무작위로 중복 없이 배치하고, 보스전 직전 상점에서만 예고합니다. 같은 경기 재도전 시 규칙은 유지됩니다. 조건을 만족하면 기본점수 +100, 미달 시 난이도별 감점이 적용됩니다.</p>
 <p>축복과 각성은 스테이지 첫 경기 전에 한 번 선택하며 세 경기와 재도전까지 유지됩니다. 두 효과를 모두 장착하면 5코인입니다.</p><p>첫 번째와 두 번째 경기에서 승리하면 파워덕질 상점이 열립니다.</p><p>5스테이지 완주 후 무한 도전에 진입하면 덱과 모든 누적 자원을 이어받고, 목표점수는 스테이지마다 약 1.8배 상승합니다.</p><p>무한 도전에서도 세 경기마다 보스전이 열리고 다섯 코트마다 보스 규칙을 다시 섞습니다. 난이도와 공의 속도는 유지됩니다.</p><p>무한 도전 기록은 정식 완주와 별도로 기록됩니다. 난이도 3 이상 완주 시 스태프롤이 열립니다.</p>
 <h3>득점과 실점</h3>
 <p>득점하면 기회 1회를 사용하고 랠리 점수를 얻습니다.</p>
 <p>실점하면 그 랠리의 점수는 사라지고 하트가 1개 줄어듭니다.</p>
 <h3>카드와 배수</h3>
 <p>행동 점수에 가장 높은 족보의 기본점수를 더합니다.</p>
 <p>장착한 카드는 왼쪽부터 차례로 효과를 적용합니다.</p>
 <p>배수를 더하는 카드를 곱하는 카드보다 앞에 놓아 보세요.</p>
 <h3>승리와 패배</h3>
 <p>목표점수에 도달하면 즉시 승리합니다.</p>
 <p>목표에 도달하기 전에 득점 기회나 하트가 바닥나면 패배합니다.</p>
 <h3>행동점수 · 한 번에 한 동작만 인정</h3>
 <p>일반 수신 5점 · 점프 수신 10점 · 다이빙 20점</p>
 <p>토스 10점 · 일반 공격 10점</p>
 <p>전방·상단 파워슛 20점 · 후방·하단 파워슛 25점</p>
 <p>초필살기 40점 · 반격 60점</p>
 <p>황금초필살기 80점 · 황금 반격 100점</p>
 <h3>대표 족보 15종 · 기본점수 × 배수</h3>
 <p>카드 적용 전 점수가 가장 높은 족보 하나를 사용합니다.</p>
 <p>점수가 같으면 아래 목록에서 뒤에 있는 족보가 우선입니다.</p><p>일반 득점 20×1</p><p>에이스 30×2</p><p>파워슛 마무리 40×2</p><p>토스 후 공격 50×2</p><p>다이빙 후 득점 60×3</p><p>공중 공격 2회 70×3</p><p>수신 3회 80×3</p><p>방향 2종 90×4</p><p>양측 10회 접촉 100×4</p><p>초필살기 득점 120×4</p><p>방향 3종 150×5</p><p>반격 득점 180×5</p><p>황금초필살기 득점 200×6</p><p>반격 2연쇄 250×8</p><p>방향 4종 300×10.</p>
 <h3>회복과 추가 기회</h3>
 <p>일반 회복 한도는 하트 3개이며, 논개 희생으로 첫 도전 시 4개까지 시작할 수 있습니다. 기력은 최대 10칸까지 채울 수 있습니다.</p>
 <p>추가 득점 기회는 경기마다 최대 2회입니다.</p>
 <p>반격 연쇄도 득점 기회는 1회만 씁니다.</p>
 <p>누적점수에는 승리한 경기만 포함됩니다.</p>
 </article>`,'<button data-do="list" class="main">돌아가기</button>');break
 case 'list':labPick(lab.direct,false);break
 case 'drawGift':drawGift(+d.giftIndex);break
 case 'take':{
 const id=lab.focus;if(!canUseRunCard(id)||(!lab.direct&&!lab.shop&&!isDrawnGift(id))||(lab.shop&&!lab.offer.includes(id)))break;
 if(lab.shop){
  if(lab.coins>=3&&lab.deck.length<5&&lab.offer.includes(id)){lab.deck.push(id);lab.coins-=3;lab.note='구매 −3';lab.sold=(lab.sold||0)+1;lab.offer=lab.offer.filter(n=>n!==id);labPick(false,false);sound.cardDraw(skills[id].grade)}
  break
 }
 if(lab.deck.length<5&&!lab.deck.includes(id)){lab.deck.push(id);if(lab.direct)labPick(true,false);else labPlay()}
 break}
 case 'remove':clearGrowth(lab.focus);lab.deck=lab.deck.filter(i=>i!==lab.focus);labPick(true,false);break
 case 'reset':lab.deck=[];lab.absorbedMult=0;lab.cardGrowth={};labPick(true);break
 case 'play':if((lab.shop||lab.direct||!lab.offer.length||isDrawnGift(lab.giftDraw))&&(!lab.academy||lab.deck.length>=2)){labPlay()}break
 case 'retry':
 if(!lab.s.over||lab.s.won)return
 if(lab.coins<retryCost()){if(lab.endlessStage)endEndless();else if(!eligibleRevival().length)runFarewell();break}
 lab.coins-=retryCost();lab.retries++;labPlay(true);break
 case 'revive':
 if(lab.s.over&&!lab.s.won&&eligibleRevival().length)labDraw('논개 카드 희생','<p>장착 중인 부활 카드 한 장을 희생하고 같은 경기를 무료로 다시 시작합니다. 코인, 보스 규칙, 기존 진행은 유지됩니다. 이번 대모험에서 합쳐 한 번만 사용할 수 있습니다.</p>'+eligibleRevival().map(i=>'<p>#'+i+' '+skills[i].name+' · '+skills[i].grade+'<br>'+destructionText(i)+'</p>').join(''),eligibleRevival().map(i=>'<button class="main" data-do="reviveYes" data-card="'+i+'">#'+i+' 희생하여 부활</button>').join('')+'<button data-do="lossReport">취소</button>');break
 case 'lossReport':lab.farewell=false;labEnd();break
 case 'reviveYes':{
 const id=+d.card
 if(lab.s.over&&!lab.s.won&&eligibleRevival().includes(id)){
 const spec=destructionSpec(id);sacrificeSequence(id,()=>{lab.revived=true;lab.revivalBonus={hearts:spec.hearts,chances:spec.chances};destroyRunCard(id);lab.retries++;labPlay(true)})
 }break}
 case 'sacrifice':{
 const id=lab.focus,spec=destructionSpec(id);if(canSacrifice(id))labDraw('카드 희생 확인','<p>「'+skills[id].name+'」 카드를 이번 대모험에서 소멸시킵니다.</p><p><strong>'+spec.label+'</strong></p><p>카드북 소유권은 유지되지만 이번 대모험에서 다시 나오지 않습니다.</p>','<button data-do="list">취소</button><button class="main" data-do="sacrificeYes">희생 확정</button>');break}
 case 'sacrificeYes':{
 const id=lab.focus,spec=destructionSpec(id);if(canSacrifice(id)){sacrificeSequence(id,()=>{destroyRunCard(id);if(spec.kind==='coin')lab.coins+=spec.amount;else if(spec.kind==='chance'){lab.sacrificeChance=(lab.sacrificeChance||0)+spec.amount;lab.coins+=spec.bonusCoin||0}else if(spec.kind==='heart')lab.sacrificeHeart=1;else addSelfGrowth(id,spec);lab.note=spec.kind==='heart'?'다음 경기 하트 +1':spec.kind==='chance'?'다음 경기 기회 +'+spec.amount:spec.kind==='coin'?'카드 희생 +'+spec.amount+'코인':'희생 성장 · '+(spec.kind==='mult'?'배수 +':'기본 +')+spec.amount;labPick(false,false)})}break}
 case 'seal':{
 const id=lab.focus,spec=destructionSpec(id);if(canSeal(id))labDraw('보스 감점 봉인','<p>'+skills[id].name+' 희생 · 이번 보스 감점 '+spec.amount+'% 상쇄. 목표점수와 상대 AI, 공략 보너스는 유지되며 재도전에서도 봉인됩니다. 보스당 한 장만 희생할 수 있습니다.</p>','<button data-do="list">취소</button><button class="main" data-do="sealYes">봉인 확정</button>');break}
 case 'sealYes':{
 const id=lab.focus,spec=destructionSpec(id);if(canSeal(id))sacrificeSequence(id,()=>{destroyRunCard(id);lab.sealedBoss={stage:runStageNumber(lab,stage),power:spec.amount/100};lab.note='보스 감점 '+spec.amount+'% 봉인';labPick(false,false)});break}
 case 'absorb':{
 const absorber=lab.focus,id=absorbTarget(absorber);if(id){const spec=destructionSpec(absorber),reward=absorptionReward(absorber,id);labDraw('인접 카드 흡수','<p>'+(spec.direction==='left'?'왼쪽':'오른쪽')+' 카드 #'+id+' '+skills[id].name+' 희생 → #'+absorber+' '+skills[absorber].name+'</p><p><strong>'+reward.label+'</strong> · 남은 대모험 동안 누적됩니다.</p><p>상점당 흡수 한 번. 흡수한 파워덕질 카드를 잃으면 누적 효과도 사라집니다.</p>','<button data-do="list">취소</button><button class="main" data-do="absorbYes" data-card="'+id+'">흡수 확정</button>')}break}
 case 'absorbYes':{
 const absorber=lab.focus,id=+d.card;if(id&&id===absorbTarget(absorber)){const reward=absorptionReward(absorber,id);sacrificeSequence(id,()=>{destroyRunCard(id);addCardGrowth(absorber,reward);lab.absorbAt=shopKey();lab.note='흡수 성장 · '+(reward.kind==='mult'?'배수 +':'기본 +')+reward.amount;labPick(false,false)},{absorber,reward,direction:destructionSpec(absorber).direction})}break}
 case 'ticket':if(lab.shop&&!lab.ticket&&(lab.sacrificeChance||0)<2&&lab.coins>=2){lab.ticket=true;lab.coins-=2;lab.note='다음 경기 득점 기회 +1';labPick(false,false)}break
 case 'next':{const next=nextRunMatch(lab,stage,{shuffle:randomBosses});if(next!==null){stage=next;labPick(false);if(lab.leg===0)boostMenu()}break;}
 case 'refresh':if(lab.shop&&lab.offer.length&&(lab.freeRefresh||lab.coins>0)){lab.note=lab.freeRefresh?'무료 교체':'새 후보 −1';if(!lab.freeRefresh)lab.coins--;lab.freeRefresh=false;labPick(false)}break
 case 'swap':{
 const gift=lab.focus
 if(lab.deck.length===5&&isDrawnGift(gift)){
 labDraw('무료 교체 · '+skills[gift].name,'<p>'+skills[gift].effect+'</p><p>어떤 카드를 빼고 시작할까요?</p>'+labSlots().replaceAll('data-see','data-exchange'),'<button data-do="list">교체 취소</button>')
 }
 break}
 case 'upgrade':if(lab.shop&&lab.deck.includes(lab.focus)&&lab.coins>=upgradeCost(lab.focus)){
 const id=lab.focus;lab.coins-=upgradeCost(id);lab.upgrades.push(id);const level=upgradeLevel(id);lab.note='강화 +'+level+' · 기본점수 +'+50*level;upgradeSequence(id,level)
 }break
 case 'sell':if(lab.shop&&lab.deck.includes(lab.focus)){clearGrowth(lab.focus);lab.upgrades=lab.upgrades.filter(i=>i!==lab.focus);lab.deck.splice(lab.deck.indexOf(lab.focus),1);lab.coins++;lab.note='판매 +1';labPick(false,false)}break
 }
}
labPanel.onkeydown=e=>{
 if(lab?.destroying){e.preventDefault();e.stopPropagation();return}
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault();const all=[...labPanel.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetWidth),i=all.indexOf(document.activeElement)
 const next=all[(i+all.length+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))%all.length];if(next){next.focus();if(!next.classList.contains('shopSpeechNext'))labPanel.shopPicker?.focus(next)}
}
labPanel.addEventListener('focusin',e=>{
 const picker=labPanel.shopPicker,b=e.target.closest?.('button');
 if(picker&&b&&!b.classList.contains('shopSpeechNext')&&!b.dataset.see&&(b.matches(':focus-visible')||document.body.dataset.input==='pad'))picker.clear()
})

// Spoken dialogue stays in a fixed two-line bubble. Long lines are typed in
// readable pages instead of translating the text across the screen.
const shopSpeechStates=new WeakMap()
function shopSpeechPages(line,fits){
 if(fits(line))return [line];const pages=[];
 // Keep the original ability and the destruction explanation together as
 // semantic pages rather than leaving a few disconnected words on the end.
 for(const group of line.split(/ \/ /u)){
  let page='';
  for(const word of group.match(/\S+\s*/gu)||[]){
   if(fits(page+word)){page+=word;continue}
   if(page.trim()){pages.push(page.trim());page=''}
   if(fits(word)){page=word;continue}
   for(const ch of Array.from(word)){if(page&&!fits(page+ch)){pages.push(page.trim());page=''}page+=ch}
  }
  if(page.trim())pages.push(page.trim())
 }
 return pages.length?pages:['']
}
function setShopSpeech(box,line,onNext=null){
 if(typeof advText==='function')line=advText(line);
 const old=shopSpeechStates.get(box);
 if(old?.line===line&&old.width===box.clientWidth&&old.height===box.clientHeight){
  old.nextTurn=onNext;old.syncNext?.();return;
 }
 if(old)clearTimeout(old.timer);
 const state={line,width:0,height:0,timer:0,nextTurn:onNext,complete:false};shopSpeechStates.set(box,state);
 const words=document.createElement('span'),typed=document.createElement('span'),rest=document.createElement('span'),accessible=document.createElement('span'),next=document.createElement('button');
 words.className='shopSpeechText';words.setAttribute('aria-hidden','true');typed.className='shopTyped';rest.className='shopUntyped';words.append(typed,rest);accessible.className='sr-only';accessible.textContent=line;
 next.className='shopSpeechNext';next.type='button';next.textContent='▸';next.title=tr('계속하기');next.setAttribute('aria-label',next.title);next.hidden=true;
 box.replaceChildren(words,accessible,next);
 const current=()=>box.isConnected&&shopSpeechStates.get(box)===state;
 function begin(){
  if(!current())return;if(!box.clientWidth){requestAnimationFrame(begin);return}
  state.width=box.clientWidth;state.height=box.clientHeight;
  const probe=document.createElement('span');probe.className='shopSpeechProbe';probe.style.width=Math.max(1,box.clientWidth-nextReserve(box))+'px';box.append(probe);
  const pages=shopSpeechPages(line,text=>{probe.textContent=text;return probe.getBoundingClientRect().height<=box.clientHeight+1});probe.remove();
  let p=0,k=0,lastVoice=-2;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const currentChars=()=>Array.from(pages[p]);
  function render(){
   const chars=currentChars();typed.textContent=chars.slice(0,k).join('');rest.textContent=chars.slice(k).join('');
   state.complete=p===pages.length-1&&k>=chars.length;
   state.syncNext=()=>{next.hidden=k>=chars.length&&p===pages.length-1&&!state.nextTurn};state.syncNext();
  }
  function type(){
   if(!current())return;const chars=currentChars();k=reduced?chars.length:Math.min(k+1,chars.length);render();
   if(!reduced)lastVoice=ownerBlip(coachVoice,chars[k-1],k,lastVoice);
   if(k<chars.length)state.timer=setTimeout(type,OWNER_CHAR_MS);
  }
  function advance(){
   if(!current())return;clearTimeout(state.timer);const chars=currentChars();
   if(k<chars.length){k=chars.length;render();return}
   if(p<pages.length-1){p++;k=0;lastVoice=-2;type();return}
   const go=state.nextTurn;state.nextTurn=null;state.syncNext();go?.();
  }
  next.onclick=e=>{e.stopPropagation();advance()};next.onpointerdown=e=>e.stopPropagation();
  type();
 }
 requestAnimationFrame(begin);
}
function nextReserve(box){return Math.ceil(parseFloat(getComputedStyle(box).fontSize)*1.6)}

function setShopTicker(box,line){
 const track=document.createElement('span'),label=document.createElement('span');track.className='tickerTrack';label.className='tickerText';label.textContent=typeof advText==='function'?advText(line):line;track.append(label);box.replaceChildren(track);box.classList.remove('tickerMoving');fitShopTicker(box)
}
function fitShopTicker(box){
 const track=box.querySelector('.tickerTrack'),label=track?.querySelector('.tickerText');if(!label||!box.clientWidth)return;
 const original=label.getBoundingClientRect().width,board=box.classList.contains('bossTicker'),over=original>box.clientWidth+1,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let repeat=track.querySelector('.tickerRepeat');
 box.classList.toggle('tickerMoving',(over||board)&&!reduced);
 if((over||board)&&!reduced){
  if(!repeat){repeat=label.cloneNode(true);repeat.classList.add('tickerRepeat');repeat.setAttribute('aria-hidden','true');track.append(repeat)}
  const gap=board?Math.max(32,box.clientWidth-original+32):parseFloat(getComputedStyle(track).columnGap)||32,distance=original+gap;
  track.style.columnGap=gap+'px';box.style.setProperty('--ticker-distance',distance+'px');box.style.setProperty('--ticker-duration',Math.max(6,distance/(box.classList.contains("cardTicker")?92:board?68:55))+'s');
 }else{repeat?.remove();track.style.columnGap=''}
}
function fitShopTickers(){if(labPanel.open&&labPanel.classList.contains('store'))labPanel.querySelectorAll('.shopTicker').forEach(fitShopTicker)}
function fitShopHeader(){
 if(!labPanel.open||!labPanel.classList.contains('store'))return;
 const section=labPanel.querySelector('section'),header=labPanel.querySelector('main>header'),aside=section?.querySelector('.vendor aside'),board=section?.querySelector('.shopBossNotice'),speech=section?.querySelector('.shopSpeech');
 if(!section||!header||!aside||!board||!speech)return;
 if(!matchMedia('(orientation:portrait)').matches){section.style.removeProperty('--shop-speech-top');section.style.removeProperty('--shop-speech-height');return}
 const origin=section.getBoundingClientRect().top,h=section.clientHeight;
 const top=Math.ceil(Math.max(h*.15,header.getBoundingClientRect().bottom-origin+15));
 const as=getComputedStyle(aside),sp=getComputedStyle(speech),line=parseFloat(sp.lineHeight)||16;
 const padding=parseFloat(as.paddingTop)+parseFloat(as.paddingBottom)+parseFloat(as.borderTopWidth)+parseFloat(as.borderBottomWidth);
 const available=board.getBoundingClientRect().top-origin-top-padding-12;
 const lines=Math.max(2,Math.min(4,Math.floor(available/line)));
 section.style.setProperty('--shop-speech-top',top+'px');section.style.setProperty('--shop-speech-height',(line*lines)+'px');
}
window.addEventListener('resize',()=>{fitShopHeader();fitShopTickers();const box=labPanel.open&&labPanel.querySelector('.shopSpeech'),state=box&&shopSpeechStates.get(box);if(state&&(state.width!==box.clientWidth||state.height!==box.clientHeight))setShopSpeech(box,state.line,state.nextTurn)})


function coachContext(){
 const coins=screen==='match'&&!handled&&lab.s?.coins!=null?lab.s.coins:lab.coins;
 return {coins,upgrades:lab.upgrades||[],cardGrowth:lab.cardGrowth||{},sacrificeGrowth:lab.sacrificeGrowth||[],boost:(lab.boost||[-1,-1]).map(i=>[i,fragmentPower(i)]),coinCap:[0,2,3,5,7,9][lab.level],boss:lab.leg===2?bossForStage():-1,bossFactor:lab.leg===2?effectiveBossFactor():1,target:goal()};
}
function rememberCoachDeck(previous=null){
 const after=lab.deck.slice(),before=previous||lab.coachDeckOrder;lab.coachDeckOrder=after;
 return before&&before.join(',')!==after.join(',')?before:null;
}
function getCoach(focus=null,previous=null){
 if(lab.shop&&focus&&!lab.deck.includes(focus)&&lab.coins+(lab.deck.length===5?1:0)<3)focus=null;
 const advice=freeDeckAdvice({deck:lab.deck,focus,owned:lab.owned.filter(i=>!lab.destroyed.includes(i)),records:jokboBook.records||{},context:coachContext(),previous});
 return {...deckCoachCopy(advice,uiLocale),advice};
}
function coachBubble(parent,copy,live=false){
 let box=parent.querySelector('.deckCoach');
 if(!box){
  box=document.createElement('aside');box.className='deckCoach'+(live?' liveCoach':'');box.dataset.noTranslate='1';
  const face=document.createElement('i');face.className='deckCoachFace';face.setAttribute('aria-hidden','true');
  const speech=document.createElement('div');speech.className='deckCoachSpeech';
  const name=document.createElement('b');name.textContent=tr('파워덕질 주인장');
  const line=document.createElement('p');line.className='deckCoachLine';line.setAttribute('aria-hidden','true');
  const announced=document.createElement('span');announced.className='sr-only';announced.setAttribute('role','status');speech.append(name,line,announced);box.append(face,speech);
  if(live)parent.append(box);else parent.prepend(box);
 }
 if(box.dataset.line===copy.bubble)return box;
 box.dataset.line=copy.bubble;box.querySelector('[role=status]').textContent=copy.bubble;
 const line=box.querySelector('.deckCoachLine');typeOwnerSpeech(line,copy.bubble,coachVoice,{force:true,accessible:false,active:()=>box.isConnected&&(!live||screen==='match'&&!handled&&!paused)});if(copy.celebrate){const k=lab.deck.join(',')+'|'+copy.led;if(lab.coachCelebrated!==k){lab.coachCelebrated=k;sound.tone(880,.06,.025);sound.tone(1175,.13,.023)}}
 return box;
}
function installPanelCoach(focus=null){
 const section=labPanel.querySelector('section');if(!section||!lab?.deck)return;
 const previous=rememberCoachDeck();coachBubble(section,lab.academy&&!lab.deck.length&&focus===null?{bubble:academyC.deckHelp,led:academyC.loan,celebrate:false}:getCoach(focus,previous));
 // Pointer, keyboard and gamepad focus all update the same hint. Hidden gift
 // backs have no data-see attribute, so their contents remain secret.
 for(const b of section.querySelectorAll('button[data-see]')){
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')updatePanelCoach(+b.dataset.see)});
  b.addEventListener('focusin',()=>{if(b.matches(':focus-visible')||document.body.dataset.input==='pad')updatePanelCoach(+b.dataset.see)});
 }
}
function updatePanelCoach(focus=null,previous=null){
 const section=labPanel.querySelector('section');if(!labPanel.open||!section?.querySelector('.deckCoach'))return;
 coachBubble(section,getCoach(focus,rememberCoachDeck(previous)))
}
function showLiveCoach(previous){
 if(screen!=='match'||handled||lab?.count||!labHud.isConnected||labHud.hidden)return;
 const copy=getCoach(null,rememberCoachDeck(previous));if(lab.coachLastLiveLine===copy.led)return;lab.coachLastLiveLine=copy.led;const box=coachBubble(labHud,copy,true);
 let next=box.querySelector('.liveCoachNext');if(!next){next=document.createElement('button');next.type='button';next.className='liveCoachNext';next.textContent='▸';next.title=tr('계속하기');next.setAttribute('aria-label',next.title);box.querySelector('.deckCoachSpeech').append(next);next.onclick=e=>{e.stopPropagation();if(finishOwnerSpeech(box.querySelector('.deckCoachLine')))return;cancelOwnerSpeech(box.querySelector('.deckCoachLine'));box.remove()};}
}
function refreshDeckCoach(previous){
 if(labPanel.classList.contains('store'))labPanel.shopPicker?.coachRefresh?.(rememberCoachDeck(previous));
 else updatePanelCoach(null,previous)
}
function visibleAdvicePool(){return [...new Set([...lab.deck,...lab.offer.filter(canUseRunCard)])]}
function paidAdviceFee(){if(currentPaidAdvice())return 0;const receipt=lab.coachReceipt;return receipt?.shop===shopKey()&&visibleAdvicePool().every(i=>receipt.pool.includes(i))?0:1}
function paidAdviceKey(){return JSON.stringify([shopKey(),lab.deck,lab.offer,lab.coins,lab.upgrades,lab.cardGrowth,lab.sacrificeGrowth])}
function currentPaidAdvice(){return lab.coachReport?.key===paidAdviceKey()?lab.coachReport.result:null}
async function purchaseShopAdvice(){
 if(!lab?.shop||!labPanel.classList.contains('store')||lab.adviceBusy)return;
 const run=lab,fee=paidAdviceFee();if(run.coins<fee)return;
 const existing=currentPaidAdvice();if(existing){labPanel.shopPicker?.showReport?.();return}
 const key=paidAdviceKey(),pool=visibleAdvicePool(),deck=run.deck.slice(),offers=run.offer.filter(canUseRunCard),context=coachContext();
 run.adviceBusy=true;const btn=labPanel.querySelector('[data-do=deckAdvice]');if(btn)btn.textContent=tr('조합 분석 중…');
 for(const button of labPanel.querySelectorAll('button'))button.disabled=true;
 labPanel.shopPicker?.analysisStart?.();
 const cancel=()=>lab!==run||!labPanel.open||paidAdviceKey()!==key;
 try{
  const result=await analyzeVisibleShop({deck,offers,budget:run.coins-fee,context,cancel});
  if(!result||cancel()){if(lab===run&&labPanel.open){run.adviceBusy=false;run.note='분석을 취소했습니다. 코인은 차감되지 않았습니다.';labPick(false,false)}return;}
  if(result.better&&fee){run.coins-=fee;run.note='덱 분석 −1';run.coachReceipt={shop:shopKey(),pool}}
  run.coachReport={key:paidAdviceKey(),result};run.coachShowReport=true;run.adviceBusy=false;labPick(false,false);
 }catch(e){
  console.warn('Deck advice failed',e);if(lab===run&&labPanel.open){run.note='분석을 취소했습니다. 코인은 차감되지 않았습니다.';run.adviceBusy=false;labPick(false,false)}
 }finally{run.adviceBusy=false}
}

function openCounter(){
 const section=labPanel.querySelector('section'),offer=section.querySelector('.offer')
 section.querySelector('.helper').remove()
 section.insertAdjacentHTML('afterbegin','<div class="vendor"><i></i><aside><b>파워덕질 주인장</b><div class="shopGreeting shopSpeech" role="status"></div></aside></div>'+shopNotice())
 section.insertAdjacentHTML('beforeend','<div class="shopTable" aria-hidden="true"><div class="shopMat"><i></i></div></div><div class="shopTableFront" aria-hidden="true"></div><div class="bag"><span class="bagCount">내 카드 '+lab.deck.length+'/5</span><span class="bagHint">선택해 강화 / 판매</span></div>')
 const bubble=section.querySelector('.shopGreeting'),board=section.querySelector('.shopTicker');
 const rawBoard=board.innerHTML;let shownCard=0,selectedCard=null,pointerFocusUntil=0,reportVisible=false;
 const initialReport=!!lab.coachShowReport;lab.coachShowReport=false;
 let currentCoach;const priorCoachDeck=rememberCoachDeck();
 // Reports are temporary overlays; the normal LED is immutable.
 function addAnalysisReport(label,report){if(!report||!label)return;const tail=document.createElement('span');tail.className='bossSegment jokboHintTicker';tail.dataset.noTranslate='1';tail.textContent=paidCoachCopy(report,uiLocale).led+' | ';label.prepend(tail)}
 function rebuildBoard(previous=null){
  currentCoach=getCoach(null,previous);board.innerHTML=rawBoard;board.classList.remove('cardTicker','tickerMoving');
 }
 rebuildBoard(priorCoachDeck);
 const analysisButton=document.createElement('button');analysisButton.dataset.do='deckAdvice';analysisButton.textContent=tr(paidAdviceFee()?'조합 분석 · 1코인':'분석 다시 보기 · 무료');analysisButton.disabled=lab.coins<paidAdviceFee();
 const nextButton=labPanel.querySelector('footer [data-do=play]');nextButton?.before(analysisButton);

 const pick=lines=>lines[(stage*2+lab.leg-1)%lines.length]
 const hello=pick(['어서 오이소! 첫 판부터 손맛 좀 봤나?','다음은 마지막 판이다. 비장의 한 장 챙겨 가라!','남강 바람에 카드 날아갈라. 꽉 잡아라!','공이 물에 빠지기 전에 한 방 먹여야지!','시장 한 바퀴 돌았나? 여기가 진짜 명당이다!','방금 들어온 따끈한 카드다. 골라 봐!','우리 가게 코트는 어땠노? 바닥에 광 좀 냈지!','게임기한테 졌다고 환불은 안 된다이!','장군님 수비가 만만찮제? 반격을 노려 봐!','이제 진짜 마지막이다. 남은 코인 아낌없이 써라!'])
 const greeting=!lab.offer.length?'오늘 물건 다 나갔다! 다음 경기 잘하고 와라.':lab.note==='구매 −3'?pick(['좋은 눈인데? 이번 판은 네가 접수해라!','그거 내가 찜해 놨던 건데… 잘 써라!']):lab.note==='판매 +1'?'한 자리 비었네! 1코인 여기 있다.':lab.note==='새 후보 −1'?'잠깐만… 안쪽 진열장도 뒤져 봤다!':hello
 const welcome=lab.leg===2?'다음은 보스전이다! 조합을 잘 챙겨 보소.':greeting
 const dialogue=shopDialogueTurns({speak:(line,done)=>setShopSpeech(bubble,line,done),current:()=>bubble.isConnected&&labPanel.open&&labPanel.classList.contains('store')});
 function briefCoach(copy){
  // Keep the actionable hint in the owner's next speech turn; the LED
  // must remain usable as a reference to the selected card's actual effects.
  return copy?.bubble||'';
 }
 function playAdvice(first,copy,force=false){
  const key=copy?.led||'',brief=briefCoach(copy);
  const fresh=brief&&(force||lab.coachLastSpeech!==key);
  if(fresh){lab.coachLastSpeech=key;if(copy.celebrate&&lab.coachCelebrated!==key){lab.coachCelebrated=key;sound.tone(880,.07,.026);sound.tone(1175,.12,.021)}}
  // Actual card quip or welcome is one turn; only a new brief actionable
  // tip follows only when the player explicitly advances the completed first turn.
  dialogue.say(first,fresh?brief:'');
 }
 function sayDefault(){playAdvice(welcome,currentCoach)}
 function clearSelection(){
  if(selectedCard){selectedCard.classList.remove('shopSelected');selectedCard.removeAttribute('aria-current')}
  selectedCard=null;shownCard=0;reportVisible=false;
 }
 function restore(force=false){
  if(!force&&!selectedCard&&!shownCard&&!reportVisible)return;
  clearSelection();board.classList.remove('cardTicker','tickerMoving');board.innerHTML=rawBoard;advNode(board);fitShopTicker(board);sayDefault();
 }
 function showReport(){
  const paid=currentPaidAdvice();if(!paid)return false;
  clearSelection();reportVisible=true;board.classList.remove('cardTicker','tickerMoving');board.innerHTML=rawBoard;
  addAnalysisReport(board.querySelector('.tickerText'),paid);advNode(board);fitShopTicker(board);
  dialogue.say(tr(paid.better?'분석이 끝났소. 추천 순서는 전광판에 적어 뒀소!':'지금 조합이 가장 낫구려. 이번 분석은 무료요!'));
  return true;
 }
 function showCard(id){
  if(shownCard===id&&!reportVisible)return;reportVisible=false;shownCard=id;
  const track=document.createElement('span'),label=document.createElement('span');track.className='tickerTrack';label.className='tickerText';
  const focusCoach=getCoach(id);
  cardMechanics(id).forEach((line,i)=>{const part=document.createElement('span');part.className=['bossTitle','bossSegment bossAdvice','bossSegment bossSuccess','bossSegment bossFail'][i];part.textContent=(i?' | ':'')+advText(line);label.append(part)});
  track.append(label);board.replaceChildren(track);board.classList.add('cardTicker');board.classList.remove('tickerMoving');fitShopTicker(board);
  playAdvice(cardSpeech(id),focusCoach);
 }
 function selectCard(b){
  if(!b?.dataset.see)return restore();
  if(selectedCard!==b){selectedCard?.classList.remove('shopSelected');selectedCard?.removeAttribute('aria-current');selectedCard=b;b.classList.add('shopSelected');b.setAttribute('aria-current','true')}
  showCard(+b.dataset.see)
 }
 // First pointer activation pins the card, preserving the LED and owner
 // dialogue. A second activation of the selected card opens management,
 // never the zoom viewer. Directional focus selects; confirm opens management.
 labPanel.shopPicker={activate(b){if(selectedCard===b)return true;selectCard(b);return false},clear:restore,focus:selectCard,dismiss(){if(!selectedCard&&!shownCard&&!reportVisible)return false;restore();return true},showReport,coachRefresh(previous){rebuildBoard(previous);restore(true)},analysisStart(){reportVisible=true;dialogue.say(tr('공개된 카드만 놓고 가능한 조합을 살펴보겠소.'));setShopTicker(board,tr('조합 분석 중…'))}};
 if(!initialReport||!showReport()){advNode(board);fitShopTicker(board);sayDefault()}
 const born=performance.now()
 for(const b of section.querySelectorAll('[data-see]')){
  if(!skills[+b.dataset.see])continue;
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!selectedCard)showCard(+b.dataset.see)}
  b.onpointerdown=e=>{pointerFocusUntil=performance.now()+350;if(e?.pointerType==='mouse'&&!selectedCard)showCard(+b.dataset.see)}
  b.onfocus=()=>{const now=performance.now();if(document.body.dataset.input==='pad'||(now-born>200&&now>=pointerFocusUntil&&b.matches(':focus-visible')))selectCard(b)}
  // No pointerleave/blur reset: held information changes only on another
  // explicit selection or on clicking/focusing outside the cards.
 }
 if(!lab.offer.length){offer.textContent=advText('오늘의 카드 매진');labPanel.querySelector('[data-do=refresh]').hidden=true}
 else labPanel.querySelector('[data-do=refresh]').disabled=!lab.coins&&!lab.freeRefresh
}

// All visual and audio beats use the actual scoring engine's ordered steps.
// The same presenter is used by the live match and the real-match attract clip.
function scoreBeatStrength(from,to){
 return to>from?Math.min(1,.16+.34*Math.log2(Math.max(1,to/Math.max(1,from)))+.12*Math.log10(1+to/100)):0
}
function scorePop(node,frames,duration){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 node.getAnimations().forEach(a=>a.cancel());node.animate(frames,{duration,easing:'cubic-bezier(.18,.78,.25,1)'})
}
function scoreSparks(el,strength,final){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const count=final?24:Math.round(5+strength*9)
 for(let i=0;i<count;i++){
  const star=document.createElement('u');el.append(star)
  const rad=i*Math.PI*2/count,dist=(final?15:8)+strength*8+(i%4)*3
  const anim=star.animate([{opacity:1,transform:'scale(.65)'},{opacity:.9,offset:.18},{opacity:0,transform:'translate('+Math.cos(rad)*dist+'vmin,'+Math.sin(rad)*dist+'vmin) rotate(240deg) scale(1.5)'}],{duration:330+i%5*32,fill:'forwards'})
  anim.onfinish=()=>star.remove()
 }
}
function startScore(v,run=lab,court=stage){
 const el=document.createElement('div')
 el.className='scoreShow'
 el.innerHTML='<strong></strong><div><b></b> × <i></i></div><output></output><small></small>'
 labHud.append(el)
 labToast.getAnimations().forEach(a=>a.cancel());labToast.replaceChildren()
 run.flashes.clear();clearTimeout(labTimer)
 run.count={v,el,idx:-1,t:0,from:0,to:0,base:run.s.total-v.score,beats:[{p:v.h.p+v.actions,m:v.h.m,label:v.h.name},...v.steps]}
 $('runSum').textContent=run.count.base.toLocaleString()+' / '+run.s.target.toLocaleString()
 advanceScore(0,run,court)
}
function advanceScore(dt,run=lab,court=stage){
 const a=run.count,{el,v,beats}=a
 if(a.hold)return
 const [name,formula,number,caption]=el.children
 a.t+=dt
 // A slow frame must still display and sound the landing before moving on.
 if(a.idx>=0&&!a.landed&&a.t>=a.duration)a.t=a.duration-.00001
 if(a.idx<0||a.t>=a.duration){
  a.idx++;a.t=0;a.from=a.to
  if(a.idx>beats.length){
   if(run===adventureDemo){
    if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('preview')==='adventure-demo'){a.hold=true;return}
    el.remove();run.count=null;completeAttractClip();return
   }
   el.remove();run.count=null;hud(tr(v.h.name)+'　+'+v.score.toLocaleString(),run,court)
   clearInput();if(run.s.over)finish()
   return
  }
  const final=a.idx===beats.length,b=final?v:beats[a.idx],prior=beats[a.idx-1]
  a.to=final?v.score:Math.floor(b.p*b.m+1e-7)
  a.strength=scoreBeatStrength(a.from,a.to);a.landed=false;
  a.duration=final?1.42:a.idx===0?.65:Math.max(.36,.60-.033*a.idx)+.10*a.strength
  if(b.boost)a.duration=Math.max(.88,a.duration)
  name.textContent=final?tr(run.s.won?'목표 돌파!':'랠리 정산!'):b.id?tr(skills[b.id].hero)+' · '+tr(skills[b.id].title):scoreLabelCopy(b.label,uiLocale)
  formula.firstChild.textContent=b.p.toLocaleString()
  formula.lastChild.textContent=Number(b.m.toFixed(3))
  caption.textContent=final?tr('누적점수에 추가'):a.idx===0?msg('족보 {base}  +  행동 {actions}',{base:v.h.p,actions:v.actions}):scoreLabelCopy(b.label,uiLocale)
  const node=b.boost?$('runBoost'):b.id&&$('slot'+b.id)
  if(node)scorePop(node,[{transform:'none'},{transform:'translateY(-32%) scale(1.32)',filter:'brightness(1.85) drop-shadow(0 0 12px gold)',offset:.28},{transform:'none'}],a.duration*850)
  const digits=('+'+Math.max(a.from,a.to).toLocaleString()).length;
  number.style.fontSize='min('+ (1.8+a.strength*.45+(final?.36:0))+'em, '+Math.min(13,112/Math.max(4,digits))+'vw)'
  number.style.color=a.to<a.from?'#ffa1a5':final||a.strength>.7?'#fff5a2':'#ffdf61'
  if(prior&&b.p!==prior.p)scorePop(formula.firstChild,[{transform:'scale(.88)'},{transform:'translateY(-.22em) scale(1.23)',offset:.35},{transform:'none'}],280)
  if(prior&&b.m!==prior.m)scorePop(formula.lastChild,[{transform:'scale(.88)'},{transform:'translateY(-.22em) scale(1.23)',offset:.35},{transform:'none'}],280)
  if(final){
   el.classList.add('burst')
   if(run!==adventureDemo&&v.jokbo?.fresh?.length){showLearnedJokbo(v.jokbo);a.duration=Math.max(a.duration,1.85)}
   scorePop(number,[{transform:'scale(.93)'},{transform:'translateY(-.19em) scale(1.28)',offset:.24},{transform:'scale(.98)',offset:.5},{transform:'none'}],470)
   scoreSparks(el,Math.max(.7,a.strength),true);sound.scoreChainFinal(v.score,run.s.won);buzz([35,32,65])
  }else{
   sound.scoreChainHit(a.idx,a.strength,false)
  }
 }
 const final=a.idx===beats.length;
 // The roll accelerates into an exact impact rather than coasting to a slow stop.
 const progress=Math.min(1,a.t/(a.duration*(final?.68:.58)));
 const f=progress*progress*(.65+.35*progress)
 if(!final)sound.scoreTallyTick(a,f)
 number.textContent='+'+Math.round(a.from+(a.to-a.from)*f).toLocaleString()
 if(!final&&!a.landed&&progress>=1){
  a.landed=true;const strength=a.strength;
  if(strength){
   scorePop(number,[{transform:'scale(.92)'},{transform:'translateY(-.23em) scale('+(1.17+.18*strength)+')',filter:'brightness(1.45) drop-shadow(0 0 .12em #ffae42)',offset:.34},{transform:'scale(.96)',offset:.68},{transform:'none'}],Math.min(300,a.duration*440))
   scoreSparks(el,strength,false);sound.scoreChainHit(a.idx,strength,true)
   if(strength>.64)buzz([12,18,22])
  }
 }
 if(final){
  $('runSum').textContent=(a.base+Math.round(f*v.score)).toLocaleString()+' / '+run.s.target.toLocaleString()
  if(!a.landed&&progress>=1){a.landed=true;scorePop($('runSum'),[{transform:'scale(1)'},{transform:'scale(1.2)',filter:'brightness(1.6)',offset:.4},{transform:'none'}],300)}
 }
}

const runFull=$('fullscreen').cloneNode(true)
runFull.id='runFull'
runFull.onclick=e=>{e.stopPropagation();fullscreen()}
function syncRunFull(){
 const on=!!(academyFullDoc().fullscreenElement||document.fullscreenElement)
 runFull.title=advText(on?'전체 화면 해제':'전체 화면')
 runFull.setAttribute('aria-label',runFull.title)
 runFull.querySelector('path').setAttribute('d',on?'M4 9H9V4 M15 4V9H20 M4 15H9V20 M15 20V15H20':'M9 4H4V9 M15 4H20V9 M4 15V20H9 M15 20H20V15')
}
document.addEventListener('fullscreenchange',syncRunFull);if(academyHost()){const fd=academyFullDoc();fd.addEventListener('fullscreenchange',syncRunFull);window.addEventListener('pagehide',()=>fd.removeEventListener('fullscreenchange',syncRunFull),{once:true});syncRunFull()}
const runExit=$('game-select').cloneNode(true);runExit.id='runExit';runExit.title=runExit.getAttribute('aria-label');runExit.onclick=e=>{e.stopPropagation();requestAdventureExit()};

function wireRack(){
 const rack=labPanel.querySelector('.rack')
 if(!rack||lab.deck.length<2||rack.querySelector('[data-exchange]'))return
 const nodes=()=>Array.from(rack.querySelectorAll('button[data-see]'))
 let drag=null,held=false,suppress=false
 function move(b,to){
  const all=nodes(),from=all.indexOf(b)
  if(from<0||to<0||to>=all.length||to===from)return
  const a=all[to];a[from>to?'before':'after'](b)
  lab.deck.splice(to,0,lab.deck.splice(from,1)[0]);sound.tone(460+70*to,.04);buzz(6)
 }
 function release(){
  if(!drag)return
  const {b,moved,prior:dragPrior}=drag;drag=null;b.classList.remove('lift')
  if(moved){suppress=true;setTimeout(()=>suppress=false,180);refreshDeckCoach(dragPrior)}
 }
 rack.addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();suppress=false}},true)
 rack.onpointerdown=e=>{
  const b=e.target.closest('button[data-see]');if(lab.adviceBusy||!b||b.disabled||!e.isPrimary||e.button!==0)return
  drag={b,x:e.clientX,moved:false,prior:lab.deck.slice()};
  b.setPointerCapture(e.pointerId)
 }
 rack.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const {b,x}=drag;if(!drag.moved&&Math.abs(e.clientX-x)<7)return
  drag.moved=true;b.classList.add('lift')
  const all=nodes();const centers=all.map(n=>{const r=n.getBoundingClientRect();return Math.abs(e.clientX-r.left-r.width/2)})
  move(b,centers.indexOf(Math.min(...centers)))
 }
 rack.onpointerup=rack.onpointercancel=rack.onlostpointercapture=release
 rack.onkeydown=e=>{
  const b=e.target.closest('button');if(!b)return
  if(e.code==='Space'){held=true;e.stopPropagation();return}
  if((held||e.shiftKey||drag)&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();suppress=true;if(drag)drag.moved=true
   const prior=lab.deck.slice();move(b,nodes().indexOf(b)+(e.key==='ArrowLeft'?-1:1));if(!drag&&prior.join(',')!==lab.deck.join(','))refreshDeckCoach(prior);b.focus({preventScroll:true})
  }
 }
 rack.onkeyup=e=>{if(e.code==='Space'){held=false;if(suppress)e.preventDefault();suppress=false}}
 rack.onfocusout=()=>{if(!held&&!drag)suppress=false}
 if(!lab.shop&&labPanel.querySelector('.helper'))rack.insertAdjacentHTML('afterend','<small>순서 변경　드래그 또는 스페이스를 누른 채 ← →</small>')
}
const journeyKey='jinju.lab.card.adventure.197'
function readJourney(){try{return JSON.parse(localStorage.getItem(journeyKey))||{}}catch{return {}}}
const heroLines={
 hamo:['공북문에서 잃어버린 카드 한 장. 조개 밑에 쏙 숨어 있었네!','오늘 제일 잘한 일? 아요가 놓친 공을 한 번 더 올려 준 거!','달을 품은 조개가 열리자, 남강 위에 우리가 주고받은 공만큼 별이 떴어.','약한 카드부터 놓았더니 마지막 한 장이 파도가 됐어. 내일은 순서를 바꿔 볼까?','새벽 물안개에 첫 서브의 궤적이 남았어. 이번엔 하모가 그 길을 따라 친구들을 마중 나가.'],
 ayo:['다섯 코트 다 돌았다! 근데 내 간식은 누가 다 먹었지?','한 점만 더 하자던 내가 열다섯 판을 다 해 버렸네!','지붕마다 불빛이 켜졌어. 내가 뛰어넘은 건 네트였는데, 별까지 닿았나 봐.','마지막엔 발톱을 살짝 숨겼어. 힘을 빼니까 빈틈이 보이더라!','불꽃이 다 꺼진 뒤에도 꼬리 끝에 금빛 하나가 남았어. 다음 주자의 출발 신호야!'],
 nongae:['유등 하나에 승리 기념 도장을 찍었어요. 물에 번지기 전에 보세요!','바람이 패를 섞었어요. 그 덕에 생각 못 한 조합을 찾았답니다.','강물에 비친 카드를 읽어 보았어요. 뒷면에는 저를 응원한 이들의 이름이 가득했죠.','바람이 멎은 한순간, 가장 느린 공이 가장 깊은 곳에 닿았어요.','등불을 하나씩 띄웠어요. 강 끝에서 뒤돌아보니 우리가 걸어온 길이 은하수였답니다.'],
 oso:['장 봐 오랬더니 카드만 사 왔소! 그래도 우승은 했소!','오늘 중앙시장 특가는 연속 득점이오. 덤으로 한 판 더 어떻소?','문 닫은 시장에 작은 불이 켜졌소. 내 첫 경기를 보러 온 단골들이 아직 기다리고 있었소.','한 장 남은 카드를 접어 주머니에 넣었소. 이제 그 수비는 몸이 기억하니까.','해 뜨기 전 시장 골목에 공 튀는 소리가 났소. 새로 배울 친구들이 벌써 줄을 섰소!'],
 powerduk:['동전 반환구를 확인하세요. 우승 기념으로 한 판 더!','판매 완료! 오늘 가장 인기 있는 상품은 역전 한 방이었습니다.','영업 종료 후에도 한 기통은 켜져 있었어. 첫 손님의 최고 기록이 아직 반짝였거든.','마지막 코인을 넣자 화면에 내 이름이 떴어. 오늘은 나도 플레이어야.','전원은 꺼졌는데 여섯 개의 버튼이 빛났다. 함께 뛰었던 친구들의 색으로.'],
 kimsimin:['다섯 코트 순찰 완료! 이제 장군도 간식 시간을 갖겠네.','패를 바꾸니 진형이 달라졌군. 다음 작전은 자네에게 맡기겠네!','성벽 위에 올라 보니 공 하나가 지나간 자리마다 작은 빛이 피었네.','한 장 남은 수비패를 믿고 한 걸음 물러섰지. 그 한 걸음에 승부가 뒤집혔네.','새벽을 알리는 북이 울렸네. 오늘 성문을 여는 이는 나와 끝까지 함께한 여섯 선수일세.']
}
const chapter=['','첫 승리의 기념사진','한 판 더!','달빛에 남긴 편지','별을 뒤집은 한 수','새벽을 여는 여섯 빛']
function persistJourney(){try{if(!lab.test&&!lab.preview&&!lab.direct)localStorage.setItem(journeyKey,JSON.stringify(lab.log))}catch{lab.failed=true}}
function journeyFinish(s,deferShow=false){
 const key=lab.hero+lab.level,score=lab.stats?.total||lab.results.reduce((sum,v)=>sum+v.total,0);
 const prev=lab.log[key],best=Math.max(prev?.best||0,score);
 lab.regularComplete=true;lab.failed=false;
 lab.roll=lab.level>=3&&!lab.test&&!lab.preview&&!lab.direct;
 lab.rollSnapshot=snapshotAdventure(lab);
 if(!lab.test&&!lab.preview&&!lab.direct){
  lab.log[key]={best,times:(prev?.times||0)+1,deck:prev&&score<prev.best?prev.deck:lab.deck.slice()};
  lab.log.last=lab.deck.slice();lab.log.lastMeta={hero:lab.hero,level:lab.level,score:s.total};
  // All-character completion remains an achievement, never a roll gate.
  if(heroes.every(id=>[1,2,3,4,5].some(n=>lab.log[id+n]?.times>0)))lab.log.all=true;
  if(lab.roll){lab.log.rollUnlocked=true;lab.log.lastRoll=lab.rollSnapshot}
  storeRunBest(lab.log,lab);persistJourney();
 }
 lab.finalScore=score;lab.top=best;
 if(!deferShow)showJourney()
}
function beginEndless(){
 clearTimeout(lab.transition);
 const next=nextRunMatch(lab,stage,{beginEndless:true,shuffle:randomBosses});
 if(next===null)return;
 stage=next;labPick(false);boostMenu();
}
function endEndless(intentional=false){
 if(!lab.endlessStage||lab.endlessEnded||(!intentional&&!lab.s?.over))return;
 if(lab.preview||lab.test||lab.direct){lab.endlessEnded=true;lab.rollSnapshot=snapshotAdventure(lab);if(lab.roll){lab.roll=false;journeyRoll();return}home();return;}
 lab.endlessEnded=true;lab.rollSnapshot=storeEndlessBest(lab.log,lab)||snapshotAdventure(lab);
 if(lab.roll){lab.log.rollUnlocked=true;lab.log.lastRoll=lab.rollSnapshot}
 storeRunBest(lab.log,lab);persistJourney();
 if(lab.roll){lab.roll=false;journeyRoll();return}
 const v=lab.rollSnapshot;lab.shop=false;
 labDraw('무한 도전 종료','<p>최고 도달 '+v.reached+'스테이지</p><p>최고 클리어 '+v.cleared+'스테이지</p><p>누적 '+v.total.toLocaleString()+'점</p>','<button data-do="afterRoll" class="main">완주 기록으로 돌아가기 →</button>');
}
function showJourney(id=lab.hero,n=lab.level,replay=false){
 const data=lab.log[id+n],preview=replay&&!data,rec=replay?displayedRunRecord(lab.log,id+n):lab.rollSnapshot;const deck=rec?.last?.cards||((replay?(data?.deck||[]):lab.deck).map(id=>({id,level:replay?0:upgradeLevel(id)})))
 const title=characters[id].name+' · '+chapter[n]
 const next=lab.roll?'스태프롤 엔딩':n<5?'난이도 '+(n+1)+' 도전':'완주 기록'
 labDraw(title,'<div class="postcard"><canvas width="500" height="420"></canvas><div><b>난이도 '+n+'　'+(preview?'미리보기':(replay?'최고 '+Number(rec?.total??data.best).toLocaleString():lab.finalScore.toLocaleString())+'점')+'</b>'+(rec?'<p class="postcardStage">최종 도달 '+rec.reached+'스테이지</p>':'')+'<p>'+(uiLocale==='ko'?heroLines[id][n-1].replace(/([.!?…])\s+/g,'$1<br>'):advText(heroLines[id][n-1]).replace(uiLocale==='en'?/([.!?…])\s+/g:/([。！？…])\s*/g,'$1<br>'))+'</p><div class="postcardDeck">'+deck.map(({id,level})=>cardImg(id,{upgrades:Array(Math.max(0,Math.min(999,level||0))).fill(id)})).join('')+'</div><small>'+(preview?'아직 실제 완주 기록이 없습니다.':replay?data.times+'회 완주':lab.failed?'저장 공간 부족 · 이번 기록 저장 실패':lab.test?'직접 장착 연습 · 기록 미반영':lab.top===lab.finalScore?'최고 기록!':'최고 '+lab.top.toLocaleString()+'점')+'</small></div></div>',replay?'<button data-do="journal" class="main">기록으로</button>':'<button data-do="report">경기 기록</button>'+(lab.regularComplete&&!lab.test&&!lab.direct&&!lab.endlessStage?'<button data-do="beginEndless">무한 도전 계속하기 →</button>':'')+'<button class="main" data-do="continueRun">'+next+' →</button>')
 labPanel.classList.add('epilogue');labPanel.dataset.night=n
 labPanel.style.setProperty('--court','url("cards/court-'+([1,1,2,3,4,5][heroes.indexOf(id)])+'.webp")')
 const c=labPanel.querySelector('.postcard canvas')
 art.actor(c.getContext('2d'),id,250,405,Math.min(362/art.actorScale(id),410/art.actorAspect(id)),n%6,{facing:1,bob:0})
 sound.playEnding(false)

}
function advanceJourney(){
 clearTimeout(lab.transition)
 if(lab.roll){lab.roll=false;journeyRoll();return}
 afterJourney()
}
function afterJourney(){
 if(lab.endlessEnded||lab.level===5){journal();return}
 lab.level++;$('level').value=lab.level;resetLabRun()
}
function showAttemptRecord(id,n){
 const rec=displayedRunRecord(lab.log,id+n);if(!rec)return;
 const entry=rec.last?.cards||[];lab.shop=false;
 labDraw(characters[id].name+' · 난이도 '+n,'<div class="attemptRecord"><h2>최종 도달 '+rec.reached+'스테이지</h2><p>최고 클리어 '+rec.cleared+'스테이지</p><p>누적 '+rec.total.toLocaleString()+'점</p><div class="attemptDeck">'+entry.map(({id,level})=>cardImg(id,{upgrades:Array(Math.max(0,Math.min(999,level||0))).fill(id)})).join('')+'</div></div>','<button data-do="journal" class="main">완주 기록으로 돌아가기 →</button>');
}
function journal(){
 const run=lab;
 run.assets.then(()=>{if(run===lab&&!run.painting)startRackPaint(run)}).catch(()=>{});
 sound.playMusic(0);
 const preview=fullUnlockBook();
 const rows=heroes.map(id=>'<div><b>'+characters[id].name+([1,2,3,4,5].every(n=>lab.log[id+n])?'<small>★ 전 난이도</small>':'')+'</b>'+[1,2,3,4,5].map(n=>{
  const v=lab.log[id+n],rec=displayedRunRecord(lab.log,id+n),action=v||preview&&!rec?'data-revisit="'+id+'"':rec?'data-run-record="'+id+'"':'disabled';
  return '<button '+action+' data-rank="'+n+'"><b class="journalDifficulty">'+n+'</b>'+(rec?'<small class="journalStage">'+rec.reached+'스테이지</small><small class="journalScore">'+Number(rec.total).toLocaleString()+'점</small>': '<small class="journalStage">'+(preview?'미리보기':'미도달')+'</small>')+(v?'<small class="journalStatus">정식 완주</small>':'')+'</button>';
 }).join('')+'</div>').join('');
 lab.shop=false;
 labDraw('완주 기록 · 최종 도달 스테이지','<p>정식 완주 '+heroes.reduce((t,id)=>t+[1,2,3,4,5].filter(n=>lab.log[id+n]).length,0)+'/30　'+heroes.filter(id=>[1,2,3,4,5].some(n=>lab.log[id+n])).length+' / 6명 완주 · 난이도 3 이상 완주 시 스태프롤</p>'+(lab.log.all?'<p>★ 전원 완주 달성</p>':'')+'<div class="journal">'+rows+'</div><small>기록을 선택하면 해당 모험의 최종 도달 기록을 확인합니다. 정식 완주는 엔딩을 다시 볼 수 있습니다. 직접 장착은 연습용입니다.</small>','<button data-do="gallery">엔딩 목록</button>'+(rollUnlocked(lab.log,heroes)||preview?'<button data-do="reel">스태프롤</button>':'')+'<button class="main" data-do="'+(screen==='selection'?'chooseHero':'again')+'">선수 선택</button>');
}
function journeyRoll(replay=false,fromGallery=false){
 sound.playEnding(true)
 const dest=fromGallery?'gallery':replay?'journal':'afterRoll'
 const title='다 같이 펼친 마지막 장 · 우리의 진주, 영원한 랠리'
 lab.shop=false
 labDraw(title,'<canvas class="rollBackdrop" aria-hidden="true"></canvas><div class="ending-roll"><div class="ending-roll-track"></div></div>','<button data-do="'+dest+'" class="main" hidden>'+(dest==='gallery'?'엔딩 목록으로 돌아가기 →':dest==='journal'?'완주 기록으로 돌아가기 →':'계속하기 →')+'</button>')
 labPanel.classList.add('parade','cardCredits')
 const main=labPanel.querySelector('main'),film=main.querySelector('.ending-roll'),track=film.firstElementChild
 const footer=main.querySelector('footer'),returnButton=footer.querySelector('[data-do="'+dest+'"]')
 footer.querySelector('[data-do=home]').hidden=true
 const controls=document.createElement('div')
 controls.className='ending-roll-controls'
 controls.innerHTML='<span>화면을 누르는 동안 2배속</span><button type="button">건너뛰기</button>'
 main.append(controls)
 const speedLabel=controls.querySelector('span'),skip=controls.querySelector('button')
 const lines=['처음엔 카드 한 장이 손에 쏙 들어왔는데…','이젠 양손을 펴도 다 못 들겠어!','남강 바람에 날린 한 장은 제가 잡았어요.','김밥 옆에 떨어진 건 내가 주웠소!','삐빅! 분실 카드 접수 완료!','그럼 여섯이 나누어 들면 되겠구나.']
 const block=(name,html)=>'<article><h2>'+name+'</h2>'+html+'</article>'
 const cardLine=(ids)=>'<div class="cardRollLine">'+ids.map(i=>cardImg(i)).join('')+'</div>'
 const snap=replay?lab.log.lastRoll:lab.rollSnapshot;
 const historic=!snap&&lab.log.last?.length;
 const snapshotLine=entries=>'<div class="cardRollLine rollRecordCards">'+(entries||[]).map(({id,level})=>'<figure>'+cardImg(id,{upgrades:Array(Math.max(0,Math.min(999,level||0))).fill(id)})+(level?'<figcaption>★'+level+'</figcaption>':'')+'</figure>').join('')+'</div>';
 const learnedNames=(snap?.fresh||[]).map(id=>JOKBO_FORMS.find(f=>f.id===id)?.title).filter(Boolean);
 const personal=snap?block('나의 배구 비급','<p>'+characters[snap.hero].name+' · 난이도 '+snap.level+'</p><div class="rollRunStats"><p>최고 도달 '+snap.reached+'스테이지</p><p>최고 클리어 '+snap.cleared+'스테이지</p><p>누적 '+Number(snap.total).toLocaleString()+'점</p><p>최대 반격 '+snap.chain+'연쇄</p></div>')
 +block('최종 장착 카드','<p>최종 도달 '+snap.reached+'스테이지</p>'+snapshotLine(snap.last?.cards))
 +(snap.best?block('최고 랠리 조합','<p>'+snap.best.form+' · '+Number(snap.best.score).toLocaleString()+'점</p><p>'+snap.best.stage+'스테이지 · '+snap.best.leg+'/3경기</p>'+snapshotLine(snap.best.cards)):'')
 +block('이번 모험에서 습득한 족보',learnedNames.length?'<div class="rollLearnedForms">'+learnedNames.map(name=>'<p>'+name+'</p>').join('')+'</div>':'<p>새로 습득한 초식 없음</p>')
 :historic?block('마지막 승리의 조합','<p class="rollLastMeta">최근 정식 완주 최종 경기 장착 카드'+(lab.log.lastMeta?' · '+(characters[lab.log.lastMeta.hero]?.name||'')+' / 난이도 '+lab.log.lastMeta.level+' / '+Number(lab.log.lastMeta.score).toLocaleString()+'점':'')+'</p>'+cardLine(lab.log.last)):'';

 const wide=(first,count)=>'<div class="ending-roll-places rollWideCards">'+Array.from({length:count},(_,j)=>'<figure><canvas width="432" height="270" class="liveCard" data-face="'+(84+(first+j)*4)+'"></canvas><figcaption>'+boostNames[first+j]+'</figcaption></figure>').join('')+'</div>'
 track.innerHTML=block('<small>다 같이 펼친 마지막 장</small><strong>우리의 진주, 영원한 랠리</strong>','<img src="assets/brand/title-logo-2.png" alt="하모VS아요 배구배틀 2"><p>여섯 친구와 함께한 카드 대모험</p>')
 +heroes.map((id,i)=>block(stages[[0,0,1,2,3,4][i]].court+' · '+characters[id].name,'<div class="cardRollLine">'+cardImg(73+i)+'<canvas class="actor" data-hero="'+id+'" width="500" height="420"></canvas>'+cardImg(79+i)+'</div><p>'+lines[i]+'</p>')).join('')
 +block('파워덕질 · 추억의 카드 상점','<div class="rollShopStage" role="group" aria-label="파워덕질 매장의 주인장과 계산대"><div class="rollShopOwner" role="img" aria-label="파워덕질 주인장 상반신"></div><div class="rollShopCounter" aria-hidden="true"></div><aside class="rollShopBubble"><b>파워덕질 주인장</b><span>이번 모험도 수고했소! 다음 한 판도 여기서 시작해. 새 카드가 기다리고 있을 테니까!</span></aside></div>')
 +block('배경 카드 · 축복',wide(0,5))
 +block('초필살기 카드 · 각성',wide(5,6))
 +personal
 +'<article class="rollCreditText"><h2>출연</h2><p>하모 · 아요 · 논개<br>오소 · 파워덕질 · 김시민 장군</p><h2>게임 제작</h2><p>파워덕질</p><h2>제작 후원</h2><p>경남서브컬처협회 파워오타킹</p><h2>원작</h2><p>하모VS아요 배구배틀 GBA 최종판</p></article>'
 +'<article class="rollFinal"><small>다 같이 펼친 마지막 장</small><h1>우리의 진주, 영원한 랠리</h1><img class="gameMark" src="assets/brand/title-logo-2.png" alt="하모VS아요 배구배틀 2"><h2>끝까지 함께해 주셔서 감사합니다!</h2><div><img src="assets/brand/logo-horizontal.png" alt="파워덕질"><img src="assets/brand/powerotaking-transparent.png" alt="경남서브컬처협회 파워오타킹"></div><p>© 2026 파워덕질</p></article>'
 advNode(track);advNode(controls)
 if(typeof uiLocale!=='undefined'&&uiLocale!=='ko')applyBrandLogos(track,uiLocale)
 const final=track.querySelector('.rollFinal')
 const rollSpeech=track.querySelector('.rollShopBubble>span');let rollVoiceVisible=false,rollVoiceStarted=false;
 const rollVoice=typeOwnerSpeech(rollSpeech,rollSpeech?.textContent||'',coachVoice,{defer:true,force:true,active:()=>rollVoiceVisible&&film.isConnected&&labPanel.open});
 for(const canvas of track.querySelectorAll('.actor')){
  const id=canvas.dataset.hero
  art.actor(canvas.getContext('2d'),id,250,405,Math.min(362/art.actorScale(id),410/art.actorAspect(id)),0,{facing:1,bob:0})
 }
 const recordedCards=snap?[...(snap.last?.cards||[]),...(snap.best?.cards||[])].map(c=>c.id-1):lab.log.last?.map(n=>n-1)||[];if(recordedCards.length)cardLoad([...new Set(recordedCards)]).catch(console.warn)
 const backdrop=main.querySelector('.rollBackdrop'),renderer=Object.create(art)
 let offset=0,last=performance.now(),speed=1,rolling=true
 const setSpeed=value=>{
  if(!rolling)return
  speed=value
  speedLabel.textContent=advText(value===2?'2배속':'화면을 누르는 동안 2배속')
 }
 film.onpointerdown=e=>{
  if(e.button!==0)return
  film.setPointerCapture(e.pointerId);setSpeed(2)
 }
 film.onpointerup=film.onpointercancel=film.onlostpointercapture=()=>setSpeed(1)
 const resetSpeed=()=>setSpeed(1)
 window.addEventListener('blur',resetSpeed)
 const stopAt=()=>Math.max(0,final.offsetTop+(final.offsetHeight-film.clientHeight)/2)
 const place=distance=>{offset=distance;track.style.transform='translateY('+(-offset)+'px)'}
 const finish=()=>{
  if(!rolling)return
  place(stopAt());rolling=false;rollVoiceVisible=false;cancelOwnerSpeech(rollSpeech);window.removeEventListener('blur',resetSpeed)
  film.classList.add('rollHeld');controls.hidden=true;
  returnButton.hidden=false;returnButton.focus({preventScroll:true})
 }
 skip.onclick=finish
 function step(now){
  if(!film.isConnected||!labPanel.open){cancelOwnerSpeech(rollSpeech);window.removeEventListener('blur',resetSpeed);return}
  const dt=Math.min(100,now-last);last=now
  const box=backdrop.getBoundingClientRect(),h=Math.max(1,Math.round(1280*box.height/Math.max(1,box.width)))
  if(backdrop.width!==1280||backdrop.height!==h){backdrop.width=1280;backdrop.height=h}
  const ctx=backdrop.getContext('2d')
  renderer.backdrop(ctx,4,1280,h,now/1000)
  renderer.foreground(ctx,4,1280,h,now/1000)
  if(rolling){
   const target=stopAt()
   if(!document.hidden)offset+=dt*.045*speed
   place(Math.min(offset,target))
   if(rollSpeech&&!document.hidden){const a=rollSpeech.getBoundingClientRect(),b=film.getBoundingClientRect();rollVoiceVisible=a.top<b.bottom-10&&a.bottom>b.top+10;
    if(rollVoiceVisible&&!rollVoiceStarted){rollVoiceStarted=true;rollVoice?.start()}else if(!rollVoiceVisible&&rollVoiceStarted)cancelOwnerSpeech(rollSpeech);}
   if(offset>=target)finish()
  }else if(Math.abs(offset-stopAt())>.5)place(stopAt())
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function compareGift(out){
 const gift=lab.focus,slot=lab.deck.indexOf(out)
 lab.ready=performance.now()+280;lab.out=out
 const side=(n,label,hand)=>{
 const a=skills[n]
 return '<article><h3>'+label+' · '+a.grade+'</h3>'+cardImg(n)+'<b>'+a.name+'</b><p>'+a.when+'</p><strong>'+a.effect+growthText(n)+'</strong><p class="sacrificeInfo">'+destructionText(n)+'</p><p>'+a.why+'</p><small>'+(compatibility(n,hand)||'현재 조합에 추천 짝 없음')+'</small></article>'
 }
 labDraw('무료 교체 · '+(slot+1)+'번째 자리','<div class="trade">'+side(out,'기존',lab.deck)+side(gift,'새 카드',lab.deck.map(n=>n===out?gift:n))+'</div>','<button data-do="list">취소</button><button data-do="swap">다른 자리</button><button class="main" data-do="approveGift">교체 확정 · 경기 시작</button>')
 labPanel.querySelector('[data-do=swap]').focus({preventScroll:true})
}
