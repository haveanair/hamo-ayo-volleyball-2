import {t,localeFont} from './i18n.js';
import {characters} from './story.js?v=20261207-web-r15';
export const superStyles={
 gold:{main:'#ffc34d',edge:'#fff5c5',deep:'#a86416'},
 hamo:{main:'#55d9ff',edge:'#82efff',deep:'#2479db',type:'wave'},
 ayo:{main:'#ff832f',edge:'#ffba50',deep:'#f33545',type:'flame'},
 nongae:{main:'#58e5bc',edge:'#a3ffce',deep:'#779cfa',type:'jade'},
 oso:{main:'#f5ed35',edge:'#ffff83',deep:'#9fa419',type:'star'},
 powerduk:{main:'#ef52ef',edge:'#e7ff8a',deep:'#65f24c',type:'pixel'},
 kimsimin:{main:'#9c75fa',edge:'#d4baff',deep:'#52259e',type:'fortress'}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export class CombatEffects{
 constructor(locale='ko'){this.locale=locale;this.hits=[];this.decals=[];this.phase=0;this.phaseAt=0;this.id='hamo';this.side=0;this.flashAt=-10;this.shakeAt=-10;this.shakePower=0;this.hitStopUntil=0;this.counterAt=-10;}
 reset(){this.hitStopUntil=0;this.skyAt=-100;this.tear=null;this.crossAt=-1;this.hits.length=0;this.decals.length=0;this.phase=0;this.flashAt=-10;this.shakeAt=-10;this.hitStopUntil=0;this.counterAt=-10;}
 contact(time,id,x,y,power=false){this.hits.push({born:time,id,x,y,power,super:false,duration:power?.45:.24});if(power){this.shakeAt=time;this.shakePower=4}}
 change(phase,id,core,time,projectY=v=>v/304){this.phase=phase;if(phase===3&&this.masterGold?.[id])this.hitStopUntil=time+.80;if(phase===1&&this.masterGold?.[id]){this.skyAt=time;this.hitStopUntil=time+.65;}this.phaseAt=time;this.id=id;this.side=core.get(19,0);if(phase===5)this.counterAt=time;if(phase===1||phase===3||phase===5)this.flashAt=time;if(phase===6){if(this.masterGold?.[id]){
 const x=core.get(3,0)/432,y=projectY(274);
 this.decals.push({x,y,born:time-.08,id});
 this.hits.push({born:time,id,x,y,power:true,super:true,kind:'ground',duration:.95});
 }this.hits.push({born:time,id,x:core.get(3,0)/432,y:projectY(core.get(4,0)),power:true,super:true,duration:1.15});this.flashAt=time;this.shakeAt=time;this.shakePower=24;this.hitStopUntil=time+.14}}
 rebound(time,id,x,y,kind='wall'){this.hits.push({born:time,id,x,y,power:true,super:true,kind,duration:kind==='ground'?.85:.72});this.shakeAt=time;this.shakePower=kind==='ground'?22:19;this.flashAt=time;this.hitStopUntil=time+.08;if(kind==='ground'){this.decals.push({x,y,born:time,id});this.flashAt=time;this.hitStopUntil=time+.06}}
 ground(ctx,w,h,time){this.decals=this.decals.filter(d=>time-d.born<4);for(const d of this.decals){const age=time-d.born,alpha=Math.min(1,age/.08)*Math.min(1,(4-age)/1.2),x=d.x*w,y=d.y*h,rx=h*(this.masterGold?.[d.id]?.202:.12),ry=rx*.23;ctx.save();ctx.globalAlpha=alpha*.8;ctx.fillStyle='#775039';ctx.strokeStyle='#c19364';ctx.lineWidth=5;ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=1+(i%3)*.07;ctx.lineTo(x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#402e27';ctx.beginPath();ctx.ellipse(x,y,rx*.66,ry*.7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#805b3b';ctx.lineWidth=2;
 for(let i=0;i<14;i++){
  const a=i*2.4,s=Math.min(1,age*3),dx=Math.cos(a)*rx,dy=Math.sin(a)*ry;
  ctx.fillStyle=i%2?'#301927':'#57352c';ctx.beginPath();ctx.moveTo(x+dx*.52,y+dy*.52);
  ctx.lineTo(x+dx*1.32+dy*.58,y+dy*1.24);ctx.lineTo(x+dx*(1.2+s*(.7+i%3*.33)),y+dy*(1.18+s));ctx.lineTo(x+dx*1.29-dy*.25,y+dy*1.05);ctx.fill();
  if(age<.65){ctx.save();ctx.translate(x+dx*(1+age*2),y+dy*1.5-rx*(1+i%4*.38)*Math.sin(age/.65*Math.PI));ctx.rotate(i+age*10);ctx.fillStyle=i%2?'#e6a965':'#99552c';ctx.fillRect(-rx*.08,-rx*.05,rx*.16,rx*.1);ctx.fillStyle='#ffe3a3';ctx.fillRect(-rx*.08,-rx*.05,rx*.16,rx*.024);ctx.restore()}
 }
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*rx,y+Math.sin(a)*ry);ctx.lineTo(x+Math.cos(a+.08)*rx*1.3,y+Math.sin(a+.08)*ry*1.5);ctx.lineTo(x+Math.cos(a-.05)*rx*1.65,y+Math.sin(a-.05)*ry*2);ctx.stroke()}ctx.restore()}}
 groundDust(ctx,w,h,time,hit){const t=clamp((time-hit.born)/hit.duration),x=hit.x*w,y=hit.y*h;ctx.save();ctx.globalAlpha=(1-t)**1.4;for(let i=0;i<22;i++){const dir=i%2?1:-1,flight=(.4+(i*17%11)/15),px=x+dir*h*.2*t*flight,py=y-h*.25*Math.sin(Math.PI*t)*(.3+(i%5)*.18),r=h*(.018+(i%4)*.009)*(1+t);ctx.fillStyle=i%2?'#bd956c':'#dfbf8b';ctx.beginPath();ctx.ellipse(px,py,r*1.5,r,0,0,Math.PI*2);ctx.fill()}for(let i=0;i<30;i++){const a=i*Math.PI*2/30,speed=h*(.08+(i%7)*.018),px=x+Math.cos(a)*speed*t*2,py=y-Math.abs(Math.sin(a))*speed*t*3+h*.18*t*t;ctx.fillStyle=i%2?'#79563d':'#b78c60';ctx.save();ctx.translate(px,py);ctx.rotate(time*5+i);ctx.fillRect(-3,-3,5+i%7,4+i%5);ctx.restore()}ctx.restore()}

 surfaceBurst(ctx,w,h,time,hit){const t=clamp((time-hit.born)/hit.duration),x=hit.x*w,y=hit.y*h,s=superStyles[hit.id]||superStyles.hamo,dir=x<w/2?1:-1;ctx.save();ctx.globalAlpha=(1-t)**1.2;ctx.lineWidth=3;ctx.strokeStyle=s.edge;for(let i=0;i<11;i++){const a=i*Math.PI*2/11,r=h*.13*(1+i%3*.2);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5);ctx.lineTo(x+Math.cos(a+.11)*r,y+Math.sin(a+.11)*r);ctx.stroke()}for(let i=0;i<48;i++){const speed=h*(.06+(i*13%19)*.008),a=(i/48-.5)*Math.PI,dx=hit.kind==='ceiling'?Math.sin(a):Math.abs(Math.cos(a))*dir,dy=hit.kind==='ceiling'?Math.abs(Math.cos(a)):Math.sin(a),px=x+dx*speed*t*2.4,py=y+dy*speed*t*2.4+h*.10*t*t;ctx.save();ctx.translate(px,py);ctx.rotate(time*7+i);ctx.fillStyle=i%3?s.main:'#fff6d4';ctx.strokeStyle=s.deep;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(4+i%7,-5);ctx.lineTo(7,3+i%5);ctx.lineTo(-3,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}ctx.restore()}
 shake(time){const age=time-this.shakeAt,amount=this.shakePower*Math.exp(-age*9);return age<.65?{x:Math.sin(age*157)*amount,y:Math.cos(age*113)*amount*.65}:{x:0,y:0}}
 trace(ctx,points,w,h,r,time,id,superHit){if(points.length<2)return;const style=superStyles[id]||superStyles.hamo;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.globalCompositeOperation='screen';for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],life=clamp(1-(time-b.time)/(b.super?.65:.4));if(!life)continue;const thick=r*(superHit?1.9:1.5)*life;ctx.globalAlpha=life*.65;ctx.strokeStyle=i%3===0?style.deep:style.main;ctx.lineWidth=thick;ctx.shadowColor=style.main;ctx.shadowBlur=r*.5;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=life*.88;ctx.strokeStyle=style.edge;ctx.lineWidth=Math.max(2,thick*.22);ctx.stroke();if(i%3===0){this.motif(ctx,style,b.x*w,b.y*h,r*.17*life,time+i,life*.9)}}ctx.restore()}
 motif(ctx,style,x,y,size,angle,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;ctx.fillStyle=style.edge;ctx.strokeStyle=style.main;ctx.lineWidth=Math.max(1,size*.12);if(style.type==='pixel'){ctx.fillRect(-size,-size,size*2,size*2)}else if(style.type==='jade'){ctx.beginPath();ctx.moveTo(0,-size*1.3);ctx.lineTo(size,0);ctx.lineTo(0,size*1.3);ctx.lineTo(-size,0);ctx.closePath();ctx.stroke()}else if(style.type==='star'){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,l=i%2?size*.4:size;ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l)}ctx.closePath();ctx.fill()}else if(style.type==='fortress'){ctx.fillStyle=style.main;ctx.fillRect(-size,-size*.6,size*2,size*1.2);ctx.fillStyle=style.deep;ctx.fillRect(-size*.7,-size*.3,size*1.4,size*.2)}else if(style.type==='flame'){ctx.beginPath();ctx.moveTo(size*1.7,0);ctx.lineTo(-size,-size*.65);ctx.lineTo(-size*.4,0);ctx.lineTo(-size,size*.65);ctx.closePath();ctx.fill()}else{ctx.beginPath();ctx.ellipse(0,0,size*.65,size,0,0,Math.PI*2);ctx.fill()}ctx.restore()}
 aura(ctx,x,y,r,time,id,superHit=false){const s=superStyles[id]||superStyles.hamo;ctx.save();ctx.globalCompositeOperation='screen';const radius=r*(superHit?2.7:1.85),g=ctx.createRadialGradient(x,y,r*.5,x,y,radius);g.addColorStop(0,s.edge+'b0');g.addColorStop(.48,s.main+'80');g.addColorStop(1,s.deep+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.strokeStyle=s.main;ctx.lineWidth=superHit?5:3;ctx.globalAlpha=.8;
  if(s.type==='wave'){for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,r*(1.15+i*.15),r*(.5+i*.16),time*2+i*.6,0,Math.PI*2);ctx.stroke()}}
  else if(s.type==='flame'){for(let i=0;i<10;i++){const a=i*Math.PI/5+time*3,l=r*(1.4+.35*Math.sin(time*12+i));ctx.fillStyle=i%2?s.main:s.edge;ctx.beginPath();ctx.moveTo(x+Math.cos(a-.2)*r,y+Math.sin(a-.2)*r);ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.lineTo(x+Math.cos(a+.2)*r,y+Math.sin(a+.2)*r);ctx.closePath();ctx.fill()}}
  else if(s.type==='jade'){for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,r*1.4,r*.55,time*1.7+i*Math.PI/3,0,Math.PI*2);ctx.stroke()}}
  else if(s.type==='fortress'){ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+time*.7;ctx.lineTo(x+Math.cos(a)*r*1.45,y+Math.sin(a)*r*1.45)}ctx.closePath();ctx.stroke()}
  for(let i=0;i<(superHit?10:5);i++){const a=i*Math.PI*2/(superHit?10:5)+time*2,rr=r*(1.45+.15*Math.sin(time*5+i));this.motif(ctx,s,x+Math.cos(a)*rr,y+Math.sin(a)*rr,r*.14,time+i,.9)}ctx.restore()
 }
 projectile(ctx,x,y,r,time,id,dx,dy){const s=superStyles[id]||superStyles.hamo,angle=Math.atan2(dy,dx||1),tail=r*7;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalCompositeOperation='screen';const beam=ctx.createLinearGradient(-tail,0,r,0);beam.addColorStop(0,s.deep+'00');beam.addColorStop(.45,s.main+'55');beam.addColorStop(.85,s.main+'d0');beam.addColorStop(1,s.edge);ctx.fillStyle=beam;ctx.shadowColor=s.main;ctx.shadowBlur=r*.7;
  if(s.type==='pixel'){for(let i=0;i<25;i++){const px=-tail+(i*71%100)/100*tail,py=Math.sin(time*8+i*2)*r*1.2,size=r*(.12+(i%4)*.09);ctx.fillStyle=i%2?s.main:s.deep;ctx.fillRect(px,py,size*2,size);if(i%4===0){ctx.strokeStyle=s.edge;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,r*.27,r*.4,0,0,Math.PI*2);ctx.stroke()}}}
  else if(s.type==='fortress'){ctx.beginPath();ctx.moveTo(r*1.6,0);ctx.lineTo(-r*1.5,-r*1.35);ctx.lineTo(-tail,0);ctx.lineTo(-r*1.5,r*1.35);ctx.closePath();ctx.fill();ctx.strokeStyle=s.edge;ctx.lineWidth=4;for(let i=0;i<9;i++){const xx=-tail+i*tail/9;ctx.strokeRect(xx,-r*.3,r*.5,r*.6)}}
  else if(s.type==='star'){ctx.beginPath();ctx.moveTo(r*1.5,0);ctx.lineTo(-tail,-r*.55);ctx.lineTo(-tail*.6,0);ctx.lineTo(-tail,r*.55);ctx.closePath();ctx.fill();for(let i=0;i<12;i++)this.motif(ctx,s,-tail*(i+1)/13,Math.sin(time*8+i)*r*.9,r*(.17+i%3*.08),time+i,.95)}
  else if(s.type==='jade'){
   for(let i=0;i<7;i++){
    const x=-r*i*.92,y=Math.sin(time*9+i*1.8)*r*.7,size=r*(.8-i*.08);
    this.motif(ctx,s,x,y,size,time*2+i,.95);
   }
  }
  else{for(let j=0;j<5;j++){const spread=r*(.45+j*.23),offset=Math.sin(time*12+j)*r*.15;ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(r*1.25,offset);ctx.bezierCurveTo(-r*.3,-spread,-tail*.65,-spread*1.15,-tail,offset);ctx.bezierCurveTo(-tail*.65,spread*1.15,-r*.3,spread,r*1.25,offset);ctx.fill();if(s.type==='flame'){ctx.fillStyle=j%2?s.main:s.edge;ctx.beginPath();ctx.moveTo(-r*j*.7,spread*.5);ctx.lineTo(-r*(j+2),-spread*.8);ctx.lineTo(-r*(j+.5),0);ctx.closePath();ctx.fill()}else{ctx.strokeStyle=j%2?s.edge:s.main;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-tail,offset);ctx.bezierCurveTo(-tail*.4,-spread,-r*1.5,spread,0,offset);ctx.stroke()}}}
  ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
  const crestSize=r*(1.52+.08*Math.sin(time*11));
  if(s.type==='wave'){
   ctx.strokeStyle=s.main;ctx.lineWidth=r*.17;
   for(let i=0;i<2;i++){
    ctx.beginPath();ctx.arc(0,0,crestSize+i*r*.32,time*2+i*Math.PI,time*2+i*Math.PI+Math.PI*1.2);ctx.stroke();
   }
  }else if(s.type==='fortress'){
   ctx.strokeStyle=s.main;ctx.lineWidth=r*.14;
   ctx.beginPath();ctx.moveTo(-crestSize,-crestSize*.7);ctx.lineTo(-crestSize,crestSize*.7);
   ctx.lineTo(0,crestSize);ctx.lineTo(crestSize,crestSize*.7);ctx.lineTo(crestSize,-crestSize*.7);ctx.closePath();ctx.stroke();
  }else{
   const count=s.type==='star'?5:4;
   for(let i=0;i<count;i++){
    const orbit=i*Math.PI*2/count+time*2;
    this.motif(ctx,s,Math.cos(orbit)*crestSize,Math.sin(orbit)*crestSize,r*.36,orbit,.95);
   }
  }
  ctx.restore()
 }
 battlefield(ctx,w,h,time,core,projectY=v=>v/304){const phase=core.get(17,0),s=superStyles[this.id]||superStyles.hamo,age=time-this.phaseAt;if(phase===1){ctx.save();ctx.fillStyle='#07152670';ctx.fillRect(0,0,w,h);const cx=core.get(3,0)/432*w,cy=projectY(core.get(4,0))*h;ctx.strokeStyle=s.main;ctx.lineWidth=4;ctx.globalCompositeOperation='screen';for(let i=0;i<20;i++){const a=i*Math.PI/10+time*2,r=h*(.12+((i*17)%11)/45),outer=r+h*.10;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*outer,cy+Math.sin(a)*outer);ctx.lineTo(cx+Math.cos(a)*r*.35,cy+Math.sin(a)*r*.35);ctx.stroke()}ctx.restore()}if(phase===3||phase===4||phase===5){ctx.save();ctx.globalAlpha=.30;ctx.strokeStyle=s.edge;ctx.lineWidth=2;for(let i=0;i<22;i++){const y=(i*53+time*260)%h,x=(i*137+time*1250)%w,len=w*(.035+(i%4)*.022);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(this.side?-len:len),y);ctx.stroke()}ctx.restore()}if(phase===6&&age<.18){const x=core.get(3,0)/432*w,y=projectY(core.get(4,0))*h,size=Math.min(w,h)*(.16+age*.3);ctx.save();ctx.globalAlpha=1-age/.18;ctx.fillStyle=s.edge;ctx.strokeStyle=s.main;ctx.lineWidth=8;ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=size*(i%2?.3:1);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
 bursts(ctx,w,h,time){this.hits=this.hits.filter(hit=>time-hit.born<hit.duration);for(const hit of this.hits){if(hit.kind==='ground')this.groundDust(ctx,w,h,time,hit);else if(hit.kind)this.surfaceBurst(ctx,w,h,time,hit);const t=clamp((time-hit.born)/hit.duration),s=superStyles[hit.id]||superStyles.hamo,x=hit.x*w,y=hit.y*h,extent=Math.min(w,h)*(hit.super?.38:hit.power?.18:.055),radius=extent*(1-Math.pow(1-t,3));ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.pow(1-t,1.3);ctx.strokeStyle=s.main;ctx.lineWidth=hit.super?Math.max(5,w*.007)*(1-t):3;
   if(s.type==='wave'){for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,radius*(1+i*.18),radius*(.48+i*.11),0,0,Math.PI*2);ctx.stroke()}}
   else if(s.type==='jade'){for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x,y,radius*(1+i*.2),time+i*.5,Math.PI*1.7+time+i*.5);ctx.stroke()}}
   else if(s.type==='fortress'){for(let ring=0;ring<2;ring++){ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2;ctx.lineTo(x+Math.cos(a)*radius*(1+ring*.2),y+Math.sin(a)*radius*(1+ring*.2))}ctx.closePath();ctx.stroke()}}
   else{ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke()}
   const count=hit.super?88:hit.power?30:10;for(let i=0;i<count;i++){const a=i*Math.PI*2/count+(i%3)*.1,l=radius*(.55+(i*17%23)/30),px=x+Math.cos(a)*l,py=y+Math.sin(a)*l+h*.04*t*t;ctx.strokeStyle=i%2?s.main:s.deep;ctx.lineWidth=hit.super?4:2;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.55);ctx.lineTo(px,py);ctx.stroke();this.motif(ctx,s,px,py,Math.max(1,(hit.super?13:6)*(1-t)),a+time,.9)}
   if(t<.22){const g=ctx.createRadialGradient(x,y,0,x,y,extent*.8);g.addColorStop(0,s.edge);g.addColorStop(.3,s.main+'c0');g.addColorStop(1,s.main+'00');ctx.globalAlpha=(1-t/.22)*.9;ctx.fillStyle=g;ctx.fillRect(x-extent,y-extent,extent*2,extent*2)}ctx.restore()}}
 fadedCutin(image){
  this.cutinCache??=new WeakMap();
  if(this.cutinCache.has(image))return this.cutinCache.get(image);
  const canvas=document.createElement('canvas');
  canvas.width=Math.min(image.width,1280);
  canvas.height=Math.max(1,Math.round(image.height*canvas.width/image.width));
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  ctx.globalCompositeOperation='destination-in';
  const fade=ctx.createLinearGradient(0,0,canvas.width,0);
  for(const [stop,alpha] of [[0,0],[.05,.24],[.16,1],[.84,1],[.95,.24],[1,0]]){
   fade.addColorStop(stop,'rgba(0,0,0,'+alpha+')');
  }
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  this.cutinCache.set(image,canvas);
  return canvas;
 }
 victory(c,x,y,r,t){
 c.save();for(let i=0;i<20;i++){const a=i*2.4+t*.18,k=.87+.13*Math.sin(i+t*5);c.save();c.translate(x+r*k*Math.cos(a),y+64*k*Math.sin(a));c.rotate(a);c.fillStyle=i%2?'#ffac24':'#fff2a3';c.fillRect(0,-2,7+k*12,4);c.restore()}c.restore()
 }
 masterySeal(ctx,w,h,age,visibility){
  const radius=Math.min(w,h)*.29,x=w*(this.side?.64:.36),y=h*.47;
  const style={...superStyles.gold,type:superStyles[this.id]?.type};
  ctx.save();ctx.translate(x,y);ctx.rotate(age*.9);ctx.globalAlpha=visibility*.85;
  ctx.strokeStyle=style.main;ctx.lineWidth=Math.max(2,radius*.035);
  for(const scale of [.83,1]){
   ctx.beginPath();ctx.arc(0,0,radius*scale,0,Math.PI*2);ctx.stroke();
  }
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6;
   this.motif(ctx,style,Math.cos(angle)*radius,Math.sin(angle)*radius,radius*.115,angle);
  }
  ctx.restore();
 }
 masteryTrail(ctx,points,w,h,r,time,id){
  const own=superStyles[id]||superStyles.hamo;
  const style={...superStyles.gold,type:own.type};
  const live=points.filter(p=>p.super&&time-p.time<.62);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.globalCompositeOperation='lighter';
  for(let i=1;i<live.length;i++){
   const a=live[i-1],b=live[i],life=clamp(1-(time-b.time)/.62);
   if(Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)>r*9)continue;
   ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);
   ctx.globalAlpha=life*.45;ctx.strokeStyle=own.main;ctx.lineWidth=r*(.55+life*1.25);ctx.stroke();
   ctx.globalAlpha=life*.85;ctx.strokeStyle='#ffcf52';ctx.lineWidth=r*(.12+life*.48);ctx.stroke();
  }
  ctx.restore();
  for(let i=0;i<points.length;i+=4){
   const p=points[i],life=clamp(1-(time-p.time)/.52);
   if(!p.super||!life)continue;
   this.motif(ctx,style,p.x*w,p.y*h,r*(.32+.28*life),p.time*4+i,life*.85);
  }
 }
 screen(ctx,w,h,time,core,images){
  const local=source=>t(source,this.locale,{strict:true}),fontFamily=localeFont(this.locale);
  const golden=this.masterGold?.[this.id],flashAge=time-this.flashAt,s=superStyles[golden?'gold':this.id]||superStyles.hamo;
  if(flashAge>=0&&flashAge<.11){ctx.save();ctx.globalAlpha=(1-flashAge/.11)*.32;ctx.fillStyle=s.edge;ctx.fillRect(0,0,w,h);ctx.restore()}
  const counterAge=time-this.counterAt;if(counterAge>=0&&counterAge<1.7){const pop=counterAge<.18?1.45-counterAge/.18*.45:1,alpha=Math.min(1,(1.7-counterAge)/.35),cx=w/2,cy=Math.max(h*.30,145),font=Math.min(w*.095,h*.15,110);ctx.save();ctx.translate(cx,cy);ctx.scale(pop,pop);ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`400 ${font}px ${fontFamily}`;ctx.lineWidth=Math.max(5,font*.095);ctx.strokeStyle='#3d2955';ctx.shadowColor='#ffe178';ctx.shadowBlur=18;ctx.strokeText(local('반격 성공!'),0,0,w*.85);ctx.fillStyle='#ffdc68';ctx.fillText(local('반격 성공!'),0,0,w*.85);ctx.shadowBlur=0;ctx.font=`400 ${Math.max(17,font*.30)}px ${fontFamily}`;ctx.lineWidth=5;ctx.strokeText(local('완벽한 타이밍! 멋진 반격이에요!'),0,font*.78,w*.88);ctx.fillStyle='#fff9df';ctx.fillText(local('완벽한 타이밍! 멋진 반격이에요!'),0,font*.78,w*.88);for(let i=0;i<16;i++){const a=i*Math.PI/8+counterAge*.6,rr=font*(1.4+counterAge*.3);this.motif(ctx,s,Math.cos(a)*rr,Math.sin(a)*font*.7,font*.075,a,.8)}ctx.restore()}
  if(core.get(17,0)!==2)return;
  const rightSide=this.side===1,age=time-this.phaseAt;
  const enter=1-(1-clamp(age/.38))**3;
  const exit=clamp((age-.83)/.27);
  const visibility=enter*(1-exit);
  const direction=rightSide?1:-1;
  const file=this.id==='powerduk'&&rightSide?'powerduk-left':this.id;
  const im=images.get('assets/cutins/'+file+'.webp');
  ctx.save();
  ctx.globalAlpha=visibility*.22;ctx.fillStyle='#101b31';ctx.fillRect(0,0,w,h);
  if(golden){
   this.masterySeal(ctx,w,h,age,visibility);
   const launch=Math.max(0,1-age/.28);
   if(launch){ctx.save();ctx.globalAlpha=launch*.48;ctx.fillStyle='#fff0a8';ctx.fillRect(0,0,w,h);ctx.restore();}
  }
  if(im){
   const scale=Math.min(w/im.width,h/im.height),iw=im.width*scale,ih=im.height*scale;
   const travel=(w+iw)/2;
   const x=(w-iw)/2+direction*travel*(1-enter-exit*exit);
   ctx.save();ctx.globalAlpha=visibility*(golden?.89:.65);ctx.translate(x+iw/2,(h-ih)/2);
   if(rightSide&&this.id!=='powerduk')ctx.scale(-1,1);
   const illustration=this.fadedCutin(im);
   if(golden){
    const layer=this.goldenCutinLayer??=document.createElement('canvas');
    const ratio=Math.min(1,760/Math.max(iw,ih)),width=Math.ceil(iw*ratio),height=Math.ceil(ih*ratio);
    if(layer.width!==width||layer.height!==height){layer.width=width;layer.height=height}
    const overlay=layer.getContext('2d');
    overlay.clearRect(0,0,width,height);
    overlay.drawImage(illustration,0,0,width,height);
    const sweep=(age*1.55%1)*1.8-.4;
    const shimmer=overlay.createLinearGradient(width*(sweep-.55),0,width*(sweep+.55),height);
    const character=superStyles[this.id]||superStyles.hamo;
    shimmer.addColorStop(0,character.main+'00');
    shimmer.addColorStop(.23,character.main+'8c');
    shimmer.addColorStop(.34,'#ffb819e0');
    shimmer.addColorStop(.51,'#fff6c5f5');
    shimmer.addColorStop(.66,'#ffbe29db');
    shimmer.addColorStop(.8,character.edge+'91');
    shimmer.addColorStop(1,character.main+'00');
    overlay.globalCompositeOperation='source-atop';
    overlay.globalAlpha=.68+.28*Math.sin(age*15)**2;
    overlay.fillStyle=shimmer;overlay.fillRect(0,0,width,height);
    overlay.globalAlpha=1;
    overlay.globalCompositeOperation='source-over';
    ctx.drawImage(layer,-iw/2,0,iw,ih);
   }else ctx.drawImage(illustration,-iw/2,0,iw,ih);
   ctx.restore();
  }
  ctx.save();ctx.globalAlpha=visibility*.55;ctx.strokeStyle=s.main;ctx.lineWidth=Math.max(2,w*.005);
  for(let i=0;i<14;i++){
   const x=((i*.163+age*1.5)%1)*w,y=(.09+i*.063)*h;
   ctx.beginPath();ctx.moveTo(rightSide?w-x:x,y);ctx.lineTo(rightSide?w-x+w*.15:x-w*.15,y+h*.025);ctx.stroke();
   this.motif(ctx,s,rightSide?w-x:x,y,Math.min(w,h)*.022,age*5+i);
  }
  ctx.restore();ctx.globalAlpha=visibility;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  const tx=w*(rightSide?.245:.755),ty=h*.57,font=Math.min(w*.064,h*.104,76);
  const skill=local(characters[this.id].skill);
  const words=this.locale==='ko'?skill.split(' '):skill.includes(' ')?skill.split(' '):[skill],top=ty-(words.length-1)*font*.56;
  const caption=(word,y,size,color)=>{
   ctx.font='400 '+size+'px '+fontFamily;
   if(this.locale!=='ko'){size*=Math.min(1,w*.43/Math.max(1,ctx.measureText(word).width));ctx.font='400 '+size+'px '+fontFamily}ctx.lineWidth=Math.max(2,size*.09);
   ctx.strokeStyle='#182235';ctx.fillStyle=color;ctx.strokeText(word,tx,y);ctx.fillText(word,tx,y)
  };
  caption(local(characters[this.id].name),top-font*1.74,font*.47,s.edge);
  if(golden)caption(local('슈퍼'),top-font*.99,font*.78,'#ffde6a');
  words.forEach((word,i)=>caption(word,top+i*font*1.12,font,'#fff6d9'));
  ctx.restore()
 }
}
