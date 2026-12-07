import {characters} from './story.js?v=20261207-depth-final1';
export const superStyles={
 hamo:{main:'#55d9ff',edge:'#d7fbff',deep:'#2479db',type:'wave'},
 ayo:{main:'#ff832f',edge:'#fff1a6',deep:'#f33545',type:'flame'},
 nongae:{main:'#58e5bc',edge:'#fff1f7',deep:'#779cfa',type:'jade'},
 oso:{main:'#ffd84c',edge:'#effff5',deep:'#27bcb4',type:'star'},
 powerduk:{main:'#ef52ef',edge:'#e7ff8a',deep:'#65f24c',type:'pixel'},
 kimsimin:{main:'#efbb50',edge:'#fff4c0',deep:'#b64035',type:'fortress'}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export class CombatEffects{
 constructor(){this.hits=[];this.phase=0;this.phaseAt=0;this.id='hamo';this.side=0;this.flashAt=-10;this.shakeAt=-10;this.shakePower=0;this.hitStopUntil=0;}
 reset(){this.hits.length=0;this.phase=0;this.flashAt=-10;this.shakeAt=-10;this.hitStopUntil=0;}
 contact(time,id,x,y,power=false){this.hits.push({born:time,id,x,y,power,super:false,duration:power?.45:.24});if(power){this.shakeAt=time;this.shakePower=4}}
 change(phase,id,core,time){this.phase=phase;this.phaseAt=time;this.id=id;this.side=core.get(19,0);if(phase===1||phase===3||phase===5)this.flashAt=time;if(phase===6){this.hits.push({born:time,id,x:core.get(26,0)/432,y:core.get(28,0)/304,power:true,super:true,duration:1.15});this.flashAt=time;this.shakeAt=time;this.shakePower=12;this.hitStopUntil=time+.085}}
 rebound(time,id,x,y){this.hits.push({born:time,id,x,y,power:true,super:false,duration:.36});this.shakeAt=time;this.shakePower=6}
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
 bursts(ctx,w,h,time){this.hits=this.hits.filter(hit=>time-hit.born<hit.duration);for(const hit of this.hits){const t=clamp((time-hit.born)/hit.duration),s=superStyles[hit.id]||superStyles.hamo,x=hit.x*w,y=hit.y*h,extent=Math.min(w,h)*(hit.super?.27:hit.power?.12:.055),radius=extent*(1-Math.pow(1-t,3));ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.pow(1-t,1.3);ctx.strokeStyle=s.main;ctx.lineWidth=hit.super?Math.max(5,w*.007)*(1-t):3;
   if(s.type==='wave'){for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,radius*(1+i*.18),radius*(.48+i*.11),0,0,Math.PI*2);ctx.stroke()}}
   else if(s.type==='jade'){for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x,y,radius*(1+i*.2),time+i*.5,Math.PI*1.7+time+i*.5);ctx.stroke()}}
   else if(s.type==='fortress'){for(let ring=0;ring<2;ring++){ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2;ctx.lineTo(x+Math.cos(a)*radius*(1+ring*.2),y+Math.sin(a)*radius*(1+ring*.2))}ctx.closePath();ctx.stroke()}}
   else{ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke()}
   const count=hit.super?44:hit.power?20:10;for(let i=0;i<count;i++){const a=i*Math.PI*2/count+(i%3)*.1,l=radius*(.55+(i*17%23)/30),px=x+Math.cos(a)*l,py=y+Math.sin(a)*l+h*.04*t*t;ctx.strokeStyle=i%2?s.main:s.deep;ctx.lineWidth=hit.super?4:2;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.55);ctx.lineTo(px,py);ctx.stroke();this.motif(ctx,s,px,py,Math.max(1,(hit.super?13:6)*(1-t)),a+time,.9)}
   if(t<.22){const g=ctx.createRadialGradient(x,y,0,x,y,extent*.8);g.addColorStop(0,s.edge);g.addColorStop(.3,s.main+'c0');g.addColorStop(1,s.main+'00');ctx.globalAlpha=(1-t/.22)*.9;ctx.fillStyle=g;ctx.fillRect(x-extent,y-extent,extent*2,extent*2)}ctx.restore()}}
 screen(ctx,w,h,time,core,images){
  const flashAge=time-this.flashAt,s=superStyles[this.id]||superStyles.hamo;
  if(flashAge>=0&&flashAge<.11){ctx.save();ctx.globalAlpha=(1-flashAge/.11)*.32;ctx.fillStyle=s.edge;ctx.fillRect(0,0,w,h);ctx.restore()}
  if(core.get(17,0)!==2)return;
  const rightSide=this.side===1,age=time-this.phaseAt,enter=1-Math.pow(1-clamp(age/.18),3),file=this.id==='powerduk'&&rightSide?'powerduk-left':this.id,im=images.get('assets/cutins/'+file+'.webp');
  ctx.save();ctx.fillStyle='#101b31';ctx.fillRect(0,0,w,h);
  if(im){const scale=Math.min(w/im.width,h/im.height)*1.02,iw=im.width*scale,ih=im.height*scale,offset=(1-enter)*w*.15*(rightSide?1:-1);ctx.save();ctx.globalAlpha=enter;if(rightSide&&this.id!=='powerduk'){ctx.translate(w,0);ctx.scale(-1,1)}ctx.drawImage(im,(w-iw)/2+offset,(h-ih)/2,iw,ih);ctx.restore()}
  const shade=ctx.createLinearGradient(rightSide?w*.45:w*.55,0,rightSide?0:w,0);shade.addColorStop(0,'#101b3100');shade.addColorStop(1,'#101b31b8');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  ctx.textAlign=rightSide?'right':'left';ctx.textBaseline='middle';const tx=w*(rightSide?.295:.705),ty=h*.5,font=Math.min(w*.058,h*.105,76),words=characters[this.id].skill.split(' ');ctx.font='400 '+Math.max(20,font*.42)+'px Jua,sans-serif';ctx.fillStyle=s.edge;ctx.fillText(characters[this.id].name,tx,ty-font*(words.length*.55+.8));ctx.font='400 '+font+'px Jua,sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#182235';ctx.fillStyle='#fff6d9';for(let i=0;i<words.length;i++){const y=ty+(i-(words.length-1)/2)*font*1.12;ctx.strokeText(words[i],tx,y);ctx.fillText(words[i],tx,y)}ctx.fillStyle=s.main;ctx.fillRect(rightSide?tx-w*.22:tx,ty+font*(words.length*.58+.25),w*.22,Math.max(3,h*.006));ctx.restore()
 }
}
