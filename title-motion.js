import {EN_LOGO_WIDTH,EN_LOGO_HEIGHT,EN_LOGO_PARTS} from './title-logo-en-motion.js';
// Hearts are isolated from both original and blink logo raster variants by
// tight alpha-component bounds, not oversized circles that cut nearby letters.
// In particular heart2 is directly above the top stroke of 아.
export const TITLE_HEARTS=Object.freeze([
 {x:125,y:115,box:[74,66,169,162]},
 {x:87,y:299,box:[42,258,128,343]},
 {x:1337,y:101,box:[1289,49,1386,145]},
 {x:1688,y:184,box:[1651,148,1722,216]}
]);
// Render the unchanged logo artwork in independently moving clipped layers.
export function installTitleMotion(img,locale='ko'){
 const english=locale!=='ko',width=english?EN_LOGO_WIDTH:2172,height=english?EN_LOGO_HEIGHT:724;
 const ns='http://www.w3.org/2000/svg',make=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))n.setAttribute(key,value);return n},svg=make('svg',{viewBox:'0 0 '+width+' '+height,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true',class:'title-motion'}),defs=make('defs'),mask=make('mask',{id:'logo-static-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width,height});mask.append(make('rect',{width,height,fill:'white'}));defs.append(mask);svg.append(defs);
 const polygon=points=>'M'+points.map(p=>p.join(',')).join('L')+'Z',circle=(x,y,r)=>`M${x-r},${y}a${r},${r} 0 1 0 ${r*2},0a${r},${r} 0 1 0 ${-r*2},0`,star=(x,y,r)=>polygon(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4-Math.PI/2,l=i%2?r*.30:r;return[x+Math.cos(a)*l,y+Math.sin(a)*l]}));
 const parts=english?EN_LOGO_PARTS:[
 {name:'hamo',x:265,y:660,kind:'breath',d:polygon([[270,20],[390,25],[448,100],[490,190],[505,310],[483,390],[480,510],[450,550],[455,678],[210,687],[195,650],[100,667],[20,638],[20,535],[90,500],[150,510],[185,544],[175,410],[135,360],[128,275],[128,190],[170,110],[220,65]])},
 {name:'ayo',x:1890,y:660,kind:'breath',d:polygon([[1840,20],[1950,30],[1960,110],[2085,90],[2130,180],[2130,360],[2100,480],[2120,510],[2160,450],[2172,470],[2172,585],[2070,635],[2050,684],[1705,688],[1690,615],[1740,580],[1700,530],[1700,440],[1635,365],[1620,270],[1655,235],[1720,275],[1770,215],[1790,155],[1790,70]])},
 ...TITLE_HEARTS.map(({x,y,box:[left,top,right,bottom]},i)=>({name:'heart'+i,x,y,kind:'heart',d:polygon([[left,top],[right,top],[right,bottom],[left,bottom]])})),
 ...[[529,183,47],[715,111,66],[1488,113,65],[1621,126,52],[526,419,49],[1094,425,48],[1667,465,49]].map(([x,y,r],i)=>({name:'star'+i,x,y,kind:'star',d:star(x,y,r)})),
 ...[[519,584,73],[1649,575,75]].map(([x,y,r],i)=>({name:'ball'+i,x,y,kind:'ball',d:circle(x,y,r)}))
 ];
 const images=[],image=()=>{const n=make('image',{width,height,href:img.src});images.push(n);return n},base=image();base.setAttribute('mask','url(#logo-static-mask)');svg.append(base);
 for(const [i,p]of parts.entries()){mask.append(make('path',{d:p.d,fill:'black'}));const clip=make('clipPath',{id:'logo-'+p.name,clipPathUnits:'userSpaceOnUse'});clip.append(make('path',{d:p.d}));defs.append(clip);const anchor=make('g',{transform:`translate(${p.x} ${p.y})`}),motion=make('g'),offset=make('g',{transform:`translate(${-p.x} ${-p.y})`}),pic=image();pic.setAttribute('clip-path',`url(#logo-${p.name})`);offset.append(pic);motion.append(offset);anchor.append(motion);svg.append(anchor);const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!reduced){const attrs={attributeName:'transform',repeatCount:'indefinite',begin:(-i*.23)+'s'};if(p.kind==='breath')Object.assign(attrs,{type:'scale',values:'1 1;1.012 1.024;1 1',dur:(3.8+i*.35)+'s'});else if(p.kind==='heart')Object.assign(attrs,{type:'translate',values:'0 0;0 -12;0 0',dur:(2.7+i*.13)+'s'});else if(p.kind==='ball')Object.assign(attrs,{type:'rotate',values:'-5;5;-5',dur:'6s'});else Object.assign(attrs,{type:'scale',values:'.92;1.14;.92',dur:(2.1+i*.11)+'s'});motion.append(make('animateTransform',attrs));if(p.kind==='star')motion.append(make('animate',{attributeName:'opacity',values:'.65;1;.65',dur:(2+i*.09)+'s',repeatCount:'indefinite'}))}}
 img.after(svg);img.classList.add('motion-source');const sync=()=>{for(const n of images)n.setAttribute('href',img.src)};new MutationObserver(sync).observe(img,{attributes:true,attributeFilter:['src']});return {svg,sync};
}

// Use the existing Jinju watercolor artwork. All weather layers are drawn in the
// same coordinates as the source; no screenshot, text rasterization, or network.
const WEATHER_COUNT=3;
export function titleWeatherIndex(visit){return ((visit-1)%WEATHER_COUNT+WEATHER_COUNT)%WEATHER_COUNT}
const hash=i=>{const n=Math.sin(i*127.1+78.233)*43758.5453;return n-Math.floor(n)}
// Proportional cover: never distort or mirror the illustration. Scale once,
// crop only what falls outside the viewport, keep the river visible at bottom.
export function coverTitleRect(sourceWidth,sourceHeight,w,h){
 const scale=Math.max(w/sourceWidth,h/sourceHeight),width=sourceWidth*scale,height=sourceHeight*scale;
 // In the landscape art the real riverside pavilion is on the right.
 // Preserve it when a narrower monitor requires horizontal cropping.
 const anchorX=sourceWidth>sourceHeight?.85:.5;
 return {x:(w-width)*anchorX,y:h-height,width,height,scale}
}
function fitTitleIllustration(c,im,w,h,filter){
 const rect=coverTitleRect(im.width,im.height,w,h);
 c.save();c.filter=filter;c.drawImage(im,rect.x,rect.y,rect.width,rect.height);c.restore();return rect
}
const backgrounds=new Map();
function getWatercolor(im,w,h,weather){
 const key=[im.src,w,h,weather].join('|');if(backgrounds.has(key))return backgrounds.get(key);
 // Cache costly filtered ink washes and retain a bounded number of canvas sizes.
 const layer=document.createElement('canvas');layer.width=w;layer.height=h;
 const c=layer.getContext('2d'),filter=weather===1?'saturate(.72) brightness(.91) contrast(.96)':weather===2?'saturate(1.24) brightness(1.065)':'none';
 const rect=fitTitleIllustration(c,im,w,h,filter);c.save();const vertical=h>w;
 if(weather===1){
  // Multiple translucent paper-wash blooms form soft storm banks without
  // cluttering the central area used by the logo/menu.
  for(let i=0;i<9;i++){
   const x=(i/8)*w,y=(.018+.025*hash(i+2))*h,r=w*(.12+.07*hash(i+13));
   c.save();c.translate(x,y);c.scale(1,vertical?.48:.65);
   const g=c.createRadialGradient(0,0,r*.23,0,0,r);g.addColorStop(0,'rgba(63,83,103,.36)');g.addColorStop(.52,'rgba(91,113,125,.19)');g.addColorStop(1,'rgba(143,156,156,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
  }
 }else if(weather===2){
  const x=w*.78,y=h*.105,r=Math.min(w,h)*.32,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,250,201,.84)');g.addColorStop(.32,'rgba(255,233,156,.42)');g.addColorStop(.68,'rgba(255,235,166,.13)');g.addColorStop(1,'rgba(255,235,166,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h*.56);
 }
 c.restore();const result={layer,rect};if(backgrounds.size>8)backgrounds.clear();backgrounds.set(key,result);return result;
}
function drawRipples(c,w,h,t,weather,vertical){
 const top=vertical?.916:.965;
 c.save();c.beginPath();c.rect(0,h*top,w,h*(1-top));c.clip();
 c.lineCap='round';c.lineWidth=Math.max(.7,w*.0011);
 for(let i=0;i<22;i++){
  const x=(hash(i+5)*w+Math.sin(t*.48+i)*w*.018+w)%w,y=h*(top+(1-top)*hash(i+45)),len=w*(.024+hash(i+19)*.09);
  c.strokeStyle=weather===1?'rgba(216,235,237,.19)':weather===2?'rgba(255,248,201,.69)':'rgba(239,252,237,.35)';
  c.globalAlpha=.5+.5*Math.sin(t*1.4+i)**2;c.beginPath();
  c.moveTo(x-len*.5,y);c.bezierCurveTo(x-len*.22,y+Math.sin(t+i)*h*.0018,x+len*.22,y-Math.sin(t+i)*h*.0018,x+len*.5,y);c.stroke();
 }
 c.restore()
}
// The same wind vector controls both the falling speed and line slope.
const RAIN_SLOPE=-.26;
export const RAIN_DEPTHS=Object.freeze([
 {end:105,color:[74,111,137],opacity:.19,jitter:.15,speed:.22,length:.016,width:.0012},
 {end:190,color:[133,167,187],opacity:.35,jitter:.19,speed:.34,length:.025,width:.0020},
 {end:240,color:[247,252,255],opacity:.67,jitter:.23,speed:.53,length:.040,width:.0030}
]);
const wrap=(x,m)=>((x%m)+m)%m;
export function titleRainDrop(w,h,t,i){
 const unit=Math.min(w,h),depth=RAIN_DEPTHS.findIndex(d=>i<d.end),layer=RAIN_DEPTHS[depth];
 const vy=unit*layer.speed*(.8+.4*hash(i+15)),vx=vy*RAIN_SLOPE,len=unit*layer.length*(.72+.56*hash(i+6));
 return {x:wrap(hash(i+618)*w+t*vx,w),y:wrap(hash(i+443)*h+t*vy,h),dx:len*RAIN_SLOPE,dy:len,vx,vy,depth,width:Math.max(.7,unit*layer.width),color:layer.color,opacity:layer.opacity+layer.jitter*hash(i+8)};
}
function drawRain(c,w,h,t,vertical){
 c.save();c.lineCap='round';
 // Back-to-front: fine grey-blue rain, airy blue rain, then luminous near rain.
 // A soft cool shadow keeps the white highlights visible over pale paper.
 for(let i=0;i<240;i++){
  const r=titleRainDrop(w,h,t,i);
  c.lineWidth=r.width;c.strokeStyle='rgba('+r.color.join(',')+','+r.opacity+')';
  if(r.depth===2){c.shadowColor='rgba(57,96,122,.42)';c.shadowBlur=Math.max(1,r.width*.7)}else c.shadowBlur=0;
  c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x+r.dx,r.y+r.dy);c.stroke()
 }
 c.shadowBlur=0;c.lineWidth=Math.max(.8,w*.0011);
 for(let i=0;i<18;i++){
  const phase=(t*.82+hash(i+333))%1,x=hash(i+296)*w,y=h*((vertical?.922:.970)+(vertical?.06:.025)*hash(i+95)),r=w*(.002+.009*phase);
  c.strokeStyle='rgba(222,244,245,'+(.37*(1-phase))+')';c.beginPath();c.ellipse(x,y,r,r*.22,0,0,2*Math.PI);c.stroke();
 }
 c.restore()
}
// One lead bird and four symmetrical wing pairs, moving as a nine-bird flock.
export function titleBirdFormation(w,h,t){
 const unit=Math.min(w,h),dx=unit*.055,dy=unit*.024;
 const span=w+6*dx,leadX=wrap(t*w*.047+span*.24,span)-dx*.5;
 const leadY=h*.16+Math.sin(t*.72)*unit*.009;
 return [[0,0],...Array.from({length:4},(_,i)=>[[-i-1,-i-1],[-i-1,i+1]]).flat()].map(([a,b])=>({x:leadX+a*dx,y:leadY+b*dy}));
}
function drawSunshine(c,w,h,t){
 const unit=Math.min(w,h),x=w*.78,y=h*.105,r=unit*.034;
 c.save();c.translate(x,y);
 // Feathered sun disc: no hard vector outline over the watercolor.
 const disc=c.createRadialGradient(0,0,r*.12,0,0,r*1.35);
 disc.addColorStop(0,'rgba(255,255,247,.98)');disc.addColorStop(.62,'rgba(255,251,209,.94)');
 disc.addColorStop(.8,'rgba(255,230,152,.63)');disc.addColorStop(1,'rgba(255,229,155,0)');
 c.fillStyle=disc;c.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);
 // Gentle warm rays taper and fade outward; a slow change suggests sunlight.
 for(let i=0;i<7;i++){
  const angle=.56+i*.27,len=unit*(.23+hash(i+903)*.25),spread=unit*(.015+hash(i+911)*.020),pulse=.82+.18*Math.sin(t*.52+i);
  c.save();c.rotate(angle);const glow=c.createRadialGradient(0,0,r*.6,0,0,len);
  glow.addColorStop(0,'rgba(255,248,205,0)');glow.addColorStop(.24,'rgba(255,241,176,'+(.16*pulse)+')');glow.addColorStop(1,'rgba(255,239,175,0)');
  c.fillStyle=glow;c.beginPath();c.moveTo(r*.7,0);
  c.quadraticCurveTo(len*.38,-spread*.5,len,-spread);c.quadraticCurveTo(len*.89,0,len,spread);c.quadraticCurveTo(len*.38,spread*.5,r*.7,0);c.fill();c.restore();
 }
 c.restore()
}
function drawBirds(c,w,h,t){
 c.save();c.lineCap='round';c.lineJoin='round';
 const s=Math.min(w,h)*.012;
 for(const [i,{x,y}] of titleBirdFormation(w,h,t).entries()){
  const flap=(.35+.55*Math.sin(t*5.7-i*.85))*s;
  c.lineWidth=s*.14;c.strokeStyle='rgba(72,100,106,.72)';c.beginPath();
  c.moveTo(x-s,y-flap);c.quadraticCurveTo(x-s*.55,y-flap*1.3,x,y);c.quadraticCurveTo(x+s*.58,y-flap*1.45,x+s,y-flap*.9);c.stroke()
 }
 c.restore()
}
export function drawTitleWeather(c,canvas,images,now,visit,sound){
 const w=canvas.width,h=canvas.height,vertical=h>w,weather=titleWeatherIndex(visit),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,t=reduced?0:now/1000;
 const im=images.get(vertical?'assets/brand/title-background-mobile.webp':'assets/brand/title-background.png');
 if(!im)return;
 sound?.setTitleWeather(weather);
 canvas.dataset.weather=['calm','rain','sunny'][weather];
 c.clearRect(0,0,w,h);
 const {layer,rect}=getWatercolor(im,w,h,weather);c.drawImage(layer,0,0);
 c.save();c.translate(rect.x,rect.y);c.beginPath();c.rect(0,0,rect.width,rect.height);c.clip();
 drawRipples(c,rect.width,rect.height,t,weather,vertical);
 c.restore();
 if(weather===1)drawRain(c,w,h,t,vertical);
 if(weather===2){drawSunshine(c,w,h,t);drawBirds(c,w,h,t)}
}
