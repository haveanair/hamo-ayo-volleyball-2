import {classic} from './controls.js?v=release169';
import {superStyles} from './effects.js?v=mastery-seal';
export const courtSurfaces=[null,...[2,3,4,5].map(n=>'assets/parallax/paving-'+n+'.webp')];
export const volleyballCoin='assets/brand/volleyball-coin.webp';
export function drawVolleyballCoin(ctx,image,x,y,diameter,rotation){
 if(!image)return;
 const width=diameter*(.32+.68*Math.abs(Math.cos(rotation)));
 ctx.drawImage(image,x-width/2,y-diameter/2,width,diameter);
}
export const collectionMedalPath=rank=>'assets/brand/collection-medal-'+rank+'.webp';
export const collectionTrophyPath=rank=>'assets/brand/collection-trophy-'+rank+'.webp';
const goldenGlassHoldSeconds=1.2;
const impactFramesPerSecond=25;
export const trophyFinish={2:'sepia(1) saturate(1.65) hue-rotate(350deg) brightness(.76)',3:'grayscale(1) brightness(1.12)',4:'none'};
export const defaultMedalPositions={
 hamo:{offset:[0.147216,-0.001635]},
 ayo:{offset:[-0.093281,-0.015652]},
 nongae:{offset:[-0.107135,-0.077378]},
 oso:{offset:[-0.123797,-0.028189]},
 powerduk:{offset:[0.062375,0.010135]},
 kimsimin:{offset:[-0.006045,-0.083189]}
};
const badgeAnchors={
 hamo:[[.59,.59],[.60,.59],[.60,.54],[.57,.57],[.66,.72],[.56,.55]],
 ayo:[[.46,.66],[.44,.66],[.49,.62],[.40,.59],[.39,.72],[.46,.63]],
 nongae:[[.48,.49],[.45,.48],[.55,.49],[.48,.48],[.42,.63],[.53,.49]],
 oso:[[.57,.63],[.57,.63],[.57,.62],[.51,.59],[.54,.71],[.53,.58]],
 kimsimin:[[.47,.56],[.43,.56],[.49,.56],[.46,.51],[.46,.72],[.49,.57]],
 powerduk:{left:[.32,.75],right:[.69,.75]}
};
import {characters} from './story.js?v=20261207-web-r29';
export class Artwork {
 medalAnchor(id,key){
  const anchors=badgeAnchors[id];
  return id==='powerduk'?anchors[key]:anchors[key.startsWith('run')?1:Math.min(Number(key),anchors.length-1)];
 }
 constructor(){this.images=new Map();this.frames={};this.ready=false;this.dronePoints=new Map();this.layers=[];this.camera={x:0,y:0,time:0,stage:-1};}
 async load(progress=()=>{}){
  const manifest=await fetch('assets/characters/frames.json?v=20261207-web-r29').then(r=>{if(!r.ok)throw Error('캐릭터 자료 준비 중');return r.json()});this.frames=manifest;this.dronePaths=await fetch('assets/characters/drone-paths.json?v=20261207-web-r29').then(r=>r.json());const depth=await fetch('assets/parallax/layers.json?v=fix155').then(r=>r.json());this.layers=depth.enabled?depth.stages:[];this.foregroundParts=new Map(depth.foregroundParts);
  const files=[...new Set([...courtSurfaces.slice(1),...this.layers.flatMap(e=>Object.values(e).filter(v=>typeof v==='string'&&v.startsWith('assets/'))),'assets/brand/title-background.png','assets/brand/stage-medal.webp',volleyballCoin,...[5,6,7].flatMap(rank=>[collectionMedalPath(rank),collectionTrophyPath(rank)]),...Object.keys(badgeAnchors).flatMap(id=>['assets/brand/orb-'+id+'.webp','assets/brand/medal-'+id+'.webp','assets/brand/trophy-'+id+'.webp']),'assets/brand/logo-horizontal.png','assets/brand/title-background-mobile.webp',...['hamo','ayo','nongae','oso','powerduk','powerduk-left','kimsimin'].map(id=>'assets/cutins/'+id+'.webp'),...Object.values(manifest).flatMap(e=>[e,e.run,e.left,e.right,e.blink,e.left?.blink,e.right?.blink].filter(Boolean).map(a=>'assets/characters/'+a.file)),...Array.from({length:5},(_,i)=>`assets/courts/stage-${i+1}.webp`)])];let done=0;
  await Promise.all(files.map(src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{this.images.set(src,im);progress(++done/files.length);resolve()};im.onerror=()=>reject(Error('그림을 불러오지 못했어요: '+src));im.src=src+'?v=20261207-web-r29'})));this.ready=true;
 }
 droneShape(id){return this.dronePaths?.[id]||[]}

 droneShow(ctx,w,h,time){const phase=time%36;if(phase<12||phase>29)return;const age=phase-12,alpha=Math.min(1,age/2.5,(17-age)/2.8),gather=Math.max(0,1-age/3),scatter=Math.max(0,(age-13)/4);ctx.save();ctx.globalCompositeOperation='screen';
  for(const [id,cx,color] of [['hamo',.20,'#a3e8ff'],['ayo',.80,'#ffd491']]){const points=this.droneShape(id),size=Math.min(w*.27,h*.34);for(const p of points){const angle=p.seed*.137,radius=(gather+scatter)*size*(.3+(p.seed%11)/25),x=cx*w+p.x*size+Math.cos(angle)*radius,y=h*.17+p.y*size+Math.sin(angle)*radius,twinkle=.78+.22*Math.sin(time*2.8+p.seed);ctx.globalAlpha=Math.max(0,alpha)*twinkle;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,Math.max(.65,w*.00072),0,Math.PI*2);ctx.fill()}}
  ctx.restore();
 }
 fireworks(ctx,w,h,time,{launches=true,bursts=true}={}){
  const shots=Array.from({length:14},(_,i)=>({at:i*.84,x:i%2?.88+(i%3)*.025:.07+(i%3)*.025,y:.12+(i%3)*.025,color:['#ffc465','#75dcff','#ff8ecb','#b8f0cc','#ffe5a0'][i%5],seed:13+i*29}));
  // Paired bursts flank the gate while the original outer sequence continues.
  const gateOffset=w<h?.31:.22;
  for(const [i,at] of [1.05,4.41,7.77,10.29].entries()){
   const y=.16+(i%2)*.035;
   shots.push({at,x:.5-gateOffset,y,color:i%2?'#ff93cb':'#ffe498',seed:421+i*17});
   shots.push({at,x:.5+gateOffset,y,color:i%2?'#97ddff':'#ffc36b',seed:503+i*19});
  }
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const shot of shots){const age=(time-shot.at+1200)%12;if(age>4.3)continue;const x=w*shot.x,y=h*shot.y;if(age<1.6){if(!launches)continue;const progress=age/1.6,ry=h*.48+(y-h*.48)*progress;ctx.strokeStyle=shot.color;ctx.lineWidth=Math.max(2,w*.0018);ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(x,Math.min(h*.64,ry+h*.16));ctx.lineTo(x,ry);ctx.stroke();ctx.fillStyle='#fff4c9';ctx.shadowColor=shot.color;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,ry,Math.max(2.3,w*.002),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;for(let j=1;j<5;j++){ctx.globalAlpha=(1-j/5)*.6;ctx.beginPath();ctx.arc(x+Math.sin(time*19+j)*3,ry+j*h*.035,1.5,0,Math.PI*2);ctx.fill()}continue}if(!bursts)continue;const t=age-1.6,life=Math.max(0,1-t/2.7);ctx.globalAlpha=life**1.3;ctx.strokeStyle=shot.color;ctx.fillStyle=shot.color;ctx.lineWidth=Math.max(1,w*.0011);if(t<.13){ctx.globalAlpha=(1-t/.13)*.85;ctx.beginPath();ctx.arc(x,y,h*.018*(1+t*15),0,Math.PI*2);ctx.fill();ctx.globalAlpha=life**1.3}
   for(let i=0;i<76;i++){const angle=i*Math.PI*2/76+(shot.seed%7)*.08,speed=Math.min(w*.078,h*.14)*(.70+((i*37+shot.seed)%23)/76),radius=speed*(1-Math.exp(-t*2.1)),older=Math.max(0,t-.12),oldRadius=speed*(1-Math.exp(-older*2.1)),px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius+h*.016*t*t,ox=x+Math.cos(angle)*oldRadius,oy=y+Math.sin(angle)*oldRadius+h*.016*older*older;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(px,py);ctx.stroke();if(i%5===0&&t>.5){ctx.globalAlpha=life*.45*(.6+.4*Math.sin(time*27+i));ctx.beginPath();ctx.arc(px,py,Math.max(.7,w*.001),0,Math.PI*2);ctx.fill();ctx.globalAlpha=life**1.3}}
  }ctx.restore();
 }
 lightEffects(ctx,stage,w,h,time,camera){
  const frame=this.sceneFrame(w,h);
  const bloom=(x,y,rx,ry,color,intensity)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
   const glow=ctx.createRadialGradient(0,0,0,0,0,1);
   glow.addColorStop(0,color);glow.addColorStop(.38,color+'80');glow.addColorStop(1,color+'00');
   ctx.globalAlpha=intensity;ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore();
  };
  ctx.save();ctx.globalCompositeOperation='screen';
  if(stage<3){
   const cycle=(time+stage*8)%29;
   const strength=.28+.72*Math.max(0,Math.sin((cycle-3)/15*Math.PI))**2;
   const sunX=w*(.12+.025*Math.sin(time*.19));
   for(const [offset,width] of [[-.09,.17],[.025,.085],[.12,.125]]){
    const beam=ctx.createLinearGradient(0,0,0,h*.83);
    beam.addColorStop(0,'#fff3bfbb');beam.addColorStop(.45,'#fff3bf55');beam.addColorStop(1,'#fff3bf00');
    ctx.save();ctx.globalAlpha=strength*.72;ctx.filter='blur('+Math.max(2,w*.009)+'px)';
    ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(sunX+w*offset,-h*.02);
    ctx.lineTo(sunX+w*(offset+width*.3),0);ctx.lineTo(sunX+w*(offset+width+.35),h*.83);
    ctx.lineTo(sunX+w*(offset+.26),h*.83);ctx.closePath();ctx.fill();ctx.restore();
   }
   bloom(sunX,h*.04,w*.40,h*.40,'#ffeeb4',strength*.30);
   bloom(sunX+w*.30,frame.floorTop+h*.10,w*.40,h*.19,'#fff0b2',strength*.30);
  }else if(stage===3){
   const {x,y,w:mw,h:mh}=this.shopMiddleFrame,im=this.images.get(this.layers[stage].middle);
   const sx=x+241/im.width*mw,sy=y+319/im.height*mh,sw=129/im.width*mw,sh=102/im.height*mh;
   const pulse=.54+.20*Math.sin(time*3.7)+.10*Math.sin(time*11.3);
   ctx.save();ctx.beginPath();ctx.moveTo(sx-sw*.49,sy-sh*.50);ctx.lineTo(sx+sw*.51,sy-sh*.46);
   ctx.lineTo(sx+sw*.48,sy+sh*.50);ctx.lineTo(sx-sw*.50,sy+sh*.47);ctx.closePath();ctx.clip();
   bloom(sx,sy,sw*.95,sh*.88,'#84dcff',pulse*.60);
   ctx.globalAlpha=.15;ctx.fillStyle='#e9fbff';ctx.fillRect(sx-sw/2,sy-sh/2+(time*.56%1)*sh,sw,Math.max(1,sh*.022));
   ctx.restore();
   bloom(sx,sy,sw*1.5,sh*1.35,'#65cbff',pulse*.34);
   bloom(sx,frame.floorTop+h*.045,sw*1.55,h*.10,'#73ceff',pulse*.28);
  }else if(stage===4){
   const layers=this.layers[stage],im=this.images.get(layers.middle);
   const mh=frame.dh*.5834/layers.middleBaseline,mw=mh*im.width/im.height;
   const x=(w-mw)/2-camera.x*.48,y=frame.y-camera.y*.48;
   const lamps=[[570,412,'#ff5ab8'],[663,427,'#54d8ff'],[766,432,'#ffbf55'],[881,402,'#ff68cb'],[918,441,'#4ccaff'],[1250,407,'#ff66c0'],[1263,440,'#4ed9ff'],[1381,427,'#ffbf55'],[1508,426,'#55d1ff'],[1590,407,'#ff65bf']];
   for(const [i,[lx,ly,color]] of lamps.entries()){
    const px=x+lx/2172*mw,py=y+ly/724*mh;
    const pulse=.28+.11*Math.sin(time*1.35+i*.72)+.045*Math.sin(time*2.9+i);
    if(px < -w*.15 || px > w*1.15)continue;
    bloom(px,py,mw*.069,mh*.14,color,pulse);
    bloom(px,frame.floorTop+h*.034,mw*.072,h*.105,color,pulse*.55);
   }
  }
  ctx.restore();
 }
 namgangWater(ctx,layers,w,h,time,camera){
  const im=this.images.get(layers.water);
  const middle=this.images.get(layers.middle);
  if(!im||!middle)return;
  const frame=this.sceneFrame(w,h);
  const bankScale=frame.dh*.5834/(layers.middleBaseline*middle.height);
  // Extend the opaque water behind both banks and keep image edges outside the view.
  const width=Math.max(w,bankScale*middle.width)*1.12;
  const x=(w-width)/2-camera.x*.48+Math.sin(time*.24)*w*.018;
  const y=frame.y-camera.y*.48;
  ctx.drawImage(im,0,im.height*460/941,im.width,im.height*140/941,
   x,y+365*bankScale,width,185*bankScale);
  this.waterGlints(ctx,w,h,time,camera);
 }
 waterGlints(ctx,w,h,time,camera){const frame=this.sceneFrame(w,h),{scale}=frame,dx=frame.x-camera.x*.48,dy=frame.y-camera.y*.48;ctx.save();ctx.translate(dx,dy);ctx.translate(832*scale,0);ctx.scale(.5834/.6429,.5834/.6429);ctx.translate(-832*scale,0);ctx.scale(scale,scale);ctx.strokeStyle='#ddfbff';ctx.lineWidth=1.4;for(let i=0;i<42;i++){const x=(i*137+time*(3+i%3))%1664,y=438+(i*29)%114;ctx.globalAlpha=.05+.13*Math.max(0,Math.sin(time*1.7+i*1.9));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+i%13,y);ctx.stroke()}ctx.restore()}
 sceneFrame(w,h){const scale=Math.max(w/1664,h/936)*1.08,dw=1664*scale,dh=936*scale,floor=.5834,x=(w-dw)/2,y=Math.max(h-dh,Math.min((h-dh)/2,h*.76-floor*dh));return {scale,dw,dh,x,y,floorTop:y+floor*dh}}
 depthLayer(ctx,file,w,h,camera,factor=1,blur=0,filter='none',drift=0,sceneScale=1){const im=this.images.get(file);if(!im)return;const frame=this.sceneFrame(w,h),{dw,dh}=frame,x=frame.x-camera.x*factor,y=frame.y-camera.y*factor;ctx.save();if(sceneScale!==1){ctx.translate(w/2,frame.y);ctx.scale(sceneScale,sceneScale);ctx.translate(-w/2,-frame.y)}ctx.filter=(blur?`blur(${blur}px) `:'')+filter;if(drift){const shift=drift%dw;for(const offset of [-dw,0,dw])ctx.drawImage(im,x+shift+offset,y,dw,dh)}else{ctx.drawImage(im,x,y,dw,dh)}ctx.restore()}
 wideMiddle(ctx,layers,w,h,camera){const im=this.images.get(layers.middle),frame=this.sceneFrame(w,h),dh=frame.dh*.5834/layers.middleBaseline,dw=dh*im.width/im.height;ctx.drawImage(im,(w-dw)/2-camera.x*.48,frame.y-camera.y*.48,dw,dh)}
 backdrop(ctx,stage,w,h,time=0,camera={x:0,y:0}){this.courtStage=stage;const layers=this.layers[stage];if(layers){this.depthLayer(ctx,layers.far,w,h,camera,.10,0,'saturate(.85) contrast(.91) brightness(1.035)');if(layers.clouds){
 const {dw}=this.sceneFrame(w,h);
 const cloudCamera={x:camera.x,y:camera.y+h*.045/.18};
 this.depthLayer(ctx,layers.clouds,w,h,cloudCamera,.18,0,'contrast(1.12) brightness(1.05)',dw*[.26,.42,.33][stage]+time*(stage===1?15:12));
 }if(stage===4){this.fireworks(ctx,w,h,time);this.droneShow(ctx,w,h,time)}if(stage===1&&layers.water)this.namgangWater(ctx,layers,w,h,time,camera);if(stage===3)this.shopMiddle(ctx,layers,w,h,camera,time);else if(layers.middleWide)this.wideMiddle(ctx,layers,w,h,camera);else this.depthLayer(ctx,layers.middle,w,h,stage===3?{x:camera.x,y:camera.y-h*.018/.48}:camera,.48);if(stage===1&&layers.boat){const boatCamera={x:camera.x*.48-Math.sin(time*.10)*w*.045,y:camera.y*.48-Math.sin(time*1.45)*Math.min(2,h*.003)};this.depthLayer(ctx,layers.boat,w,h,boatCamera,1,0,'none',0,.5834/.6429)}this.groundLayer(ctx,stage,w,h,camera,time);this.lightEffects(ctx,stage,w,h,time,camera);return}
  const im=this.images.get(`assets/courts/stage-${stage+1}.webp`);if(im){const scale=Math.max(w/im.width,h/im.height);ctx.drawImage(im,(w-im.width*scale)/2,(h-im.height*scale)/2,im.width*scale,im.height*scale)}else{ctx.fillStyle='#cce7e4';ctx.fillRect(0,0,w,h)}if(stage===4){if(time%36<13||time%36>27)this.fireworks(ctx,w,h,time);this.droneShow(ctx,w,h,time)}
 }
 shopMiddle(ctx,layers,w,h,camera,time=0){const im=this.images.get(layers.middle),f=this.sceneFrame(w,h),y=Math.max(w<h?h*.09:h*.006,h*.012-camera.y*.48),dh=(f.floorTop-y)/.5834,dw=dh*im.width/im.height,x=(w-dw)/2-camera.x*.48;ctx.drawImage(im,x,y,dw,dh);
 const sheet=this.images.get(layers.spectators);
 if(sheet){
 ctx.save();ctx.translate(x,y);ctx.scale(dw/im.width,dh/im.height);
 const rack=this.images.get(layers.rack);if(rack)ctx.drawImage(rack,1090,217,464,309);
 const pot=this.images.get(layers.pot);if(pot)ctx.drawImage(pot,1366,137,166,99.6);
 const ownerH=156+1.5*Math.sin(time*2.6),cheer=Math.sin(time*6),fanH=250+4*cheer;
 ctx.drawImage(sheet,time%4.7>4.54?627:0,0,627,623,423,451-ownerH,166,ownerH);
 const clap=cheer>0?627:0, fist=Math.sin(time*3.8+.8)>0?627:0;
 ctx.drawImage(sheet,clap,627,300,627,838,529-fanH,270*300/627,fanH);
 ctx.drawImage(sheet,fist+300,627,327,627,838+270*300/627,529-fanH,270*327/627,fanH);
 ctx.restore();
 }
 this.shopSignBounds={x:x+642/im.width*dw,y,w:392/im.width*dw,h:192/im.height*dh};this.shopMiddleFrame={x,y,w:dw,h:dh}}
 surface(stage){return this.images.get(courtSurfaces[stage])}
 floorReflection(ctx,stage,w,h,y,dh,camera,time){
  const layer=this.layers[stage],im=this.images.get(layer.reflection||layer.middle);if(!im)return;
  const night=stage===4,frame=this.sceneFrame(w,h);
  const baseline=night?layer.middleBaseline:.5834;
  const top=night?frame.y-camera.y*.48:Math.max(w<h?h*.09:h*.006,h*.012-camera.y*.48);
  const height=night?frame.dh*.5834/baseline:(frame.floorTop-top)/baseline;
  const width=height*im.width/im.height,left=(w-width)/2-camera.x*.48;
  const count=night?42:14,depth=Math.min(baseline,dh/height*(night?1.32:1.15));
  ctx.save();ctx.translate(0,y);ctx.scale(1,-1);
  for(let i=0;i<count;i++){
   const t=i/count,offset=night?(Math.sin(i*1.8+time*3)+Math.cos(i*.7-time*2))*w*(.001+t*.004):0;
   ctx.globalAlpha=night?(.79-.47*t)*(.94+.06*Math.sin(i*4+time*3)):.23*(1-t);
   const sy=im.height*(baseline-(night?0:.022)-depth*(i+1)/count);
   ctx.drawImage(im,0,Math.max(0,sy),im.width,im.height*depth/count,left+offset,-dh*(i+1)/count,width,dh/count+.75);
  }
  ctx.restore()
 }
 medalGlint(ctx,x,y,size,offset=0){
  const t=performance.now()/1000+offset;
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,size*.445,0,Math.PI*2);ctx.clip();ctx.rotate(.32);
  const u=((t*.65)%1*2.4-1.2)*size,g=ctx.createLinearGradient(u,0,u+size*.25,0);
  g.addColorStop(0,'#fffde900');g.addColorStop(.5,'#fffde9d0');g.addColorStop(1,'#fffde900');
  ctx.fillStyle=g;ctx.fillRect(u,-size,size*.25,size*2);ctx.restore()
 }
 groundLayer(ctx,stage,w,h,camera,time=0){
 if(stage>0){
  const f=this.sceneFrame(w,h),y=f.floorTop-camera.y-1,dh=h-y+10+(this.portraitGroundExtra||0);
  ctx.drawImage(this.surface(stage),-36-camera.x,y,w+72,dh);
  if(stage>=3)this.floorReflection(ctx,stage,w,h,y,dh,camera,time);
  return;
 }
const layers=this.layers[stage],im=this.images.get(layers.court),frame=this.sceneFrame(w,h),source=[.6876,.6429,.7439,.5834,.6451][stage],sy=Math.ceil(source*im.height);ctx.drawImage(im,0,sy,im.width,im.height-sy,frame.x-camera.x,frame.floorTop-camera.y,frame.dw,frame.dh*(1-.5834)+(this.portraitGroundExtra||0))}
 foregroundPart(file,side,bottom){
  this.foregroundParts??=new Map();const key=file+side+bottom;if(this.foregroundParts.has(key))return this.foregroundParts.get(key);const im=this.images.get(file),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const pixels=g.getImageData(0,0,c.width,c.height).data,x0=side===3?0:side===2?Math.floor(c.width*.25):side?Math.floor(c.width/2):0,x1=side===3?c.width:side===2?Math.floor(c.width*.75):side?c.width:Math.floor(c.width/2),y0=bottom?(/foreground-(wide|center)/.test(file)?0:Math.floor(c.height*(file.includes('stage-3-foreground.webp')?.43:.55))):0,y1=bottom?c.height:file.includes('foreground-bulbs')?c.height:Math.floor(c.height*.45);let left=x1,right=x0,top=y1,foot=y0;
  for(let y=y0;y<y1;y++){let count=0,lo=x1,hi=x0;for(let x=x0;x<x1;x++)if(pixels[(y*c.width+x)*4+3]>48){count++;lo=Math.min(lo,x);hi=Math.max(hi,x)}if(count>=4){top=Math.min(top,y);foot=Math.max(foot,y);left=Math.min(left,lo);right=Math.max(right,hi)}}
  const part=right>left&&foot>top?{x:left,y:top,w:right-left+1,h:foot-top+1}:null;this.foregroundParts.set(key,part);return part;
 }
 // Cache only the blurred sprite. Camera, breathing, sway and lamp intensity stay live.
 softPart(ctx,im,sx,sy,sw,sh,x,y,w,h,blur){
  const key=[sx,sy,sw,sh,w,h,blur].join('/');
  const cache=this.softParts??=new WeakMap();
  let entries=cache.get(im);
  if(!entries){entries=new Map();cache.set(im,entries)}
  let tile=entries.get(key);
  const pad=Math.ceil(blur*3);
  if(!tile){
   if(entries.size>=8)entries.clear();
   tile=document.createElement('canvas');
   tile.width=Math.ceil(w)+pad*2;tile.height=Math.ceil(h)+pad*2;
   const c=tile.getContext('2d');c.filter='blur('+blur+'px)';
   c.drawImage(im,sx,sy,sw,sh,pad,pad,w,h);entries.set(key,tile);
  }
  ctx.drawImage(tile,x-pad,y-pad);
 }
 foreground(ctx,stage,w,h,time,camera={x:0,y:0},partMode="all"){
  const layers=this.layers[stage];if(!layers)return;const im=this.images.get(layers.foreground),blur=h*.003,motion=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1,swayX=Math.sin(time*.48+stage*.9)*w*.021*motion,swayY=Math.sin(time*.63+stage)*h*.009*motion;
  for(const side of [0,1])for(const bottom of [false,true]){if(partMode==="top"&&bottom||partMode==="bottom"&&!bottom)continue;if(!bottom&&layers.foregroundTop)continue;const file=bottom?(layers.foregroundBottom||layers.foreground):(layers.canopy||layers.foreground),source=this.images.get(file),ownPart=this.foregroundPart(file,side,bottom),mirror=stage===1&&side===1&&!bottom&&!ownPart,part=mirror?this.foregroundPart(file,0,false):ownPart;if(!part)continue;const targetH=bottom?Math.min(h*(stage<2?.36:.29),w*(stage<2?.61:.49)):Math.min(h*(stage===1?.43:stage===0?.36:.27),w*(stage===1?.55:stage===0?.46:.37),w*(stage===1?.45:stage===0?.40:.31)/(part.w/part.h)),ratio=part.w/part.h,dh=bottom?Math.max(targetH+h*.07,w*(stage===2?.60:stage<2?.53:.44)/ratio):targetH,dw=dh*ratio*(mirror?.9:1),overscan=bottom?w*(stage===0?.055:stage===1?.08:.105):w*.009,shift=-camera.x*(bottom?3.8:2.2)+swayX*(bottom?1:.55),x=bottom?(side?w-dw+overscan:-overscan)+shift:side?Math.max(w-dw+overscan,w-dw+shift):Math.min(-overscan,shift),y=bottom?h-targetH+h*.018-camera.y*3.2+swayY:-Math.min(h*.006,w*.009)-Math.min(3,Math.abs(camera.y)*.3)+swayY*.05;ctx.save();if(mirror){ctx.translate(x+dw,y);ctx.scale(-1,1);this.softPart(ctx,source,part.x,part.y,part.w,part.h,0,0,dw,dh,blur)}else this.softPart(ctx,source,part.x,part.y,part.w,part.h,x,y,dw,dh,blur);ctx.restore()}
  if(partMode!=="bottom"&&layers.foregroundTop){const source=this.images.get(layers.foregroundTop),boxes=[[104,88,142,214],[532,203,144,210],[989,173,144,210],[1425,80,144,214]],xs=w<h?[.06,.22,.78,.94]:[.09,.31,.69,.91],bulbH=Math.min(w*.14,h*.22);ctx.save();const lamps=boxes.map((box,i)=>({box,x:xs[i]*w-camera.x*.8+swayX*.22,y:h*(i===1||i===2?.025:.005)+swayY*.12}));ctx.strokeStyle='#242227';ctx.lineWidth=Math.max(2,w*.003);ctx.beginPath();ctx.moveTo(-10,-2);for(const p of lamps){ctx.quadraticCurveTo(p.x-w*.07,p.y+h*.035,p.x,p.y+2)}ctx.quadraticCurveTo(w-w*.03,h*.01,w+10,-2);ctx.stroke();for(const [i,p] of lamps.entries()){const [sx,sy,sw,sh]=p.box,bw=bulbH*sw/sh;this.softPart(ctx,source,sx,sy,sw,sh,p.x-bw/2,p.y,bw,bulbH,blur);const gx=p.x,gy=p.y+bulbH*.68,r=bulbH*.99,g=ctx.createRadialGradient(gx,gy,0,gx,gy,r);const hue=42+10*Math.sin(time*.73+i*1.5),pulse=.58+.32*Math.sin(time*2+i*1.7)+.09*Math.sin(time*6+i);g.addColorStop(0,'hsla('+hue+', 100%, 83%, '+pulse+')');g.addColorStop(.4,'hsla('+hue+', 100%, 65%, '+pulse*.42+')');g.addColorStop(1,'hsla('+hue+', 100%, 60%, 0)');ctx.save();ctx.globalCompositeOperation="screen";ctx.fillStyle=g;ctx.fillRect(gx-r,gy-r,r*2,r*2);ctx.translate(gx,gy+bulbH*.58);ctx.scale(1,1.65);const spill=ctx.createRadialGradient(0,0,0,0,0,r);spill.addColorStop(0,'hsla('+hue+', 100%, 70%, '+pulse*.32+')');spill.addColorStop(1,'hsla('+hue+', 100%, 70%, 0)');ctx.fillStyle=spill;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()}ctx.restore()}
  if(partMode!=="top"&&layers.foregroundCenter){const part=this.foregroundPart(layers.foregroundCenter,2,true);if(part){const center=this.images.get(layers.foregroundCenter),dh=Math.min(h*(stage===2?.13:.27),w*(stage===2?.17:.35)),dw=dh*part.w/part.h;ctx.save();this.softPart(ctx,center,part.x,part.y,part.w,part.h,(w-dw)/2-camera.x*3.2+swayX,(stage===2?h-dh*.82:h-Math.min(h*.20,w*.23)+h*.025)-camera.y*3.2+swayY,dw,dh,blur);ctx.restore()}}
 }


 actorAspect(id){const meta=id==='powerduk'?this.frames[id].left:this.frames[id],r=meta.frames[0];return this.actorScale(id)*(id==='hamo'?r.w*.61/255:id==='ayo'?r.w*.61/275:r.w/r.h)}
 actorScale(id){return id==='kimsimin'?1.42:id==='nongae'?1.15:1}
 actor(ctx,id,x,y,height,frame=0,{facing=1,alpha=1,bob=0,tilt=0,squash=1,dim=false,run=-1,rotation=0,flash=0,effectTint=0,statue=false,medalRank=0}={}){
  const original=this.frames[id];if(!original)return;height*=this.actorScale(id);const now=performance.now()/1000,seed=[...id].reduce((n,c)=>n+c.charCodeAt(0),0),resting=frame===0&&run<0,direction=id==='powerduk'?(facing>0?'right':'left'):null,base=direction?original[direction]||original.left:original;
  let meta=run>=0&&original.run?original.run:base;let selected=run>=0&&original.run?run%meta.frames.length:Math.min(frame,meta.frames.length-1);
  const blinkPeriod=3.7+(seed%13)*.13,blink=!statue&&(now+seed*.017)%blinkPeriod>blinkPeriod-.13;
  if(resting&&blink&&base.blink){meta=base.blink;selected=0}
  let im=this.images.get('assets/characters/'+meta.file),r=meta.frames[selected]||meta.frames[0];if(!im)return;
  const idleHeight=original.frames[0].h,baseScale=id==='powerduk'?height/base.frames[0].h:(id==='hamo'||id==='ayo'?height*.61/(id==='hamo'?255:275):height/idleHeight),normalizer=meta===original.run?idleHeight/(meta.frames.reduce((n,r)=>n+r.h,0)/meta.frames.length):meta===base.blink?base.frames[0].h/r.h:1,scale=baseScale*normalizer,flip=id==='powerduk'?1:facing/(characters[id]?.base||1);
  if(resting){bob=0;if(id!=='powerduk'&&!statue)squash*=1-Math.sin(now*2.05+seed)*.014;else squash=1}
  ctx.save();ctx.globalAlpha=alpha;ctx.filter=statue?'grayscale(1) sepia(1) saturate(3.6) contrast(1.25) brightness(1.12)':flash>0?`brightness(${1+flash*1.7}) saturate(1.1)` : ({
   1:'sepia(.68) saturate(2.5)',
   4:'sepia(.78) saturate(2.5) hue-rotate(246deg)',
   8:'sepia(.78) saturate(2.1) hue-rotate(151deg)',
   16:'sepia(.75) saturate(2.1) hue-rotate(132deg) brightness(1.15)',
   32:'sepia(.60) saturate(2.4) hue-rotate(323deg)',
   64:'sepia(.74) saturate(2.5) hue-rotate(55deg)'
  })[effectTint]||(dim?'saturate(.75) brightness(.9)':'none');ctx.translate(x,y+bob);if(rotation){ctx.translate(0,-height*.5);ctx.rotate(rotation);ctx.translate(0,height*.5)}ctx.rotate(tilt);ctx.scale(flip*squash,1/squash);ctx.drawImage(im,r.x,r.y,r.w,r.h,-r.w*scale/2,-r.h*scale,r.w*scale,r.h*scale);
  if(!statue&&(medalRank||this.masterOutfits?.[id])){
   const anchorKey=direction??(run>=0?'run'+selected:String(frame));
   const savedPosition=this.medalPositions?.[id]??defaultMedalPositions[id],position=savedPosition?.[anchorKey];
   const [anchorX,anchorY]=savedPosition?.offset?this.medalAnchor(id,anchorKey):position?.center??position??this.medalAnchor(id,anchorKey);
   const [offsetX,offsetY]=savedPosition?.offset??[0,0];
   const size=Math.max(7,height*(direction?.105:.12));
   const rank=medalRank||this.masterOutfits[id];
   const medal=this.images.get(rank>=5?collectionMedalPath(rank):'assets/brand/medal-'+id+'.webp');
   if(medal){
    ctx.save();ctx.filter=trophyFinish[rank]??'none';
    const reference=direction?original.left.frames[0]:original.frames[0];
    ctx.translate((anchorX-.5)*r.w*scale+offsetX*(direction==='right'?-1:1)*reference.w*baseScale,
     -(1-anchorY)*r.h*scale+offsetY*reference.h*baseScale+(direction||position?.center&&!savedPosition?.offset?0:size*.70));
    ctx.drawImage(medal,-size/2,-size/2,size,size);ctx.restore();if(rank>=4){
    ctx.save();ctx.translate((anchorX-.5)*r.w*scale+offsetX*(direction==='right'?-1:1)*reference.w*baseScale,-(1-anchorY)*r.h*scale+offsetY*reference.h*baseScale+(direction||position?.center&&!savedPosition?.offset?0:size*.70));
    const clock=performance.now()/1000;ctx.beginPath();ctx.arc(0,0,size*.46,0,Math.PI*2);ctx.clip();ctx.rotate(.32);ctx.fillStyle='rgba(255,255,240,.64)';ctx.fillRect(((clock*.65)%1*2.4-1.2)*size,-size,size*.17,size*2);
    for(let i=0;i<4;i++){const p=Math.max(0,Math.sin(clock*4+i*4))**5*size*.18;ctx.rotate(1.6);ctx.fillStyle='#fffbe7';ctx.fillRect(size*.33-p,-.8,p*2,1.6);ctx.fillRect(size*.33-.8,-p,1.6,p*2)}ctx.restore();}
   }
  }
  ctx.restore();
 }
 icon(canvas,id){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,original=this.frames[id],meta=id==='powerduk'?original.left:original,im=this.images.get('assets/characters/'+meta.file),r=meta.frames[0];c.clearRect(0,0,w,h);if(!im)return;const fraction={hamo:.61,ayo:.66,oso:.68,nongae:.48,kimsimin:.56,powerduk:1}[id],rh=r.h*fraction,rw=r.w;const sx=r.x+(r.w-rw)/2,sy=r.y;const scale=Math.min(w*.94/rw,h*.94/rh);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,sx,sy,rw,rh,(w-rw*scale)/2,(h-rh*scale)/2,rw*scale,rh*scale)}
 stageTrophies(ctx,items,w,h,camera,age,visibleFloor=Infinity){
  if(!items.length)return;
  const baseY=Math.min(visibleFloor,this.sceneFrame(w,h).floorTop+h*.08)-(camera?.y??0)*.55;
  const team=items.find(item=>item.rank>=5);
  const earned=items.filter(item=>item.rank<5);
  const pairOnBothSides=Boolean(team)&&this.courtStage>0;
  const regular=pairOnBothSides?earned.flatMap(item=>[item,item]):earned;
  const centerWidth=w*.35;
  const gap=Math.min(w*.016,h*.04);
  const sideCount=Math.ceil(regular.length/2);
  const spacing=team?Math.min(w*.14,h*.24,(w*.44-centerWidth/2-gap)/Math.max(1,sideCount)):
   Math.min(w*.15,h*.24,w*.78/Math.max(1,regular.length));
  if(team)this.trophy(ctx,team.id,w,h,camera,regular.length?-1:age,Infinity,team.rank,baseY,w/2,h*.26,centerWidth);
  const hamoCount=regular.filter(item=>item.id==='hamo').length;
  const hasPair=hamoCount>0&&regular.some(item=>item.id==='ayo');
  for(const [i,{id,rank}] of regular.entries()){
   let x=w/2+(i-(regular.length-1)/2)*spacing;
   if(team){
    const left=hasPair?id==='hamo':i%2===0;
    const slot=hasPair?(left?i:i-hamoCount):Math.floor(i/2);
    x=w/2+(left?-1:1)*(centerWidth/2+gap+(slot+.5)*spacing);
   }
   this.trophy(ctx,id,w,h,camera,i===regular.length-1?age:-1,Infinity,rank,baseY,x,h*.19,spacing*.88);
  }
 }
 trophy(ctx,id,w,h,camera={x:0,y:0},age=-1,visibleFloor=Infinity,rank=4,baseY=this.sceneFrame(w,h).floorTop-camera.y*.55,baseX=w/2,size=Math.min(w*.15,h*.24),maxWidth){
  const image=this.images.get(rank>=5?collectionTrophyPath(rank):'assets/brand/trophy-'+id+'.webp');
  if(!image)return;
  const x=baseX-camera.x*.55,y=Math.min(visibleFloor,baseY);
  const aspect=image.width/image.height;
  const height=Math.min(size,(maxWidth??(rank>=5?w*.52:Infinity))/aspect);
  const width=height*aspect,top=y-height;
  ctx.save();
  ctx.beginPath();ctx.ellipse(x,y,width*.34,size*.038,0,0,Math.PI*2);
  ctx.fillStyle='#30251748';ctx.fill();
  ctx.save();ctx.filter=trophyFinish[rank]??'none';ctx.drawImage(image,x-width/2,top,width,height);ctx.restore();
  if(rank===4||rank===6||rank===7){
   const phase=(performance.now()/1000+x*.003+rank*.37)%4;
   if(phase<1.12){
    const layer=this.trophySweepLayer??=document.createElement('canvas');
    const sw=Math.ceil(width),sh=Math.ceil(height);
    if(layer.width!==sw||layer.height!==sh){layer.width=sw;layer.height=sh;}
    const sweep=layer.getContext('2d');
    sweep.clearRect(0,0,sw,sh);
    sweep.drawImage(image,0,0,sw,sh);
    const pos=sw*(-.44+1.88*phase/1.12);
    const glow=sweep.createLinearGradient(pos-sw*.19,sh*.68,pos+sw*.19,sh*.25);
    const color=rank===4?'#ffe08b':rank===6?'#bba0ff':'#b9f4ff';
    for(const [at,shade] of [[0,'#fff0'],[.31,color+'24'],[.48,'#fffbe3bc'],[.56,'#ffffff74'],[.72,color+'24'],[1,'#fff0']])glow.addColorStop(at,shade);
    sweep.globalCompositeOperation='source-in';
    sweep.fillStyle=glow;sweep.fillRect(0,0,sw,sh);
    sweep.globalCompositeOperation='source-over';
    ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(layer,x-width/2,top,width,height);ctx.restore();
   }
  }
  if(rank===4||rank===6||rank===7){
   const time=performance.now()/1000;
   const colors=rank===4?['#fff4b1','#ffd754']:rank===6?['#d1c0ff','#71ddff']:['#fff','#ffc6ee','#bbfaff','#fff4ae'];
   for(let i=0;i<colors.length;i++){
    const beat=(time*.68+i*.31+x*.001)%1;
    const glow=Math.max(0,1-Math.abs(beat-.26)*5)**2;
    if(!glow)continue;
    const px=x+width*(i%2?-.19:.20),py=top+height*(.31+i*.11);
    const radius=height*(.04+.045*glow);
    ctx.save();ctx.translate(px,py);ctx.globalAlpha*=glow*.9;ctx.fillStyle=colors[i];
    ctx.shadowColor=colors[i];ctx.shadowBlur=radius*.85;
    ctx.beginPath();ctx.moveTo(0,-radius);ctx.lineTo(radius*.18,-radius*.18);ctx.lineTo(radius*.7,0);
    ctx.lineTo(radius*.18,radius*.18);ctx.lineTo(0,radius);ctx.lineTo(-radius*.18,radius*.18);
    ctx.lineTo(-radius*.7,0);ctx.lineTo(-radius*.18,-radius*.18);ctx.closePath();ctx.fill();
    ctx.restore();
   }
  }
  if(age>=0){
   const colors=['#ff2424','#ffdb00','#0068ff','#00bc39','#f400bc'];
   const unit=Math.min(w,h)*.013;
   for(let i=0;i<40;i++){
    const drift=((age*(.17+(i%7)*.014)+(i*61%109)/109)%1.16)-.08;
    const px=w*((i*37%101)/101)+Math.sin(age*1.8+i)*w*.022,py=h*drift;
    const width=unit*(.56+(i%4)*.18),thickness=width*(.46+.39*Math.abs(Math.cos(age*3+i)));
    ctx.save();ctx.globalAlpha=1;ctx.translate(px,py);ctx.rotate(i+age*(i%2?2.4:-2.4));
    ctx.fillStyle=colors[i%colors.length];ctx.strokeStyle='#fff4d6';ctx.lineWidth=Math.max(1,unit*.12);
    ctx.fillRect(-width/2,-thickness/2,width,thickness);
    ctx.strokeRect(-width/2,-thickness/2,width,thickness);ctx.restore();
   }
  }
  ctx.restore();
 }
 portrait(canvas,id,time=0,frame=0,facing=1){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);canvas.dataset.character=id;this.actor(c,id,w/2,h*.94,Math.min(h*.84,h*.90/this.actorScale(id)),frame,{facing,bob:Math.sin(time*2)*2})}
 worldY(value,w,h){return w<h?h*.70+(value-274)*w/432:value/304*h}
 courtGeometry(w,h){const frame=this.sceneFrame(w,h),portrait=w<h,near=portrait?.735:.935,back=Math.max(portrait?.56:.725,(frame.floorTop+h*.035)/h);return {nearLeft:{x:w*.035,y:h*near},nearRight:{x:w*.965,y:h*near},farLeft:{x:w*.15,y:h*back},farRight:{x:w*.92,y:h*back},nearCenter:{x:w*.5,y:h*near},farCenter:{x:w*(portrait?.60:.535),y:h*back}}}
 court(ctx,w,h){const g=this.courtGeometry(w,h),line=(points)=>{ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(const point of points.slice(1))ctx.lineTo(point.x,point.y);ctx.stroke()},between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});ctx.save();ctx.strokeStyle='#fff9e7ef';ctx.lineWidth=Math.max(2,w*.0024);ctx.lineJoin='round';line([g.nearLeft,g.nearRight,g.farRight,g.farLeft,g.nearLeft]);ctx.lineWidth=Math.max(1.5,w*.0018);line([g.nearCenter,g.farCenter]);ctx.globalAlpha=.58;line([between(g.nearLeft,g.nearCenter,2/3),between(g.farLeft,g.farCenter,2/3)]);line([between(g.nearCenter,g.nearRight,1/3),between(g.farCenter,g.farRight,1/3)]);ctx.restore()}
 netGeometry(w,h){const court=this.courtGeometry(w,h),frontBottom=court.nearCenter,backBottom=court.farCenter,frontTop={x:frontBottom.x,y:frontBottom.y-Math.min(h*(.935-176/304),w*.23)},backTop={x:backBottom.x,y:backBottom.y-Math.min(h*.275,w*.195)},clothEnd=(top,bottom)=>({x:top.x,y:top.y+(bottom.y-top.y)*.42});return {frontTop,backTop,frontBottom,backBottom,frontMeshBottom:clothEnd(frontTop,frontBottom),backMeshBottom:clothEnd(backTop,backBottom)}}
 net(ctx,w,h){const {frontTop,backTop,frontBottom,backBottom,frontMeshBottom,backMeshBottom}=this.netGeometry(w,h),mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}),segment=(a,b)=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()};ctx.save();ctx.fillStyle=w<h?'#769b9b40':'#8aaba71f';ctx.beginPath();ctx.moveTo(frontTop.x,frontTop.y);ctx.lineTo(backTop.x,backTop.y);ctx.lineTo(backMeshBottom.x,backMeshBottom.y);ctx.lineTo(frontMeshBottom.x,frontMeshBottom.y);ctx.closePath();ctx.fill();ctx.strokeStyle='#527873bd';ctx.lineWidth=Math.max(.8,w*(w<h?.0036:.00065));for(let i=0;i<=6;i++)segment(mix(frontTop,frontMeshBottom,i/6),mix(backTop,backMeshBottom,i/6));for(let i=0;i<=9;i++)segment(mix(frontTop,backTop,i/9),mix(frontMeshBottom,backMeshBottom,i/9));ctx.strokeStyle='#325d63';ctx.lineWidth=Math.max(4,w*(w<h?.009:.004));segment({x:frontTop.x,y:frontTop.y-8},{x:frontBottom.x,y:frontBottom.y+2});ctx.lineWidth=Math.max(3,w*(w<h?.007:.0027));segment({x:backTop.x,y:backTop.y-6},{x:backBottom.x,y:backBottom.y+2});ctx.strokeStyle='#dce7d8';ctx.lineWidth=Math.max(1,w*.0011);segment({x:frontTop.x-1,y:frontTop.y-7},{x:frontBottom.x-1,y:frontBottom.y+1});segment({x:backTop.x-1,y:backTop.y-5},{x:backBottom.x-1,y:backBottom.y+1});ctx.strokeStyle='#fff9e3';ctx.lineWidth=Math.max(3,w*(w<h?.008:.0033));segment(frontTop,backTop);ctx.lineWidth=Math.max(1.3,w*.001);segment(frontMeshBottom,backMeshBottom);ctx.restore()}

 volleyballTexture(){
  if(this.volleyball)return this.volleyball;const size=256,c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),image=g.createImageData(size,size),palette=[[250,249,237],[42,115,191],[249,201,60]],yaw=.62,pitch=-.42;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const nx=(x+.5-size/2)/(size/2-1),ny=(y+.5-size/2)/(size/2-1),d=nx*nx+ny*ny;if(d>1)continue;const nz=Math.sqrt(1-d),qx=Math.cos(yaw)*nx+Math.sin(yaw)*nz,qz0=-Math.sin(yaw)*nx+Math.cos(yaw)*nz,qy=Math.cos(pitch)*ny-Math.sin(pitch)*qz0,qz=Math.sin(pitch)*ny+Math.cos(pitch)*qz0,v=[qx,qy,qz],abs=v.map(Math.abs),face=abs.indexOf(Math.max(...abs)),major=abs[face],axis=face===0?qy/major:face===1?qz/major:qx/major,t=Math.min(.99999,Math.max(0,(axis+1)/2)),panel=Math.floor(t*3),stripe=Math.abs(t*3-Math.round(t*3)),sorted=abs.slice().sort((a,b)=>b-a),seam=stripe<.018||sorted[0]-sorted[1]<.012;const color=seam?[73,100,123]:palette[(panel+face+(v[face]<0?1:0))%3],shade=.79+.19*nz-.07*nx-.09*ny,i=(y*size+x)*4;for(let j=0;j<3;j++)image.data[i+j]=Math.min(255,color[j]*shade);image.data[i+3]=Math.min(255,(1-Math.sqrt(d))*size*255)}
  g.putImageData(image,0,0);this.volleyball=c;return c;
 }
 ballRadius(w,h){return 2*Math.min(w*.022,h*.035)}
 trackImpact(core,time){
  if(classic)return;
  const x=core.get(3,0),y=core.get(4,0),prev=this.motion;
  if(core.get(17,0)){this.motion=null;this.surfaceAt=-Infinity;return}
  const dx=prev?x-prev.x:0,dy=prev?y-prev.y:0;
  const hits=core.get(14,0)+core.get(14,1);
  this.motion={x,y,dx,dy,hits};
  if(!prev||hits!==prev.hits||Math.abs(dx)>42||Math.abs(dy)>42){this.surfaceAt=-Infinity;return}
  const net=Math.abs(prev.x-216)<25&&prev.y>176;
  const wall=dx*prev.dx<0&&(net||prev.x<20+Math.abs(prev.dx)+2||prev.x>430-Math.abs(prev.dx));
  const flat=(prev.y<252&&y===252)||(dy*prev.dy<0&&(net||prev.y<=Math.abs(prev.dy)+1));
  if(!wall&&!flat)return;
  this.surfaceAt=time;
  this.surfaceStrength=(wall?-1:1)*Math.min(.48,.10+Math.abs(wall?prev.dx:prev.dy)*.014);
 }
 strikeBall(ctx,age,strength,x,y,...args){
  if(classic||!(age>=0&&age<.26))return this.ball(ctx,x,y,...args);
  const wave=age<.055?1:age<.145?.74*Math.cos((age-.055)*Math.PI/.09)+.26:
   -.48*(1+Math.cos(Math.PI*(age-.145)/.115))/2;
  const scale=strength<0?1/(1-strength*wave):1+strength*wave;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,1/scale);ctx.translate(-x,-y);
  this.ball(ctx,x,y,...args);ctx.restore();
 }
 ball(ctx,x,y,r,angle=0,power=false,tint='#eaa155',golden=false){
  ctx.save();ctx.translate(x,y);if(power){const glow=ctx.createRadialGradient(0,0,r*.4,0,0,r*2.5);glow.addColorStop(0,tint+'aa');glow.addColorStop(1,tint+'00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*2.5,0,Math.PI*2);ctx.fill()}
  ctx.save();ctx.rotate(angle);const skin=this.ballCharacter&&this.images.get('assets/brand/orb-'+this.ballCharacter+'.webp');ctx.drawImage(skin||this.volleyballTexture(),-r,-r,r*2,r*2);ctx.restore();if(power){ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();ctx.globalCompositeOperation='color';if(golden){
   const offset=Math.sin(angle*8)*r*.72;
   const aurora=ctx.createLinearGradient(-r+offset,-r,r+offset,r);
   for(const [stop,color] of [[0,tint],[.24,'#f1a626'],[.44,'#fff6ab'],[.61,tint],[.82,'#ffd347'],[1,tint]])aurora.addColorStop(stop,color);
   ctx.fillStyle=aurora;
  }else ctx.fillStyle=tint;
  ctx.fillRect(-r,-r,r*2,r*2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.34;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()}const shine=ctx.createRadialGradient(-r*.37,-r*.4,r*.02,0,0,r);shine.addColorStop(0,'#ffffff55');shine.addColorStop(.5,'#ffffff00');shine.addColorStop(1,'#19365728');ctx.fillStyle=shine;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#54778b';ctx.lineWidth=Math.max(1,r*.025);ctx.stroke();ctx.restore()
 }

 iceCourt(ctx,w,h,side){
  const g=this.courtGeometry(w,h);
  const corners=side?[g.nearCenter,g.nearRight,g.farRight,g.farCenter]:[g.nearLeft,g.nearCenter,g.farCenter,g.farLeft];
  ctx.save();ctx.beginPath();ctx.moveTo(corners[0].x,corners[0].y);
  for(const point of corners.slice(1))ctx.lineTo(point.x,point.y);
  ctx.closePath();ctx.clip();
  const top=g.farCenter.y,bottom=g.nearCenter.y;
  const sheen=ctx.createLinearGradient(0,top,0,bottom);
  sheen.addColorStop(0,'#d5fbff');sheen.addColorStop(.37,'#70bde2');sheen.addColorStop(.68,'#368ebb');sheen.addColorStop(1,'#a1e8fc');
  ctx.fillStyle=sheen;ctx.fillRect(0,top,w,bottom-top);
  for(let i=0;i<5;i++){
   const y=top+(bottom-top)*(.16+i*.17);
   ctx.fillStyle=i%2?'#d5ffff55':'#edfaff88';
   ctx.beginPath();ctx.moveTo(0,y+w*.09);ctx.lineTo(w,y-w*.08);ctx.lineTo(w,y-w*.069);ctx.lineTo(0,y+w*.12);ctx.closePath();ctx.fill();
  }
  for(let i=0;i<24;i++){
   const x=w*(i*73%101)/100,y=top+(bottom-top)*(i*19%41)/40;
   const length=w*(.025+(i%5)*.013);
   ctx.strokeStyle=i%3===0?'#33779992':'#edfbffba';
   ctx.lineWidth=i%3===0?1.2:2;
   ctx.beginPath();ctx.moveTo(x-length,y);ctx.lineTo(x,y-length*.08);ctx.lineTo(x+length*.53,y+length*.1);ctx.stroke();
   if(i%3===0){ctx.beginPath();ctx.moveTo(x,y-length*.08);ctx.lineTo(x+length*.14,y-length*.26);ctx.lineTo(x+length*.52,y-length*.32);ctx.stroke();}
  }
  ctx.restore();
 }
 iceShatter(ctx,w,h,side,age){
  if(!(age>=0&&age<1.05))return;
  const g=this.courtGeometry(w,h);
  const left=side?g.nearCenter:g.nearLeft,right=side?g.nearRight:g.nearCenter;
  const farLeft=side?g.farCenter:g.farLeft,farRight=side?g.farRight:g.farCenter;
  ctx.save();
  const life=1-age/1.05;
  ctx.globalAlpha=life;
  if(age<.18){
   ctx.save();ctx.globalAlpha=1-age/.18;ctx.fillStyle='#dcfbff';
   ctx.beginPath();ctx.moveTo(left.x,left.y);ctx.lineTo(right.x,right.y);ctx.lineTo(farRight.x,farRight.y);ctx.lineTo(farLeft.x,farLeft.y);ctx.closePath();ctx.fill();ctx.restore();
  }
  for(let i=0;i<46;i++){
   const u=(i*17%37)/36,v=(i*23%41)/40;
   const nearX=left.x+(right.x-left.x)*u,farX=farLeft.x+(farRight.x-farLeft.x)*u;
   const x=farX+(nearX-farX)*v+(u-.5)*w*.74*age;
   const y=g.farCenter.y+(g.nearCenter.y-g.farCenter.y)*v-h*(.52+v*.38)*age+h*.55*age*age;
   const size=Math.min(w,h)*(.016+(i%6)*.009)*(1-age*.52);
   ctx.save();ctx.translate(x,y);ctx.rotate(i+age*(i%2?9:-9));
   ctx.beginPath();ctx.moveTo(-size,-size*.28);ctx.lineTo(size*.75,-size*.64);ctx.lineTo(size*.36,size*.83);ctx.closePath();
   ctx.fillStyle=i%3?'#82dffb':'#effcff';ctx.fill();
   ctx.strokeStyle='#276790';ctx.lineWidth=2.8;ctx.stroke();ctx.strokeStyle='#e9fcff';ctx.lineWidth=1.1;ctx.stroke();ctx.restore();
  }
  ctx.restore();
 }
 goldenKnockback(core,elapsed){
  const side=core.get(20,0);
  const points=[[core.get(26,0),core.get(28,0)],[side?400:32,135],[side?305:127,32],[side?248:184,150],[side?324:108,244]];
  const progress=Math.max(0,Math.min(8,elapsed*8/66));
  const segment=Math.min(7,Math.floor(progress));
  const part=progress-segment;
  const from=segment===0?points[0]:points[1+(segment-1)%4],to=points[1+segment%4];
  return [from[0]+(to[0]-from[0])*part,from[1]+(to[1]-from[1])*part];
 }
 superRicochet(core,tick,w=432,h=304,impact=null){
  const owner=core.get(19,0);
  const reflect=(position,min,max)=>{
   const span=max-min,offset=((position-min)%(2*span)+2*span)%(2*span);
   return min+(offset>span?2*span-offset:offset);
  };
  const radius=this.ballRadius(w,h)*1.1;
  // Reflect in display pixels so that the camera aspect ratio cannot flatten the shot.
  const unitY=this.worldY(1,w,h)-this.worldY(0,w,h),originY=this.worldY(0,w,h);
  const floor=this.worldY(274,w,h)-radius;
  const x=Math.max(radius,Math.min(w-radius,core.get(26,0)*w/432));
  const y=!classic&&core.get(28,0)>=244?floor:Math.max(radius,Math.min(floor,this.worldY(core.get(28,0),w,h)));
  const key=[core.get(21,0),owner,x,y,w,h].join('/');
  if(this.bounceKey!==key){
   this.bounceKey=key;
   // Travel in court spans, independent of the display aspect ratio.
   const routes=[[3.65,3.15],[3.3,3.85],[4.15,3.35],[3.85,4.1],[3.25,3.05],[4.25,3.75]];
   this.bounceIndex=((this.bounceIndex??Math.floor(Math.random()*6))+1+Math.floor(Math.random()*5))%6;
   const [across,high]=routes[this.bounceIndex];
   this.bounceVX=(owner?-1:1)*(w-2*radius)*across/112.5;
   this.bounceVY=-(floor-radius)*high/112.5;
  }
  if(impact){
   // Time since crossing the last mirror plane, including skipped render frames.
   const since=(start,v,span)=>{
    const offset=v>0?start-radius:span-(start-radius);
    const speed=Math.abs(v),distance=offset+speed*tick;
    return distance<span?Infinity:distance%span/speed;
   };
   const side=since(x,this.bounceVX,w-2*radius),vertical=since(y,this.bounceVY,floor-radius);
   impact.age=Math.min(side,vertical)/62.5;
   impact.axis=side<vertical?-1:1;
  }
  return [reflect(x+this.bounceVX*tick,radius,w-radius)*432/w,
          (reflect(y+this.bounceVY*tick,radius,floor)-originY)/unitY];
 }
 superScreenImpact(ctx,w,h,x,y,radius,age,tint,impactX,impactY,breakthrough=false){
  const progress=Math.min(1,age/13);
  const impact=age-13;
  const fractureFrames=goldenGlassHoldSeconds*impactFramesPerSecond;
  const rupture=breakthrough?impact-fractureFrames:impact;
  const stress=Math.max(0,Math.min(1,impact/fractureFrames));
  const focus=breakthrough?(1-stress)**1.55:1;
  const foregroundBlur=h*.003;
  const impactBlur=Math.max(foregroundBlur*4,Math.min(14,Math.min(w,h)*.018));
  const approach=progress**2;
  const atX=x+(impactX*w-x)*approach,atY=y+(impactY*h-y)*approach;
  const maxRadius=Math.min(w,h)*.33;
  const recoil=age>13?1+.09*Math.exp(-(age-13)/4)*Math.sin((age-13)*1.3):1;
  const size=(radius+(maxRadius-radius)*progress**3)*recoil;
  ctx.save();
  if(progress===1){
   const spread=breakthrough?.16+.84*stress**1.4:Math.min(1,.64+impact*.18);
   const unit=Math.min(w,h);
   const flash=Math.max(0,1-impact/4);
   ctx.translate(atX,atY);
   const shatterFlash=breakthrough&&rupture>=0?Math.max(0,1-rupture/4)*.7:0;
   if(flash||shatterFlash){ctx.fillStyle='rgba(230,249,255,'+Math.max(flash*.48,shatterFlash)+')';ctx.fillRect(-w,-h,w*2,h*2);}
   const rays=breakthrough?23:17;
   const angleOf=ray=>ray*Math.PI*2/rays+Math.sin(ray*17)*.15;
   ctx.save();
   const hole=breakthrough&&rupture>=0;
   const holeX=unit*(.235+Math.min(1,Math.max(0,rupture)/5)*.085);
   const holeY=holeX*.84;
   const opening=()=>{
    for(let i=0;i<20;i++){
     const angle=i*Math.PI/10;
     const jagged=.87+((i*13)%9)*.027;
     const px=Math.cos(angle)*holeX*jagged,py=Math.sin(angle)*holeY*jagged;
     if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();
   };
   if(hole){
    ctx.beginPath();ctx.rect(-w*2,-h*2,w*4,h*4);opening();ctx.clip('evenodd');
   }
   const crackBlur=breakthrough?Math.max(1.25,impactBlur*.55*focus):impactBlur*.85;
   ctx.filter='blur('+crackBlur+'px)';
   const crack=()=>{
    ctx.strokeStyle='#11223edf';ctx.lineWidth=unit*.019;ctx.stroke();
    ctx.strokeStyle='#e3f8ff';ctx.lineWidth=unit*(breakthrough?.004+.011*stress:.008);ctx.stroke();
   };
   for(let ray=0;ray<rays;ray++){
    ctx.save();ctx.rotate(angleOf(ray));
    const length=Math.hypot(w,h)*(.40+(ray*7%11)*.035)*spread;
    const fork=(ray%2?1:-1)*unit*.045;
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.lineTo(length*.31,fork*.5);ctx.lineTo(length*.51,-fork);
    ctx.lineTo(length*.74,fork*.4);ctx.lineTo(length,0);
    ctx.moveTo(length*.51,-fork);ctx.lineTo(length*.67,-fork*2.8);
    ctx.lineTo(length*.82,-fork*3.2);crack();ctx.restore();
   }
   for(const ring of [.34,.52]){
    ctx.beginPath();
    for(let ray=0;ray<=rays;ray++){
     const index=ray%rays,angle=angleOf(index);
     const distance=unit*(ring+Math.sin(index*9.1)*.055)*spread;
     if(ray===0)ctx.moveTo(Math.cos(angle)*distance,Math.sin(angle)*distance);
     else ctx.lineTo(Math.cos(angle)*distance,Math.sin(angle)*distance);
    }
    crack();
   }
   ctx.restore();
   if(hole){
    ctx.save();ctx.beginPath();opening();
    ctx.globalAlpha*=Math.max(0,1-rupture/33);
    ctx.filter='blur(1.25px)';
    ctx.strokeStyle='#234765';ctx.lineWidth=unit*.012;ctx.stroke();
    ctx.strokeStyle='#dff7ff';ctx.lineWidth=unit*.005;ctx.stroke();
    ctx.restore();
   }
   if(rupture>=0&&rupture<(breakthrough?29:22)){
    const travel=rupture/(breakthrough?29:22),opacity=1-travel;
    for(let i=0;i<(breakthrough?56:28);i++){
     const angle=angleOf(i%rays)+Math.sin(i*8)*.22;
     const distance=unit*(.13+travel*((breakthrough?1.08:.55)+(i%6)*.10));
     const shard=unit*(.022+(i%5)*.012)*(1+travel*(breakthrough?1.1:.45))*(breakthrough&&i%7===0?1.55:1);
     ctx.save();ctx.rotate(angle);ctx.translate(distance,0);ctx.rotate(i+travel*(i%2?9:-10));
     if(breakthrough&&i%7===0){
      const depth=1+travel*2.6,flip=Math.cos(i+travel*(12+i%5));
      ctx.scale(depth*Math.max(.11,Math.abs(flip)),depth);
      ctx.rotate(flip*.22);
     }
     ctx.globalAlpha*=opacity;
     ctx.filter=breakthrough?'none':'blur('+impactBlur*(.6+travel*.65)+'px)';
     ctx.fillStyle=i%3?'#a9d9f5d9':'#effbff';
     ctx.beginPath();ctx.moveTo(-shard,-shard*.32);ctx.lineTo(shard,-shard*.72);ctx.lineTo(shard*.51,shard*.64);ctx.lineTo(-shard*.3,shard*.45);ctx.closePath();ctx.fill();
     if(breakthrough){ctx.strokeStyle='#173d65';ctx.lineWidth=unit*.006;ctx.stroke();}
     ctx.strokeStyle='#effbff';ctx.lineWidth=unit*.003;ctx.stroke();
     if(breakthrough){ctx.beginPath();ctx.moveTo(-shard,-shard*.32);ctx.lineTo(shard*.51,shard*.64);ctx.stroke();}
     ctx.restore();
    }
   }
   ctx.translate(-atX,-atY);
  }
  if(progress>.45&&progress<1){
   const trail=(progress-.45)/.55;
   ctx.save();
   ctx.globalAlpha*=.24*trail;
   ctx.filter='blur('+Math.max(foregroundBlur*2,size*.10)+'px)';
   this.ball(ctx,atX+(x-atX)*.18,atY+(y-atY)*.18,size*.81,age*.26,true,tint,breakthrough);
   ctx.restore();
  }
  if(progress>0)ctx.filter=focus>0?'blur('+impactBlur*progress*focus+'px)':'none';
  if(breakthrough&&rupture>=0){
   const pass=rupture/7;
   if(pass<1){
    const exitX=impactX<.5?-w*.45:w*1.45;
    ctx.globalAlpha*=1-pass;
    this.ball(ctx,atX+(exitX-atX)*pass,atY-h*.48*pass,size*(1+pass*1.6),age*.26,true,tint,true);
   }
  }else{
   const pressure=breakthrough&&impact>=0?1+.11*stress+.025*stress*Math.sin(age*2.8):1;
   this.strikeBall(ctx,impact/impactFramesPerSecond,breakthrough?.68:.53,atX,atY,size*pressure,(breakthrough?age:Math.min(age,13))*.26,true,tint,breakthrough);
  }
  ctx.restore();
 }
 skyStrike(ctx,w,h,time,fx,id,phase,core){
 const st=superStyles[id],up=phase===1,casting=phase===3&&time-fx.phaseAt<.38,fall=phase===3&&!casting,dir=fx.side?-1:1;
 const wind=casting?Math.min(1,(time-fx.phaseAt)/.16):0;
 const swing=casting?Math.max(0,Math.min(1,(time-fx.phaseAt-.16)/.12)):0;
 const release=casting?Math.max(0,(time-fx.phaseAt-.28)/.10):0;
 const t=Math.max(0,Math.min(1,up?(time-fx.skyAt)/1.03:fall?1-core.get(18,0)/12:1-core.get(18,0)/28));
 const elapsed=time-fx.phaseAt-.38;
 if(fall&&fx.dropStart!==fx.phaseAt){fx.dropStart=fx.phaseAt;fx.boom=0}
 const beats=[.14,.44,.68];
 if(fall&&fx.boom<3&&elapsed>=beats[fx.boom]*.86){
  fx.onBoom?.(fx.boom++);fx.shakeAt=time;fx.shakePower=8+fx.boom*3;fx.boomAt=time;
 }
 const drop=fall?Math.min(1,elapsed*.48+t*.58):0;
 const x=fall?w*.5+dir*Math.min(h*.56,w*.72)*(drop**2.3-.5):w*(.5+dir*(-.23+.1*(up?t:1))),y=h*(up?.83-.54*(1-(1-t)**3):fall?.06+.94*drop**2.3:.29);
 ctx.save();ctx.globalAlpha=up?Math.min(1,t*6):1;
 const sky=ctx.createLinearGradient(0,0,w*.16,h);
 sky.addColorStop(0,fall?'#100e31':st.deep);sky.addColorStop(.48,st.main);sky.addColorStop(.78,st.deep);sky.addColorStop(1,'#141334');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const speed=fall?drop+drop*drop*3:time*1.65;
 for(let i=0;i<85;i++){
  const u=(i*.618%1)*w,v=((i*.377+(up?speed:-speed)*(1+i%3)*.43+10000)%1)*h;
  ctx.fillStyle=[st.edge,st.main,'#fff8bf','#ffffff'][i%4];ctx.globalAlpha=.22+(i%5)*.11;
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+1+i%6,v);ctx.lineTo(u+(u-w/2)*.17,v+(up?1:-1)*h*(.08+i%7*.04));ctx.fill();
 }
 ctx.globalAlpha=1;
 if(!fall)this.actor(ctx,id,x+dir*h*(.085*swing-.03*wind),y+h*.19,h*.37,up||casting&&swing<.52?2:3,{facing:dir,rotation:dir*(-.32*wind+.78*swing),flash:release>0?.4*(1-release):0});
 const bx=x+(fall?0:dir*h*(.09-.135*wind+.275*swing+.35*release)),by=y-(fall?0:h*(.21-.14*swing*swing-.53*release));
 if(casting&&swing>0){
  ctx.beginPath();ctx.moveTo(x-dir*h*.045,y-h*.21);ctx.quadraticCurveTo(x+dir*h*.18,y-h*.25,bx,by);
  ctx.lineWidth=h*.031;ctx.strokeStyle=st.edge;ctx.stroke();
  ctx.lineWidth=h*.012;ctx.strokeStyle='#fff7ac';ctx.stroke();
 }
 if(fall){
  ctx.translate(bx,by);ctx.rotate(-dir*Math.atan(.6));ctx.translate(-bx,-by);
  for(let i=0;i<3;i++){ctx.fillStyle=[st.main,'#ffce42','#fff9e6'][i];ctx.beginPath();
   const r=h*(.1-.029*i);ctx.moveTo(bx-r,by);ctx.lineTo(bx,by-h*(.28+drop*.8));ctx.lineTo(bx+r,by);ctx.fill()}
  const age=(time-fx.boomAt)/.155;
  if(age>=0&&age<1){
   const r=h*(.1+.48*age),cy=by-h*(.08+age*.32);
   ctx.globalAlpha=1-age;ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.moveTo(bx-r,cy);ctx.lineTo(bx,by+h*.02);ctx.lineTo(bx+r,cy);ctx.fill();
   for(let j=0;j<3;j++){ctx.strokeStyle=j===0?'#ffffff':st.edge;ctx.lineWidth=h*(.015-j*.005);
    ctx.beginPath();ctx.ellipse(bx,cy-j*7,r*(1-j*.05),r*.17,0,0,Math.PI*2);ctx.stroke()}
  }
 }else{
  for(let j=0;j<3;j++){ctx.strokeStyle=j===1?'#fffed8':st.edge;ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx,by,h*(.08+j*.022),time*7+j*2,time*7+j*2+4);ctx.stroke()}
 }
 if(up||fall||casting){
  for(let i=0;i<5;i++){
   const a=(time*3+i*.2)%1;
   ctx.globalAlpha=1-a*a;
   ctx.strokeStyle=i%2?st.main:'#fff7ae';ctx.lineWidth=(1-a)*h*.016+1;
   ctx.beginPath();ctx.ellipse(bx,by+(up?1:-1)*h*a*.36,h*(.06+a*.27),h*(.023+a*.04),0,0,Math.PI*2);ctx.stroke();
  }
 }
 ctx.globalAlpha=1;this.strikeBall(ctx,up?time-fx.skyAt:phase===3?time-fx.phaseAt-.23:-1,.68,bx,by,h*.069,time*9*dir,true,st.main,true);ctx.restore()
 }
 tornNet(ctx,w,h,age,dir){
 const {frontTop:a,backTop:b,frontBottom:f,backBottom:g,frontMeshBottom:d,backMeshBottom:e}=this.netGeometry(w,h);
 ctx.save();ctx.lineCap='round';
 function line(x,y,u,v,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 for(const [top,base,end,sign] of [[a,f,d,1],[b,g,e,-1]]){
  line(top.x,top.y,base.x,base.y,'#30525c',4);line(top.x-1,top.y,base.x-1,base.y,'#f3fff9',1);
  for(let j=0;j<8;j++){
   const y=top.y+(end.y-top.y)*j/7,dx=dir*h*(.04+.06*Math.exp(-age*4))*Math.sin(4*j+age*18)*Math.exp(-age*1.8);
   const x=top.x+(b.x-a.x)*sign*(.1+.18*(j%3)/2)+dx;
   line(top.x,y,x,y+h*(.014+.008*(j%3)),j?'#ecf7ed':'#fff4cb',j?1.8:4);
  }
 }
 if(age<.63)for(let i=0;i<32;i++){
  const t=age/.63,x=(a.x+b.x)/2+dir*h*t*(.12+i%7*.05),y=(a.y+e.y)/2+h*(Math.sin(i*4.2)*t*.34+.28*t*t);
  ctx.globalAlpha=1-t;line(x,y,x+Math.cos(i+t*14)*h*.052,y+Math.sin(i+t*14)*h*.052,i%2?'#ffdf78':'#ffffff',3)
 }ctx.restore()
 }
 match(ctx,core,ids,stage,time,{w,h,particles=[],effects=null,lastHitter=0,rouletteEffects=[],iceBrokenAt=[],onScreenImpact=null,opponentOffset=0,trophy=null}={}){const camera=this.camera,dt=Math.min(.06,Math.max(0,time-camera.time));if(camera.stage!==stage){camera.x=0;camera.y=0;camera.stage=stage}camera.time=time;const follow=1-Math.exp(-dt*3);camera.x+=((core.get(3,0)/432-.5)*Math.min(32,w*.035)-camera.x)*follow;camera.y+=(Math.max(-5,Math.min(5,(core.get(4,0)/304-.42)*12))-camera.y)*follow;const shot=core.get(17,0),attacker=ids[core.get(19,0)];
  if(shot>=1&&shot<=3&&effects?.masterGold?.[attacker]&&(shot!==1||time-effects.skyAt>=.17)){
   this.skyStrike(ctx,w,h,time,effects,attacker,shot,core);effects.screen(ctx,w,h,time,core,this.images);return;
  }
  ctx.save();const shake=effects?.shake(time)||{x:0,y:0};ctx.translate(shake.x,shake.y);const cacheScene=typeof HTMLCanvasElement!=='undefined'&&(shot||this.screenImpact);
  const scenery=(name,draw)=>{
   if(!cacheScene){draw(ctx);return}
   const layer=this[name]??=document.createElement('canvas'),stamp=stage+'-'+w+'-'+h;
   if(layer.key!==stamp||time-layer.drawTime>=(name==="shotFront"?.28:.20)||time<layer.drawTime){
    const scale=Math.min(1,960/Math.max(w,h));
    if(layer.key!==stamp){layer.width=Math.ceil(w*scale);layer.height=Math.ceil(h*scale);layer.key=stamp}
    const c=layer.getContext('2d');c.save();c.clearRect(0,0,layer.width,layer.height);c.scale(layer.width/w,layer.height/h);draw(c);c.restore();layer.drawTime=time;
   }
   ctx.drawImage(layer,0,0,w,h);
  };
  scenery('shotBack',c=>this.backdrop(c,stage,w,h,time,camera));if(trophy)this.stageTrophies(ctx,trophy.items,w,h,camera,trophy.age);ctx.save();ctx.translate(-camera.x,-camera.y);for(let side=0;side<2;side++)if(rouletteEffects[side]?.flag===8)this.iceCourt(ctx,w,h,side);this.court(ctx,w,h);for(let side=0;side<2;side++)this.iceShatter(ctx,w,h,side,time-iceBrokenAt[side]/1000);effects?.ground(ctx,w,h,time);const phase=core.get(17,0),owner=core.get(19,0),pulse=core.get(29,0);ctx.save();if(pulse||phase===6){const a=Math.min(8,2+core.get(18,0)/7);ctx.translate(Math.sin(time*83)*a,Math.cos(time*91)*a*.65)}
    if(effects){
   if(phase===0&&core.get(6,0)!==0||phase===1)effects.tear=null;
   const dir=owner?-1:1;
   if(phase===4&&!core.get(52,0)&&dir*(core.get(3,0)-216)>=0&&effects.crossAt!==effects.phaseAt){
    effects.crossAt=effects.phaseAt;effects.tear={born:time,dir};effects.onTear?.()
   }
  }
for(let side=0;side<ids.length;side++){if(side===1){if(effects?.tear)this.tornNet(ctx,w,h,time-effects.tear.born,effects.tear.dir);else this.net(ctx,w,h);}const entranceOffset=side===1?opponentOffset:0,rapid=phase===7&&side===core.get(20,0)&&effects?.masterGold?.[ids[owner]],position=rapid?this.goldenKnockback(core,66-core.get(18,0)+(core.interpolation?.()??0)):null,x=(position?.[0]??core.get(0,side))/432*w,py=position?.[1]??core.get(1,side),state=core.get(2,side),height=Math.min(h*.32,w*.25),vy=core.get(31,side),vx=core.get(30,side);let frame=state===1?2:state===2?3:state===3||state===4?4:state===5?5:Math.abs(vx)>0?1:0;
   ctx.save();ctx.fillStyle='#485c632d';ctx.beginPath();const shadowScale=Math.max(.3,1-(244-py)/220);ctx.ellipse(x+entranceOffset,this.worldY(274,w,h),height*.33*shadowScale,height*.035*shadowScale,0,0,Math.PI*2);ctx.fill();ctx.restore();
   const visualHeight=height*this.actorScale(ids[side]),target=core.get(20,0),knocked=side===target&&phase>=6&&phase<=8,elapsed=(phase===6?34:phase===7?66:45)-core.get(18,0),direction=side?1:-1,rotation=knocked?(phase===7?direction*(.7+elapsed*.23):phase===6?direction*(.4+Math.sin(elapsed*.8)*.22):Math.sin(time*5)*.06):0;
   const cabinet=ids[side]==='powerduk'&&!knocked&&(state===3||state===4);
   const face=side?-1:1;
   const diveDir=cabinet?-face:0;
   const progress=cabinet?Math.min(1,Math.max(0,(state===3?vy+6:core.get(56,side)+1)/3)):0;
   const angle=diveDir*Math.PI*.5*progress*progress*(3-2*progress);
   const rect=(ids[side]==='powerduk'?this.frames.powerduk[face<0?'left':'right']:this.frames[ids[side]]).frames[0],scale=(ids[side]==='hamo'||ids[side]==='ayo'?visualHeight*.61/(ids[side]==='hamo'?255:275):visualHeight/rect.h),half=knocked?visualHeight*.60:cabinet?(Math.abs(Math.cos(angle))*rect.w*scale+Math.abs(Math.sin(angle))*visualHeight)/2:rect.w*scale/2,visualX=Math.max(half+7+camera.x,Math.min(w-half-7+camera.x,x))+entranceOffset,rawFeet=this.worldY(py+30,w,h),feet=knocked?Math.max(visualHeight*1.08+camera.y,Math.min(h-visualHeight*.08+camera.y,rawFeet)):rawFeet,walk=state===0&&Math.abs(vx)>0?Math.sin(time*19)*height*.018:0;
   if(knocked){frame=4;this.knockTrail??=[];this.knockTrail=this.knockTrail.filter(p=>time-p.time<.16&&p.id===ids[side]);if(phase===7){for(const [i,p]of this.knockTrail.entries())this.actor(ctx,p.id,p.x,p.y,height,4,{facing:side?-1:1,rotation:p.rotation,alpha:.10+i*.04});if(!this.knockTrail.length||time-this.knockTrail.at(-1).time>.035)this.knockTrail.push({id:ids[side],x:visualX,y:feet,rotation,time})}else this.knockTrail=[]}
   const lift=cabinet?(visualHeight*(1-Math.abs(Math.cos(angle)))-rect.w*scale*Math.abs(Math.sin(angle)))/2:0;
   this.actor(ctx,ids[side],visualX,feet+lift,height,frame,{facing:face,run:state===0&&(Math.abs(vx)>0||entranceOffset>0)&&!knocked?Math.floor(time*16):-1,bob:walk*.3,tilt:state===6?.12:state===0&&Math.abs(vx)>0?Math.sin(time*19)*.025:0,squash:state===0?1+Math.sin(time*3.1+side)*.01:1,rotation:rotation+angle,effectTint:rouletteEffects[side]?.flag,flash:knocked&&phase===6&&elapsed<6?1:0});
   if(knocked&&phase===8){ctx.save();ctx.fillStyle='#ffe795';ctx.strokeStyle='#b1833a';ctx.lineWidth=1;for(let i=0;i<3;i++){const a=time*4+i*Math.PI*2/3,sx=visualX+(side?-1:1)*visualHeight*.24+Math.cos(a)*visualHeight*.19,sy=feet-visualHeight*.76+Math.sin(a)*visualHeight*.055;ctx.beginPath();for(let j=0;j<10;j++){const q=j*Math.PI/5-Math.PI/2,r=j%2?4:10;ctx.lineTo(sx+Math.cos(q)*r,sy+Math.sin(q)*r)}ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore()}

  }
if(ids.length<2){if(effects?.tear)this.tornNet(ctx,w,h,time-effects.tear.born,effects.tear.dir);else this.net(ctx,w,h)}let ballX=core.get(3,0),ballY=core.get(4,0);
  const reboundHit={};let reboundTrail=[];if(phase<6)this.bounceKey=null;
  if(phase===6||phase===7){
   [ballX,ballY]=this.superRicochet(core,0,w,h);
  }else if(phase===8){
   const beat=(45-core.get(18,0)+Math.min(1,core.interpolation?.()??0))*2.5;
   [ballX,ballY]=this.superRicochet(core,beat,w,h,reboundHit);
   for(let i=8;i>=1;i--)if(beat-i*.85>=0)reboundTrail.push([...this.superRicochet(core,beat-i*.85,w,h),i]);

  }
  const bx=ballX/432*w,by=this.worldY(ballY,w,h),r=this.ballRadius(w,h),power=core.get(12,0)>0||phase>=3&&phase<=5;
  const inSuper=phase>=3&&phase<=8,effectId=ids[inSuper?owner:lastHitter];
  const golden=inSuper&&Boolean(effects?.masterGold?.[effectId]);
  const previousX=this.shotX,delta=ballX-previousX;
  const spinDt=Math.min(.08,Math.max(0,time-(this.shotTime??time)));
  if(!inSuper||this.shotOwner!==owner)this.shotAngle=0;
  if(phase===8&&reboundTrail.length)this.shotDir=Math.sign(ballX-reboundTrail[0][0])||this.shotDir;
  else if(phase>=3&&phase<=5)this.shotDir=owner?-1:1;
  else if(Math.abs(delta)>.01)this.shotDir=Math.sign(delta);
  this.shotX=ballX;this.shotOwner=owner;this.shotTime=time;
  this.shotAngle=(this.shotAngle||0)+spinDt*12*(this.shotDir||1);
  const shotAngle=inSuper?this.shotAngle:time*.8;
  const tint=superStyles[effectId]?.main||'#e8b05f';
  effects?.battlefield(ctx,w,h,time,core,v=>this.worldY(v,w,h)/h);
  if(phase>=6&&phase<=8)particles=[];
  if(effects){let lastGhost=null;for(const p of particles){const life=Math.max(0,1-(time-p.time)/(p.super?1.35:1.2));if(!life)continue;const gx=p.x*w,gy=p.y*h;if(lastGhost&&Math.hypot(gx-lastGhost.x,gy-lastGhost.y)<r*.85)continue;ctx.save();ctx.globalAlpha=.65*Math.pow(life,.75);this.ball(ctx,gx,gy,r*(.88+.12*life),p.time*.8,p.super,tint,golden&&p.super);ctx.restore();lastGhost={x:gx,y:gy}}if(power&&phase>=3&&phase<=5){effects.projectile(ctx,bx,by,r,time,effectId,(core.get(3,0)-core.get(33,0))/432*w,this.worldY(core.get(4,0),w,h)-this.worldY(core.get(34,0),w,h));effects.aura(ctx,bx,by,r,time,effectId,true)}}
  if(golden&&effects){
   effects.masteryTrail(ctx,particles,w,h,r,time,effectId);
   ctx.save();ctx.translate(bx,by);ctx.globalCompositeOperation='lighter';
   for(let layer=0;layer<3;layer++){
    const wave=(time*(1.7-layer*.24)+layer*.33)%1;
    const radius=r*(2.15+layer*.62+wave*.62);
    ctx.save();ctx.rotate(time*(layer%2?-4:4)+layer*.9);
    ctx.globalAlpha=(1-wave)*(.76-layer*.13);
    ctx.lineWidth=Math.max(2,r*(.14-layer*.025));
    ctx.strokeStyle=layer===1?'#ffcd53':tint;
    for(let arc=0;arc<3;arc++){
     const start=arc*Math.PI*2/3;
     ctx.beginPath();ctx.ellipse(0,0,radius,radius*(.76+layer*.07),0,start,start+1.48);ctx.stroke();
    }
    ctx.restore();
   }
   ctx.restore();
   if(phase>=6)effects.aura(ctx,bx,by,r,time,effectId,true);
  }
  for(const [x,y,i] of reboundTrail){
   ctx.save();ctx.globalAlpha=.62*(1-i/9);ctx.imageSmoothingEnabled=true;
   this.ball(ctx,x/432*w,this.worldY(y,w,h),r*(1-i*.044),shotAngle-i*.13*(this.shotDir||1),true,tint,golden);ctx.restore();
  }
  if(phase!==0||!this.screenImpact||core.get(6,0)===0){
 const surface=this.surfaceAt>this.reboundAt||(!Number.isFinite(this.reboundAt)&&Number.isFinite(this.surfaceAt));
 const dt=time-(surface?this.surfaceAt:this.reboundAt);
 const impact=phase===1||phase===3||phase===5||phase===6;
 const age=phase===8?reboundHit.age*1.65:impact?time-effects?.phaseAt:phase?-1:dt;
 const strength=phase===8?reboundHit.axis*(golden?.62:.46):
  impact?(phase===6&&!golden?-1:1)*(effects?.masterGold?.[ids[owner]]?.68:.53):
  surface?this.surfaceStrength:this.reboundKind===3?.39:this.reboundKind===1?.14:this.reboundKind===2?.32:this.reboundKind===4?.29:.23;
 if(!classic&&age>=0&&age<.13&&Math.abs(strength)>=.28){
  const k=age/.13;
  ctx.save();ctx.translate(bx,by);ctx.globalAlpha=.85*(1-k);
  ctx.strokeStyle=golden?'#ffdc59':inSuper?tint:'#fffbda';
  ctx.lineWidth=Math.max(1,r*.115*(1-k));
  for(let i=0;i<10;i++){
   ctx.rotate(Math.PI/5);const d=r*(1.12+k*1.2);
   ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+r*Math.abs(strength)*(i%2?1:1.85),0);ctx.stroke()
  }
  ctx.restore()
 }
 const pinned=!classic&&(phase===6||phase===7)&&core.get(28,0)>=244;
 const size=power?r*1.1:r;
 if(pinned){
  const floor=this.worldY(274,w,h),cy=floor-size*.66;
  const spin=time*2*Math.PI*(golden?6:5)*(owner?-1:1);
  ctx.save();ctx.translate(bx,floor);
  ctx.fillStyle='#23132588';ctx.beginPath();ctx.ellipse(0,0,size*1.17,size*.24,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.rect(-size*3,-size*5,size*6,size*5);ctx.clip();
  this.ball(ctx,0,cy-floor,size,spin,inSuper,tint,golden);
  ctx.translate(0,cy-floor);ctx.rotate(spin);
  ctx.lineCap='round';ctx.strokeStyle='#fffce0ce';ctx.lineWidth=size*.045;
  for(const offset of [0,2.6]){ctx.beginPath();ctx.arc(0,0,size*1.08,offset,offset+.95);ctx.stroke()}
  ctx.restore();
 }else this.strikeBall(ctx,age,strength,bx,by,size,shotAngle,inSuper,tint,golden);
}effects?.bursts(ctx,w,h,time);ctx.restore();ctx.restore();scenery("shotFront",c=>this.foreground(c,stage,w,h,time,camera,this.portraitForegroundOverlay?"top":"all"));ctx.restore();if(phase>=1&&phase<=3&&effects?.masterGold?.[ids[owner]])this.skyStrike(ctx,w,h,time,effects,ids[owner],phase,core);effects?.screen(ctx,w,h,time,core,this.images);
  if(phase===8){
   const beat=(45-core.get(18,0)+Math.min(1,core.interpolation?.()??0))*2.5;
   const [before,beforeY]=this.superRicochet(core,beat-1,w,h);
   if(!this.screenImpact||this.screenImpact.started!==null)
    this.screenImpact={stage,tint,breakthrough:golden,variation:Math.random()-.5,started:null};
   const impact=this.screenImpact;
   impact.from=ballX;impact.fromY=ballY;
   impact.x=Math.max(.25,Math.min(.75,ballX/432+Math.sign(ballX-before)*.15+impact.variation*.27));
   impact.y=Math.max(.25,Math.min(.65,.42+Math.sign(ballY-beforeY)*.10+impact.variation*.26));
  }else if(phase===0&&this.screenImpact?.stage===stage&&core.get(6,0)!==0){
   const impact=this.screenImpact;
   const flight=.18,hold=impact.breakthrough?goldenGlassHoldSeconds:2,fade=impact.breakthrough?1.2:.65;
   if(impact.started===null){impact.started=time;impact.until=time+flight+hold+fade;}
   const elapsed=time-impact.started;
   if(elapsed<flight+hold+fade){
    const age=elapsed<flight?elapsed/flight*13:13+(elapsed-flight)*impactFramesPerSecond;
    if(elapsed>=flight&&!impact.sounded){impact.sounded=true;onScreenImpact?.();}
    if(impact.breakthrough&&elapsed>=flight+hold&&!impact.shattered){impact.shattered=true;onScreenImpact?.('glass');}
    ctx.save();
    ctx.globalAlpha=Math.min(1,(flight+hold+fade-elapsed)/fade);
    const down=typeof HTMLCanvasElement!=='undefined'?Math.min(1,(impact.breakthrough&&elapsed>=flight+hold?900:480)/Math.max(w,h)):1;
    const drawImpact=(c,k)=>this.superScreenImpact(c,w*k,h*k,(impact.from/432*w-camera.x)*k,(this.worldY(impact.fromY,w,h)-camera.y)*k,r*k,age,impact.tint,impact.x,impact.y,impact.breakthrough);
    if(down===1)drawImpact(ctx,1);
    else{
     const layer=this.impactLayer??=document.createElement('canvas');
     const frozen=!impact.breakthrough&&age>42;
     if(!frozen||layer.lastImpact!==impact||layer.width!==Math.ceil(w*down)||layer.height!==Math.ceil(h*down)){
      if(layer.width!==Math.ceil(w*down)||layer.height!==Math.ceil(h*down)){layer.width=Math.ceil(w*down);layer.height=Math.ceil(h*down)}
      const c=layer.getContext('2d');c.clearRect(0,0,layer.width,layer.height);drawImpact(c,down);layer.lastImpact=frozen?impact:null;
     }
     ctx.drawImage(layer,0,0,w,h);
    }
    ctx.restore();
   }else this.screenImpact=null;
  }else this.screenImpact=null;

 }
}
