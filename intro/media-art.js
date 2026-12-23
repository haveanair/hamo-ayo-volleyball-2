import {localizeStatic,releaseLocale,t,message} from '../i18n.js';
import {applyBrandLogos} from '../brand-logo.js';
import {applyEntryLocale} from '../locale-entry.js';
const uiLocale=applyEntryLocale(document);
applyBrandLogos(document,uiLocale);
const ui=source=>t(source,uiLocale,{strict:true});
const fmt=(source,params)=>message(source,params,uiLocale,{strict:true});

import {Artwork,courtSurfaces} from '../art.js?v=court177';

const button=document.getElementById('media-art-play');
const canvas=document.getElementById('media-art-canvas');
const poster=document.getElementById('media-art-poster');
const ctx=canvas.getContext('2d');
const art=new Artwork();
let start=0,frame=0,ready=false;
async function prepare(){
 const base=new URL('../',location.href);
 const json=file=>fetch(new URL(file,base)).then(response=>{
  if(!response.ok)throw Error(file);
  return response.json();
 });
 const [depth,paths]=await Promise.all([json('assets/parallax/layers.json'),json('assets/characters/drone-paths.json')]);
 art.layers=depth.stages;art.foregroundParts=new Map(depth.foregroundParts);art.dronePaths=paths;
 const files=new Set(Object.values(depth.stages[4]).filter(value=>typeof value==='string'&&value.startsWith('assets/')));
 files.add(courtSurfaces[4]);
 await Promise.all([...files].map(async file=>{
  const image=new Image();image.src=new URL(file,base).href;
  await image.decode();art.images.set(file,image);
 }));
}
function stop(){
 cancelAnimationFrame(frame);frame=0;
 button.textContent=ui('불꽃놀이와 드론쇼 재생');
}
function draw(now){
 const elapsed=(now-start)/1000;
 const {width,height}=canvas;
 art.backdrop(ctx,4,width,height,12+elapsed);
 art.court(ctx,width,height);
 art.foreground(ctx,4,width,height,12+elapsed);
 if(elapsed<17)frame=requestAnimationFrame(draw);else stop();
}
button.onclick=async()=>{
 if(frame){stop();return}
 button.disabled=true;
 try{
  if(!ready){await prepare();ready=true}
  poster.hidden=true;canvas.hidden=false;
  button.textContent=ui('미리보기 멈추기');
  start=performance.now();frame=requestAnimationFrame(draw);
 }catch{button.textContent=ui('미리보기 다시 불러오기')}
 finally{button.disabled=false}
};

const raceButton=document.getElementById('race-play');
const racePoster=document.getElementById('race-poster');
const raceDemo=document.getElementById('race-demo');
raceButton.onclick=()=>{
 if(raceDemo.firstChild){
  raceDemo.replaceChildren();racePoster.hidden=false;raceButton.textContent=ui('남강 레이스 데모 재생');return;
 }
 const iframe=document.createElement('iframe');
 iframe.title=ui('남강 레이스 다중 스크롤 실시간 데모');
 iframe.src='../minigames/?demo=1&rev=race-ridge-seam';
 raceDemo.append(iframe);racePoster.hidden=true;raceButton.textContent=ui('남강 레이스 데모 멈추기');
};

const superButton=document.getElementById('super-play');
const superDemo=document.getElementById('super-demo');
superButton.onclick=()=>{
 if(superDemo.firstChild){
  superDemo.replaceChildren();superButton.textContent=ui('초필살기 비교 데모 재생');return;
 }
 for(const [mode,title] of [['normal','일반 초필살기'],['gold','황금 초필살기']]){
  const figure=document.createElement('figure'),caption=document.createElement('figcaption'),iframe=document.createElement('iframe');
  caption.textContent=ui(title);iframe.title=fmt('{move} 실시간 데모',{move:ui(title)});iframe.src='../?intro-demo='+mode;
  figure.append(caption,iframe);superDemo.append(figure);
 }
 superButton.textContent=ui('비교 데모 멈추기');
};
